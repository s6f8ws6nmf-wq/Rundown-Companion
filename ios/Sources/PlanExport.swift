import SwiftUI
import UIKit

// Export kalendára z iPhonu: PDF A4 na šírku (celý rok na jednej strane) a Excel. Rozloženie počíta web/plan.js (`RDPlan.grid`) – rovnaké ako na Macu.
private struct GEnt: Decodable { let prod, team, name, code, color, fg: String }
private struct GDay: Decodable { let wd, date, bg, mark, mk, tag, ov: String; let red: Bool; let ents: [GEnt] }
private struct GMonth: Decodable { let title: String; let days: [GDay] }
private struct GData: Decodable { let title: String; let pages: [[GMonth]]; let legend: [[String]] }

enum PlanExport {
    /// PDF; `logos` = výroba → logá jej knižníc
    static func pdf(_ text: String, logos: (String) -> [UIImage]) -> Data? {
        guard let j = RDJS.shared.call("rdPlanGrid", [text]), let g = try? JSONDecoder().decode(GData.self, from: Data(j.utf8)), !g.pages.isEmpty else { return nil }
        let page = CGRect(x: 0, y: 0, width: 841.89, height: 595.28)
        return UIGraphicsPDFRenderer(bounds: page).pdfData { c in
            for ms in g.pages {
                c.beginPage()
                draw(g, ms, page, logos)
            }
        }
    }

    private static func color(_ h: String) -> UIColor? {
        guard h.hasPrefix("#") else { return nil }
        var s = String(h.dropFirst()); if s.count == 3 { s = s.map { "\($0)\($0)" }.joined() }
        guard s.count == 6, let v = UInt32(s, radix: 16) else { return nil }
        return UIColor(red: CGFloat(v >> 16) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1)
    }

    /// Jeden riadok textu, zvisle v strede, na konci „…“. Vráti použitú šírku.
    @discardableResult private static func text(_ s: String, _ r: CGRect, _ f: UIFont, _ c: UIColor, _ al: NSTextAlignment = .left) -> CGFloat {
        if s.isEmpty || r.width < 2 { return 0 }
        let p = NSMutableParagraphStyle(); p.lineBreakMode = .byTruncatingTail; p.alignment = al
        let a = NSAttributedString(string: s, attributes: [.font: f, .foregroundColor: c, .paragraphStyle: p])
        a.draw(with: CGRect(x: r.minX, y: r.midY - f.lineHeight / 2, width: r.width, height: f.lineHeight + 1), options: [.usesLineFragmentOrigin, .truncatesLastVisibleLine], context: nil)
        return min(ceil(a.size().width) + 0.5, r.width)
    }

    private static func draw(_ g: GData, _ ms: [GMonth], _ page: CGRect, _ logos: (String) -> [UIImage]) {
        let mm: CGFloat = 72 / 25.4, red = UIColor(red: 0.83, green: 0.18, blue: 0.18, alpha: 1), grey = UIColor(white: 0.27, alpha: 1), line = UIColor(white: 0.8, alpha: 1)
        let bands = ms.count > 6 ? 2 : 1, per = bands == 2 ? (ms.count + 1) / 2 : max(ms.count, 1), gap = 1.2 * mm
        let rh = min(5.6, (187 - CGFloat(bands - 1) * 2.5) / CGFloat(bands) / 32.4) * mm, fs = min(8.5, rh / mm * 2.05)
        let f = UIFont.systemFont(ofSize: fs), fb = UIFont.boldSystemFont(ofSize: fs), fi = UIFont.italicSystemFont(ofSize: fs)
        let x0 = 5 * mm, cw = (page.width - 10 * mm - gap * CGFloat(per - 1)) / CGFloat(per)
        text(g.title, CGRect(x: x0, y: 4 * mm, width: page.width - 2 * x0, height: 6 * mm), .boldSystemFont(ofSize: 11), .black, .center)
        for (i, m) in ms.enumerated() {
            let x = x0 + CGFloat(i % per) * (cw + gap)
            var y = 11 * mm + CGFloat(i / per) * (rh * 32.3 + 2.5 * mm)
            let box = CGRect(x: x, y: y, width: cw, height: rh * (1.3 + CGFloat(m.days.count)))
            UIColor(red: 0.184, green: 0.502, blue: 0.929, alpha: 1).setFill(); UIRectFill(CGRect(x: x, y: y, width: cw, height: rh * 1.3))
            text(m.title, CGRect(x: x, y: y, width: cw, height: rh * 1.3), .boldSystemFont(ofSize: fs + 1), .white, .center)
            y += rh * 1.3
            for d in m.days {
                let r = CGRect(x: x, y: y, width: cw, height: rh)
                if let b = color(d.bg) { b.setFill(); UIRectFill(r) }
                if let b = color(d.mark) { b.setFill(); UIRectFill(CGRect(x: x, y: y, width: 0.8 * mm, height: rh)) }
                line.setFill(); UIRectFill(CGRect(x: x, y: y, width: cw, height: 0.3))
                let tf = d.red ? fb : f, tc = d.red ? red : grey, wx = x + 1.2 * mm, ww = fs * 1.5, dw = fs * 3.0
                text(d.wd, CGRect(x: wx, y: y, width: ww, height: rh), tf, tc)
                text(d.date, CGRect(x: wx + ww, y: y, width: dw, height: rh), tf, tc)
                let bx = wx + ww + dw + 1, bw = x + cw - bx - 1
                if d.ents.isEmpty {
                    var tx = bx
                    if !d.mk.isEmpty { tx += text(d.mk + (d.tag.isEmpty ? "" : " · "), CGRect(x: tx, y: y, width: bw, height: rh), fi, .black) + 1 }
                    text(d.tag, CGRect(x: tx, y: y, width: bx + bw - tx, height: rh), fi, red)
                } else {
                    let ew = (bw - CGFloat(d.ents.count - 1)) / CGFloat(d.ents.count)
                    for (k, e) in d.ents.enumerated() {
                        let er = CGRect(x: bx + CGFloat(k) * (ew + 1), y: y + 0.6, width: ew, height: rh - 1.0), fg = color(e.fg) ?? .black
                        (color(e.color) ?? .lightGray).setFill(); UIBezierPath(roundedRect: er, cornerRadius: 1.6).fill()
                        var tx = er.minX + 2, right = er.maxX - 2
                        let codeW = min(ceil((e.code as NSString).size(withAttributes: [.font: fb]).width) + 1, ew * 0.6)
                        text(e.code, CGRect(x: right - codeW, y: er.minY, width: codeW, height: er.height), fb, fg, .right); right -= codeW + 2
                        if !e.team.isEmpty { tx += text(e.team, CGRect(x: tx, y: er.minY, width: max(right - tx, 0), height: er.height), f, fg) + 2 }
                        for im in logos(e.prod) where im.size.height > 0 && right - tx > 14 {
                            let h = er.height - 1.4, w = min(h * im.size.width / im.size.height, 6 * mm), ih = w * im.size.height / im.size.width
                            im.draw(in: CGRect(x: tx, y: er.midY - ih / 2, width: w, height: ih)); tx += w + 2
                        }
                        // dlhší názov = menšie písmo (najviac o tretinu), až potom „…“
                        let av = max(right - tx, 0), nw = (e.name as NSString).size(withAttributes: [.font: fb]).width + 1
                        text(e.name, CGRect(x: tx, y: er.minY, width: av, height: er.height), .boldSystemFont(ofSize: fs * max(0.66, min(1, av / max(nw, 1)))), fg)
                    }
                }
                y += rh
            }
            UIColor(white: 0.6, alpha: 1).setStroke(); let p = UIBezierPath(rect: box); p.lineWidth = 0.5; p.stroke()
        }
        var lx = x0; let ly = page.height - 6.5 * mm
        for l in g.legend where l.count == 2 && lx < page.width - 40 * mm {
            (color(l[0]) ?? .lightGray).setFill(); UIRectFill(CGRect(x: lx, y: ly + 1 * mm, width: 5 * mm, height: 2 * mm))
            lx += 6 * mm; lx += text(l[1], CGRect(x: lx, y: ly, width: 45 * mm, height: 4 * mm), .systemFont(ofSize: 6.5), .black) + 4 * mm
        }
    }

    static func xlsx(_ text: String) -> Data? { RDJS.shared.call("rdPlanXlsx", [text]).flatMap { Data(base64Encoded: $0) } }

    /// Dočasný súbor na zdieľanie (HARMONOGRAM <názov> <RRRRMMDD>).
    static func file(_ d: Data, _ title: String, _ ext: String) -> URL? {
        let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyyMMdd"
        let n = "HARMONOGRAM \(title) \(f.string(from: Date()))".replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: ":", with: "-")
        let u = FileManager.default.temporaryDirectory.appendingPathComponent(n + "." + ext)
        do { try d.write(to: u, options: .atomic); return u } catch { return nil }
    }
}

/// Náhľad PDF kalendára a zdieľanie (PDF, Excel / Numbers).
struct PlanExportView: View {
    let dav: Dav
    let doc: DocInfo
    @Environment(\.dismiss) private var dismiss
    @State private var pdf: Data?
    @State private var pdfURL: URL?
    @State private var xlsURL: URL?
    @State private var err = ""

    var body: some View {
        NavigationStack {
            VStack(spacing: 12) {
                if let d = pdf { PDFKitView(data: d) } else if !err.isEmpty { Spacer(); Text(err).foregroundColor(.red).padding(); Spacer() } else { Spacer(); ProgressView("Pripravujem…"); Spacer() }
                HStack(spacing: 10) {
                    if let u = pdfURL { ShareLink(item: u) { Label("PDF", systemImage: "doc.richtext").frame(maxWidth: .infinity) } }
                    if let u = xlsURL { ShareLink(item: u) { Label("Excel / Numbers", systemImage: "tablecells").frame(maxWidth: .infinity) } }
                }
                .buttonStyle(.borderedProminent).controlSize(.large).padding(.horizontal, 14)
                Text("A4 na šírku, celý rok na jednej strane. Excel otvorí aj appka Numbers.").font(.footnote).foregroundColor(.secondary).multilineTextAlignment(.center).padding(.horizontal, 14).padding(.bottom, 8)
            }
            .glassScreen()
            .navigationTitle("Export kalendára").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { dismiss() } } }
        }
        .task { await make() }
    }

    private func make() async {
        guard pdf == nil, let f = doc.file else { return }
        var raw = dav.cached(f.path)
        if raw == nil { raw = try? await dav.get(f.path) }
        guard let data = raw, let text = String(data: data, encoding: .utf8), let plan = parsePlan(data) else { err = "Kalendár sa nepodarilo načítať."; return }
        let lib = doc.folder.path.split(separator: "/").dropLast().last.map(String.init) ?? ""
        var by: [String: UIImage] = [:]
        for l in Set(plan.prods.flatMap { $0.libs.isEmpty ? [lib] : $0.libs }) { if let im = await LibLogo.load(dav, l) { by[l] = im } }
        let logos: (String) -> [UIImage] = { id in
            let l = plan.byId[id]?.libs ?? []
            return l.count > 3 ? [] : (l.isEmpty ? [lib] : l).compactMap { by[$0] }
        }
        guard let d = PlanExport.pdf(text, logos: logos) else { err = "PDF sa nepodarilo vytvoriť. " + RDJS.shared.lastError; return }
        pdf = d
        pdfURL = PlanExport.file(d, doc.title, "pdf")
        if let x = PlanExport.xlsx(text) { xlsURL = PlanExport.file(x, doc.title, "xlsx") }
    }
}

/// Logo knižnice (logo.png / logo.jpg v jej priečinku) – najprv z pamäte telefónu, inak z cloudu.
enum LibLogo {
    static func cached(_ dav: Dav, _ lib: String) -> UIImage? { paths(dav, lib).lazy.compactMap { dav.cached($0).flatMap { UIImage(data: $0) } }.first }
    static func load(_ dav: Dav, _ lib: String) async -> UIImage? {
        if lib.isEmpty { return nil }
        if let c = cached(dav, lib) { return c }
        for p in paths(dav, lib) { if let d = try? await dav.get(p), let im = UIImage(data: d) { return im } }
        return nil
    }
    private static func paths(_ dav: Dav, _ lib: String) -> [String] { ["png", "jpg"].map { dav.root + "/01 LIBRARY/" + lib + "/logo." + $0 } }
}
