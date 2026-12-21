import SwiftUI
import CoreGraphics

/// PDF sa stiahne a vykreslí po stranách (tvOS nemá PDFKit). Šípky doľava/doprava na ovládači = strana.
struct PDFReader: View {
    let dav: Dav
    let file: DavItem
    @State private var doc: CGPDFDocument?
    @State private var count = 0
    @State private var image: UIImage?
    @State private var idx = 1
    @State private var err = ""
    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            if !err.isEmpty { Text(err).foregroundColor(.red) }
            else if let im = image {
                Image(uiImage: im).resizable().scaledToFit().ignoresSafeArea()
                VStack { Spacer(); Text("\(idx) / \(count)").font(.caption).padding(8).background(.black.opacity(0.6)).cornerRadius(8).padding(20) }
            } else { ProgressView("Sťahujem…") }
        }
        .focusable()
        .onMoveCommand { d in
            if d == .right || d == .down { go(idx + 1) }
            if d == .left || d == .up { go(idx - 1) }
        }
        .onPlayPauseCommand { go(idx + 1) }
        .task {
            do {
                let data = try await dav.get(file.path)
                guard let prov = CGDataProvider(data: data as CFData), let pdf = CGPDFDocument(prov), pdf.numberOfPages > 0 else { err = "PDF sa nepodarilo otvoriť."; return }
                doc = pdf; count = pdf.numberOfPages
                image = render(pdf, 1)
            } catch { err = error.localizedDescription }
        }
    }

    func go(_ n: Int) {
        guard let d = doc, n >= 1, n <= count else { return }
        idx = n; image = render(d, n)
    }

    func render(_ pdf: CGPDFDocument, _ n: Int) -> UIImage? {
        guard let pg = pdf.page(at: n) else { return nil }
        let box = pg.getBoxRect(.mediaBox)
        if box.width < 1 || box.height < 1 { return nil }
        let scale = min(2400 / box.width, 1600 / box.height)
        let size = CGSize(width: box.width * scale, height: box.height * scale)
        return UIGraphicsImageRenderer(size: size).image { ctx in
            UIColor.white.setFill(); ctx.fill(CGRect(origin: .zero, size: size))
            let c = ctx.cgContext
            c.translateBy(x: 0, y: size.height); c.scaleBy(x: scale, y: -scale)
            c.translateBy(x: -box.origin.x, y: -box.origin.y)
            c.drawPDFPage(pg)
        }
    }
}


/// Dokument sa otvorí rovno ako PDF (najnovší export). Bez PDF sa ukáže náhradné zobrazenie.
struct AutoPDF<Fallback: View>: View {
    let dav: Dav
    let doc: DocInfo
    let prefer: String            // scen | pres | dispo
    let extra: [DavItem]
    @ViewBuilder let fallback: () -> Fallback
    @State private var file: DavItem?
    @State private var none = false
    @State private var err = ""

    var body: some View {
        Group {
            if let f = file { PDFReader(dav: dav, file: f) }
            else if none { fallback() }
            else if !err.isEmpty { Text(err).foregroundColor(.red) }
            else { ProgressView("Sťahujem…") }
        }
        .task { await start() }
    }

    private func isPDF(_ i: DavItem) -> Bool { !i.isDir && i.name.lowercased().hasSuffix(".pdf") }

    private func start() async {
        if file != nil || none { return }
        do {
            let items = try await dav.list(doc.folder.path)
            var all = items.filter { isPDF($0) }
            if let e = items.first(where: { $0.isDir && $0.name.uppercased() == "EXPORT" }) {
                all += ((try? await dav.list(e.path)) ?? []).filter { isPDF($0) }
            }
            all += extra
            var c = all
            if prefer == "dispo" { let d = c.filter { $0.name.lowercased().contains("dispoz") }; if !d.isEmpty { c = d } }
            else if prefer == "scen" { let d = c.filter { !$0.name.lowercased().contains("dispoz") }; if !d.isEmpty { c = d } }
            c.sort { a, b in
                if let x = a.modified, let y = b.modified, x != y { return x > y }
                return a.name > b.name
            }
            if let f = c.first { file = f } else { none = true }
        } catch { err = error.localizedDescription }
    }
}

struct NoPDF: View {
    let what: String
    var body: some View {
        VStack(spacing: 14) {
            Text("\(what) zatiaľ nemá exportované PDF.").font(.headline)
            Text("Uložte ho v appke na Macu – PDF sa objaví tu samo.").font(.callout).foregroundColor(.secondary)
        }
        .padding(40)
    }
}
