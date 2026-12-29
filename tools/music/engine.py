# Turns tunes written as numbers into recordings. Notes: scale degree, ' and , for octaves, # and b, :length in eighths. Chords: roman numerals.
import re, random, subprocess, sys, os, json
import numpy as np, soundfile as sf, mido
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, HighShelfFilter, PeakFilter, Compressor, Limiter, Reverb, Gain
SF='/usr/share/sounds/sf2/MuseScore_General_Full.sf2'; TPQ=960; SR=44100
MODES={'major':[0,2,4,5,7,9,11],'minor':[0,2,3,5,7,8,10],'dorian':[0,2,3,5,7,9,10],'phrygian':[0,1,3,5,7,8,10],'mixo':[0,2,4,5,7,9,10]}
INS=dict(piano=(8,0),grand=(0,0),honky=(0,3),rhodes=(0,4),harpsi=(0,6),clav=(0,7),celesta=(0,8),glock=(0,9),musicbox=(0,10),vibes=(0,11),marimba=(0,12),xylo=(0,13),tubular=(0,14),dulcimer=(0,15),organ=(0,19),perc_organ=(0,17),accordion=(8,21),musette=(0,21),harmonica=(0,22),bandoneon=(0,23),nylon=(0,24),steel=(0,25),jazzgtr=(0,26),clean=(0,27),muted=(0,28),abass=(0,32),fbass=(0,33),fretless=(0,35),slap=(0,36),violin=(0,40),slowviolin=(8,40),viola=(0,41),cello=(0,42),cbass=(0,43),trem=(0,44),pizz=(0,45),harp=(0,46),timp=(0,47),strings=(0,48),slowstr=(0,49),choir=(0,52),oohs=(0,53),trumpet=(0,56),trombone=(0,57),tuba=(0,58),mutetpt=(0,59),horns=(0,60),brass=(0,61),sopsax=(0,64),altosax=(0,65),tenor=(0,66),oboe=(0,68),englhorn=(0,69),bassoon=(0,70),clarinet=(0,71),piccolo=(0,72),flute=(0,73),recorder=(0,74),panflute=(0,75),whistle=(0,78),ocarina=(0,79),warmpad=(0,89),halo=(0,94),atmos=(0,99),banjo=(0,105),koto=(0,107),kalimba=(0,108),fiddle=(0,110),steeldrum=(0,114),taiko=(0,116),ukulele=(8,24),twelve=(8,25),mandolin=(16,25),funk=(8,28),castanets=(8,115),bassdrum=(8,116),vlnfast=(20,48),celli=(40,49),cellifast=(40,48),basses=(50,48),basspizz=(50,45),cellopizz=(40,45))
KITS=dict(standard=0,room=8,power=16,jazz=32,brush=40,orch=48)
DR=dict(k=36,K=35,s=38,b=40,r=37,c=39,h=42,o=46,p=44,R=51,B=53,C=49,S=55,a=82,m=70,t=54,w=76,W=77,T=81,g=62,G=63,l=64,H=60,L=61,f=41,F=45,V=48,x=56,v=75,A=69)
LONG={'strings','slowstr','choir','oohs','horns','brass','warmpad','halo','trem','violin','slowviolin','viola','cello','cbass','celli','cellifast','vlnfast','oboe','englhorn','bassoon','clarinet','piccolo','flute','recorder','panflute','whistle','ocarina','accordion','musette','bandoneon','harmonica','organ','trumpet','mutetpt','trombone','tuba','fiddle','sopsax','altosax','tenor','basses','perc_organ'}

def degree(tok, key, mode):
    m=re.fullmatch(r"([#b]?)([1-7])([',]*)",tok)
    if not m: raise ValueError('note '+tok)
    a,d,o=m.groups(); return key+MODES[mode][int(d)-1]+(a=='#')-(a=='b')+12*(o.count("'")-o.count(','))
def melody(text,key,mode,bar):
    out=[];t=0
    bars=[b.split() for b in text.split('|')]
    for n,b in enumerate(bars):
        s=0
        for tok in b:
            p,_,l=tok.partition(':'); l=float(l or 1)
            if p!='-': out.append([t+s,l,degree(p,key,mode)])
            s+=l
        if abs(s-bar)>1e-6: raise ValueError(f'bar {n+1} is {s}, not {bar}: {" ".join(b)}')
        t+=bar
    return out,len(bars)
ROM={'i':0,'ii':1,'iii':2,'iv':3,'v':4,'vi':5,'vii':6}
Q={'':'', '7':'7','M7':'M7','6':'6','9':'9','sus':'sus','o':'o'}
def chord(s,key,mode):
    m=re.fullmatch(r"([#b]?)([IViv]+)(M7|7|6|9|sus|o)?(?:/([1-7]))?",s)
    if not m: raise ValueError('chord '+s)
    a,r,q,bs=m.groups(); up=r.isupper(); root=(MODES[mode] if not a else MODES['major'])[ROM[r.lower()]]+(a=='#')-(a=='b')
    iv=[0,4,7] if up else [0,3,7]
    if q=='7': iv=iv+[10]
    if q=='M7': iv=iv+[11]
    if q=='6': iv=iv+[9]
    if q=='9': iv=iv+[10,14]
    if q=='sus': iv=[0,5,7]
    if q=='o': iv=[0,3,6]
    pcs=[(key+root+x)%12 for x in iv]; bass=(key+root)%12 if not bs else (key+MODES[mode][int(bs)-1])%12
    return dict(name=s,pcs=pcs,bass=bass,fifth=(key+root+iv[2])%12,third=(key+root+iv[1])%12)
def chords(text,key,mode,bar):
    out=[]
    for n,b in enumerate(text.split('|')):
        c=b.split(); l=bar/len(c)
        for i,x in enumerate(c): out.append((n*bar+i*l,l,chord(x,key,mode)))
    return out
near=lambda pc,ref:min((ref-12+((pc-ref)%12)+k for k in(0,12,24)),key=lambda x:abs(x-ref))
def voice(ch,prev,centre,n):
    # the inversion that moves least, kept around the centre
    pcs=ch['pcs'][:]
    if len(pcs)>n: pcs=[p for p in pcs if p!=pcs[2]][:n] if n>=3 and len(pcs)>3 else pcs[:n]
    best=None
    for lo in range(centre-9,centre+6):
        if lo%12 not in pcs: continue
        v=[lo]
        while len(v)<n:
            x=v[-1]+1
            while x%12 not in pcs or any(x%12==y%12 for y in v) and len(v)<len(pcs): x+=1
            v.append(x)
        cost=sum(abs(a-b) for a,b in zip(v,prev)) if prev else 0
        cost+=abs(sum(v)/n-centre)*.6+7*sum(b-a==1 for a,b in zip(v,v[1:]))
        if best is None or cost<best[0]: best=(cost,v)
    return best[1]
class L:
    def __init__(s,ins,role,pat='',**k): s.ins,s.role,s.pat=ins,role,pat; s.o=dict(v=70,pan=0,o=0,rev=40,c=60,n=3,len=.9,cho=0,vol=100); s.o.update(k)
def lyr(ins,role,pat='',**k): return L(ins,role,pat,**k)

def check(p):
    warn=[]
    for sec in p['parts']:
        ch=chords(p['parts'][sec][0],p['key'],p['mode'],p['bar'])
        for mi,mt in enumerate(p['parts'][sec][1:]):
            mel,n=melody(mt,p['key'],p['mode'],p['bar'])
            if n!=len(p['parts'][sec][0].split('|')): warn.append(f'{sec}{mi} {n} bars')
            for t,l,x in mel:
                for ct,cl,c in ch:
                    ov=min(t+l,ct+cl)-max(t,ct)
                    if ov>=1.5 and x%12 not in c['pcs']:
                        cl2=[pc for pc in c['pcs'] if (x-pc)%12==1]; third=[pc for pc in c['pcs'] if (pc-x)%12==1]
                        if cl2 or third: warn.append(f"{sec} bar {int(t//p['bar'])+1} beat {t%p['bar']+1}: {x%12} rubs with {c['name']} {c['pcs']} for {ov}")
    return warn

def build(p,seed=1):
    rnd=random.Random(seed); bar,key,mode=p['bar'],p['key'],p['mode']; ev={}   # name: list of (start,len,note,vel)
    pos=0; LL=p['L']
    for si,entry in enumerate(p['form']):
        sec,names=entry.split(':'); names=names.split(); mi=0
        end=sec.endswith('*'); sec=sec.rstrip('*')
        if sec[-1].isdigit(): mi=int(sec[-1])-1; sec=sec[:-1]
        src=list(p['parts'][sec]); ctext,mtext=src[0],src[1+mi]
        if end: e=p['end']; k=len(e[0].split('|')); ctext='|'.join(ctext.split('|')[:-k]+[e[0]]); mtext='|'.join(mtext.split('|')[:-k]+[e[1]])
        ch=chords(ctext,key,mode,bar); mel,nb=melody(mtext,key,mode,bar); T=nb*bar; gain=p.get('dyn',[1]*9)[si]
        for nm in names:
            y=LL[nm]; o=y.o; r=y.role; E=ev.setdefault(nm,[]); v0=o['v']*gain
            if r in('lead','harm','echo'):
                hi=max(x for *_,x in mel); lo=min(x for *_,x in mel)
                for i,(t,l,x) in enumerate(mel):
                    n=x+12*o['o']
                    if r=='harm':
                        c=next(c for ct,cl,c in ch if ct<=t+1e-6<ct+cl); cand=[n-k for k in range(3,10) if (n-k)%12 in c['pcs']]; 
                        if not cand: continue
                        n=cand[0]
                    sh=(x-lo)/max(1,hi-lo); acc=6 if t%bar==0 else 3 if (t%bar)%2==0 else -2
                    phr=4*np.sin(np.pi*((t%(4*bar))/(4*bar)))
                    leg=o['len'] if l<=4 else min(o['len'],.93); nx=mel[i+1][0] if i+1<len(mel) else T
                    tt=t+(o.get('delay',0)); E.append((pos+tt,l*leg,n,v0+sh*9+acc+phr-4))
            elif r=='pad':
                pv=None
                for ct,cl,c in ch:
                    pv=voice(c,pv,o['c']+12*o['o'],o['n'])
                    for x in pv: E.append((pos+ct,cl*.985,x,v0))
            elif r=='counter':
                pv=o['c']
                for ct,cl,c in ch:
                    k=max(1,round(cl/ (bar/2 if o.get('half') else bar)))
                    for j in range(k):
                        cand=[x for x in range(pv-5,pv+6) if x%12 in c['pcs'][1:] and x!=pv and abs(x-o['c'])<9] or [near(c['third'],pv)]
                        nv=min(cand,key=lambda x:abs(x-pv)+abs(x-o['c'])*.25); E.append((pos+ct+j*cl/k,cl/k*.95,nv,v0)); pv=nv
            elif r in('arp','comp','bass','drone'):
                pats=y.pat.split('/'); prevv=None; vo={}
                for ct,cl,c in ch: prevv=voice(c,prevv,o['c']+12*o['o'],o['n']); vo[ct]=prevv
                for b in range(nb):
                    pat=pats[b%len(pats)]; st=bar/len(pat)
                    for i,s in enumerate(pat):
                        if s in '.-': continue
                        t=b*bar+i*st; idx=max(k for k,(ct,cl,c) in enumerate(ch) if ct<=t+1e-6); ct,cl,c=ch[idx]; j=i+1
                        while j<len(pat) and pat[j]=='-': j+=1
                        l=(j-i)*st; acc=5 if i==0 else 2 if (t%bar)%2==0 else -3
                        if r=='arp':
                            V=vo[ct]; k=int(s,16); x=V[k%len(V)]+12*(k//len(V)); l=max(l,o.get('ring',0)); l=min(l,ct+cl-t) if o.get('ring') else l
                            E.append((pos+t,l*o['len'],x,v0+acc))
                        elif r=='comp':
                            for q,x in enumerate(vo[ct]): E.append((pos+t+(q*o.get('strum',0)),l*o['len'],x,v0+acc+(6 if s=='X' else -8 if s=='o' else 0)))
                        else:
                            base=near(c['bass'],o['c']+12*o['o']-0); nxt=ch[(idx+1)%len(ch)][2]
                            x={'R':base,'8':base+12,'5':near(c['fifth'],base+5),'3':near(c['third'],base+4),'4':near(c['fifth'],base-5),'a':near(nxt['bass'],base)-1,'A':near(nxt['bass'],base)+1,'6':base+9,'7':base+10}[s]
                            if r=='bass' and s in 'aA' and nxt['bass']==c['bass']: x=near(c['fifth'],base-3)
                            E.append((pos+t,l*o['len'],x,v0+acc))
            elif r=='drum':
                for b in range(nb):
                    fill=b==nb-1 and 'fill' in o
                    for part in (o['fill'] if fill else y.pat).split():
                        d,pt=part.split('='); alt=pt.split('/'); pt=alt[b%len(alt)]; st=bar/len(pt)
                        for i,s in enumerate(pt):
                            if s!='.': E.append((pos+b*bar+i*st,.4,DR[d],v0+{'X':16,'x':0,'o':-22}[s]))
                if o.get('crash') and si in o['crash']: E.append((pos,1,49,v0+4))
        pos+=T
    return ev,pos

TARGET=dict(lead=0,harm=-7,echo=-13,counter=-8.5,pad=-10.5,arp=-7.5,comp=-7.5,bass=-3.5,drone=-9,drum=-8)
def ir(rt,bright,sec):
    n=int(sec*SR); t=np.arange(n)/SR; r=np.random.default_rng(5); out=np.zeros((n,2),'float32')
    import scipy.signal as ss
    for lo,hi,k in((90,300,.95),(300,1200,1),(1200,4000,.75),(4000,11000,.42*bright)):
        sos=ss.butter(2,[lo,hi],'band',fs=SR,output='sos')
        for c in range(2): out[:,c]+=ss.sosfilt(sos,r.normal(size=n))*np.exp(-6.9*t/(rt*k))*{90:.7,300:1,1200:.8,4000:.5*bright}[lo]
    a=int(.012*SR); out[:a]*=np.linspace(0,1,a)[:,None]**.5
    for c in range(2):
        for d,g in((.011,.5),(.019,.4),(.027,.33),(.041,.25)): out[int((d+c*.0035)*SR),c]+=g*3
    pre=int(.016*SR); out=np.vstack([np.zeros((pre,2),'float32'),out]); return out/np.sqrt((out**2).sum(0))
def render(p,out,seed=1):
    import scipy.signal as ss
    ev,total=build(p,seed); us=round(6e7/p['bpm']); sw=p.get('swing',.5); sec=total/2*us/1e6; n=round(sec*SR); base=out[:-4]; dry=np.zeros((2*n+4096,2),'float32'); wet=np.zeros_like(dry); info={}
    def tick(t):
        beat,f=divmod(t,2); f/=2
        if sw!=.5: f=f*2*sw if f<=.5 else sw+(f-.5)*2*(1-sw)
        return (beat+f)*TPQ
    for nm,E in ev.items():
        y=p['L'][nm]; o=y.o; dr=y.role=='drum'; c=9 if dr else 0; bank,prog=(128,KITS[y.ins]) if dr else INS[y.ins]; M=mido.Message
        msgs=[(0,0,M('control_change',channel=c,control=0,value=0 if dr else bank)),(0,0,M('program_change',channel=c,program=prog))]+[(0,1,M('control_change',channel=c,control=cc,value=int(v))) for cc,v in((7,100),(10,64),(91,0),(93,o['cho']))]
        rr=random.Random(seed*31+hash_(nm)); J=[(rr.gauss(0,.005 if dr else .011),rr.gauss(0,3.2)) for _ in E]
        for rep in range(2):
            for (t,l,x,v),(jt,jv) in zip(E,J):
                jit=jt*(p['bpm']/60)*TPQ; a=max(0,tick(t+rep*total)+jit); b=tick(t+l+rep*total)+jit
                msgs.append((a,3,M('note_on',channel=c,note=int(x),velocity=int(max(8,min(124,v+jv)))))); msgs.append((max(a+20,b-2),2,M('note_off',channel=c,note=int(x))))
            if y.ins in LONG and not dr and o.get('swell',1):
                for b in range(int(total/p['bar'])*8):
                    e=88+30*np.sin(np.pi*((b%32)/32)) if y.role in('lead','harm','counter') else 96+18*np.sin(np.pi*((b%16)/16)); msgs.append((tick(b*p['bar']/8+rep*total),1,M('control_change',channel=c,control=11,value=int(min(127,e)))))
        msgs.sort(key=lambda m:(round(m[0]),m[1])); mid=mido.MidiFile(ticks_per_beat=TPQ); tr=mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=us)); now=0
        for t,_,m in msgs: t=round(t); m.time=t-now; now=t; tr.append(m)
        tr.append(mido.MetaMessage('end_of_track',time=3*TPQ)); f=f'{base}.{nm}'; mid.save(f+'.mid')
        subprocess.run(['fluidsynth','-ni','-q','-g','0.4','-r',str(SR),'-R','0','-C','1' if o['cho'] else '0','-o','synth.polyphony=400','-o','synth.midi-bank-select=mma' if bank not in(0,128) and 0 else 'synth.midi-bank-select=gs','-T','wav','-O','float','-F',f+'.wav',SF,f+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        x,_=sf.read(f+'.wav',dtype='float32'); os.remove(f+'.wav'); os.remove(f+'.mid'); x=x[:len(dry)]; x=np.vstack([x,np.zeros((len(dry)-len(x),2),'float32')])
        L=loud(x[:n]) if np.abs(x).max()>1e-5 else -99; info[nm]=round(float(L),1)
        g=10**((TARGET[y.role]+o.get('db',0)-24-L)/20)
        hp=28 if y.role=='bass' else 30 if dr else 160 if y.role in('pad','comp','arp','counter','echo') and o['c']+12*o['o']>54 else 70
        if hp>30: x=ss.sosfilt(ss.butter(2,hp,'high',fs=SR,output='sos'),x,axis=0).astype('float32')
        if dr and y.ins!='orch': x=Pedalboard([HighShelfFilter(5500,-4)])(x.T,SR).T
        a=(o['pan']/64+1)*np.pi/4; pl,pr=np.cos(a)*1.414,np.sin(a)*1.414; mono=x.mean(1,keepdims=True); w=.55 if not dr else .9; x=(mono*(1-w)+x*w)*np.array([[pl,pr]],'float32')*g
        dry+=x; wet+=x*(o['rev']/127)*(.35 if dr and y.ins!='orch' else 1)
    r=p.get('room',(.75,.3,.75)); rt=.7+r[0]**2*2.4; I=ir(rt,1-r[1]*.6,rt*1.15); hw=ss.sosfilt(ss.butter(1,220,'high',fs=SR,output='sos'),wet,axis=0); rv=np.stack([ss.fftconvolve(hw[:,c],I[:,c])[:len(dry)] for c in range(2)],1).astype('float32')
    x=dry+rv*.62*r[2]
    fx=[HighpassFilter(30),PeakFilter(260,-1.5,.8),PeakFilter(3200,.8,.7),HighShelfFilter(8000,p.get('air',1)+1),Compressor(-20,1.9,22,200)]
    x=Pedalboard(fx)(x.T,SR).T; loop=x[n:2*n].copy(); f=512; w=np.linspace(0,1,f)[:,None].astype('float32'); loop[-f:]=loop[-f:]*(1-w)+x[n-f:n]*w
    L=loud(loop); g=10**((p.get('lufs',-17)-L)/20); loop=limit(loop*g); sf.write(out,loop,SR,subtype='PCM_16')
    pk=20*np.log10(np.abs(loop).max()); sp=np.abs(np.fft.rfft(loop.mean(1)[:SR*30]*1.0)); fr=np.fft.rfftfreq(min(len(loop),SR*30),1/SR); e=sp**2; T=e.sum(); info['mix']=dict(sec=round(sec,1),lufs=round(float(loud(loop)),1),peak=round(float(pk),1),low=round(float(e[fr<150].sum()/T),2),mid=round(float(e[(fr>=150)&(fr<2000)].sum()/T),2),high=round(float(e[fr>=2000].sum()/T),3),seam=round(float(np.abs(loop[0]-loop[-1]).max()),3))
    return info
def limit(x,ceil=.84):
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    pk=np.abs(x).max(1); g=np.minimum(1,ceil/np.maximum(pk,1e-9)); k=int(.012*SR); g=uniform_filter1d(minimum_filter1d(g,k*2+1,mode='wrap'),k*2+1,mode='wrap'); return (x*g[:,None]).astype('float32')
hash_=lambda s:sum(ord(c)*(i+3) for i,c in enumerate(s))
def loud(x):
    import scipy.signal as ss
    b,a=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]; y=ss.lfilter(b,a,x,axis=0); y=ss.lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y,axis=0)
    k=int(.4*SR); e=np.array([(y[i:i+k]**2).mean(0).sum() for i in range(0,len(y)-k,k//4)]); L=-.691+10*np.log10(e+1e-12); e=e[L>-70]; m=-.691+10*np.log10(e.mean()); e=e[-.691+10*np.log10(e)>m-10]; return -.691+10*np.log10(e.mean())
