import SwiftUI
import UIKit

// Export kalendára z iPhonu: PDF A4 na šírku (celý rok na jednej strane) a Excel. Rozloženie počíta web/plan.js (`RDPlan.grid`) – rovnaké ako na Macu.
private struct GEnt: Decodable { let prod, team, name, code, color, fg: String }
private struct GStd: Decodable { let w, wb, d, db, rb: String; let bold: Bool }
private struct GDay: Decodable { let std: GStd; let wd, date, bg, mark, mk, tag, ov: String; let red: Bool; let ents: [GEnt] }
private struct GMonth: Decodable { let title: String; let days: [GDay] }
private struct GData: Decodable { let title: String; let pages: [[GMonth]]; let legend, stdLegend: [[String]] }

enum PlanExport {
    /// PDF; `logos` = výroba → logá jej knižníc
    static func pdf(_ text: String, standard: Bool, trial: Bool = false, logos: (String) -> [UIImage]) -> Data? {
        guard let j = RDJS.shared.call("rdPlanGrid", [text, String(UserDefaults.standard.integer(forKey: "planYear"))]), let g = try? JSONDecoder().decode(GData.self, from: Data(j.utf8)), !g.pages.isEmpty else { return nil }
        let page = CGRect(x: 0, y: 0, width: 841.89, height: 595.28)
        return UIGraphicsPDFRenderer(bounds: page).pdfData { c in
            for ms in g.pages {
                c.beginPage()
                if standard { drawStd(g, ms, page) } else { draw(g, ms, page, logos) }
                if trial { stamp(c.cgContext, page) }
            }
        }
    }

    /// Šikmý vodoznak skúšobnej verzie cez celú stranu.
    private static func stamp(_ c: CGContext, _ page: CGRect) {
        c.saveGState()
        c.translateBy(x: page.midX, y: page.midY); c.rotate(by: -.pi / 6)
        let a = NSAttributedString(string: Licence.mark, attributes: [.font: UIFont.boldSystemFont(ofSize: 62), .foregroundColor: UIColor.red.withAlphaComponent(0.18)])
        let s = a.size()
        a.draw(at: CGPoint(x: -s.width / 2, y: -s.height / 2))
        c.restoreGState()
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

    /// Štandard: čierna mriežka ako excelovský harmonogram (rovnaké miery ako `htmlStd` v plan.js).
    private static func drawStd(_ g: GData, _ ms: [GMonth], _ page: CGRect) {
        let mm: CGFloat = 72 / 25.4, bands = ms.count > 6 ? 2 : 1, per = bands == 2 ? (ms.count + 1) / 2 : max(ms.count, 1)
        let rh = min(5.4, 184 / (CGFloat(bands) * 32.2 + CGFloat(bands - 1))) * mm, fs = min(7.5, rh / mm * 1.83)
        let f = UIFont.systemFont(ofSize: fs * 0.94), fb = UIFont.boldSystemFont(ofSize: fs * 0.94)
        let x0 = 6 * mm, y0 = 6 * mm, w = page.width - 12 * mm, cw = w / CGFloat(per), th = 5.4 * mm
        let gridH = CGFloat(bands) * rh * 32.2 + CGFloat(bands - 1) * rh
        func fill(_ c: UIColor, _ r: CGRect) { c.setFill(); UIRectFill(r) }
        func ink(_ c: UIColor?) -> UIColor { var r: CGFloat = 0, gr: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0; (c ?? .white).getRed(&r, green: &gr, blue: &b, alpha: &a); return 0.299 * r + 0.587 * gr + 0.114 * b < 0.55 ? .white : .black }
        fill(.black, CGRect(x: x0 - 1.4, y: y0 - 1.4, width: w + 2.8, height: th + gridH + 2.8))
        fill(color("#BFBFBF")!, CGRect(x: x0, y: y0, width: w, height: th - 1))
        text(g.title, CGRect(x: x0, y: y0, width: w, height: th - 1), .boldSystemFont(ofSize: 11), .black, .center)
        for (i, m) in ms.enumerated() {
            let last = i % per == per - 1, x = x0 + CGFloat(i % per) * cw, mw = cw - (last ? 0 : 1)
            var y = y0 + th + CGFloat(i / per) * rh * 33.2
            fill(color("#D9D9D9")!, CGRect(x: x, y: y, width: mw, height: rh * 1.2 - 0.5))
            text(m.title, CGRect(x: x, y: y, width: mw, height: rh * 1.2), .boldSystemFont(ofSize: fs + 0.8), .black, .center)
            y += rh * 1.2
            for d in m.days {
                let s = d.std, h = rh - 0.5, c1 = mw * 0.144, c2 = mw * 0.164, c3 = mw * 0.112
                func cell(_ cx: CGFloat, _ width: CGFloat, _ c: UIColor?, _ str: String, _ font: UIFont, _ al: NSTextAlignment) {
                    fill(c ?? .white, CGRect(x: cx, y: y, width: width, height: h))
                    // dlhší text = menšie písmo, až potom „…“
                    let tw = (str as NSString).size(withAttributes: [.font: font]).width + 1, av = width - 2.4
                    text(str, CGRect(x: cx + 1.2, y: y, width: av, height: h), font.withSize(font.pointSize * max(0.66, min(1, av / max(tw, 1)))), ink(c), al)
                }
                cell(x, c1 - 0.5, color(s.wb), s.w, s.bold ? fb : f, .left)
                cell(x + c1, c2 - 0.5, color(s.db), s.d, f, .right)
                let rest = d.ents.first.flatMap { color($0.color) } ?? color(s.rb)
                var teams: [String] = []; for e in d.ents where !e.team.isEmpty && !teams.contains(e.team) { teams.append(e.team) }
                cell(x + c1 + c2, c3 - 0.5, rest, teams.joined(separator: ", "), f, .center)
                let nx = x + c1 + c2 + c3, nw = mw - c1 - c2 - c3
                if d.ents.isEmpty { cell(nx, nw, rest, "", f, .left) }
                let ew = nw / CGFloat(max(d.ents.count, 1))
                for (k, e) in d.ents.enumerated() {
                    let ex = nx + CGFloat(k) * ew, c = color(e.color), ww = ew - (k < d.ents.count - 1 ? 0.5 : 0)
                    let kw = min(ceil((e.code as NSString).size(withAttributes: [.font: f]).width) + 3.4, ww * 0.6)
                    cell(ex, ww - kw, c, e.name, f, .left); cell(ex + ww - kw, kw, c, e.code, f, .right)
                }
                y += rh
            }
        }
        let step = w / CGFloat(max(g.stdLegend.count, 5)), ly = y0 + th + gridH + 2.4 * mm
        for (i, l) in g.stdLegend.enumerated() where l.count == 2 {
            let lx = x0 + CGFloat(i) * step, bw = min(8 * mm, step * 0.3)
            fill(color(l[0]) ?? .lightGray, CGRect(x: lx, y: ly, width: bw, height: 2.6 * mm))
            text(l[1], CGRect(x: lx + bw + 3, y: ly, width: step - bw - 5, height: 2.6 * mm), .systemFont(ofSize: 6.5), .black)
        }
    }

    static func xlsx(_ text: String, standard: Bool) -> Data? { RDJS.shared.call("rdPlanXlsx", [text, standard ? "standard" : "modern", String(UserDefaults.standard.integer(forKey: "planYear"))]).flatMap { Data(base64Encoded: $0) } }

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
    var trial = false
    @Environment(\.dismiss) private var dismiss
    @AppStorage("planDesign") private var design = "modern"
    @State private var pdf: Data?
    @State private var pdfURL: URL?
    @State private var xlsURL: URL?
    @State private var err = ""

    var body: some View {
        NavigationStack {
            VStack(spacing: 12) {
                Picker("Dizajn", selection: $design) { Text("Štandard").tag("standard"); Text("Moderný").tag("modern") }
                    .pickerStyle(.segmented).padding(.horizontal, 14).padding(.top, 8)
                if let d = pdf { PDFKitView(data: d) } else if !err.isEmpty { Spacer(); Text(err).foregroundColor(.red).padding(); Spacer() } else { Spacer(); ProgressView("Pripravujem…"); Spacer() }
                HStack(spacing: 10) {
                    if let u = pdfURL { ShareLink(item: u) { Label("PDF", systemImage: "doc.richtext").frame(maxWidth: .infinity) } }
                    if let u = xlsURL { ShareLink(item: u) { Label("Excel / Numbers", systemImage: "tablecells").frame(maxWidth: .infinity) } }
                }
                .buttonStyle(.borderedProminent).controlSize(.large).padding(.horizontal, 14)
                Text(trial ? "Skúšobná verzia: iba PDF s vodoznakom." : "A4 na šírku, celý rok na jednej strane. Excel otvorí aj appka Numbers.").font(.footnote).foregroundColor(.secondary).multilineTextAlignment(.center).padding(.horizontal, 14).padding(.bottom, 8)
            }
            .glassScreen()
            .navigationTitle("Export kalendára").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { dismiss() } } }
        }
        .task(id: design) { await make() }
    }

    private func make() async {
        guard let f = doc.file else { return }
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
        guard let d = PlanExport.pdf(text, standard: design == "standard", trial: trial, logos: logos) else { err = "PDF sa nepodarilo vytvoriť. " + RDJS.shared.lastError; return }
        pdf = d
        pdfURL = PlanExport.file(d, doc.title, "pdf")
        if !trial, let x = PlanExport.xlsx(text, standard: design == "standard") { xlsURL = PlanExport.file(x, doc.title, "xlsx") }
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
