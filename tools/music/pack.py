# Makes the files for the game: python3 pack.py OUTDIR tune [tune ...]. Every file carries a bit of the end before the start and a bit of the start after the end, so the loop has no gap.
import sys, subprocess, json, os
import numpy as np, soundfile as sf
PAD = .15; long = {}
for n in sys.argv[2:]:
    x, r = sf.read(f'/home/user/music/out/{n}.wav'); p = int(PAD * r); y = np.concatenate([x[-p:], x, x[:p]]); long[n] = round(len(x) / r, 5)
    sf.write(f'/tmp/{n}.wav', y, r); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'/tmp/{n}.wav', '-c:a', 'libmp3lame', '-b:a', '80k', '-ar', '44100', f'{sys.argv[1]}/{n}.mp3'], check=True); os.remove(f'/tmp/{n}.wav')
print(json.dumps(long))
