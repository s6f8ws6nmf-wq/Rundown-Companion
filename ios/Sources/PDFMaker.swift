import UIKit
import WebKit

/// A4 PDF from the print HTML (print.js) with the red line on top and "STRANA x z y" at the bottom.
final class PDFMaker: NSObject, WKNavigationDelegate {
    private let html: String
    private let watermark: String
    private let footer: String
    private var web: WKWebView?
    private var done: ((Data?) -> Void)?

    init(html: String, watermark: String, footer: String) { self.html = html; self.watermark = watermark; self.footer = footer }

    func make(_ completion: @escaping (Data?) -> Void) {
        done = completion
        DispatchQueue.main.async {
            let w = WKWebView(frame: CGRect(x: 0, y: 0, width: 794, height: 1123))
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
        let r = PageRenderer(watermark: watermark, footer: footer)
        r.addPrintFormatter(webView.viewPrintFormatter(), startingAtPageAt: 0)
        let page = CGRect(x: 0, y: 0, width: 595.2, height: 841.8)                  // A4 in points
        r.setValue(NSValue(cgRect: page), forKey: "paperRect")
        r.setValue(NSValue(cgRect: page.insetBy(dx: 28.3, dy: 40)), forKey: "printableRect")   // 10 mm left/right
        let data = NSMutableData()
        UIGraphicsBeginPDFContextToData(data, page, nil)
        r.prepare(forDrawingPages: NSRange(location: 0, length: r.numberOfPages))
        r.total = r.numberOfPages
        for i in 0..<r.numberOfPages {
            UIGraphicsBeginPDFPage()
            r.drawPage(at: i, in: UIGraphicsGetPDFContextBounds())
        }
        UIGraphicsEndPDFContext()
        finish(data as Data)
    }

    private func finish(_ d: Data?) { let c = done; done = nil; web = nil; c?(d) }
}

final class PageRenderer: UIPrintPageRenderer {
    let watermark: String
    let footer: String
    var total = 0
    init(watermark: String, footer: String) {
        self.watermark = watermark
        self.footer = footer
        super.init()
        headerHeight = 18
        footerHeight = 18
    }
    override func drawHeaderForPage(at pageIndex: Int, in headerRect: CGRect) {
        guard !watermark.isEmpty else { return }
        let a: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 6.5), .foregroundColor: UIColor(red: 0.69, green: 0.11, blue: 0.11, alpha: 1)]
        (watermark as NSString).draw(at: CGPoint(x: 28.3, y: headerRect.minY + 4), withAttributes: a)
    }
    override func drawFooterForPage(at pageIndex: Int, in footerRect: CGRect) {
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
