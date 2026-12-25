import Foundation
import Compression

// WhatsApp do konceptu. Appka správy sama čítať nevie (WhatsApp to nedovolí) – používateľ ich buď
// skopíruje a vloží, alebo pošle „Exportovať chat“ (.zip / .txt) do Rundownu.

struct WAMsg: Identifiable, Hashable {
    let id: Int
    var who: String
    var date: Date?
    var text: String
    var media: [String] = []          // názvy priložených súborov v exporte
    var key = ""                      // id správy vo WhatsApp Web (aby sa nepridala dvakrát)
}

struct WAChat: Identifiable {
    let id = UUID()
    var messages: [WAMsg]
    var files: [String: Data] = [:]   // fotky zo zipu
    var missing = 0                   // fotky, ktoré sa nestihli stiahnuť
    var hidden = 0                    // fotky schované v albume za „+3“
    var seen: [String] = []           // prečítané správy – zapamätajú sa až po uložení konceptu
    var missed: [String] = []         // správy, ktorým chýba fotka – nabudúce sa skúsia znova
    var group = ""                    // názov konverzácie
}

enum WhatsApp {
    // [22. 12. 2026, 14:03:22] Meno: text      |      22. 12. 2026, 14:03 - Meno: text
    private static let head = try! NSRegularExpression(pattern: #"^\[?(\d{1,2})[./]\s?(\d{1,2})[./]\s?(\d{2,4}),?\s(\d{1,2}):(\d{2})(?::\d{2})?(?:\s?([APap])\.?[Mm]\.?)?(?:\]\s|\s[-–]\s)(.*)$"#)
    private static let attach = try! NSRegularExpression(pattern: #"<[^:<>]{2,30}:\s*([^<>]+\.[A-Za-z0-9]{2,5})>|^(\S+\.(?:jpg|jpeg|png|heic))\s\([^)]*\)$"#)

    static func parse(_ raw: String) -> [WAMsg] {
        var out: [WAMsg] = []
        var skip = false
        for var line in raw.replacingOccurrences(of: "\r", with: "").components(separatedBy: "\n") {
            line = line.replacingOccurrences(of: "\u{200E}", with: "").replacingOccurrences(of: "\u{200F}", with: "").replacingOccurrences(of: "\u{202F}", with: " ").replacingOccurrences(of: "\u{00A0}", with: " ")
            let ns = line as NSString
            if let m = head.firstMatch(in: line, range: NSRange(location: 0, length: ns.length)) {
                let g = { (i: Int) -> String in m.range(at: i).location == NSNotFound ? "" : ns.substring(with: m.range(at: i)) }
                let rest = g(7)
                guard let c = rest.range(of: ": ") else { skip = true; continue }          // systémová správa (pridanie do skupiny, šifrovanie…)
                skip = false
                var year = Int(g(3)) ?? 0; if year < 100 { year += 2000 }
                var hour = Int(g(4)) ?? 0
                if !g(6).isEmpty { hour = hour % 12 + (g(6).lowercased() == "p" ? 12 : 0) }
                let date = Calendar.current.date(from: DateComponents(year: year, month: Int(g(2)), day: Int(g(1)), hour: hour, minute: Int(g(5))))
                out.append(WAMsg(id: out.count, who: String(rest[..<c.lowerBound]), date: date, text: String(rest[c.upperBound...])))
            } else if !skip, !out.isEmpty, !line.trimmingCharacters(in: .whitespaces).isEmpty {
                out[out.count - 1].text += "\n" + line
            }
        }
        // prílohy preč z textu; prázdne a „vynechané“ správy sa neukazujú
        return out.compactMap { m -> WAMsg? in
            var x = m, keep: [String] = []
            for l in m.text.components(separatedBy: "\n") {
                let ns = l as NSString
                if let a = attach.firstMatch(in: l, range: NSRange(location: 0, length: ns.length)) {
                    for i in 1...2 where a.range(at: i).location != NSNotFound { x.media.append(ns.substring(with: a.range(at: i))) }
                } else {
                    let low = l.lowercased()
                    let omitted = low.count < 40 && ["omitted", "vynechan", "vynechán", "neboli zahrnut", "vynecháno"].contains { low.contains($0) }
                    if !omitted && !l.trimmingCharacters(in: .whitespaces).isEmpty { keep.append(l) }
                }
            }
            x.text = keep.joined(separator: "\n")
            return x.text.isEmpty && x.media.isEmpty ? nil : x
        }
    }

    /// Text zo schránky: správy z WhatsAppu, inak každý riadok ako poznámka.
    static func pasted(_ s: String) -> WAChat {
        // kopírované z WhatsAppu býva „[14:03, 22. 12. 2026] Meno: text“ – meno a čas nepatria do textu
        let fixed = s.replacingOccurrences(of: #"(?m)^\[(\d{1,2}:\d{2}(?::\d{2})?), (\d{1,2}[./] ?\d{1,2}[./] ?\d{2,4})\] "#, with: "[$2, $1] ", options: .regularExpression)
        var m = parse(fixed)
        if m.isEmpty {
            m = s.components(separatedBy: "\n").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
                .enumerated().map { WAMsg(id: $0.offset, who: "", date: nil, text: $0.element) }
        }
        return WAChat(messages: m)
    }

    /// Exportovaný chat: .txt alebo .zip (text a fotky).
    static func open(_ url: URL) throws -> WAChat {
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }
        let data = try Data(contentsOf: url, options: .mappedIfSafe)
        if !data.starts(with: [0x50, 0x4b]) { return pasted(String(decoding: data, as: UTF8.self)) }
        let files = Zip.entries(data)
        guard let txt = files.first(where: { $0.name.hasSuffix("_chat.txt") }) ?? files.first(where: { $0.name.lowercased().hasSuffix(".txt") }),
              let body = Zip.read(data, txt) else { throw rdError("V súbore nie je export chatu z WhatsAppu.") }
        var chat = WAChat(messages: parse(String(decoding: body, as: UTF8.self)))
        let wanted = Set(chat.messages.flatMap(\.media))
        for f in files where wanted.contains(f.name) && ["jpg", "jpeg", "png", "heic"].contains((f.name as NSString).pathExtension.lowercased()) {
            chat.files[f.name] = Zip.read(data, f)
        }
        return chat
    }
}

/// Najnutnejšie čítanie zipu (uložené a deflate položky).
private enum Zip {
    struct Entry { let name: String; let method: Int; let size: Int; let full: Int; let offset: Int }

    private static func num(_ d: Data, _ at: Int, _ n: Int) -> Int {
        guard at >= 0, at + n <= d.count else { return 0 }
        var v = 0
        for i in (0..<n).reversed() { v = v << 8 | Int(d[d.startIndex + at + i]) }
        return v
    }

    static func entries(_ d: Data) -> [Entry] {
        var end = d.count - 22
        while end >= 0 && end > d.count - 70000 && num(d, end, 4) != 0x06054b50 { end -= 1 }
        guard end >= 0, num(d, end, 4) == 0x06054b50 else { return [] }
        var p = num(d, end + 16, 4), out: [Entry] = []
        for _ in 0..<num(d, end + 10, 2) {
            guard num(d, p, 4) == 0x02014b50 else { break }
            let n = num(d, p + 28, 2)
            guard p + 46 + n <= d.count else { break }
            let name = String(decoding: d.subdata(in: d.startIndex + p + 46 ..< d.startIndex + p + 46 + n), as: UTF8.self)
            out.append(Entry(name: (name as NSString).lastPathComponent, method: num(d, p + 10, 2), size: num(d, p + 20, 4), full: num(d, p + 24, 4), offset: num(d, p + 42, 4)))
            p += 46 + n + num(d, p + 30, 2) + num(d, p + 32, 2)
        }
        return out
    }

    static func read(_ d: Data, _ e: Entry) -> Data? {
        let start = e.offset + 30 + num(d, e.offset + 26, 2) + num(d, e.offset + 28, 2)
        guard start + e.size <= d.count, e.full < 60_000_000 else { return nil }
        let body = d.subdata(in: d.startIndex + start ..< d.startIndex + start + e.size)
        if e.method == 0 { return body }
        guard e.method == 8, e.full > 0, !body.isEmpty else { return nil }
        var out = Data(count: e.full)
        let n = out.withUnsafeMutableBytes { dst in
            body.withUnsafeBytes { src in
                compression_decode_buffer(dst.bindMemory(to: UInt8.self).baseAddress!, e.full, src.bindMemory(to: UInt8.self).baseAddress!, body.count, nil, COMPRESSION_ZLIB)
            }
        }
        return n == e.full ? out : nil
    }
}
