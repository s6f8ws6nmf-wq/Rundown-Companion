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
