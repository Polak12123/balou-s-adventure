import Capacitor
import UIKit

// The page with the game in it, with the part that talks to Game Center.
class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(GameCenterPlugin())
    }
}
