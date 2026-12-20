import SwiftUI

@main
struct RundownTVApp: App {
    @StateObject private var store = Store()
    var body: some Scene {
        WindowGroup {
            if let dav = store.dav {
                NavigationStack { LibrariesView(dav: dav) }
                    .environmentObject(store)
            } else {
                LoginView().environmentObject(store)
            }
        }
    }
}

/// Prihlásenie sa pamätá v zariadení (UserDefaults).
final class Store: ObservableObject {
    @Published var dav: Dav?
    init() {
        let d = UserDefaults.standard
        if let s = d.string(forKey: "server"), let u = d.string(forKey: "user"), let p = d.string(forKey: "pass"), !s.isEmpty, !u.isEmpty {
            dav = Dav(server: s, user: u, password: p)
        }
    }
    func login(server: String, user: String, pass: String) {
        let d = UserDefaults.standard
        d.set(server, forKey: "server"); d.set(user, forKey: "user"); d.set(pass, forKey: "pass")
        dav = Dav(server: server, user: user, password: pass)
    }
    func logout() {
        let d = UserDefaults.standard
        for k in ["server", "user", "pass"] { d.removeObject(forKey: k) }
        dav = nil
    }
}

struct LoginView: View {
    @EnvironmentObject var store: Store
    @StateObject private var pair = PairServer()
    @State private var manual = false
    @State private var server = ""
    @State private var user = ""
    @State private var pass = ""
    @State private var err = ""
    @State private var busy = false
    var body: some View {
        Group {
            if manual { manualForm } else { qrForm }
        }
        .padding(60)
        .onAppear { pair.onPair = { s, u, k in store.login(server: s, user: u, pass: k) }; pair.start() }
        .onDisappear { pair.stop() }
    }

    var qrForm: some View {
        HStack(spacing: 80) {
            Group {
                if let q = pair.qr {
                    Image(uiImage: q).interpolation(.none).resizable().scaledToFit().padding(24).background(Color.white).cornerRadius(24)
                } else { ProgressView() }
            }
            .frame(width: 520, height: 520)
            VStack(alignment: .leading, spacing: 24) {
                Text("Rundown Companion").font(.largeTitle.bold())
                Text("1. Na iPhone alebo iPade musíte mať Rundown Companion prihlásený do cloudu.").font(.title3)
                Text("2. Naskenujte QR kód fotoaparátom iPhonu a potvrďte „Prepojiť“.").font(.title3)
                Text("3. Apple TV dostane rovnaké prihlásenie ako telefón.").font(.title3)
                Text("iPhone aj Apple TV musia byť v rovnakej Wi‑Fi sieti.").font(.callout).foregroundColor(.secondary)
                if !pair.address.isEmpty {
                    Text("Ak QR kód nejde: v iPhone appke Nastavenia › Súbory a cloud › Apple TV zadajte").font(.callout).foregroundColor(.secondary)
                    Text("Adresa: \(pair.address)   Kód: \(pair.code)").font(.title3.monospacedDigit())
                }
                Button("Prihlásiť ručne") { manual = true }
            }
        }
    }

    var manualForm: some View {
        VStack(spacing: 30) {
            Text("Prihlásenie do cloudu").font(.largeTitle.bold())
            Text("Použite server Nextcloudu, meno a heslo aplikácie.").font(.callout).foregroundColor(.secondary)
            TextField("Server, napr. cloud.priklad.sk", text: $server).textContentType(.URL)
            TextField("Používateľ", text: $user)
            SecureField("Heslo aplikácie", text: $pass)
            if !err.isEmpty { Text(err).foregroundColor(.red) }
            HStack(spacing: 40) {
                Button(busy ? "Overujem…" : "Prihlásiť") { Task { await go() } }
                    .disabled(busy || server.isEmpty || user.isEmpty || pass.isEmpty)
                Button("Späť na QR kód") { manual = false }
            }
        }
        .frame(maxWidth: 900)
    }

    func go() async {
        busy = true; err = ""
        let dav = Dav(server: server, user: user, password: pass)
        do {
            _ = try await dav.list(dav.root)
            store.login(server: server, user: user, pass: pass)
        } catch { err = error.localizedDescription }
        busy = false
    }
}

struct Loading<T, Content: View>: View {
    let load: () async throws -> T
    @ViewBuilder let content: (T) -> Content
    @State private var value: T?
    @State private var err = ""
    var body: some View {
        Group {
            if let v = value { content(v) }
            else if !err.isEmpty { Text(err).foregroundColor(.red).padding() }
            else { ProgressView("Načítavam…") }
        }
        .task {
            do { value = try await load() } catch { err = error.localizedDescription }
        }
    }
}

struct LibrariesView: View {
    let dav: Dav
    @EnvironmentObject var store: Store
    var body: some View {
        Loading(load: { try await dav.list(dav.root + "/01 LIBRARY").filter { $0.isDir } }) { libs in
            List {
                ForEach(libs) { l in
                    NavigationLink(l.name) { LibraryView(dav: dav, lib: l) }
                }
                Button("Odhlásiť") { store.logout() }
            }
        }
        .navigationTitle("Knižnice")
    }
}

struct LibraryView: View {
    let dav: Dav
    let lib: DavItem
    var body: some View {
        Loading(load: { try await dav.list(lib.path) }) { items in
            let scen = items.filter { $0.isDir && $0.name != "ARCHIVE" && $0.name != "CASTING" }
            let arc = items.first { $0.isDir && $0.name == "ARCHIVE" }
            let cast = items.first { $0.isDir && $0.name == "CASTING" }
            List {
                Section("Scenáre") {
                    ForEach(scen) { s in NavigationLink(s.name) { ScenarioView(dav: dav, folder: s) } }
                }
                if let c = cast {
                    Section("Prezentácie") {
                        Loading(load: { try await dav.list(c.path).filter { $0.name.lowercased().hasSuffix(".pdf") } }) { pdfs in
                            ForEach(pdfs) { f in NavigationLink(f.name) { PDFReader(dav: dav, file: f) } }
                        }
                    }
                }
                if let a = arc {
                    Section("Archív") {
                        Loading(load: { try await dav.list(a.path).filter { $0.isDir } }) { old in
                            ForEach(old) { s in NavigationLink(s.name) { ScenarioView(dav: dav, folder: s) } }
                        }
                    }
                }
            }
        }
        .navigationTitle(lib.name)
    }
}
