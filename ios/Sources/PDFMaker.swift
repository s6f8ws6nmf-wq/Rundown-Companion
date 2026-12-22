import UIKit
import WebKit
import PDFKit

/// A4 PDF from the print HTML (print.js) with the red line on top and "STRANA x z y" at the bottom.
final class PDFMaker: NSObject, WKNavigationDelegate {
    private let html: String
    private let watermark: String
    private let footer: String
    private let links: [[String: Any]]
    private let slides: Bool
    private var web: WKWebView?
    private var done: ((Data?) -> Void)?

    init(html: String, watermark: String, footer: String, links: [[String: Any]] = [], slides: Bool = false) { self.html = html; self.watermark = watermark; self.footer = footer; self.links = links; self.slides = slides }

    func make(_ completion: @escaping (Data?) -> Void) {
        done = completion
        DispatchQueue.main.async {
            let w = WKWebView(frame: self.slides ? CGRect(x: 0, y: 0, width: 1280, height: 720) : CGRect(x: 0, y: 0, width: 794, height: 1123))
            w.navigationDelegate = self
            self.web = w
            w.loadHTMLString(self.html, baseURL: nil)
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { self.render(webView) }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { finish(nil) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { finish(nil) }

    private func render(_ webView: WKWebView) {
        let r = PageRenderer(watermark: slides ? "" : watermark, footer: footer, plain: slides)
        r.addPrintFormatter(webView.viewPrintFormatter(), startingAtPageAt: 0)
        // casting presentation (pres.js): 16:9 slides 1280×720 CSS px = 960×540 pt, no margins, no header/footer
        let page = slides ? CGRect(x: 0, y: 0, width: 960, height: 540) : CGRect(x: 0, y: 0, width: 595.2, height: 841.8)   // A4 in points
        r.setValue(NSValue(cgRect: page), forKey: "paperRect")
        r.setValue(NSValue(cgRect: slides ? page : page.insetBy(dx: 28.3, dy: 40)), forKey: "printableRect")   // 10 mm left/right
        let data = NSMutableData()
        UIGraphicsBeginPDFContextToData(data, page, nil)
        r.prepare(forDrawingPages: NSRange(location: 0, length: r.numberOfPages))
        r.total = r.numberOfPages
        for i in 0..<r.numberOfPages {
            UIGraphicsBeginPDFPage()
            r.drawPage(at: i, in: UIGraphicsGetPDFContextBounds())
        }
        UIGraphicsEndPDFContext()
        finish(addLinks(data as Data))
    }

    /// The printed PDF has no links: find the invisible markers qzS<n>q … qzE<n>q (host.js) and put link annotations over the text between them.
    private func addLinks(_ data: Data) -> Data {
        guard !links.isEmpty, let doc = PDFDocument(data: data) else { return data }
        var added = 0
        for l in links {
            guard let id = l["id"] as? Int, let s = l["url"] as? String, let url = URL(string: s) else { continue }
            guard let a = doc.findString("qzS\(id)q", withOptions: []).first, let b = doc.findString("qzE\(id)q", withOptions: []).first,
                  let pa = a.pages.first, let pb = b.pages.first else { continue }
            let ra = a.bounds(for: pa), rb = b.bounds(for: pb)
            var rects: [(PDFPage, CGRect)] = []
            if pa == pb {
                if abs(ra.midY - rb.midY) < 4 {
                    rects.append((pa, ra.union(rb)))
                } else if let sel = pa.selection(from: CGPoint(x: ra.minX, y: ra.midY), to: CGPoint(x: rb.maxX, y: rb.midY)) {
                    for line in sel.selectionsByLine() { rects.append((pa, line.bounds(for: pa))) }
                }
            } else {
                rects.append((pa, ra)); rects.append((pb, rb))
            }
            for (page, r0) in rects {
                var r = r0
                if r.height < 11 { r = r.insetBy(dx: 0, dy: -(11 - r.height) / 2) }
                if r.width < 18 { r = r.insetBy(dx: -(18 - r.width) / 2, dy: 0) }
                let ann = PDFAnnotation(bounds: r, forType: .link, withProperties: nil)
                ann.url = url
                ann.border = PDFBorder()
                ann.border?.lineWidth = 0
                page.addAnnotation(ann)
                added += 1
            }
        }
        guard added > 0, let out = doc.dataRepresentation() else { return data }
        return out
    }

    private func finish(_ d: Data?) { let c = done; done = nil; web = nil; c?(d) }
}

final class PageRenderer: UIPrintPageRenderer {
    let watermark: String
    let footer: String
    let plain: Bool
    var total = 0
    init(watermark: String, footer: String, plain: Bool = false) {
        self.watermark = watermark
        self.footer = footer
        self.plain = plain
        super.init()
        headerHeight = plain ? 0 : 18
        footerHeight = plain ? 0 : 18
    }
    override func drawHeaderForPage(at pageIndex: Int, in headerRect: CGRect) {
        guard !watermark.isEmpty else { return }
        let a: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 6.5), .foregroundColor: UIColor(red: 0.69, green: 0.11, blue: 0.11, alpha: 1)]
        (watermark as NSString).draw(at: CGPoint(x: 28.3, y: headerRect.minY + 4), withAttributes: a)
    }
    override func drawFooterForPage(at pageIndex: Int, in footerRect: CGRect) {
        if plain { return }
        let a: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 6.5), .foregroundColor: UIColor.gray]
        let page = "STRANA \(pageIndex + 1) z \(max(total, numberOfPages))" as NSString
        let pw = page.size(withAttributes: a).width
        page.draw(at: CGPoint(x: footerRect.maxX - 28.3 - pw, y: footerRect.minY + 4), withAttributes: a)
        if !footer.isEmpty {
            (footer as NSString).draw(with: CGRect(x: 28.3, y: footerRect.minY + 4, width: max(10, footerRect.width - 56.6 - pw - 14), height: 10),
                                      options: [.usesLineFragmentOrigin, .truncatesLastVisibleLine], attributes: a, context: nil)
        }
    }
}
