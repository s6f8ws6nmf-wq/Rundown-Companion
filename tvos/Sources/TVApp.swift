import SwiftUI

// Rundown pre Apple TV: iba zobrazovanie (scenáre, prezentácie, dispozície, kalendár). Nič sa nemení ani nezapisuje.
@main
struct RundownTVApp: App {
    @StateObject private var store = Store()
    var body: some Scene {
        WindowGroup {
            Group {
                if let dav = store.dav { TVRoot(dav: dav).id(dav.user + dav.server) }
                else { TVLogin() }
            }
            .environmentObject(store)
        }
    }
}

struct TVLogin: View {
    @EnvironmentObject var store: Store
    @State private var server = ""
    @State private var user = ""
    @State private var pass = ""
    @State private var busy = false
    @State private var err = ""

    var body: some View {
        VStack(spacing: 28) {
            Text("Rundown").font(.largeTitle.bold())
            Text("Prihláste sa do cloudu. Text môžete písať aj z iPhonu – telefón ponúkne klávesnicu sám.").foregroundStyle(.secondary).multilineTextAlignment(.center)
            TextField("Server, napr. cloud.priklad.sk", text: $server).textContentType(.URL).autocorrectionDisabled().textInputAutocapitalization(.never)
            TextField("Používateľ", text: $user).textContentType(.username).autocorrectionDisabled().textInputAutocapitalization(.never)
            SecureField("Heslo aplikácie", text: $pass).textContentType(.password)
            Button(busy ? "Overujem…" : "Prihlásiť") { Task { await login() } }.disabled(busy || server.isEmpty || user.isEmpty || pass.isEmpty)
            if !err.isEmpty { Text(err).foregroundStyle(.red) }
        }
        .frame(maxWidth: 900)
        #if targetEnvironment(simulator)          // iba pre snímky obrazovky v simulátore
        .task {
            let d = UserDefaults.standard
            if let s = d.string(forKey: "shotServer") { server = s; user = "test"; pass = "pw"; await login() }
        }
        #endif
    }

    private func login() async {
        busy = true; err = ""
        do {
            let dav = Dav(server: server, user: user, password: pass)
            _ = try await dav.list(dav.root)
            store.login(server: server, user: user, key: pass)
        } catch { err = error.localizedDescription }
        busy = false
    }
}

struct TVRoot: View {
    let dav: Dav
    @StateObject private var lib: LibStore
    @Environment(\.scenePhase) private var phase
    @State private var tab = 0
    init(dav: Dav) { self.dav = dav; _lib = StateObject(wrappedValue: LibStore(dav: dav)) }

    var body: some View {
        TabView(selection: $tab) {
            TVLibrary().tabItem { Label("Knižnica", systemImage: "books.vertical") }.tag(0)
            TVPlan().tabItem { Label("Kalendár", systemImage: "calendar") }.tag(1)
            TVSettings().tabItem { Label("Nastavenia", systemImage: "gearshape") }.tag(2)
        }
        .environmentObject(lib)
        .task {
            await lib.start()
            #if targetEnvironment(simulator)
            if UserDefaults.standard.string(forKey: "shot") == "plan" { tab = 1 }
            #endif
        }
        .onChange(of: phase) { _, p in if p == .active { Task { await lib.wake() } } }
    }
}

struct TVSettings: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var lib: LibStore
    var body: some View {
        List {
            Section("Knižnica") {
                ForEach(lib.libs) { l in
                    Button { Task { await lib.select(l) } } label: {
                        HStack { Text(l.name); Spacer(); if l.path == lib.lib?.path { Image(systemName: "checkmark") } }
                    }
                }
                Button("Obnoviť z cloudu") { Task { await lib.reload() } }
            }
            Section("Účet") {
                Text("\(lib.dav.user) · \(lib.dav.server)")
                Button("Odhlásiť", role: .destructive) { store.logout() }
            }
            Section("Appka") { Text("Verzia \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "")") }
        }
        .frame(maxWidth: 1200)
    }
}
