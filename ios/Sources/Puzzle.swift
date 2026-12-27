import SwiftUI

// Spoločné pre iPhone aj Apple TV: farby a ikony druhov dokumentov, puzzle tvar karty a zoskupenie prepojených dokumentov.

extension Color {
    static func rd(_ light: UInt32, _ dark: UInt32) -> Color {
        Color(UIColor { t in
            let v = t.userInterfaceStyle == .dark ? dark : light
            return UIColor(red: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1)
        })
    }
    static let rdLine = rd(0xE5E7EB, 0x262B36)
    static let rdInk = rd(0x0F172A, 0xF1F5F9)
    static let rdMut = rd(0x64748B, 0x94A3B8)
    static let rdAcc = rd(0x5B5BD6, 0x8B8CF8)
}

/// Druh dokumentu: názov, ikona a farba modulu (rovnaké ako na Macu).
enum Kind {
    static func color(_ k: String) -> Color {
        switch k {
        case "pres": return Color(hex: "#E0793F")
        case "dispo": return Color(hex: "#E8423D")
        case "log": return Color(hex: "#12A9A0")
        case "plan": return Color(hex: "#2F80ED")
        default: return .rdAcc
        }
    }
    static func icon(_ k: String) -> String {
        switch k { case "pres": return "rd-photo"; case "dispo": return "rd-route"; case "log": return "rd-list"; case "plan": return "rd-calendar"; default: return "rd-film" }
    }
    static func plural(_ k: String) -> String {
        switch k { case "pres": return "Prezentácie"; case "dispo": return "Dispozície"; case "scen": return "Scenáre"; default: return "Všetko" }
    }
}

struct KindIcon: View {
    let kind: String
    var size: CGFloat = 18
    var body: some View { Image(Kind.icon(kind)).renderingMode(.template).resizable().scaledToFit().frame(width: size, height: size).foregroundColor(Kind.color(kind)) }
}

/// Tvar karty: zaoblená, na spojenej strane rovná s výrezom (začiatok) alebo výčnelkom (koniec).
struct PuzzleShape: Shape {
    enum Edge { case round, flat, joint }
    var start: Edge = .round
    var end: Edge = .round
    var vertical = false
    var r: CGFloat = 15          // polomer výrezu a výčnelku
    var c: CGFloat = 12          // zaoblenie rohov

    func path(in q: CGRect) -> Path {
        let s: CGFloat = start == .round ? c : 0, e: CGFloat = end == .round ? c : 0
        let tl = s, br = e, tr = vertical ? s : e, bl = vertical ? e : s
        var p = Path()
        p.move(to: CGPoint(x: q.minX + tl, y: q.minY))
        if vertical && start == .joint {
            p.addLine(to: CGPoint(x: q.midX - r, y: q.minY))
            p.addArc(center: CGPoint(x: q.midX, y: q.minY), radius: r, startAngle: .degrees(180), endAngle: .degrees(0), clockwise: true)
        }
        p.addLine(to: CGPoint(x: q.maxX - tr, y: q.minY))
        p.addArc(tangent1End: CGPoint(x: q.maxX, y: q.minY), tangent2End: CGPoint(x: q.maxX, y: q.minY + max(tr, 1)), radius: tr)
        if !vertical && end == .joint {
            p.addLine(to: CGPoint(x: q.maxX, y: q.midY - r))
            p.addArc(center: CGPoint(x: q.maxX, y: q.midY), radius: r, startAngle: .degrees(-90), endAngle: .degrees(90), clockwise: false)
        }
        p.addLine(to: CGPoint(x: q.maxX, y: q.maxY - br))
        p.addArc(tangent1End: CGPoint(x: q.maxX, y: q.maxY), tangent2End: CGPoint(x: q.maxX - max(br, 1), y: q.maxY), radius: br)
        if vertical && end == .joint {
            p.addLine(to: CGPoint(x: q.midX + r, y: q.maxY))
            p.addArc(center: CGPoint(x: q.midX, y: q.maxY), radius: r, startAngle: .degrees(0), endAngle: .degrees(180), clockwise: false)
        }
        p.addLine(to: CGPoint(x: q.minX + bl, y: q.maxY))
        p.addArc(tangent1End: CGPoint(x: q.minX, y: q.maxY), tangent2End: CGPoint(x: q.minX, y: q.maxY - max(bl, 1)), radius: bl)
        if !vertical && start == .joint {
            p.addLine(to: CGPoint(x: q.minX, y: q.midY + r))
            p.addArc(center: CGPoint(x: q.minX, y: q.midY), radius: r, startAngle: .degrees(90), endAngle: .degrees(-90), clockwise: true)
        }
        p.addLine(to: CGPoint(x: q.minX, y: q.minY + tl))
        p.addArc(tangent1End: CGPoint(x: q.minX, y: q.minY), tangent2End: CGPoint(x: q.minX + max(tl, 1), y: q.minY), radius: tl)
        p.closeSubpath()
        return p
    }
}

/// Riadok prehliadača: scenár a k nemu prepojené dokumenty; samostatný dokument má riadok bez scenára.
struct DocRow: Identifiable {
    var scen: DocInfo?
    var pres: [DocInfo] = []
    var dispo: [DocInfo] = []
    var logs: [DocInfo] = []
    var id: String { (scen ?? pres.first ?? dispo.first ?? logs.first)?.id ?? "" }
    var all: [DocInfo] { pres + [scen].compactMap { $0 } + dispo }
    var rank: Int { (all + logs).map { $0.rank }.max() ?? 0 }
    var date: Date { (all + logs).compactMap { $0.modified }.max() ?? .distantPast }

    static func build(_ docs: [DocInfo]) -> [DocRow] {
        var rows: [DocRow] = [], used = Set<String>()
        for s in docs where s.kind == "scen" {
            let mine = s.docId.isEmpty ? [] : docs.filter { $0.link == s.docId && $0.kind != "scen" && !used.contains($0.id) }
            mine.forEach { used.insert($0.id) }
            rows.append(DocRow(scen: s, pres: mine.filter { $0.kind == "pres" }, dispo: mine.filter { $0.kind == "dispo" }, logs: mine.filter { $0.kind == "log" }))
        }
        for d in docs where !used.contains(d.id) {
            if d.kind == "pres" { rows.append(DocRow(pres: [d])) }
            if d.kind == "dispo" { rows.append(DocRow(dispo: [d])) }
            if d.kind == "log" { rows.append(DocRow(scen: d)) }
        }
        return rows.sorted { $0.rank != $1.rank ? $0.rank > $1.rank : $0.date > $1.date }
    }
}
