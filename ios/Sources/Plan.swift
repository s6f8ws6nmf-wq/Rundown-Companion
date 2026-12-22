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
    var byDate: [String: [PlanEntry]] = [:]    // rýchly prístup podľa dňa
    var byId: [String: PlanProd] = [:]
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
    out.byDate = Dictionary(grouping: out.entries) { $0.date }
    out.byId = Dictionary(out.prods.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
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
    static func daysIn(_ y: Int, _ m: Int) -> Int { (m == 12 ? num(y + 1, 1, 1) : num(y, m + 1, 1)) - num(y, m, 1) }
    static var today: Int { let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: Date()); return num(c.year ?? 2026, c.month ?? 1, c.day ?? 1) }
}

let wdNames = ["po", "ut", "st", "št", "pi", "so", "ne"]
let wdLong = ["pondelok", "utorok", "streda", "štvrtok", "piatok", "sobota", "nedeľa"]

struct PlanView: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        Loading(cached: { doc.file.flatMap { dav.cached($0.path) }.flatMap { parsePlan($0) } }, load: { () async throws -> PlanData in
            guard let f = doc.file, let p = parsePlan(try await dav.get(f.path)) else { throw DavError.parse }
            return p
        }) { p in PlanBody(plan: p) }
    }
}

private struct OffKey: PreferenceKey {
    static var defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = nextValue() }
}

private struct Paging: ViewModifier {
    let on: Bool
    @ViewBuilder func body(content: Content) -> some View {
        if #available(iOS 17.0, *), on { content.scrollTargetBehavior(.paging) } else { content }
    }
}

/// Zvislé listovanie: jedna strana = celý mesiac / týždeň / rok na výšku obrazovky.
struct PagedScroll<Page: View>: View {
    let range: ClosedRange<Int>
    @Binding var index: Int
    @ViewBuilder let page: (Int, CGFloat) -> Page
    @State private var shown: Int?
    @State private var height: CGFloat = 0
    private let minH: CGFloat = 430

    var body: some View {
        GeometryReader { g in
            let h = max(g.size.height, minH)
            ScrollViewReader { p in
                ScrollView(showsIndicators: false) {
                    LazyVStack(spacing: 0) {
                        ForEach(Array(range), id: \.self) { i in page(i, h).frame(height: h, alignment: .top).clipped().id(i) }
                    }
                    .background(GeometryReader { q in Color.clear.preference(key: OffKey.self, value: -q.frame(in: .named("rdpages")).minY) })
                }
                .modifier(Paging(on: g.size.height >= minH))
                .coordinateSpace(name: "rdpages")
                .onPreferenceChange(OffKey.self) { y in
                    guard height == h else { return }                 // kým sa mení veľkosť (otočenie), poloha neplatí
                    let i = min(max(range.lowerBound + Int((y / h).rounded()), range.lowerBound), range.upperBound)
                    if i != shown { shown = i; if index != i { index = i } }
                }
                .onAppear { go(p, h) }
                .onChange(of: h) { n in height = 0; go(p, n) }
                .onChange(of: index) { i in if i != shown { shown = i; p.scrollTo(i, anchor: .top) } }
            }
        }
    }

    private func go(_ p: ScrollViewProxy, _ h: CGFloat) {
        shown = index
        DispatchQueue.main.async {
            p.scrollTo(index, anchor: .top)
            DispatchQueue.main.async { height = h }
        }
    }
}

struct PlanBody: View {
    let plan: PlanData
    @State private var mode = 0                 // 0 mesiac, 1 týždeň, 2 rok, 3 výroby
    @State private var anchor = Cal.today       // deň, ktorý určuje zobrazený mesiac / týždeň / rok
    @State private var picked: String? = nil
    private let red = Color(hex: "#E03C3C")
    private let blue = Color(hex: "#2F80ED")

    // poradové číslo strany: mesiac = rok × 12 + mesiac, týždeň = číslo pondelka / 7, rok
    private func idx(_ n: Int, _ m: Int) -> Int {
        let c = Cal.ymd(n)
        if m == 1 { return (n - Cal.wd(n) + 3) / 7 }
        return m == 2 ? c.y : c.y * 12 + c.m - 1
    }
    private func first(_ i: Int, _ m: Int) -> Int {
        if m == 1 { return i * 7 - 3 }
        return m == 2 ? Cal.num(i, 1, 1) : Cal.num(i / 12, i % 12 + 1, 1)
    }
    private var years: ClosedRange<Int> {
        let ys = plan.byDate.keys.compactMap { Int($0.prefix(4)) } + [Cal.ymd(Cal.today).y]
        return ((ys.min() ?? 2026) - 1)...((ys.max() ?? 2026) + 1)
    }
    private func range(_ m: Int) -> ClosedRange<Int> { idx(Cal.num(years.lowerBound, 1, 1), m)...idx(Cal.num(years.upperBound, 12, 31), m) }
    private func index(_ m: Int) -> Binding<Int> {
        Binding(get: { idx(anchor, m) }, set: { i in if idx(anchor, m) != i { anchor = first(i, m) } })
    }
    private func step(_ d: Int) {
        let i = min(max(idx(anchor, mode) + d, range(mode).lowerBound), range(mode).upperBound)
        index(mode).wrappedValue = i
    }

    var body: some View {
        VStack(spacing: 0) {
            Picker("", selection: $mode) {
                Text("Mesiac").tag(0); Text("Týždeň").tag(1); Text("Rok").tag(2); Text("Výroby").tag(3)
            }
            .pickerStyle(.segmented)
            .padding(.horizontal, 14).padding(.top, 8)
            if mode == 3 { prods } else {
                HStack(spacing: 6) {
                    Button { step(-1) } label: { Image(systemName: "chevron.up").frame(width: 38, height: 32).contentShape(Rectangle()) }
                    Button { step(1) } label: { Image(systemName: "chevron.down").frame(width: 38, height: 32).contentShape(Rectangle()) }
                    Text(title).font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                    Spacer(minLength: 4)
                    Button("Dnes") { anchor = Cal.today }.font(.subheadline.weight(.semibold))
                }
                .tint(blue)
                .padding(.horizontal, 10).padding(.vertical, 4)
                Divider()
                switch mode {
                case 1: PagedScroll(range: range(1), index: index(1)) { i, h in week(first(i, 1), h) }
                case 2: PagedScroll(range: range(2), index: index(2)) { i, h in year(i, h) }
                default: PagedScroll(range: range(0), index: index(0)) { i, h in month(i / 12, i % 12 + 1, h) }
                }
            }
        }
        .sheet(isPresented: Binding(get: { picked != nil }, set: { if !$0 { picked = nil } })) {
            NavigationStack {
                GlassList { if let d = picked { dayRow(d) } }
                    .navigationTitle(picked.map { prettyDate($0) } ?? "")
                    .navigationBarTitleDisplayMode(.inline)
                    .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { picked = nil } } }
            }
            .presentationDetents([.medium, .large])
        }
    }

    private var title: String {
        let c = Cal.ymd(anchor)
        if mode == 2 { return "\(c.y)" }
        if mode == 0 { return "\(monthNames[c.m - 1]) \(c.y)" }
        let a = Cal.ymd(anchor - Cal.wd(anchor)), b = Cal.ymd(anchor - Cal.wd(anchor) + 6)
        return "\(a.d). \(a.m). – \(b.d). \(b.m). \(b.y)"
    }

    private func label(_ e: PlanEntry, _ q: PlanProd) -> String { (q.code.isEmpty ? "" : q.code + "/") + e.lbl }

    // MARK: mesiac
    private func month(_ y: Int, _ m: Int, _ h: CGFloat) -> some View {
        let start = Cal.num(y, m, 1), lead = Cal.wd(start), n = Cal.daysIn(y, m)
        let rows = (lead + n + 6) / 7
        let ch = (h - 60 - CGFloat(rows) * 3) / CGFloat(rows)
        return VStack(alignment: .leading, spacing: 3) {
            Text("\(monthNames[m - 1]) \(String(y))").font(.title3.bold()).foregroundColor(blue).frame(height: 28)
            HStack(spacing: 3) { ForEach(wdNames, id: \.self) { w in Text(w).font(.caption.weight(.semibold)).foregroundColor(.secondary).frame(maxWidth: .infinity) } }.frame(height: 18)
            ForEach(0..<rows, id: \.self) { r in
                HStack(spacing: 3) {
                    ForEach(0..<7, id: \.self) { c in
                        let k = r * 7 + c - lead
                        if k >= 0 && k < n { cell(start + k, k + 1, c > 4, ch) } else { Color.clear.frame(maxWidth: .infinity).frame(height: ch) }
                    }
                }
            }
        }
        .padding(.horizontal, 6).padding(.top, 4)
    }

    private func cell(_ n: Int, _ d: Int, _ weekend: Bool, _ h: CGFloat) -> some View {
        let iso = Cal.iso(n), es = plan.byDate[iso] ?? [], hol = plan.hd[iso] ?? "", now = n == Cal.today
        let room = max(1, Int((h - 24 - (hol.isEmpty ? 0 : 13)) / 15))
        let shown = Array(es.prefix(es.count > room ? max(room - 1, 1) : room))
        return Button { picked = iso } label: {
            VStack(spacing: 2) {
                Text("\(d)").font(Font.caption.weight(now || !hol.isEmpty ? .bold : .regular))
                    .foregroundColor(now ? .white : (!hol.isEmpty ? red : (weekend ? .secondary : .primary)))
                    .frame(width: 20, height: 18).background(Capsule().fill(now ? blue : .clear))
                ForEach(shown) { e in
                    if let q = plan.byId[e.prod] {
                        Text(label(e, q)).font(Font.system(size: 9, weight: .bold)).lineLimit(1).minimumScaleFactor(0.5)
                            .frame(maxWidth: .infinity).frame(height: 13)
                            .background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color)).cornerRadius(3)
                    }
                }
                if es.count > shown.count { Text("+\(es.count - shown.count)").font(Font.system(size: 9, weight: .bold)).foregroundColor(.secondary) }
                if !hol.isEmpty { Text(hol).font(Font.system(size: 9, weight: .bold)).foregroundColor(red).lineLimit(1).minimumScaleFactor(0.6) }
                Spacer(minLength: 0)
            }
            .padding(2).frame(maxWidth: .infinity).frame(height: h)
            .background(!hol.isEmpty ? red.opacity(0.14) : (weekend ? GlassLook.paneLow : GlassLook.pane)).cornerRadius(8)
            .overlay(RoundedRectangle(cornerRadius: 8).stroke(now ? LinearGradient(colors: [blue, blue], startPoint: .top, endPoint: .bottom) : GlassLook.edge, lineWidth: now ? 1.5 : 0.5))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    // MARK: týždeň
    private func week(_ mon: Int, _ h: CGFloat) -> some View {
        let rh = (h - 8 - 7 * 4) / 7
        return VStack(spacing: 4) {
            ForEach(0..<7, id: \.self) { i in
                let n = mon + i, iso = Cal.iso(n), es = plan.byDate[iso] ?? [], hol = plan.hd[iso] ?? "", now = n == Cal.today, c = Cal.ymd(n)
                let room = max(1, Int((rh - 6 - (hol.isEmpty ? 0 : 15)) / 25))
                let shown = Array(es.prefix(room))
                Button { picked = iso } label: {
                    HStack(alignment: .top, spacing: 10) {
                        VStack(spacing: 0) {
                            Text(wdNames[i]).font(.caption.weight(.semibold))
                            Text("\(c.d).").font(.title3.bold())
                            if es.count > shown.count { Text("+\(es.count - shown.count)").font(.caption2.bold()) }
                        }
                        .foregroundColor(now ? blue : (!hol.isEmpty ? red : (i > 4 ? .secondary : .primary))).frame(width: 40)
                        VStack(alignment: .leading, spacing: 3) {
                            if !hol.isEmpty { Text(hol).font(.caption2.bold()).foregroundColor(red).lineLimit(1) }
                            ForEach(shown) { e in if let q = plan.byId[e.prod] { bar(e, q).frame(height: 22) } }
                        }
                        Spacer(minLength: 0)
                    }
                    .padding(4).frame(maxWidth: .infinity, alignment: .topLeading).frame(height: rh, alignment: .topLeading)
                    .background(!hol.isEmpty ? red.opacity(0.12) : (i > 4 ? GlassLook.paneLow : GlassLook.pane)).cornerRadius(12)
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(now ? LinearGradient(colors: [blue, blue], startPoint: .top, endPoint: .bottom) : GlassLook.edge, lineWidth: now ? 1.5 : 0.5))
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 8).padding(.top, 6)
    }

    private func bar(_ e: PlanEntry, _ q: PlanProd) -> some View {
        HStack(spacing: 8) {
            Text(q.name).font(.footnote.weight(.semibold)).lineLimit(1)
            Spacer(minLength: 4)
            Text(label(e, q)).font(.footnote.bold()).lineLimit(1)
        }
        .padding(.horizontal, 8).frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color)).cornerRadius(5)
    }

    // MARK: rok
    private func year(_ y: Int, _ h: CGFloat) -> some View {
        let mh = (h - 48) / 4
        return VStack(alignment: .leading, spacing: 4) {
            Text(String(y)).font(.title3.bold()).foregroundColor(blue).frame(height: 28)
            ForEach(0..<4, id: \.self) { r in
                HStack(spacing: 10) { ForEach(1..<4, id: \.self) { c in mini(y, r * 3 + c, mh) } }
            }
        }
        .padding(.horizontal, 10).padding(.top, 4)
    }

    private func mini(_ y: Int, _ m: Int, _ h: CGFloat) -> some View {
        let start = Cal.num(y, m, 1), lead = Cal.wd(start), n = Cal.daysIn(y, m), ch = max(7, (h - 34) / 6 - 1)
        return Button { anchor = start; mode = 0 } label: {
            VStack(alignment: .leading, spacing: 1) {
                Text(monthNames[m - 1]).font(.caption.bold()).lineLimit(1).frame(height: 16)
                ForEach(0..<6, id: \.self) { r in
                    HStack(spacing: 1) {
                        ForEach(0..<7, id: \.self) { c in
                            let k = r * 7 + c - lead
                            if k >= 0 && k < n { dot(start + k, k + 1, c > 4, ch) } else { Color.clear.frame(maxWidth: .infinity).frame(height: ch) }
                        }
                    }
                }
            }
            .padding(6).background(RoundedRectangle(cornerRadius: 12).fill(GlassLook.pane)).overlay(RoundedRectangle(cornerRadius: 12).stroke(GlassLook.edge, lineWidth: 0.5))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    private func dot(_ n: Int, _ d: Int, _ weekend: Bool, _ h: CGFloat) -> some View {
        let iso = Cal.iso(n), q = plan.byDate[iso]?.first.flatMap { plan.byId[$0.prod] }, hol = plan.hd[iso] != nil, now = n == Cal.today
        return Text("\(d)").font(Font.system(size: min(10, h * 0.7), weight: q != nil || now ? .bold : .regular)).minimumScaleFactor(0.5).lineLimit(1)
            .foregroundColor(q.map { Color.textOn($0.color) } ?? (hol ? red : (weekend ? .secondary : .primary)))
            .frame(maxWidth: .infinity).frame(height: h)
            .background(RoundedRectangle(cornerRadius: 2).fill(q.map { Color(hex: $0.color) } ?? .clear))
            .overlay(RoundedRectangle(cornerRadius: 2).stroke(now ? blue : .clear, lineWidth: 1.5))
    }

    // MARK: detail dňa
    private func dayRow(_ d: String) -> some View {
        let es = plan.byDate[d] ?? [], hol = plan.hd[d] ?? ""
        return VStack(alignment: .leading, spacing: 10) {
            Text(Cal.parse(d).map { wdLong[Cal.wd($0)] } ?? "").font(.callout).foregroundColor(.secondary)
            if !hol.isEmpty { Text(hol).font(.callout.italic()).foregroundColor(red) }
            ForEach(plan.marks.filter { $0.from <= d && d <= $0.to }) { m in
                HStack(spacing: 10) { Circle().fill(Color(hex: m.color)).frame(width: 14, height: 14); Text(m.text).font(.callout) }
            }
            if es.isEmpty { Text("Žiadna výroba.").foregroundColor(.secondary) }
            ForEach(es) { e in
                if let q = plan.byId[e.prod] {
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 10) {
                            Text(q.name).font(.callout.bold())
                            Spacer(minLength: 8)
                            Text(label(e, q)).font(.callout.bold())
                        }
                        let sub = [plan.teams[q.team] ?? "", q.place].filter { !$0.isEmpty }.joined(separator: " · ")
                        if !sub.isEmpty { Text(sub).font(.footnote) }
                    }
                    .padding(.horizontal, 12).padding(.vertical, 8)
                    .background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color)).cornerRadius(8)
                }
            }
        }
        .padding(.vertical, 4)
    }

    var prods: some View {
        GlassList {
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
                    }
            if !plan.marks.isEmpty {
                Section("Obmedzenia") {
                    ForEach(plan.marks) { m in
                        HStack(spacing: 12) {
                            Circle().fill(Color(hex: m.color)).frame(width: 22, height: 22)
                            Text("\(prettyDate(m.from)) – \(prettyDate(m.to))   \(m.text)").font(.callout)
                        }
                                    }
                }
            }
        }
    }
}
