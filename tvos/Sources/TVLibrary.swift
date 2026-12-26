import SwiftUI

struct TVLibrary: View {
    @EnvironmentObject var lib: LibStore
    @State private var kind = "scen"
    @State private var path: [DocInfo] = []

    private var docs: [DocInfo] {
        lib.docs(kind).filter { $0.file != nil && !(kind == "scen" && ($0.concept == true || $0.state == "KONCEPT")) }          // koncepty sa na TV neukazujú
            .sorted { ($0.rank, $1.title) > ($1.rank, $0.title) }
    }

    var body: some View {
        NavigationStack(path: $path) {
            ScrollView {
                VStack(spacing: 30) {
                    HStack(spacing: 24) {
                        ForEach([("scen", "Scenáre"), ("pres", "Prezentácie"), ("dispo", "Dispozície")], id: \.0) { k, n in
                            Button { kind = k } label: { Text(n).font(.headline).opacity(kind == k ? 1 : 0.55).padding(.horizontal, 34).padding(.vertical, 16) }
                                .buttonStyle(TVGlassCard(radius: 40))
                        }
                    }
                    Text((lib.lib?.name ?? "") + (lib.offline ? " · bez spojenia, uložený stav" : "")).font(.caption).foregroundStyle(.secondary)
                    if !lib.err.isEmpty { Text(lib.err).foregroundStyle(.red) }
                    if docs.isEmpty { Text(lib.loading ? "Načítavam…" : "Nič tu nie je.").foregroundStyle(.secondary) }
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 40), count: 4), spacing: 40) {
                        ForEach(docs) { d in
                            NavigationLink(value: d) { card(d) }.buttonStyle(TVGlassCard())
                        }
                    }
                }
                .padding(50)
            }
            .navigationDestination(for: DocInfo.self) { TVDocScreen(dav: lib.dav, doc: $0) }
        }
        #if targetEnvironment(simulator)
        .task {
            let shot = UserDefaults.standard.string(forKey: "shot") ?? ""
            let want = ["scen": "scen", "block": "scen", "pres": "pres", "dispo": "dispo"][shot]
            guard let k = want else { return }
            for _ in 0..<60 {
                if let d = lib.docs(k).first(where: { $0.title.hasPrefix("Penzión Vzor") }) { kind = k; path = [d]; return }
                try? await Task.sleep(nanoseconds: 1_000_000_000)
            }
        }
        #endif
    }

    private func card(_ d: DocInfo) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Image(systemName: d.kind == "pres" ? "rectangle.on.rectangle" : d.kind == "dispo" ? "list.bullet.rectangle" : "film").font(.title2)
                Spacer()
                if d.work { Image(systemName: "pin.fill") }
            }
            Spacer(minLength: 0)
            Text(d.title).font(.headline).lineLimit(2)
            Text([d.ep, d.state ?? ""].filter { !$0.isEmpty }.joined(separator: " · ")).font(.caption).foregroundStyle(.secondary)
        }
        .padding(30)
        .frame(maxWidth: .infinity, minHeight: 220, alignment: .leading)
    }
}
