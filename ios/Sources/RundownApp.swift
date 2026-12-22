import SwiftUI
import UIKit

@main
struct RundownApp: App {
    @StateObject private var store = Store()
    @AppStorage("theme") private var theme = "auto"
    init() { GlassLook.bars() }
    var body: some Scene {
        WindowGroup {
            Group {
                if let dav = store.dav {
                    RootView(dav: dav).id(dav.user + dav.server)
                } else {
                    PairView()
                }
            }
            .environmentObject(store)
            .onAppear { Theme.apply(theme) }
            .onChange(of: theme) { Theme.apply($0) }
        }
    }
}

/// Vzhľad: podľa systému (predvolené), svetlý alebo tmavý.
enum Theme {
    @MainActor static func apply(_ t: String) {
        let s: UIUserInterfaceStyle = t == "light" ? .light : t == "dark" ? .dark : .unspecified
        for scene in UIApplication.shared.connectedScenes { for w in (scene as? UIWindowScene)?.windows ?? [] { w.overrideUserInterfaceStyle = s } }
    }
}
