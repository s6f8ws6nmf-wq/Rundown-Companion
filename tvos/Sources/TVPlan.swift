import SwiftUI

/// Udalosť z kalendára iPhonu (posiela ju iPhone appka do cloudu).
struct TVMyEvent: Codable, Hashable { let t, h, c: String }
private struct TVMyFile: Codable { let days: [String: [TVMyEvent]] }

/// Harmonogram výroby: tri mesiace na obrazovke (iba na pozeranie).
struct TVPlan: View {
    @EnvironmentObject var lib: LibStore
    @State private var data: PlanData?
    @State private var myDays: [String: [TVMyEvent]] = [:]
    @AppStorage("tvMine") private var showMine = true
    private func my(_ iso: String) -> [TVMyEvent] { showMine ? myDays[iso] ?? [] : [] }
    @AppStorage("tvPlan") private var chosen = ""  // id dokumentu kalendára (pamätá sa)
    @AppStorage("tvOverStamp") private var overStamp = 0     // zmena výberu v Nastaveniach
    @State private var month = TVPlan.now
    @FocusState private var day: Int?
    static var now: Int { let c = Cal.ymd(Cal.today); return c.y * 12 + c.m - 1 }
    private var plans: [DocInfo] { lib.docs("plan").filter { $0.file != nil } }
    private var key: String { plans.map { $0.id + ($0.file?.etag ?? "") }.joined() + chosen + (lib.lib?.path ?? "") + "\(overStamp)" }

    @State private var toToday = 0
    @FocusState private var line: Int?          // riadok (deň v mesiaci) v zobrazení troch mesiacov
    @AppStorage("tvCalMode") private var mode = 0          // 0 = tri mesiace, 1 = mesiac (mriežka)
    @State private var logos: [String: UIImage] = [:]        // logá knižníc (logo.png / logo.jpg)

    private let red = Color(red: 1, green: 0.42, blue: 0.40)

    /// Tri mesiace vedľa seba (vybraný v strede, riadky po dňoch ako v iPhone) alebo jeden mesiac v mriežke.
    var body: some View {
        VStack(spacing: 14) {
            HStack(spacing: 24) {
                Button { step(-1) } label: { Image(systemName: "chevron.left") }
                Button("Dnes") { withAnimation(.easeInOut(duration: 0.45)) { month = TVPlan.now }; toToday += 1 }
                Button { step(1) } label: { Image(systemName: "chevron.right") }
                ForEach([(0, "3 mesiace"), (1, "Mesiac")], id: \.0) { m, n in
                    Button { mode = m; day = nil } label: { Text(n).opacity(mode == m ? 1 : 0.5) }
                }
                if mode == 1 { Text("\(monthNames[month % 12]) \(String(month / 12))").font(.title3.bold()) }
                if plans.count > 1 { ForEach(plans) { p in Button(p.title) { chosen = p.id } } }
                Spacer(minLength: 0)
                if let d = data, shownDay != nil { Text(detail(d)).font(.caption2).lineLimit(2).multilineTextAlignment(.trailing) }
            }
            .frame(height: 70)
            .focusSection()
            if let d = data ?? (showMine && !myDays.isEmpty ? PlanData() : nil), mode == 1 {
                grid(d)
            } else if let d = data ?? (showMine && !myDays.isEmpty ? PlanData() : nil) {
                columns(d)
            } else {
                Spacer()
                Text(lib.loading ? "Načítavam…" : "V tejto knižnici nie je kalendár.").foregroundStyle(.secondary)
                Spacer()
            }
        }
        .padding(.horizontal, 30)
        .task(id: key) { await load() }
        .task(id: showMine) {
            while showMine && !Task.isCancelled {
                if let d = try? await lib.dav.get("Rundown – môj kalendár.json"), let f = try? JSONDecoder().decode(TVMyFile.self, from: d) { myDays = f.days }
                try? await Task.sleep(nanoseconds: 120_000_000_000)
            }
        }
    }

    private func grid(_ d: PlanData) -> some View {
        let y = month / 12, m = month % 12 + 1
        let first = Cal.num(y, m, 1), start = first - Cal.wd(first), rows = (Cal.wd(first) + Cal.daysIn(y, m) + 6) / 7
        return VStack(spacing: 8) {
            HStack(spacing: 8) { ForEach(wdNames, id: \.self) { Text($0).font(.caption.bold()).frame(maxWidth: .infinity) } }
            ForEach(0..<rows, id: \.self) { r in
                HStack(spacing: 8) { ForEach(0..<7, id: \.self) { c in cell(d, start + r * 7 + c, m) } }
            }
        }
        .focusSection()
    }

    private func cell(_ d: PlanData, _ n: Int, _ m: Int) -> some View {
        let c = Cal.ymd(n), iso = Cal.iso(n), list = d.byDate[iso] ?? []
        return VStack(alignment: .leading, spacing: 3) {
            Text("\(c.d)").font(.caption.bold()).foregroundStyle(n == Cal.today ? Color.accentColor : .primary)
            ForEach(list.prefix(3)) { e in
                let p = d.byId[e.prod]
                Text([p?.code.isEmpty == false ? p!.code : p?.name ?? "", e.lbl].filter { !$0.isEmpty }.joined(separator: " "))
                    .font(.system(size: 18, weight: .semibold)).lineLimit(1)
                    .padding(.horizontal, 6).frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color(hex: p?.color ?? "#999999"), in: RoundedRectangle(cornerRadius: 5))
                    .foregroundStyle(Color.textOn(p?.color ?? "#999999"))
                    // prekrytý kalendár = priesvitne, prerušovaný okraj
                    .overlay(RoundedRectangle(cornerRadius: 5).stroke(Color.white.opacity(p?.over.isEmpty == false ? 0.9 : 0), style: StrokeStyle(lineWidth: 2, dash: [6, 4])))
                    .opacity(p?.over.isEmpty == false ? 0.6 : 1)
            }
            if list.count > 3 { Text("+\(list.count - 3)").font(.system(size: 18)) }
            ForEach(Array(my(iso).prefix(max(0, 3 - list.count)).enumerated()), id: \.offset) { _, e in
                HStack(spacing: 5) { Circle().fill(Color(hex: e.c)).frame(width: 10, height: 10); Text(e.t).font(.system(size: 17)).lineLimit(1) }
            }
            Spacer(minLength: 0)
        }
        .padding(8)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        // políčok je veľa – sklo bez rozostrenia (lesk a hrana), nech kalendár ostane svižný
        .background(LinearGradient(colors: [Color.white.opacity(day == n ? 0.28 : d.hd[iso] != nil ? 0.20 : 0.11), Color.white.opacity(day == n ? 0.16 : d.hd[iso] != nil ? 0.08 : 0.03)], startPoint: .topLeading, endPoint: .bottomTrailing), in: RoundedRectangle(cornerRadius: 12))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(LinearGradient(colors: [Color.white.opacity(0.28), Color.white.opacity(0.06)], startPoint: .top, endPoint: .bottom), lineWidth: 1.5))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.primary, lineWidth: day == n ? 4 : 0))
        .opacity(c.m == m ? 1 : 0.35)
        .focusable().focused($day, equals: n)
    }

    private func days(_ i: Int) -> Range<Int> {
        let a = Cal.num(i / 12, i % 12 + 1, 1)
        return a..<(a + Cal.daysIn(i / 12, i % 12 + 1))
    }

    /// Tri mesiace v stĺpcoch, vybraný je v strede. Ovládač: hore/dole = dni, doľava/doprava = plynulý posun o mesiac.
    private func columns(_ d: PlanData) -> some View {
        let strip = Array((month - 2)...(month + 2))          // po jednom mesiaci navyše mimo obrazovky, aby posun bol plynulý
        let today = Cal.ymd(Cal.today).d
        return GeometryReader { geo in
            let w = (geo.size.width - 2 * gap) / 3
            VStack(spacing: 10) {
                HStack(spacing: gap) {
                    ForEach(strip, id: \.self) { i in
                        Text("\(monthNames[i % 12]) \(String(i / 12))").font(.system(size: 30, weight: .bold))
                            .frame(width: w, height: 60)
                            .tvGlass(30, focused: i == month)
                            .opacity(i == month ? 1 : 0.75)
                    }
                }
                .frame(width: geo.size.width)
                .clipped()
                ScrollViewReader { sc in
                    ScrollView {
                        VStack(spacing: 4) {
                            ForEach(1...31, id: \.self) { dd in
                                let h = rowHeight(d, dd)
                                HStack(spacing: gap) {
                                    ForEach(strip, id: \.self) { i in
                                        if dd <= days(i).count { cellRow(d, days(i).lowerBound + dd - 1, h, cursor: i == month && line == dd).frame(width: w) }
                                        else { Color.clear.frame(width: w, height: h) }
                                    }
                                }
                                .frame(width: geo.size.width)
                                .clipped()
                                .focusable().focused($line, equals: dd)
                                .id(dd)
                            }
                        }
                    }
                    .clipped()
                    .focusSection()
                    .defaultFocus($line, today)
                    .onMoveCommand { m in
                        if m == .left { step(-1) }
                        if m == .right { step(1) }
                    }
                    .task(id: toToday) {
                        try? await Task.sleep(nanoseconds: 200_000_000)           // až po rozložení riadkov
                        if month == TVPlan.now { sc.scrollTo(today, anchor: .center) }
                    }
                }
            }
        }
    }

    /// Výška riadku podľa dňa s najväčším počtom položiek vo viditeľných mesiacoch.
    private func rowHeight(_ d: PlanData, _ dd: Int) -> CGFloat {
        var most = 1
        for i in [month - 1, month, month + 1] {
            let iso: String = Cal.iso(days(i).lowerBound + dd - 1)
            let plan: Int = d.byDate[iso]?.count ?? 0
            let mine: Int = min(my(iso).count, 3)
            most = max(most, plan + mine)
        }
        return CGFloat(46 * most)
    }

    private var gap: CGFloat { 18 }
    private func step(_ by: Int) { withAnimation(.easeInOut(duration: 0.45)) { month += by } }

    private func cellRow(_ d: PlanData, _ n: Int, _ h: CGFloat, cursor: Bool) -> some View {
        let c = Cal.ymd(n), iso = Cal.iso(n), list = d.byDate[iso] ?? [], k = Cal.wd(n), today = n == Cal.today
        let mk = d.marks.first { $0.from <= iso && iso <= $0.to && !$0.from.isEmpty }
        let hol = d.hd[iso] ?? "", size: CGFloat = 22
        let tint: Color = !hol.isEmpty ? red : .white.opacity(today ? 1 : 0.85)
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        return HStack(spacing: 8) {
            Text(wdNames[k]).font(.system(size: size, weight: today ? .bold : .medium)).foregroundStyle(tint).frame(width: 32, alignment: .leading)
            Text(String(format: "%02d.%02d.", c.d, c.m)).font(.system(size: size, weight: today ? .bold : .medium).monospacedDigit()).foregroundStyle(tint).frame(width: 80, alignment: .leading)
            if list.isEmpty && my(iso).isEmpty {
                Text([mk?.text ?? "", hol].filter { !$0.isEmpty }.joined(separator: " · ")).font(.system(size: size * 0.9).italic()).lineLimit(1).foregroundStyle(tint)
                Spacer(minLength: 0)
            } else {
                VStack(spacing: 4) {
                    ForEach(list) { e in if let q = d.byId[e.prod] { bar(d, e, q, size).frame(height: 40) } }
                    mineRows(my(iso))
                }
            }
        }
        .padding(.horizontal, 12)
        .frame(maxWidth: .infinity)
        .frame(height: h)
        .background(mk.map { Color(hex: $0.color).opacity(0.35) } ?? (k >= 5 ? Color.black.opacity(0.22) : Color.white.opacity(0.10)), in: shape)
        .background(Color.white.opacity(cursor ? 0.30 : today ? 0.18 : 0), in: shape)
        .overlay(shape.strokeBorder(Color.white.opacity(cursor ? 1 : today ? 0.6 : 0.08), lineWidth: cursor ? 3 : 1.5))
    }

    /// Moje udalosti z iPhonu – pod výrobami, najviac tri riadky.
    @ViewBuilder private func mineRows(_ all: [TVMyEvent]) -> some View {
        let shown = Array(all.prefix(all.count > 3 ? 2 : 3))
        ForEach(Array(shown.enumerated()), id: \.offset) { _, e in
            HStack(spacing: 8) {
                Capsule().fill(Color(hex: e.c)).frame(width: 6, height: 26)
                if !e.h.isEmpty { Text(e.h).font(.system(size: 18).monospacedDigit()).opacity(0.8).lineLimit(1) }
                Text(e.t).font(.system(size: 20, weight: .medium)).lineLimit(1)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 8).frame(height: 40)
            .background(Color(hex: e.c).opacity(0.28), in: RoundedRectangle(cornerRadius: 7))
            .foregroundStyle(.white)
        }
        if all.count > shown.count { Text("+\(all.count - shown.count) ďalšie").font(.system(size: 18)).frame(maxWidth: .infinity, alignment: .leading).frame(height: 40) }
    }

    /// Pás výroby: tím, logo, názov a kód. Prekrytý kalendár je priesvitný s prerušovaným okrajom.
    private func bar(_ d: PlanData, _ e: PlanEntry, _ q: PlanProd, _ size: CGFloat) -> some View {
        let on = { (k: String, def: Bool) in d.show[k] ?? def }
        let team = on("team", true) ? d.teams[q.team] ?? "" : ""
        let code = on("code", true) && !q.code.isEmpty ? q.code + "/" + e.lbl : e.lbl
        let over = !q.over.isEmpty
        return HStack(spacing: 6) {
            if !team.isEmpty { Text(team).font(.system(size: size * 0.9, weight: .medium)).lineLimit(1).fixedSize() }
            ForEach(Array(libsOf(q).prefix(3)), id: \.self) { l in
                if let im = logos[l] { Image(uiImage: im).resizable().scaledToFit().frame(maxWidth: size * 2.2, maxHeight: size).background(Color.white).clipShape(RoundedRectangle(cornerRadius: 2)) }
            }
            Text(q.name + (over ? " · " + q.over : "")).font(.system(size: size, weight: .semibold)).lineLimit(1)
            Spacer(minLength: 2)
            Text(code).font(.system(size: size, weight: .bold)).lineLimit(1).fixedSize()
        }
        .padding(.horizontal, 8).frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(hex: q.color), in: RoundedRectangle(cornerRadius: 7))
        .foregroundStyle(Color.textOn(q.color))
        .overlay(RoundedRectangle(cornerRadius: 7).stroke(Color.white.opacity(over ? 0.9 : 0), style: StrokeStyle(lineWidth: 2, dash: [6, 4])))
        .opacity(over ? 0.62 : 1)
    }

    private func libsOf(_ q: PlanProd) -> [String] { q.libs.isEmpty ? [lib.lib?.name ?? ""] : q.libs }

    private func loadLogos(_ p: PlanData) async {
        for n in Set(p.prods.flatMap { libsOf($0) }) where !n.isEmpty && logos[n] == nil {
            guard let l = lib.libs.first(where: { $0.name == n }) else { continue }
            if let im = await TVLogos.load(lib.dav, l) { logos[n] = im }
        }
    }

    /// Deň pod kurzorom (v troch mesiacoch stredný stĺpec).
    private var shownDay: Int? {
        if mode == 1 { return day }
        guard let l = line, l <= days(month).count else { return nil }
        return days(month).lowerBound + l - 1
    }

    private func detail(_ d: PlanData) -> String {
        guard let n = shownDay else { return "" }
        let iso = Cal.iso(n)
        var out = [prettyDate(iso)]
        if let h = d.hd[iso] { out.append(h) }
        for e in d.byDate[iso] ?? [] { if let p = d.byId[e.prod] { out.append([p.name, p.code.isEmpty ? e.lbl : p.code + "/" + e.lbl, d.teams[p.team] ?? "", p.place, p.over].filter { !$0.isEmpty }.joined(separator: " ")) } }
        out += my(iso).map { [$0.h, $0.t].filter { !$0.isEmpty }.joined(separator: " ") }
        out += d.marks.filter { $0.from <= iso && iso <= ($0.to.isEmpty ? $0.from : $0.to) }.map(\.text)
        return out.filter { !$0.isEmpty }.joined(separator: "  ·  ")
    }

    private func load() async {
        guard let doc = plans.first(where: { $0.id == chosen }) ?? plans.first, let f = doc.file else { data = nil; return }
        guard let d = try? await lib.dav.get(f), var p = parsePlan(d) else { return }
        var overs: [(ref: OverRef, text: String)] = []          // prekryté kalendáre z Nastavení
        for r in TVOver.saved(lib.lib?.path ?? "") where r.path != f.path {
            if let t = try? await lib.dav.get(r.path) { overs.append((r, String(decoding: t, as: UTF8.self))) }
        }
        PlanOver.merge(&p, overs)
        p.index()
        data = p
        await loadLogos(p)
    }
}
