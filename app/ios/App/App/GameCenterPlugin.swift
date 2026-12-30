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
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise)
    ]
    private let file = "balou"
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
}
