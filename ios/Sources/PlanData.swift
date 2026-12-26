import Foundation

/// Údaje harmonogramu výroby (spoločné pre iPhone aj Apple TV).
struct PlanProd: Identifiable {
    let id: String
    let name: String
    let code: String
    let place: String
    let team: String
    let color: String
    let start: String
    let prep: Int
    let days: Int
    let ret: Int
    let wk: Bool
    let lock: Bool
    let manual: [String: String]
    var note = ""
    var libs: [String] = []
    var over = ""             // prekrytý kalendár, z ktorého výroba je (iba na čítanie)
}

struct PlanEntry: Identifiable {
    let id = UUID()
    let date: String
    let prod: String
    let lbl: String
}

struct PlanMark: Identifiable {
    let id = UUID()
    let from: String
    let to: String
    let text: String
    let color: String
}

struct PlanData {
    var prods: [PlanProd] = []
    var teams: [String: String] = [:]          // id → názov
    var marks: [PlanMark] = []
    var entries: [PlanEntry] = []
    var hd: [String: String] = [:]             // dátum → sviatok / prázdniny / obmedzenie
    var baked = false
    var show: [String: Bool] = [:]             // čo sa ukazuje v položke (Kalendár › V položke zobraziť)
    var extraW: [[Int: Int]] = [[:], [:]]      // [týždeň od pondelka, od nedele]: poradie týždňa → riadky navyše (dni s viacerými výrobami)
    var docId = ""                             // id dokumentu (nemení sa premenovaním priečinka)
    var stamp = 0                              // odtlačok obsahu – zmena = zosúladiť kalendár v iPhone
    var byDate: [String: [PlanEntry]] = [:]    // rýchly prístup podľa dňa
    var byId: [String: PlanProd] = [:]

    /// Prepočíta rýchly prístup po zmene `entries` / `prods`.
    mutating func index() {
        entries.sort { $0.date < $1.date }
        byDate = Dictionary(grouping: entries) { $0.date }
        extraW = [[:], [:]]
        for (k, v) in byDate where v.count > 1 { if let n = Cal.parse(k) { for s in 0...1 { extraW[s][Cal.week(n, s), default: 0] += v.count - 1 } } }
        byId = Dictionary(prods.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
    }
}

private func intOf(_ v: Any?) -> Int {
    if let i = v as? Int { return i }
    if let d = v as? Double { return Int(d) }
    if let s = v as? String, let i = Int(s) { return i }
    return 0
}

func parsePlan(_ data: Data) -> PlanData? {
    guard let o = try? JSONSerialization.jsonObject(with: data) as? [String: Any], let p = o["plan"] as? [String: Any] else { return nil }
    var out = PlanData()
    out.docId = o["id"] as? String ?? ""
    out.stamp = String(decoding: data, as: UTF8.self).hashValue
    for t in (p["teams"] as? [[String: Any]]) ?? [] { out.teams[t["id"] as? String ?? ""] = t["name"] as? String ?? "" }
    for q in (p["prods"] as? [[String: Any]]) ?? [] {
        var man: [String: String] = [:]
        for (k, v) in (q["manual"] as? [String: Any]) ?? [:] { if let s = v as? String { man[k] = s } }
        out.prods.append(PlanProd(id: q["id"] as? String ?? UUID().uuidString, name: q["name"] as? String ?? "", code: q["code"] as? String ?? "", place: q["place"] as? String ?? "",
                                  team: q["team"] as? String ?? "", color: q["color"] as? String ?? "#999999", start: q["start"] as? String ?? "",
                                  prep: intOf(q["prep"]), days: intOf(q["days"]), ret: intOf(q["ret"]), wk: q["wk"] as? Bool ?? true, lock: q["lock"] as? Bool ?? true, manual: man,
                                  note: q["note"] as? String ?? "",
                                  libs: { let l = (q["libs"] as? [String] ?? []).filter { !$0.isEmpty }; return l.isEmpty ? [q["lib"] as? String ?? ""].filter { !$0.isEmpty } : l }()))
    }
    for m in (p["marks"] as? [[String: Any]]) ?? [] {
        out.marks.append(PlanMark(from: m["from"] as? String ?? "", to: m["to"] as? String ?? "", text: m["text"] as? String ?? "", color: m["color"] as? String ?? "#E8423D"))
    }
    if let c = p["cache"] as? [String: Any], let e = c["e"] as? [[Any]], !e.isEmpty {
        for a in e where a.count >= 3 { if let d = a[0] as? String, let pr = a[1] as? String, let l = a[2] as? String { out.entries.append(PlanEntry(date: d, prod: pr, lbl: l)) } }
        out.hd = (c["hd"] as? [String: String]) ?? [:]
        out.baked = true
    } else {
        out.entries = fallbackEntries(out.prods)
    }
    for (k, v) in (p["disp"] as? [String: Any]) ?? [:] { if let b = v as? Bool { out.show[k] = b } }
    out.index()
    return out
}

private func utcCal() -> (Calendar, DateFormatter) {
    var cal = Calendar(identifier: .gregorian)
    cal.timeZone = TimeZone(identifier: "UTC") ?? .current
    let f = DateFormatter()
    f.calendar = cal; f.timeZone = cal.timeZone; f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"
    return (cal, f)
}

func fallbackEntries(_ prods: [PlanProd]) -> [PlanEntry] {
    let (cal, f) = utcCal()
    var out: [PlanEntry] = []
    for q in prods {
        guard let s = f.date(from: q.start) else { continue }
        var labels: [String] = []
        for i in 0..<max(q.prep, 0) { labels.append(q.prep > 1 ? "D0\(i + 1)" : "D0") }
        for i in 0..<max(q.days, 0) { labels.append("D\(i + 1)") }
        for i in 0..<max(q.ret, 0) { labels.append(q.ret > 1 ? "Návrat\(i + 1)" : "Návrat") }
        var last: Date = s
        for (i, l) in labels.enumerated() {
            var d: Date = s
            if !q.lock, let m = q.manual[l], let md = f.date(from: m) { d = md }
            else {
                d = i == 0 ? s : (cal.date(byAdding: .day, value: 1, to: last) ?? last)
                if q.wk { while cal.isDateInWeekend(d) { d = cal.date(byAdding: .day, value: 1, to: d) ?? d.addingTimeInterval(86400) } }
            }
            last = d
            out.append(PlanEntry(date: f.string(from: d), prod: q.id, lbl: l))
        }
    }
    return out
}

func prettyDate(_ iso: String) -> String {
    let p = iso.split(separator: "-")
    guard p.count == 3 else { return iso }
    return "\(Int(p[2]) ?? 0). \(Int(p[1]) ?? 0). \(p[0])"
}

let monthNames = ["Január", "Február", "Marec", "Apríl", "Máj", "Jún", "Júl", "August", "September", "Október", "November", "December"]

/// Počítanie dní bez formátovania dátumov (dni od 1. 1. 1970).
enum Cal {
    static func num(_ y: Int, _ m: Int, _ d: Int) -> Int {
        let y2 = m <= 2 ? y - 1 : y, era = (y2 >= 0 ? y2 : y2 - 399) / 400, yoe = y2 - era * 400
        let doy = (153 * (m + (m > 2 ? -3 : 9)) + 2) / 5 + d - 1, doe = yoe * 365 + yoe / 4 - yoe / 100 + doy
        return era * 146097 + doe - 719468
    }
    static func ymd(_ n: Int) -> (y: Int, m: Int, d: Int) {
        let z = n + 719468, era = (z >= 0 ? z : z - 146096) / 146097, doe = z - era * 146097
        let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365, doy = doe - (365 * yoe + yoe / 4 - yoe / 100), mp = (5 * doy + 2) / 153
        let d = doy - (153 * mp + 2) / 5 + 1, m = mp < 10 ? mp + 3 : mp - 9
        return (yoe + era * 400 + (m <= 2 ? 1 : 0), m, d)
    }
    static func iso(_ n: Int) -> String { let c = ymd(n); return String(format: "%04d-%02d-%02d", c.y, c.m, c.d) }
    static func parse(_ s: String) -> Int? {
        let p = s.split(separator: "-").compactMap { Int($0) }
        return p.count == 3 ? num(p[0], p[1], p[2]) : nil
    }
    /// pondelok = 0
    static func wd(_ n: Int) -> Int { ((n + 3) % 7 + 7) % 7 }
    /// Začiatok týždňa z nastavení: 0 = pondelok, 1 = nedeľa
    static var sun: Int { UserDefaults.standard.string(forKey: "weekStart") == "sun" ? 1 : 0 }
    /// poradie dňa v týždni podľa nastavenia (0 = prvý stĺpec)
    static func pos(_ n: Int) -> Int { (wd(n) + sun) % 7 }
    static func week(_ n: Int, _ s: Int) -> Int { (n - (wd(n) + s) % 7 + 3 + s) / 7 }
    static func daysIn(_ y: Int, _ m: Int) -> Int { (m == 12 ? num(y + 1, 1, 1) : num(y, m + 1, 1)) - num(y, m, 1) }
    static var today: Int { let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: Date()); return num(c.year ?? 2026, c.month ?? 1, c.day ?? 1) }
}

let wdNames = ["po", "ut", "st", "št", "pi", "so", "ne"]
let wdLong = ["pondelok", "utorok", "streda", "štvrtok", "piatok", "sobota", "nedeľa"]

