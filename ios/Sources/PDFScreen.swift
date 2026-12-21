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
            do { data = try await dav.get(file.path) } catch { err = error.localizedDescription }
        }
    }
}

struct PDFKitView: UIViewRepresentable {
    let data: Data
    func makeUIView(context: Context) -> PDFView {
        let v = PDFView()
        v.autoScales = true
        v.displayMode = .singlePageContinuous
        v.displayDirection = .vertical
        v.document = PDFDocument(data: data)
        return v
    }
    func updateUIView(_ v: PDFView, context: Context) {}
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
                if pdfs.isEmpty { Text("Dokument zatiaľ nemá exportované PDF. Uložte ho v appke na Macu.").foregroundColor(.secondary) }
                ForEach(pdfs) { f in
                    NavigationLink { PDFReader(dav: dav, file: f) } label: { Label(f.name.replacingOccurrences(of: ".pdf", with: ""), systemImage: "doc.richtext") }
                }
            }
        }
        .navigationTitle(doc.title)
        .navigationBarTitleDisplayMode(.inline)
    }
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

    private func start() async {
        if data != nil || none { return }
        do {
            let items = try await dav.list(doc.folder.path)
            var all = items.filter { isPDF($0) }
            if let e = items.first(where: { $0.isDir && $0.name.uppercased() == "EXPORT" }) {
                let inner = (try? await dav.list(e.path)) ?? []
                all += inner.filter { isPDF($0) }
            }
            all += extra
            pdfs = pick(all)
            if let f = pdfs.first { await open(f) } else { none = true }
        } catch { err = error.localizedDescription }
    }

    private func open(_ f: DavItem) async {
        sel = f; data = nil; err = ""
        do { data = try await dav.get(f.path) } catch { err = error.localizedDescription }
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
