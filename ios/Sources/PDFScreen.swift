import SwiftUI
import PDFKit

/// PDF z cloudu (dispozícia, prezentácia) – priblíženie štipnutím, listovanie posúvaním.
struct PDFReader: View {
    let dav: Dav
    let file: DavItem
    @State private var data: Data?
    @State private var err = ""
    var body: some View {
        Group {
            if let d = data { PDFKitView(data: d).ignoresSafeArea(edges: .bottom) }
            else if !err.isEmpty { Text(err).foregroundColor(.red).padding() }
            else { ProgressView("Sťahujem…") }
        }
        .navigationTitle(file.name.replacingOccurrences(of: ".pdf", with: ""))
        .navigationBarTitleDisplayMode(.inline)
        .task {
            if data == nil { data = dav.cached(file.path) }
            do { data = try await dav.get(file) } catch { if data == nil { err = error.localizedDescription } }
        }
    }
}

struct PDFKitView: UIViewRepresentable {
    let data: Data
    func makeUIView(context: Context) -> PDFView {
        let v = PDFView()
        v.autoScales = true
        v.backgroundColor = .clear          // okolo strán presvitá sklenený podklad
        v.displayMode = .singlePageContinuous
        v.displayDirection = .vertical
        v.document = PDFDocument(data: data)
        context.coordinator.data = data
        return v
    }
    /// Novšia verzia z cloudu sa vymení na mieste (ostane rovnaká strana).
    func updateUIView(_ v: PDFView, context: Context) {
        if context.coordinator.data == data { return }
        context.coordinator.data = data
        let n = v.currentPage.flatMap { v.document?.index(for: $0) } ?? 0
        guard let doc = PDFDocument(data: data) else { return }
        v.document = doc
        if n > 0, let p = doc.page(at: min(n, doc.pageCount - 1)) { v.go(to: p) }
    }
    func makeCoordinator() -> Box { Box() }
    final class Box { var data = Data() }
}

/// Dokument sa otvorí rovno ako PDF (najnovší export). Ak je PDF viac, v lište je výber. Bez PDF sa ukáže náhradné zobrazenie.
struct AutoPDF<Fallback: View>: View {
    let dav: Dav
    let doc: DocInfo
    let prefer: String            // scen | pres | dispo
    let extra: [DavItem]          // ďalšie PDF (napr. prezentácie z priečinka CASTING)
    var tools: AnyView? = nil     // tlačidlo nástrojov v lište (úpravy scenára)
    @ViewBuilder let fallback: () -> Fallback
    @State private var pdfs: [DavItem] = []
    @State private var sel: DavItem?
    @State private var data: Data?
    @State private var none = false
    @State private var checked = false
    @State private var err = ""

    var body: some View {
        Group {
            if let d = data { PDFKitView(data: d).ignoresSafeArea(edges: .bottom) }
            else if none { fallback() }
            else if !err.isEmpty { Text(err).foregroundColor(.red).padding() }
            else { ProgressView("Sťahujem…") }
        }
        .navigationTitle(doc.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) { tools ?? AnyView(EmptyView()) }
            if pdfs.count > 1 {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Menu {
                        ForEach(pdfs) { f in
                            Button { Task { await open(f) } } label: {
                                if f.id == sel?.id { Label(f.name.replacingOccurrences(of: ".pdf", with: ""), systemImage: "checkmark") }
                                else { Text(f.name.replacingOccurrences(of: ".pdf", with: "")) }
                            }
                        }
                    } label: { Image(systemName: "doc.on.doc") }
                }
            }
        }
        .task { await start() }
    }

    private func isPDF(_ i: DavItem) -> Bool { !i.isDir && i.name.lowercased().hasSuffix(".pdf") }

    private func pick(_ items: [DavItem]) -> [DavItem] {
        var c = items
        if prefer == "dispo" { let d = c.filter { $0.name.lowercased().contains("dispoz") }; if !d.isEmpty { c = d } }
        else if prefer == "scen" { let d = c.filter { !$0.name.lowercased().contains("dispoz") }; if !d.isEmpty { c = d } }
        return c.sorted { a, b in
            if let x = a.modified, let y = b.modified, x != y { return x > y }
            return a.name > b.name
        }
    }

    /// PDF dokumentu: priečinok dokumentu a jeho EXPORT. Bez `list` = naposledy uložený zoznam.
    private func local() -> [DavItem] {
        guard let items = dav.listCached(doc.folder.path) else { return [] }
        var all = items.filter { isPDF($0) }
        if let e = items.first(where: { $0.isDir && $0.name.uppercased() == "EXPORT" }) { all += (dav.listCached(e.path) ?? []).filter { isPDF($0) } }
        return pick(all + extra)
    }

    private func start() async {
        if checked { return }
        if data == nil {                                  // hneď ukáž, čo je v telefóne
            pdfs = local()
            if let f = pdfs.first(where: { dav.cached($0.path) != nil }) { sel = f; data = dav.cached(f.path) }
        }
        do {
            let items = try await dav.list(doc.folder.path)
            var all = items.filter { isPDF($0) }
            if let e = items.first(where: { $0.isDir && $0.name.uppercased() == "EXPORT" }) {
                all += try await dav.list(e.path).filter { isPDF($0) }
            }
            pdfs = pick(all + extra)
            checked = true
            if let f = pdfs.first { await open(f) } else { data = nil; none = true }
        } catch { if data == nil { err = error.localizedDescription } }
    }

    private func open(_ f: DavItem) async {
        if sel?.id != f.id || data == nil { data = dav.cached(f.path) }
        sel = f; err = ""
        do {
            let d = try await dav.get(f)
            if sel?.id == f.id { data = d }
        } catch { if sel?.id == f.id, data == nil { err = error.localizedDescription } }
    }
}

/// Náhradný text, keď dokument ešte nemá exportované PDF.
struct NoPDF: View {
    let what: String
    var body: some View {
        VStack(spacing: 10) {
            Image(systemName: "doc.richtext").font(.largeTitle).foregroundColor(.secondary)
            Text("\(what) zatiaľ nemá exportované PDF.").font(.headline).multilineTextAlignment(.center)
            Text("Uložte ho v appke na Macu – PDF sa objaví tu samo.").font(.callout).foregroundColor(.secondary).multilineTextAlignment(.center)
        }
        .padding(30).frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
