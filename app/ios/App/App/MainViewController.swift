import Capacitor
import UIKit

// The page with the game in it, with the part that talks to Game Center.
class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        // A free Apple account can't use Game Center, so the .ipa for Sideloadly is built with SIDELOAD and leaves it out.
        #if !SIDELOAD
        bridge?.registerPluginInstance(GameCenterPlugin())
        #endif
    }
}
