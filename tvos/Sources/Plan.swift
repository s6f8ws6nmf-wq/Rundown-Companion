import SwiftUI

/// Preprodukcia – harmonogram výroby (iba čítanie). Dni sú vopred vypočítané v appke (plan.cache), inak sa dopočítajú zjednodušene.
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
    for t in (p["teams"] as? [[String: Any]]) ?? [] { out.teams[t["id"] as? String ?? ""] = t["name"] as? String ?? "" }
    for q in (p["prods"] as? [[String: Any]]) ?? [] {
        var man: [String: String] = [:]
        for (k, v) in (q["manual"] as? [String: Any]) ?? [:] { if let s = v as? String { man[k] = s } }
        out.prods.append(PlanProd(id: q["id"] as? String ?? UUID().uuidString, name: q["name"] as? String ?? "", code: q["code"] as? String ?? "", place: q["place"] as? String ?? "",
                                  team: q["team"] as? String ?? "", color: q["color"] as? String ?? "#999999", start: q["start"] as? String ?? "",
                                  prep: intOf(q["prep"]), days: intOf(q["days"]), ret: intOf(q["ret"]), wk: q["wk"] as? Bool ?? true, lock: q["lock"] as? Bool ?? true, manual: man))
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
    out.entries.sort { $0.date < $1.date }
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
let dayNames = ["ne", "po", "ut", "st", "št", "pi", "so"]

func monthTitle(_ ym: String) -> String {
    let p = ym.split(separator: "-")
    guard p.count == 2, let m = Int(p[1]), m >= 1, m <= 12 else { return ym }
    return "\(monthNames[m - 1]) \(p[0])"
}

func weekdayShort(_ iso: String) -> String {
    let (cal, f) = utcCal()
    guard let d = f.date(from: iso) else { return "" }
    return dayNames[(cal.component(.weekday, from: d) - 1 + 7) % 7]
}

struct PlanView: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        Loading(load: { () async throws -> PlanData in
            guard let f = doc.file, let p = parsePlan(try await dav.get(f.path)) else { throw DavError.parse }
            return p
        }) { p in PlanBody(plan: p, title: doc.title) }
    }
}

struct PlanBody: View {
    let plan: PlanData
    let title: String
    @State private var mode = 0
    @State private var month = ""

    var months: [String] {
        var set = Set<String>()
        for e in plan.entries { set.insert(String(e.date.prefix(7))) }
        for k in plan.hd.keys { set.insert(String(k.prefix(7))) }
        return set.sorted()
    }

    func currentMonth() -> String {
        let (_, f) = utcCal()
        let now = String(f.string(from: Date()).prefix(7))
        let ms = months
        if ms.contains(now) { return now }
        guard let first = ms.first, let last = ms.last else { return now }
        return now < first ? first : last
    }

    var body: some View {
        VStack(spacing: 0) {
            Picker("", selection: $mode) {
                Text("Kalendár").tag(0)
                Text("Výroby").tag(1)
            }
            .pickerStyle(.segmented)
            .padding(.horizontal, 40).padding(.top, 10)
            if mode == 0 { calendar } else { prods }
        }
        .navigationTitle(title)
        .onAppear { if month.isEmpty { month = currentMonth() } }
    }

    var calendar: some View {
        VStack(spacing: 0) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 14) {
                    ForEach(months, id: \.self) { m in
                        Button { month = m } label: { Text(monthTitle(m)).font(.callout.weight(m == month ? .bold : .regular)) }
                            .buttonStyle(.bordered)
                            .tint(m == month ? .blue : .gray)
                    }
                }
                .padding(.horizontal, 40).padding(.vertical, 14)
            }
            List {
                ForEach(days(of: month), id: \.self) { d in dayRow(d) }
            }
        }
    }

    func days(of ym: String) -> [String] {
        let p = ym.split(separator: "-")
        guard p.count == 2, let y = Int(p[0]), let m = Int(p[1]) else { return [] }
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "UTC") ?? .current
        guard let first = cal.date(from: DateComponents(year: y, month: m, day: 1)), let n = cal.range(of: .day, in: .month, for: first)?.count else { return [] }
        return (1...n).map { String(format: "%04d-%02d-%02d", y, m, $0) }
    }

    func prod(_ id: String) -> PlanProd? { plan.prods.first { $0.id == id } }

    func dayRow(_ d: String) -> some View {
        let es = plan.entries.filter { $0.date == d }
        let label = plan.hd[d] ?? ""
        let wd = weekdayShort(d)
        let weekend = wd == "so" || wd == "ne"
        let red = !label.isEmpty
        return HStack(alignment: .top, spacing: 18) {
            Text("\(wd)  \(Int(d.suffix(2)) ?? 0). \(Int(d.dropFirst(5).prefix(2)) ?? 0).")
                .font(.callout.weight(red ? .bold : .regular))
                .foregroundColor(red ? Color(hex: "#E03C3C") : (weekend ? .secondary : .primary))
                .frame(width: 190, alignment: .leading)
            VStack(alignment: .leading, spacing: 8) {
                if !label.isEmpty { Text(label).font(.callout.italic()).foregroundColor(Color(hex: "#E03C3C")) }
                ForEach(es) { e in
                    if let q = prod(e.prod) {
                        HStack(spacing: 10) {
                            if let t = plan.teams[q.team], !t.isEmpty { Text(t).font(.callout.bold()) }
                            Text(q.name).font(.callout)
                            Spacer(minLength: 8)
                            Text("\(q.code.isEmpty ? "" : q.code + "/")\(e.lbl)").font(.callout.bold())
                        }
                        .padding(.horizontal, 12).padding(.vertical, 6)
                        .background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color)).cornerRadius(8)
                    }
                }
            }
            Spacer(minLength: 0)
        }
        .padding(.vertical, 4)
        .opacity(weekend && es.isEmpty && label.isEmpty ? 0.55 : 1)
        .focusable()
    }

    var prods: some View {
        List {
            ForEach(plan.prods) { q in
                let mine = plan.entries.filter { $0.prod == q.id }.map { $0.date }.sorted()
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 12) {
                        Circle().fill(Color(hex: q.color)).frame(width: 26, height: 26)
                        Text((q.code.isEmpty ? "" : q.code + " · ") + q.name).font(.headline)
                    }
                    Text([plan.teams[q.team] ?? "", q.place].filter { !$0.isEmpty }.joined(separator: " · ")).font(.callout).foregroundColor(.secondary)
                    if let a = mine.first, let b = mine.last { Text("\(prettyDate(a)) – \(prettyDate(b))   (\(mine.count) dní)").font(.callout) }
                    else { Text("bez dátumu").font(.callout).foregroundColor(.secondary) }
                }
                .padding(.vertical, 6)
                .focusable()
            }
            if !plan.marks.isEmpty {
                Section("Obmedzenia") {
                    ForEach(plan.marks) { m in
                        HStack(spacing: 12) {
                            Circle().fill(Color(hex: m.color)).frame(width: 22, height: 22)
                            Text("\(prettyDate(m.from)) – \(prettyDate(m.to))   \(m.text)").font(.callout)
                        }
                        .focusable()
                    }
                }
            }
        }
    }
}
