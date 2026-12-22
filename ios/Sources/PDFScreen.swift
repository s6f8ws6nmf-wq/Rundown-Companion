import SwiftUI
import PDFKit

/// PDF náhľad (export kalendára).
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
