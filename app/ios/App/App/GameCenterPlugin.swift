import Capacitor
import GameKit
import UIKit

// Signs in with Game Center and keeps the save there. GameKit stores it in the player's own iCloud, so there is no server.
// The game decides what to do with it: see game/cloud.js.
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "load", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "score", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ranking", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "lastweek", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "achieve", returnType: CAPPluginReturnPromise)
    ]
    private let file = "balou"
    private let board = "balou.longestflight.week"   // the id of the leaderboard in App Store Connect: a recurring one that starts again every Monday at 0:00 UTC
    private var started = false
    private var answered = false
    private var waiting: [CAPPluginCall] = []

    // Who is signed in. The first call starts the sign-in. iOS shows its own page for it when that is needed.
    @objc func signIn(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.answered || GKLocalPlayer.local.isAuthenticated { return call.resolve(self.player()) }
            self.waiting.append(call)
            if self.started { return }
            self.started = true
            GKLocalPlayer.local.authenticateHandler = { [weak self] page, _ in
                DispatchQueue.main.async {
                    guard let self = self else { return }
                    if let page = page {
                        self.bridge?.viewController?.present(page, animated: true)
                        return
                    }
                    // Also called later, when the player signs in or out in the settings of the phone.
                    self.answered = true
                    self.waiting.forEach { $0.resolve(self.player()) }
                    self.waiting = []
                    self.notifyListeners("player", data: self.player())
                }
            }
        }
    }

    private func player() -> [String: Any] {
        let p = GKLocalPlayer.local
        return p.isAuthenticated ? ["signedIn": true, "id": p.gamePlayerID, "name": p.displayName] : ["signedIn": false]
    }

    // All copies of the save. There is more than one when two devices saved without seeing each other.
    @objc func load(_ call: CAPPluginCall) {
        fetch { games, error in
            if let error = error { return call.reject(error.localizedDescription) }
            let group = DispatchGroup()
            var saves: [[String: Any]] = []
            var failed: Error?
            for game in games {
                group.enter()
                game.loadData { data, error in
                    DispatchQueue.main.async {
                        if let data = data, let text = String(data: data, encoding: .utf8) {
                            saves.append(["data": text, "device": game.deviceName ?? ""])
                        } else {
                            failed = error ?? failed
                        }
                        group.leave()
                    }
                }
            }
            group.notify(queue: .main) {
                if let failed = failed { return call.reject(failed.localizedDescription) }
                call.resolve(["saves": saves])
            }
        }
    }

    // Writes the save. With resolve, it also takes the place of every other copy.
    @objc func save(_ call: CAPPluginCall) {
        guard let text = call.getString("data"), let data = text.data(using: .utf8) else { return call.reject("No save") }
        let resolve = call.getBool("resolve") ?? false
        DispatchQueue.main.async {
            // iOS gives a few extra seconds, so that the save also arrives when the game was just closed.
            var task = UIBackgroundTaskIdentifier.invalid
            let end = {
                if task != .invalid { UIApplication.shared.endBackgroundTask(task) }
                task = .invalid
            }
            task = UIApplication.shared.beginBackgroundTask(expirationHandler: { end() })
            let done: (Error?) -> Void = { error in
                DispatchQueue.main.async {
                    if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
                    end()
                }
            }
            GKLocalPlayer.local.saveGameData(data, withName: self.file) { _, error in
                if error != nil || !resolve { return done(error) }
                self.fetch { games, error in
                    if error != nil || games.count < 2 { return done(error) }
                    GKLocalPlayer.local.resolveConflictingSavedGames(games, with: data) { _, error in done(error) }
                }
            }
        }
    }

    private func fetch(_ then: @escaping ([GKSavedGame], Error?) -> Void) {
        GKLocalPlayer.local.fetchSavedGames { games, error in
            DispatchQueue.main.async { then((games ?? []).filter { $0.name == self.file }, error) }
        }
    }

    // Puts his best flight on the leaderboard of this week. Game Center only keeps the highest one.
    @objc func score(_ call: CAPPluginCall) {
        guard let gates = call.getInt("gates"), gates > 0 else { return call.reject("No score") }
        guard GKLocalPlayer.local.isAuthenticated else { return call.reject("Not signed in") }
        GKLeaderboard.submitScore(gates, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [board]) { error in
            if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
        }
    }

    // The best flyers of this week, and the place of this player.
    @objc func ranking(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated else { return call.reject("Not signed in") }
        let count = min(max(call.getInt("count") ?? 10, 1), 100)
        GKLeaderboard.loadLeaderboards(IDs: [board]) { boards, error in
            guard let found = boards?.first else { return call.reject(error?.localizedDescription ?? "No leaderboard") }
            found.loadEntries(for: .global, timeScope: .allTime, range: NSRange(location: 1, length: count)) { mine, entries, _, error in
                if let error = error { return call.reject(error.localizedDescription) }
                let me = GKLocalPlayer.local.gamePlayerID
                let row: (GKLeaderboard.Entry) -> [String: Any] = {
                    ["rank": $0.rank, "name": $0.player.displayName, "gates": $0.score, "me": $0.player.gamePlayerID == me]
                }
                var answer: [String: Any] = ["list": (entries ?? []).map(row)]
                if let mine = mine { answer["me"] = row(mine) }
                call.resolve(answer)
            }
        }
    }

    // The place this player had when last week ended. Empty when there was no flight.
    @objc func lastweek(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated else { return call.reject("Not signed in") }
        GKLeaderboard.loadLeaderboards(IDs: [board]) { boards, error in
            guard let found = boards?.first else { return call.reject(error?.localizedDescription ?? "No leaderboard") }
            found.loadPreviousOccurrence { last, error in
                if let error = error { return call.reject(error.localizedDescription) }
                guard let last = last, let start = last.startDate else { return call.resolve() }
                last.loadEntries(for: .global, timeScope: .allTime, range: NSRange(location: 1, length: 1)) { mine, _, _, error in
                    if let error = error { return call.reject(error.localizedDescription) }
                    guard let mine = mine else { return call.resolve() }
                    call.resolve(["rank": mine.rank, "gates": mine.score, "start": start.timeIntervalSince1970 * 1000])
                }
            }
        }
    }

    // Marks achievements as reached. The game shows its own message, so Game Center stays quiet.
    @objc func achieve(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated else { return call.reject("Not signed in") }
        let list = (call.getArray("ids") ?? []).compactMap { $0 as? String }.map { id -> GKAchievement in
            let one = GKAchievement(identifier: id)
            one.percentComplete = 100
            one.showsCompletionBanner = false
            return one
        }
        GKAchievement.report(list) { error in
            if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
        }
    }
}
