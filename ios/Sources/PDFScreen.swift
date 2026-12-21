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
