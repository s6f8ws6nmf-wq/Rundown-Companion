import SwiftUI

/// Hlavná obrazovka: lišta modulov hore (Harmonogram, Casting, Scenár, Produkcia), každý modul má vlastný zoznam dokumentov knižnice.
struct RootView: View {
    @StateObject private var lib: LibStore
    @AppStorage("tvTab") private var tab = 2
    init(dav: Dav) { _lib = StateObject(wrappedValue: LibStore(dav: dav)) }
    var body: some View {
        TabView(selection: $tab) {
            PreTab().tabItem { Label("Harmonogram", systemImage: "calendar") }.tag(0)
            CastTab().tabItem { Label("Casting", systemImage: "person.crop.rectangle.stack") }.tag(1)
            ScenTab().tabItem { Label("Scenár", systemImage: "film") }.tag(2)
            ProdTab().tabItem { Label("Produkcia", systemImage: "road.lanes") }.tag(3)
        }
        .environmentObject(lib)
        .task { await lib.start() }
    }
}

/// Výber knižnice, obnovenie a odhlásenie – hore v každom module.
struct LibBar: View {
    @EnvironmentObject var lib: LibStore
    @EnvironmentObject var store: Store
    var body: some View {
        Section {
            NavigationLink { LibPicker() } label: {
                Label("Knižnica: " + (lib.lib?.name ?? "—"), systemImage: "books.vertical")
            }
            Button { Task { await lib.reload() } } label: { Label(lib.loading ? "Načítavam…" : "Obnoviť zoznam", systemImage: "arrow.clockwise") }
            if !lib.err.isEmpty { Text(lib.err).foregroundColor(.red) }
        }
    }
}

struct LibPicker: View {
    @EnvironmentObject var lib: LibStore
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        List {
            ForEach(lib.libs) { l in
                Button { Task { await lib.select(l); dismiss() } } label: {
                    HStack { Text(l.name); Spacer(minLength: 0); if lib.lib?.id == l.id { Image(systemName: "checkmark") } }
                }
            }
            Section { Button("Odhlásiť z cloudu", role: .destructive) { store.logout() } }
        }
        .navigationTitle("Knižnica")
    }
}

struct Empty: View {
    let text: String
    @EnvironmentObject var lib: LibStore
    var body: some View { Text(lib.loading ? "Načítavam…" : text).foregroundColor(.secondary) }
}

struct PreTab: View {
    @EnvironmentObject var lib: LibStore
    var body: some View {
        NavigationStack {
            List {
                LibBar()
                Section("Harmonogramy") {
                    let plans = lib.docs("plan")
                    if plans.isEmpty { Empty(text: "V tejto knižnici nie je harmonogram.") }
                    ForEach(plans) { d in NavigationLink(d.title) { PlanView(dav: lib.dav, doc: d) } }
                }
            }
            .navigationTitle("Harmonogram")
        }
    }
}

struct CastTab: View {
    @EnvironmentObject var lib: LibStore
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
                LibBar()
                Section("Prezentácie") {
                    let pres = lib.docs("pres")
                    if pres.isEmpty && lib.castingPDFs.isEmpty { Empty(text: "V tejto knižnici nie je prezentácia.") }
                    ForEach(lib.castingPDFs) { f in NavigationLink(f.name.replacingOccurrences(of: ".pdf", with: "")) { PDFReader(dav: lib.dav, file: f) } }
                    ForEach(pres) { d in NavigationLink(d.title) { AutoPDF(dav: lib.dav, doc: d, prefer: "pres", extra: castingFor(d)) { NoPDF(what: "Prezentácia") } } }
                }
                Section("Postavy") {
                    let scen = lib.docs("scen")
                    if scen.isEmpty { Empty(text: "V tejto knižnici nie je scenár.") }
                    ForEach(scen) { d in NavigationLink(d.title) { PeopleLoader(dav: lib.dav, doc: d) } }
                }
            }
            .navigationTitle("Casting")
        }
    }
}

struct ScenTab: View {
    @EnvironmentObject var lib: LibStore
    var body: some View {
        NavigationStack {
            List {
                LibBar()
                Section("Scenáre") {
                    let scen = lib.docs("scen")
                    if scen.isEmpty { Empty(text: "V tejto knižnici nie je scenár.") }
                    ForEach(scen) { d in NavigationLink(d.title) { AutoPDF(dav: lib.dav, doc: d, prefer: "scen", extra: []) { ScenarioLoader(dav: lib.dav, doc: d) } } }
                }
            }
            .navigationTitle("Scenár")
        }
    }
}

struct ProdTab: View {
    @EnvironmentObject var lib: LibStore
    var body: some View {
        NavigationStack {
            List {
                LibBar()
                Section("Dispozície") {
                    let dispo = lib.docs("dispo")
                    if dispo.isEmpty { Empty(text: "V tejto knižnici nie je dispozícia.") }
                    ForEach(dispo) { d in NavigationLink(d.title) { AutoPDF(dav: lib.dav, doc: d, prefer: "dispo", extra: []) { NoPDF(what: "Dispozícia") } } }
                }
                Section("Výpisy a produkčné poznámky") {
                    let scen = lib.docs("scen")
                    if scen.isEmpty { Empty(text: "V tejto knižnici nie je scenár.") }
                    ForEach(scen) { d in NavigationLink(d.title) { ListsLoader(dav: lib.dav, doc: d) } }
                }
            }
            .navigationTitle("Produkcia")
        }
    }
}

/// PDF súbory dokumentu (priečinok EXPORT alebo priamo v priečinku dokumentu).
struct DocPDFs: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        Loading(load: { () async throws -> [DavItem] in
            let items = try await dav.list(doc.folder.path)
            var pdfs = items.filter { !$0.isDir && $0.name.lowercased().hasSuffix(".pdf") }
            if let e = items.first(where: { $0.isDir && $0.name.uppercased() == "EXPORT" }) {
                pdfs += (try? await dav.list(e.path).filter { !$0.isDir && $0.name.lowercased().hasSuffix(".pdf") }) ?? []
            }
            return pdfs
        }) { pdfs in
            List {
                if pdfs.isEmpty { Text("Dokument zatiaľ nemá exportované PDF. Uložte ho v appke na Macu (PDF dispozícií sa ukladá automaticky).").foregroundColor(.secondary) }
                ForEach(pdfs) { f in NavigationLink(f.name.replacingOccurrences(of: ".pdf", with: "")) { PDFReader(dav: dav, file: f) } }
            }
        }
        .navigationTitle(doc.title)
    }
}

struct PeopleLoader: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        Loading(load: { () async throws -> Scenario in
            guard let f = doc.file, let sc = parseScenario(try await dav.get(f.path)) else { throw DavError.parse }
            return sc
        }) { sc in
            if sc.people.isEmpty { Text("Scenár nemá postavy.").foregroundColor(.secondary) } else { PeopleView(people: sc.people) }
        }
    }
}

struct ListsLoader: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        Loading(load: { () async throws -> Scenario in
            guard let f = doc.file, let sc = parseScenario(try await dav.get(f.path)) else { throw DavError.parse }
            return sc
        }) { sc in ListsView(sc: sc) }
    }
}
