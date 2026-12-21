import SwiftUI

@main
struct RundownApp: App {
    @StateObject private var store = Store()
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
        }
    }
}
