import SwiftUI

/// Preprodukcia – harmonogram výroby (úpravy: PlanEdit.swift). Dni sú vopred vypočítané v appke (plan.cache), inak sa dopočítajú zjednodušene.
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

private struct WeekTop: PreferenceKey {
    static var defaultValue: [Int: CGFloat] = [:]
    static func reduce(value: inout [Int: CGFloat], nextValue: () -> [Int: CGFloat]) { value.merge(nextValue()) { _, b in b } }
}

/// Týždne pod sebou (každý s modrou hlavičkou), plynulé posúvanie. `index` = týždeň, ktorý je práve hore.
private struct WeekScroll<W: View>: View {
    let range: ClosedRange<Int>
    @Binding var index: Int
    let height: (Int) -> CGFloat
    let hover: Int?                                 // deň pod prstom pri presúvaní
    @ViewBuilder let page: (Int) -> W
    @State private var shown: Int?
    @State private var ready = false

    var body: some View {
        ScrollViewReader { p in
            ScrollView(showsIndicators: false) {
                LazyVStack(spacing: 10) {
                    ForEach(Array(range), id: \.self) { i in
                        page(i).frame(height: height(i), alignment: .top)
                            .background(GeometryReader { q in Color.clear.preference(key: WeekTop.self, value: [i: q.frame(in: .named("rdweeks")).minY]) })
                            .id(i)
                    }
                }
                .padding(.horizontal, 8).padding(.vertical, 8)
            }
            .coordinateSpace(name: "rdweeks")
            .onPreferenceChange(WeekTop.self) { t in
                guard ready, let i = (t.filter { $0.value <= 60 }.max { $0.value < $1.value } ?? t.min { $0.value < $1.value })?.key, i != shown else { return }
                shown = i
                if index != i { index = i }
            }
            .onAppear {
                shown = index
                DispatchQueue.main.async {
                    p.scrollTo(index, anchor: .top)
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { p.scrollTo(index, anchor: .top); ready = true }
                }
            }
            .onChange(of: index) { i in if i != shown { shown = i; p.scrollTo(i, anchor: .top) } }
            .onChange(of: hover) { n in edge(p, n) }
        }
    }
}

/// Pri presúvaní výroby sa kalendár pri okraji posúva sám: dni okolo cieľa musia byť vidieť.
@MainActor private func edge(_ p: ScrollViewProxy, _ n: Int?) {
    guard let n = n else { return }
    withAnimation(.linear(duration: 0.25)) { p.scrollTo("d\(n + 4)"); p.scrollTo("d\(n - 2)") }
}

private struct MonthLeft: PreferenceKey {
    static var defaultValue: [Int: CGFloat] = [:]
    static func reduce(value: inout [Int: CGFloat], nextValue: () -> [Int: CGFloat]) { value.merge(nextValue()) { _, b in b } }
}

/// Strany ako plochy na iPhone: ide presne za prstom a po pustení dosadne na celú stranu (iOS 17+; na 16 voľné posúvanie).
private struct MonthTargets: ViewModifier {
    func body(content: Content) -> some View { if #available(iOS 17, *) { content.scrollTargetLayout() } else { content } }
}
private struct MonthPaging: ViewModifier {
    func body(content: Content) -> some View { if #available(iOS 17, *) { content.scrollTargetBehavior(.paging) } else { content } }
}

/// Mesiace vedľa seba.
/// Každý mesiac je súvislý stĺpec dní s modrou hlavičkou. `index` = mesiac, ktorý zaberá väčšinu obrazovky.
private struct MonthPager<H: View, W: View>: View {
    let range: ClosedRange<Int>
    @Binding var index: Int
    let anchor: Int                                 // zvolený deň – jeho týždeň je po otvorení hore
    let jump: Int                                   // „Dnes“: posunúť aj zvislo
    let hover: Int?
    @ViewBuilder let head: (Int) -> H               // mesiac – hlavička ostáva hore aj pri posúvaní
    @ViewBuilder let days: (Int) -> W               // mesiac
    @State private var shown: Int?
    @State private var ready = false

    var body: some View {
        GeometryReader { g in
            ScrollViewReader { p in
                ScrollView(.horizontal, showsIndicators: false) {
                    LazyHStack(alignment: .top, spacing: 0) {
                        ForEach(Array(range), id: \.self) { i in
                            column(i).padding(.horizontal, 8).frame(width: g.size.width, height: g.size.height)      // strana = celá šírka
                                .background(GeometryReader { q in Color.clear.preference(key: MonthLeft.self, value: [i: q.frame(in: .named("rdmonths")).minX]) })
                                .id(i)
                        }
                    }
                    .modifier(MonthTargets())
                }
                .modifier(MonthPaging())
                .coordinateSpace(name: "rdmonths")
                .onPreferenceChange(MonthLeft.self) { t in
                    guard ready, let i = t.filter({ $0.value <= g.size.width / 2 }).max(by: { $0.value < $1.value })?.key, i != shown else { return }
                    shown = i
                    if index != i { index = i }
                }
                .onAppear {
                    shown = index
                    DispatchQueue.main.async {
                        p.scrollTo(index, anchor: .center)
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { p.scrollTo(index, anchor: .center); ready = true }
                    }
                }
                .onChange(of: index) { i in if i != shown { shown = i; withAnimation { p.scrollTo(i, anchor: .center) } } }
                .onChange(of: jump) { _ in shown = index; withAnimation { p.scrollTo(index, anchor: .center) } }
            }
        }
        .ignoresSafeArea(edges: .bottom)
    }

    private func column(_ i: Int) -> some View {
        VStack(spacing: 0) {
            head(i)
            ScrollViewReader { p in
                ScrollView(showsIndicators: false) {
                    VStack(spacing: 0) { days(i) }
                        .background(PlanLook.row)
                        .clipShape(BottomRound())
                        .padding(.bottom, 110)      // miesto pre plávajúcu dolnú lištu
                }
                .onAppear { DispatchQueue.main.async { go(p, i, false) } }
                .onChange(of: jump) { _ in go(p, i, true) }
                .onChange(of: hover) { n in if i == index { edge(p, n) } }
            }
        }
        .padding(.top, 8)
    }

    private func go(_ p: ScrollViewProxy, _ i: Int, _ smooth: Bool) {
        let c = Cal.ymd(anchor)
        guard c.y * 12 + c.m - 1 == i else { return }
        let n = max(anchor - Cal.pos(anchor), Cal.num(c.y, c.m, 1))      // začiatok týždňa, najskôr 1. v mesiaci
        if smooth { withAnimation { p.scrollTo("d\(n)", anchor: .top) } } else { p.scrollTo("d\(n)", anchor: .top) }
    }
}

private struct TopRound: Shape {
    func path(in r: CGRect) -> Path { Path(UIBezierPath(roundedRect: r, byRoundingCorners: [.topLeft, .topRight], cornerRadii: CGSize(width: 12, height: 12)).cgPath) }
}
private struct BottomRound: Shape {
    func path(in r: CGRect) -> Path { Path(UIBezierPath(roundedRect: r, byRoundingCorners: [.bottomLeft, .bottomRight], cornerRadii: CGSize(width: 12, height: 12)).cgPath) }
}

struct PlanBody: View {
    let plan: PlanData                          // vrátane prekrytých kalendárov
    let own: PlanData                           // iba tento kalendár
    @ObservedObject var store: PlanStore
    var lib = ""                                // knižnica kalendára (výroby bez vlastnej knižnice)
    var id = ""
    var name = ""
    @ObservedObject private var link = CalLink.shared
    @State private var logos: [String: UIImage] = [:]
    @State private var mode = UserDefaults.standard.integer(forKey: "planView")      // predvolené z Nastavení; 0 mesiac, 1 týždeň, 2 rok, 3 výroby, 4 deň
    @State private var anchor = Cal.today       // deň, ktorý určuje zobrazený mesiac / týždeň / rok
    @State private var jump = 0              // ťuknutia na „Dnes“
    @State private var picking = false       // výber viacerých dní výrob na spoločný presun
    @State private var picked: Set<String> = []          // „výroba|štítok“
    @State private var panel: Panel? = nil
    @State private var hover: Int? = nil        // deň, nad ktorým sa drží presúvaná výroba
    @State private var turn: Task<Void, Never>? = nil
    @State private var ask: Ask? = nil
    private enum Panel: Identifiable {
        case day(String), form(PlanProd?, Int), over
        var id: String { switch self { case .day(let d): return d; case .form(let q, let n): return "f\(q?.id ?? "")\(n)"; case .over: return "over" } }
    }
    private struct Ask { let op: [String: Any], problems: [String], done: String }
    @AppStorage("weekStart") private var weekStart = "mon"      // prekreslí kalendár po zmene nastavenia
    @AppStorage("planView") private var planView = 0
    @AppStorage("planMonth") private var planMonth = "cards"      // cards = Mesiac (súvislý stĺpec dní), grid = Mesiac kompaktný (mriežka)
    private let red = Color(hex: "#E03C3C")
    private let blue = Color(hex: "#2F80ED")

    // poradové číslo strany: mesiac = rok × 12 + mesiac, týždeň = číslo pondelka / 7, rok
    private func idx(_ n: Int, _ m: Int) -> Int {
        if m == 4 { return n }
        let c = Cal.ymd(n)
        if m == 1 { return Cal.week(n, Cal.sun) }
        return m == 2 ? c.y : c.y * 12 + c.m - 1
    }
    private func first(_ i: Int, _ m: Int) -> Int {
        if m == 4 { return i }
        if m == 1 { return i * 7 - 3 - Cal.sun }
        return m == 2 ? Cal.num(i, 1, 1) : Cal.num(i / 12, i % 12 + 1, 1)
    }
    private var years: ClosedRange<Int> {
        let ys = plan.byDate.keys.compactMap { Int($0.prefix(4)) } + [Cal.ymd(Cal.today).y]
        return ((ys.min() ?? 2026) - 1)...((ys.max() ?? 2026) + 1)
    }
    private func range(_ m: Int) -> ClosedRange<Int> { idx(Cal.num(years.lowerBound, 1, 1), m)...idx(Cal.num(years.upperBound, 12, 31), m) }
    private func index(_ m: Int) -> Binding<Int> {
        Binding(get: { idx(anchor, m) }, set: { i in if idx(anchor, m) != i { anchor = idx(Cal.today, m) == i ? Cal.today : first(i, m) } })
    }
    private var cards: Bool { mode == 0 && planMonth != "grid" }
    private func step(_ d: Int) {
        let i = min(max(idx(anchor, mode) + d, range(mode).lowerBound), range(mode).upperBound)
        index(mode).wrappedValue = i
    }

    var body: some View {
        VStack(spacing: 0) {
            Picker("", selection: $mode) {
                Text("Mesiac").tag(0); Text("Týždeň").tag(1); Text("Deň").tag(4); Text("Rok").tag(2); Text("Výroby").tag(3)
            }
            .pickerStyle(.segmented).onChange(of: planView) { mode = $0 }
            .padding(.horizontal, 14).padding(.top, 8)
            if mode == 3 { prods } else {
                HStack(spacing: 6) {
                    turner(-1, cards ? "chevron.left" : "chevron.up")
                    turner(1, cards ? "chevron.right" : "chevron.down")
                    Text(title).font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                    Spacer(minLength: 4)
                    Button { picking.toggle(); picked = [] } label: { Image(systemName: picking ? "checkmark.circle.fill" : "checkmark.circle").frame(width: 34, height: 32).contentShape(Rectangle()) }.accessibilityLabel("Vybrať viac")
                    Button { panel = .over } label: { Image(systemName: "square.stack.3d.up" + (plan.prods.count > own.prods.count ? ".fill" : "")).frame(width: 34, height: 32).contentShape(Rectangle()) }.accessibilityLabel("Prekryť kalendáre")
                    Button("Dnes") { anchor = Cal.today; jump += 1 }.font(.subheadline.weight(.semibold))
                }
                .tint(blue)
                .padding(.horizontal, 10).padding(.vertical, 4)
                if picking { pickBar }
                Divider()
                switch mode {
                case 1: WeekScroll(range: range(1), index: index(1), height: weekH, hover: hover) { i in week(i) }
                case 4: PagedScroll(range: range(4), index: index(4)) { i, _ in day(i) }
                case 2: PagedScroll(range: range(2), index: index(2)) { i, h in year(i, h) }
                default:
                    if cards {
                        MonthPager(range: range(0), index: index(0), anchor: anchor, jump: jump, hover: hover, head: monthHead, days: monthDays)
                    } else {
                        PagedScroll(range: range(0), index: index(0)) { i, h in month(i / 12, i % 12 + 1, h) }
                            .simultaneousGesture(DragGesture(minimumDistance: 30).onEnded { g in      // aj v mriežke: do strán = iný mesiac
                                if abs(g.translation.width) > 60, abs(g.translation.width) > abs(g.translation.height) * 2 { step(g.translation.width < 0 ? 1 : -1) }
                            })
                    }
                }
            }
        }
        .task(id: plan.stamp) { await loadLogos() }
        .task(id: "\(own.stamp)|\(link.on)|\(link.marks)") { await link.sync(own, id: id, name: lib.isEmpty || lib == name ? name : lib + " – " + name) }
        .overlay(alignment: .bottomTrailing) {      // veľké (+): ťuknutie = nová výroba, podržanie a presun = nová výroba na daný deň
            bigPlus
                .onTapGesture { panel = .form(nil, mode == 4 ? anchor : Cal.today) }
                .draggable("rdplan-new") { Text("Nová výroba").font(.footnote.bold()).padding(8).background(blue).foregroundColor(.white) }
                .accessibilityLabel("Nová výroba").accessibilityAddTraits(.isButton)
                .padding(.trailing, 18).padding(.bottom, 16)
        }
        .overlay(alignment: .bottom) {
            if !store.toast.isEmpty {
                HStack(spacing: 12) {
                    Text(store.toast).font(.footnote.weight(.semibold)).multilineTextAlignment(.leading)
                    if store.canUndo { Button("Vrátiť") { store.undo() }.font(.footnote.bold()).tint(blue) }
                }
                .padding(.horizontal, 16).padding(.vertical, 11).glass(Capsule()).padding(.horizontal, 20).padding(.bottom, 88)
            }
        }
        .alert("Presun porušuje podmienky", isPresented: Binding(get: { ask != nil }, set: { if !$0 { ask = nil } })) {
            Button("Presunúť aj tak", role: .destructive) { if let a = ask { store.run(a.op, done: a.done, force: true) } }
            Button("Zrušiť", role: .cancel) {}
        } message: { Text(ask?.problems.joined(separator: "\n") ?? "") }
        .sheet(item: $panel) { x in
            NavigationStack {
                switch x {
                case .form(let q, let n): PlanProdForm(store: store, own: own, prod: q, day: n, lib: lib)
                case .over: PlanOverView(dav: store.dav, current: store.path) { Task { await store.loadOvers() } }
                case .day(let d):
                    GlassList { dayRow(d) }
                        .safeAreaInset(edge: .bottom) {          // veľké (+) v strede dole
                            Button { panel = .form(nil, Cal.parse(d) ?? Cal.today) } label: { bigPlus }
                                .buttonStyle(.plain).padding(.bottom, 8).accessibilityLabel("Nová výroba od tohto dňa")
                        }
                        .navigationTitle(prettyDate(d))
                        .navigationBarTitleDisplayMode(.inline)
                        .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { panel = nil } } }
                }
            }
            .presentationDetents([.medium, .large])
            .solidSheet()          // priesvitné sklo robilo tlačidlá v okne takmer neviditeľnými
        }
    }

    /// Šípka v lište; keď sa nad ňou drží presúvaná výroba, listuje ďalej.
    private func turner(_ d: Int, _ icon: String) -> some View {
        Button { step(d) } label: { Image(systemName: icon).frame(width: 38, height: 32).contentShape(Rectangle()) }
            .dropDestination(for: String.self) { _, _ in false } isTargeted: { t in
                turn?.cancel(); turn = nil
                if t { turn = Task { @MainActor in while !Task.isCancelled { step(d); try? await Task.sleep(nanoseconds: 900_000_000) } } }
            }
    }

    // MARK: presúvanie (podržať výrobu a preniesť na iný deň)
    private func movable(_ e: PlanEntry) -> Bool { !e.lbl.hasPrefix("+") && plan.byId[e.prod]?.over.isEmpty == true }

    @ViewBuilder private func grab<V: View>(_ e: PlanEntry, _ q: PlanProd, _ v: V) -> some View {
        if movable(e) {
            let k = e.prod + "|" + e.lbl, sel = picking && picked.contains(k)
            v.overlay(RoundedRectangle(cornerRadius: 6).stroke(Color.primary, lineWidth: sel ? 2.5 : 0).allowsHitTesting(false))
                .overlay(alignment: .topLeading) { if sel { Image(systemName: "checkmark.circle.fill").font(.system(size: 13)).foregroundStyle(.white, blue).offset(x: -4, y: -4) } }
                .overlay { if picking { Color.clear.contentShape(Rectangle()).onTapGesture { if picked.remove(k) == nil { picked.insert(k) } }.accessibilityAddTraits(.isButton) } }
                .draggable("rdplan|\(e.prod)|\(e.lbl)") {
                    Text(sel && picked.count > 1 ? "Vybrané dni: \(picked.count)" : q.name + "  " + label(e, q)).font(.footnote.bold()).lineLimit(1).padding(.horizontal, 12).padding(.vertical, 8).background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color))
                }
                .contextMenu { prodMenu(q, Cal.parse(e.date) ?? Cal.today) }
        } else { v.contextMenu { prodMenu(q, Cal.parse(e.date) ?? Cal.today) } }
    }

    /// Lišta výberu: ťuknutím na výrobu sa deň označí; označené sa presunú spolu (ťahaním alebo šípkami).
    private var pickBar: some View {
        HStack(spacing: 14) {
            Text(picked.isEmpty ? "Ťuknite na výroby, ktoré chcete presunúť" : "Vybrané dni: \(picked.count)").font(.footnote.weight(.semibold)).lineLimit(2)
            Spacer(minLength: 0)
            if !picked.isEmpty {
                Button("Celé výroby") { let ids = Set(picked.map { String($0.prefix { $0 != "|" }) }); picked = Set(own.entries.filter { ids.contains($0.prod) && !$0.lbl.hasPrefix("+") }.map { $0.prod + "|" + $0.lbl }) }.font(.footnote.weight(.semibold))
                Button { shift(-1) } label: { Image(systemName: "arrow.left.circle").font(.title3) }.accessibilityLabel("O deň skôr")
                Button { shift(1) } label: { Image(systemName: "arrow.right.circle").font(.title3) }.accessibilityLabel("O deň neskôr")
                Button { store.run(["op": "del", "keys": Array(picked)], done: "Vybrané dni sú zmazané."); picked = [] } label: { Image(systemName: "trash") }.tint(red).accessibilityLabel("Zmazať vybrané")
            }
        }
        .padding(.horizontal, 14).padding(.bottom, 6)
    }

    private func shift(_ d: Int) {
        guard let e = own.entries.first(where: { picked.contains($0.prod + "|" + $0.lbl) }), let n = Cal.parse(e.date) else { return }
        move(e.prod, e.lbl, n + d, keys: Array(picked))
    }

    private func move(_ prod: String, _ lbl: String, _ n: Int, keys: [String]) {
        let iso = Cal.iso(n), op: [String: Any] = ["op": "move", "prod": prod, "lbl": lbl, "date": iso, "keys": keys]
        let done = keys.count > 1 ? "Vybrané dni sú presunuté." : "\(own.byId[prod]?.name ?? "") – \(lbl) je \(prettyDate(iso))."
        let bad = store.run(op, done: done)
        if !bad.isEmpty { ask = Ask(op: op, problems: bad, done: done) }
    }

    private func spot<V: View>(_ n: Int, _ v: V) -> some View {
        v.overlay(RoundedRectangle(cornerRadius: 7).stroke(blue, lineWidth: hover == n ? 3 : 0).allowsHitTesting(false))
            .contentShape(Rectangle())
            .onTapGesture { panel = .day(Cal.iso(n)) }
            .contextMenu {           // podržanie dňa
                newProd(n)
                Button { panel = .day(Cal.iso(n)) } label: { Label("Otvoriť deň", systemImage: "calendar") }
            }
            .accessibilityAddTraits(.isButton)
            .dropDestination(for: String.self) { items, _ in drop(items.first ?? "", n) } isTargeted: { t in
                if t { hover = n } else if hover == n { hover = nil }
            }
    }

    private var bigPlus: some View {
        Image(systemName: "plus").font(.system(size: 30, weight: .semibold)).foregroundColor(.primary)
            .frame(width: 64, height: 64).glass(Circle()).shadow(color: .black.opacity(0.25), radius: 8, y: 3).contentShape(Circle())
    }

    private func newProd(_ n: Int) -> some View {
        Button { panel = .form(nil, n) } label: { Label("Nová výroba od \(prettyDate(Cal.iso(n)))", systemImage: "plus") }
    }

    /// Ponuka po podržaní výroby.
    @ViewBuilder private func prodMenu(_ q: PlanProd, _ n: Int) -> some View {
        newProd(n)
        if let o = own.byId[q.id] { Button { panel = .form(o, n) } label: { Label("Upraviť výrobu", systemImage: "pencil") } }
    }

    private func drop(_ s: String, _ n: Int) -> Bool {
        hover = nil
        if s == "rdplan-new" { panel = .form(nil, n); return true }
        let p = s.split(separator: "|", maxSplits: 2).map(String.init), iso = Cal.iso(n)
        guard p.count == 3, p[0] == "rdplan", own.byId[p[1]] != nil, let e = own.entries.first(where: { $0.prod == p[1] && $0.lbl == p[2] }), e.date != iso else { return false }
        let k = p[1] + "|" + p[2]
        move(p[1], e.lbl, n, keys: picking && picked.contains(k) ? Array(picked) : [])      // presúvaný je vo výbere = idú všetky označené
        return true
    }

    private var title: String {
        let c = Cal.ymd(anchor)
        if mode == 2 { return "\(c.y)" }
        if mode == 4 { return "\(wdLong[Cal.wd(anchor)]) \(c.d). \(c.m). \(c.y)" }
        if mode == 0 { return "\(monthNames[c.m - 1]) \(c.y)" }
        let a = Cal.ymd(anchor - Cal.pos(anchor) + 3)
        return "\(monthNames[a.m - 1]) \(a.y)"
    }

    private func label(_ e: PlanEntry, _ q: PlanProd) -> String { (q.code.isEmpty ? "" : q.code + "/") + e.lbl }

    // MARK: mesiac
    private func month(_ y: Int, _ m: Int, _ h: CGFloat) -> some View {
        let start = Cal.num(y, m, 1), lead = Cal.pos(start), n = Cal.daysIn(y, m)
        let rows = (lead + n + 6) / 7
        let ch = (h - 60 - CGFloat(rows) * 3) / CGFloat(rows)
        return VStack(alignment: .leading, spacing: 3) {
            Text("\(monthNames[m - 1]) \(String(y))").font(.title3.bold()).foregroundColor(blue).frame(height: 28)
            HStack(spacing: 3) { ForEach(Cal.sun == 1 ? [wdNames[6]] + wdNames.prefix(6) : wdNames, id: \.self) { w in Text(w).font(.caption.weight(.semibold)).foregroundColor(.secondary).frame(maxWidth: .infinity) } }.frame(height: 18)
            ForEach(0..<rows, id: \.self) { r in
                HStack(spacing: 3) {
                    ForEach(0..<7, id: \.self) { c in
                        let k = r * 7 + c - lead
                        if k >= 0 && k < n { cell(start + k, k + 1, Cal.wd(start + k) > 4, ch) } else { Color.clear.frame(maxWidth: .infinity).frame(height: ch) }
                    }
                }
            }
        }
        .padding(.horizontal, 6).padding(.top, 4)
    }

    private func cell(_ n: Int, _ d: Int, _ weekend: Bool, _ h: CGFloat) -> some View {
        let iso = Cal.iso(n), es = plan.byDate[iso] ?? [], hol = plan.hd[iso] ?? "", now = n == Cal.today
        let my = link.mine[iso] ?? []
        let room = max(1, Int((h - 24 - (hol.isEmpty ? 0 : 13)) / 15))
        let shown = Array(es.prefix(es.count > room ? max(room - 1, 1) : room))
        return spot(n, VStack(spacing: 2) {
                Text("\(d)").font(Font.caption.weight(now || !hol.isEmpty ? .bold : .regular))
                    .foregroundColor(now ? .white : (!hol.isEmpty ? red : (weekend ? .secondary : .primary)))
                    .frame(width: 20, height: 18).background(Capsule().fill(now ? blue : .clear))
                ForEach(shown) { e in
                    if let q = plan.byId[e.prod] {
                        grab(e, q, Text(label(e, q)).font(Font.system(size: 9, weight: .bold)).lineLimit(1).minimumScaleFactor(0.5)
                            .frame(maxWidth: .infinity).frame(height: 13)
                            .background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color)).cornerRadius(3).opacity(q.over.isEmpty ? 1 : 0.5))
                    }
                }
                if es.count > shown.count { Text("+\(es.count - shown.count)").font(Font.system(size: 9, weight: .bold)).foregroundColor(.secondary) }
                if !hol.isEmpty { Text(hol).font(Font.system(size: 9, weight: .bold)).foregroundColor(red).lineLimit(1).minimumScaleFactor(0.6) }
                ForEach(Array(my.prefix(max(0, room - shown.count)))) { m in      // moje udalosti z iPhonu: iba farebná linka a text
                    HStack(spacing: 2) { Capsule().fill(m.color).frame(width: 2.5); Text(m.title).font(Font.system(size: 9)).lineLimit(1); Spacer(minLength: 0) }.frame(height: 12)
                }
                Spacer(minLength: 0)
            }
            .padding(2).frame(maxWidth: .infinity).frame(height: h)
            .background(!hol.isEmpty ? red.opacity(0.14) : (weekend ? GlassLook.paneLow : GlassLook.pane)).cornerRadius(8)
            .overlay(RoundedRectangle(cornerRadius: 8).stroke(now ? LinearGradient(colors: [blue, blue], startPoint: .top, endPoint: .bottom) : GlassLook.edge, lineWidth: now ? 1.5 : 0.5)))
    }

    // MARK: týždeň – riadky ako v kalendári na Macu: deň, dátum, farebný pás výroby s tímom, logom, názvom a kódom
    private static let rowH: CGFloat = 36, headH: CGFloat = 32
    private func weekH(_ i: Int) -> CGFloat { Self.headH + (7 + CGFloat(plan.extraW[Cal.sun][i] ?? 0)) * Self.rowH }

    /// Zobrazenie Mesiac: hlavička s názvom mesiaca a pod ňou všetky jeho dni za sebou.
    private func monthHead(_ i: Int) -> some View {
        Text(verbatim: "\(monthNames[i % 12]) \(i / 12)").font(.headline).foregroundColor(.white)
            .frame(maxWidth: .infinity).frame(height: Self.headH + 6).background(blue)
            .clipShape(TopRound())
    }
    private func monthDays(_ i: Int) -> some View {
        let a = first(i, 0)
        return ForEach(a..<(a + Cal.daysIn(i / 12, i % 12 + 1)), id: \.self) { n in weekRow(n, Cal.wd(n)) }
    }

    /// Karta týždňa (zobrazenie Týždeň).
    private func week(_ i: Int) -> some View {
        let mon = first(i, 1), days = Array(mon...(mon + 6))
        let a = Cal.ymd(mon), b = Cal.ymd(mon + 6)
        return VStack(spacing: 0) {
            Text(verbatim: "\(a.d). \(a.m). – \(b.d). \(b.m). \(b.y)").font(.subheadline.bold()).foregroundColor(.white)
                .frame(maxWidth: .infinity).frame(height: Self.headH).background(blue)
            ForEach(days, id: \.self) { n in weekRow(n, Cal.wd(n)) }
        }
        .background(PlanLook.row)
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(GlassLook.edge, lineWidth: 0.5))
    }

    private func weekRow(_ n: Int, _ k: Int) -> some View {
        let iso = Cal.iso(n), es = plan.byDate[iso] ?? [], now = n == Cal.today, c = Cal.ymd(n), my = link.mine[iso] ?? []
        let mk = plan.marks.first { $0.from <= iso && iso <= $0.to && !$0.from.isEmpty }
        var hol = plan.hd[iso] ?? ""
        if let t = mk?.text, !t.isEmpty { if hol == t { hol = "" } else if hol.hasPrefix(t + " · ") { hol = String(hol.dropFirst(t.count + 3)) } }
        let isHol = !hol.isEmpty, tint: Color = isHol ? red : (now ? blue : .secondary)
        let weight: Font.Weight = isHol || now ? .bold : .medium
        return spot(n, HStack(spacing: 6) {
                Text(wdNames[k]).font(.system(size: 13, weight: weight)).foregroundColor(tint).frame(width: 20, alignment: .leading)
                Text(verbatim: String(format: "%02d.%02d.", c.d, c.m)).font(.system(size: 13, weight: weight).monospacedDigit()).foregroundColor(tint).frame(width: 48, alignment: .leading)
                    .overlay(alignment: .trailing) { if !my.isEmpty && !es.isEmpty { Circle().fill(my[0].color).frame(width: 5, height: 5).offset(x: 4) } }
                if es.isEmpty {
                    HStack(spacing: 4) {
                        if let t = mk?.text, !t.isEmpty { Text(t).foregroundColor(isHol ? .secondary : .primary) }
                        if isHol { Text(hol).foregroundColor(red).fontWeight(.bold) }
                    }
                    .font(.system(size: 12).italic()).lineLimit(1)
                    if let m = my.first {
                        Capsule().fill(m.color).frame(width: 3, height: 16)
                        Text(m.title + (my.count > 1 ? "  +\(my.count - 1)" : "")).font(.system(size: 12)).foregroundColor(.primary).lineLimit(1)
                    }
                    Spacer(minLength: 0)
                } else {
                    VStack(spacing: 3) { ForEach(es) { e in if let q = plan.byId[e.prod] { grab(e, q, bar(e, q).frame(height: Self.rowH - 7)) } } }
                }
            }
            .padding(.leading, 8).padding(.trailing, 5)
            .frame(maxWidth: .infinity, alignment: .leading)
            .frame(height: Self.rowH * CGFloat(max(1, es.count)))
            .background(isHol ? LinearGradient(colors: [red.opacity(0.22), red.opacity(0)], startPoint: .leading, endPoint: .trailing) : LinearGradient(colors: [.clear, .clear], startPoint: .leading, endPoint: .trailing))
            .background(mk.map { Color(hex: $0.color).opacity(0.28) } ?? (k == 5 ? PlanLook.sat : k == 6 ? PlanLook.sun : Color.clear))
            .overlay(alignment: .leading) { Rectangle().fill(mk.map { Color(hex: $0.color) } ?? (now ? blue : .clear)).frame(width: 4) }
            .overlay(alignment: .top) { Rectangle().fill(PlanLook.line).frame(height: 0.5) })
        .id("d\(n)")
    }

    private func on(_ k: String, _ def: Bool) -> Bool { plan.show[k] ?? def }

    private func bar(_ e: PlanEntry, _ q: PlanProd) -> some View {
        let team = on("team", true) ? plan.teams[q.team] ?? "" : ""
        let name = [on("name", true) ? q.name : "", on("place", false) ? q.place : "", on("note", false) ? q.note : ""].filter { !$0.isEmpty }.joined(separator: " – ")
        let ls = q.libs.isEmpty ? [lib] : q.libs
        return HStack(spacing: 5) {
            if !team.isEmpty { Text(team).font(.system(size: 13, weight: .medium)).lineLimit(1).fixedSize() }
            if ls.count > 3 { Circle().fill(red).frame(width: 13, height: 13) } else {
                ForEach(ls, id: \.self) { l in
                    if let im = logos[l] { Image(uiImage: im).resizable().scaledToFit().frame(maxWidth: 34, maxHeight: 18).background(Color.white).clipShape(RoundedRectangle(cornerRadius: 2)) }
                }
            }
            Text((name.isEmpty ? q.name : name) + (q.over.isEmpty ? "" : " · " + q.over)).font(.system(size: 13, weight: .semibold)).lineLimit(1).truncationMode(.tail)
            Spacer(minLength: 2)
            Text(on("code", true) ? label(e, q) : e.lbl).font(.system(size: 13, weight: .bold)).lineLimit(1).fixedSize()
        }
        .padding(.horizontal, 7).frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color)).clipShape(RoundedRectangle(cornerRadius: 6))
        .overlay(RoundedRectangle(cornerRadius: 6).stroke(Color.primary.opacity(q.over.isEmpty ? 0 : 0.6), style: StrokeStyle(lineWidth: 1, dash: [4, 3])))
        .opacity(q.over.isEmpty ? 1 : 0.55)      // prekrytý kalendár = priesvitne, prerušovaný okraj
    }

    /// Logá knižníc (logo.png / logo.jpg v priečinku knižnice) – najprv z pamäte telefónu, potom z cloudu.
    private func loadLogos() async {
        let dav = store.dav
        let names = Set(plan.prods.flatMap { $0.libs.isEmpty ? [lib] : $0.libs }).filter { !$0.isEmpty && logos[$0] == nil }
        if names.isEmpty { return }
        for n in names { if let im = LibLogo.cached(dav, n) { logos[n] = im } }
        for n in names where logos[n] == nil { if let im = await LibLogo.load(dav, n) { logos[n] = im } }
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
        let start = Cal.num(y, m, 1), lead = Cal.pos(start), n = Cal.daysIn(y, m), ch = max(7, (h - 34) / 6 - 1)
        return Button { anchor = start; mode = 0 } label: {
            VStack(alignment: .leading, spacing: 1) {
                Text(monthNames[m - 1]).font(.caption.bold()).lineLimit(1).frame(height: 16)
                ForEach(0..<6, id: \.self) { r in
                    HStack(spacing: 1) {
                        ForEach(0..<7, id: \.self) { c in
                            let k = r * 7 + c - lead
                            if k >= 0 && k < n { dot(start + k, k + 1, Cal.wd(start + k) > 4, ch) } else { Color.clear.frame(maxWidth: .infinity).frame(height: ch) }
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

    // MARK: deň – jedna strana = jeden deň
    private func day(_ n: Int) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline, spacing: 10) {
                Text("\(Cal.ymd(n).d)").font(.system(size: 44, weight: .bold)).foregroundColor(n == Cal.today ? blue : (plan.hd[Cal.iso(n)] == nil ? .primary : red))
                Text("\(monthNames[Cal.ymd(n).m - 1]) \(String(Cal.ymd(n).y))").font(.title3.weight(.semibold)).foregroundColor(.secondary)
                Spacer(minLength: 0)
            }
            dayRow(Cal.iso(n)).frame(maxWidth: .infinity, alignment: .leading).padding(16).glass(20)
                .contentShape(Rectangle()).contextMenu { newProd(n) }
        }
        .padding(.horizontal, 14).padding(.top, 12)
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
                        let sub = [plan.teams[q.team] ?? "", q.place, q.over].filter { !$0.isEmpty }.joined(separator: " · ")
                        if !sub.isEmpty { Text(sub).font(.footnote) }
                    }
                    .padding(.horizontal, 12).padding(.vertical, 8)
                    .background(Color(hex: q.color)).foregroundColor(Color.textOn(q.color)).cornerRadius(8).opacity(q.over.isEmpty ? 1 : 0.6)
                    .onTapGesture { if let o = own.byId[q.id] { panel = .form(o, Cal.parse(d) ?? Cal.today) } }      // úprava výroby
                    .contextMenu { prodMenu(q, Cal.parse(d) ?? Cal.today) }
                }
            }
            if es.contains(where: movable) { Text("Ťuknutím výrobu upravíte. V kalendári ju podržte a preneste na iný deň.").font(.caption).foregroundColor(.secondary) }
            let my = link.mine[d] ?? []
            if !my.isEmpty {
                Text("Moje udalosti").font(.footnote.weight(.semibold)).foregroundColor(.secondary).padding(.top, 4)
                ForEach(my) { m in
                    HStack(spacing: 8) { Capsule().fill(m.color).frame(width: 4, height: 22); Text(m.title).font(.callout); Spacer(minLength: 8); Text(m.time).font(.footnote).foregroundColor(.secondary) }
                }
            }
        }
        .padding(.vertical, 4)
    }

    var prods: some View {
        GlassList {
            Button { panel = .form(nil, Cal.today) } label: { Label("Nová výroba", systemImage: "plus") }
            ForEach(plan.prods) { q in
                let mine = plan.entries.filter { $0.prod == q.id }.map { $0.date }.sorted()
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 12) {
                        Circle().fill(Color(hex: q.color)).frame(width: 26, height: 26)
                        Text((q.code.isEmpty ? "" : q.code + " · ") + q.name).font(.headline)
                    }
                    Text([plan.teams[q.team] ?? "", q.place, q.over].filter { !$0.isEmpty }.joined(separator: " · ")).font(.callout).foregroundColor(.secondary)
                    if let a = mine.first, let b = mine.last { Text("\(prettyDate(a)) – \(prettyDate(b))   (\(mine.count) dní)").font(.callout) }
                    else { Text("bez dátumu").font(.callout).foregroundColor(.secondary) }
                }
                .padding(.vertical, 6).frame(maxWidth: .infinity, alignment: .leading).opacity(q.over.isEmpty ? 1 : 0.6)
                .contentShape(Rectangle()).onTapGesture { if let o = own.byId[q.id] { panel = .form(o, Cal.today) } }
                .contextMenu { prodMenu(q, Cal.today) }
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

/// Farby riadkov kalendára (rovnaké rozloženie ako na Macu: sobota svetlejšia, nedeľa tmavšia).
enum PlanLook {
    private static func dyn(_ l: UIColor, _ k: UIColor) -> Color { Color(UIColor { $0.userInterfaceStyle == .dark ? k : l }) }
    static let row = dyn(UIColor(white: 1, alpha: 0.82), UIColor(white: 1, alpha: 0.07))
    static let sat = dyn(UIColor(white: 0, alpha: 0.10), UIColor(white: 1, alpha: 0.08))
    static let sun = dyn(UIColor(white: 0, alpha: 0.18), UIColor(white: 1, alpha: 0.15))
    static let line = dyn(UIColor(white: 0, alpha: 0.12), UIColor(white: 1, alpha: 0.12))
}

private extension View {
    @ViewBuilder func solidSheet() -> some View {
        if #available(iOS 16.4, *) { presentationBackground(Color(UIColor.systemGroupedBackground)) } else { self }
    }
}
