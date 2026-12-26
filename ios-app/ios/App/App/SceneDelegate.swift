import UIKit
import AppShortcutsPlugin

// SwiftUI owns the window (do not add scene(_:openURLContexts:) here, it would steal URLs from App.swift).
// Home screen quick actions are delivered here and passed on to the plugin.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        if let item = connectionOptions.shortcutItem {
            AppShortcutsPlugin.handleShortcutItem(item)
        }
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        AppShortcutsPlugin.handleShortcutItem(shortcutItem)
        completionHandler(true)
    }
}
