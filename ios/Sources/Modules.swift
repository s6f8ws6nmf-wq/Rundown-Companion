import SwiftUI

/// Hlavná obrazovka: štyri záložky – Scenáre, Prezentácie, Dispozície, Harmonogram.
struct RootView: View {
    @StateObject private var lib: LibStore
    init(dav: Dav) { _lib = StateObject(wrappedValue: LibStore(dav: dav)) }
    var body: some View {
        TabView {
            ScenTab().tabItem { Label("Scenáre", systemImage: "film") }
            PresTab().tabItem { Label("Prezentácie", systemImage: "photo") }
            DispoTab().tabItem { Label("Dispozície", systemImage: "arrow.triangle.turn.up.right.diamond") }
            PlanTab().tabItem { Label("Harmonogram", systemImage: "calendar") }
        }
        .environmentObject(lib)
        .task { await lib.start() }
    }
}

/// Lišta hore: nastavenia (výber knižnice je v záhlaví zoznamu, aby bolo vždy vidno, ktorá je otvorená).
struct LibToolbar: ToolbarContent {
    @ObservedObject var lib: LibStore
    @Binding var settings: Bool
    var body: some ToolbarContent {
        ToolbarItem(placement: .navigationBarTrailing) {
            Button { settings = true } label: { Image(systemName: "slider.horizontal.3") }
        }
    }
}

/// Otvorená knižnica – veľký názov, ťuknutím sa prepne.
struct LibBanner: View {
    @ObservedObject var lib: LibStore
    var body: some View {
        Menu {
            ForEach(lib.libs) { l in
                Button { Task { await lib.select(l) } } label: {
                    if lib.lib?.id == l.id { Label(l.name, systemImage: "checkmark") } else { Text(l.name) }
                }
            }
        } label: {
            HStack(spacing: 12) {
                Image(systemName: "books.vertical").font(.title3).foregroundColor(.accentColor)
                VStack(alignment: .leading, spacing: 1) {
                    Text("Otvorená knižnica").font(.caption).foregroundColor(.secondary)
                    Text(lib.lib?.name ?? (lib.err.isEmpty ? "Načítavam…" : "—")).font(.headline).foregroundColor(.primary)
                }
                Spacer(minLength: 0)
                if lib.loading { ProgressView() } else { Image(systemName: "chevron.up.chevron.down").font(.footnote).foregroundColor(.secondary) }
            }
            .padding(.vertical, 4)
        }
    }
}

struct Empty: View {
    let text: String
    @EnvironmentObject var lib: LibStore
    var body: some View {
        VStack(spacing: 8) {
            if lib.loading { ProgressView() }
            Text(lib.loading ? "Načítavam…" : (lib.err.isEmpty ? text : lib.err)).foregroundColor(lib.err.isEmpty ? .secondary : .red).multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 20)
    }
}

struct ScenTab: View {
    @EnvironmentObject var lib: LibStore
    @State private var settings = false
    @State private var newOpen = false
    @State private var newName = ""
    var body: some View {
        NavigationStack {
            List {
                Section { LibBanner(lib: lib) }
                let scen = lib.docs("scen")
                if scen.isEmpty { Empty(text: "V tejto knižnici nie je scenár.") }
                ForEach(scen) { d in
                    NavigationLink { AutoPDF(dav: lib.dav, doc: d, prefer: "scen", extra: [], tools: AnyView(NavigationLink { ScenarioHub(dav: lib.dav, doc: d) } label: { Image(systemName: "square.and.pencil") })) { ScenarioLoader(dav: lib.dav, doc: d) } } label: { Label(d.title, systemImage: d.work ? "pencil.circle.fill" : "film") }
                }
            }
            .refreshable { await lib.reload() }
            .navigationTitle("Scenáre")
            .toolbar {
                LibToolbar(lib: lib, settings: $settings)
                ToolbarItem(placement: .navigationBarLeading) { Button { newOpen = true } label: { Image(systemName: "plus") } }
            }
            .sheet(isPresented: $settings) { SettingsView() }
            .alert("Nový scenár", isPresented: $newOpen) {
                TextField("Názov scenára", text: $newName)
                Button("Vytvoriť") { create() }
                Button("Zrušiť", role: .cancel) { newName = "" }
            } message: { Text("Scenár vznikne v otvorenej knižnici. Koncept, prezentáciu a generovanie cez Claude nájdete po otvorení pod ikonou úprav.") }
        }
    }

    private func create() {
        let name = newName.trimmingCharacters(in: .whitespacesAndNewlines)
        newName = ""
        guard !name.isEmpty, let l = lib.lib else { return }
        let safe = name.replacingOccurrences(of: "/", with: "-")
        if lib.docs.contains(where: { $0.title.lowercased() == safe.lowercased() }) { lib.err = "Scenár s týmto názvom už existuje."; return }
        Task {
            do {
                guard let text = RDJS.shared.call("rdNewScenario", [l.name, name]) else { throw rdError("Nový scenár sa nepodarilo vytvoriť. \(RDJS.shared.lastError)") }
                let folder = l.path + "/" + safe
                try await lib.dav.mkcol(folder)
                try await lib.dav.put(folder + "/" + safe + ".rundown", Data(text.utf8))
                await lib.reload()
            } catch { lib.err = error.localizedDescription }
        }
    }
}

struct PresTab: View {
    @EnvironmentObject var lib: LibStore
    @State private var settings = false
    /// PDF z priečinka CASTING, ktorých názov zodpovedá názvu prezentácie
    func castingFor(_ d: DocInfo) -> [DavItem] {
        let fold = { (s: String) in s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil) }
        let key = fold(d.title.components(separatedBy: " – ")[0].components(separatedBy: " - ")[0]).trimmingCharacters(in: .whitespaces)
        if key.isEmpty { return [] }
        return lib.castingPDFs.filter { fold($0.name).contains(key) }
    }
    var body: some View {
        NavigationStack {
            List {
                Section { LibBanner(lib: lib) }
                let pres = lib.docs("pres")
                if pres.isEmpty && lib.castingPDFs.isEmpty { Empty(text: "V tejto knižnici nie je prezentácia.") }
                ForEach(lib.castingPDFs) { f in
                    NavigationLink { PDFReader(dav: lib.dav, file: f) } label: { Label(f.name.replacingOccurrences(of: ".pdf", with: ""), systemImage: "doc.richtext") }
                }
                ForEach(pres) { d in
                    NavigationLink { AutoPDF(dav: lib.dav, doc: d, prefer: "pres", extra: castingFor(d)) { NoPDF(what: "Prezentácia") } } label: { Label(d.title, systemImage: "photo") }
                }
            }
            .refreshable { await lib.reload() }
            .navigationTitle("Prezentácie")
            .toolbar { LibToolbar(lib: lib, settings: $settings) }
            .sheet(isPresented: $settings) { SettingsView() }
        }
    }
}

struct DispoTab: View {
    @EnvironmentObject var lib: LibStore
    @State private var settings = false
    var body: some View {
        NavigationStack {
            List {
                Section { LibBanner(lib: lib) }
                let dispo = lib.docs("dispo")
                if dispo.isEmpty { Empty(text: "V tejto knižnici nie je dispozícia.") }
                ForEach(dispo) { d in
                    NavigationLink { AutoPDF(dav: lib.dav, doc: d, prefer: "dispo", extra: []) { NoPDF(what: "Dispozícia") } } label: { Label(d.title, systemImage: "arrow.triangle.turn.up.right.diamond") }
                }
            }
            .refreshable { await lib.reload() }
            .navigationTitle("Dispozície")
            .toolbar { LibToolbar(lib: lib, settings: $settings) }
            .sheet(isPresented: $settings) { SettingsView() }
        }
    }
}

struct PlanTab: View {
    @EnvironmentObject var lib: LibStore
    @State private var settings = false
    var body: some View {
        NavigationStack {
            List {
                Section { LibBanner(lib: lib) }
                let plans = lib.docs("plan")
                if plans.isEmpty { Empty(text: "V tejto knižnici nie je harmonogram.") }
                ForEach(plans) { d in
                    NavigationLink { PlanView(dav: lib.dav, doc: d) } label: { Label(d.title, systemImage: "calendar") }
                }
            }
            .refreshable { await lib.reload() }
            .navigationTitle("Harmonogram")
            .toolbar { LibToolbar(lib: lib, settings: $settings) }
            .sheet(isPresented: $settings) { SettingsView() }
        }
    }
}

struct SettingsView: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var lib: LibStore
    @Environment(\.dismiss) private var dismiss
    @State private var confirm = false
    var body: some View {
        NavigationStack {
            List {
                Section("Knižnica") {
                    ForEach(lib.libs) { l in
                        Button { Task { await lib.select(l) } } label: {
                            HStack { Text(l.name).foregroundColor(.primary); Spacer(minLength: 0); if lib.lib?.id == l.id { Image(systemName: "checkmark") } }
                        }
                    }
                    Button { Task { await lib.reload() } } label: { Label(lib.loading ? "Načítavam…" : "Obnoviť zoznam", systemImage: "arrow.clockwise") }
                }
                Section("Cloud") {
                    Text(store.dav?.server ?? "").font(.footnote).foregroundColor(.secondary)
                    Button("Odpárovať iPhone", role: .destructive) { confirm = true }
                }
                Section {
                    Text("Pokročilé úpravy sa robia v appke na Macu.").font(.footnote).foregroundColor(.secondary)
                    Text("Verzia " + (Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "")).font(.footnote).foregroundColor(.secondary)
                }
            }
            .navigationTitle("Nastavenia")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .navigationBarTrailing) { Button("Hotovo") { dismiss() } } }
            .confirmationDialog("Odpárovať iPhone od cloudu?", isPresented: $confirm, titleVisibility: .visible) {
                Button("Odpárovať", role: .destructive) { dismiss(); store.logout() }
                Button("Zrušiť", role: .cancel) {}
            }
        }
    }
}
