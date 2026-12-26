import SwiftUI

/// Harmonogram výroby po mesiacoch (iba na pozeranie).
struct TVPlan: View {
    @EnvironmentObject var lib: LibStore
    @State private var data: PlanData?
    @AppStorage("tvPlan") private var chosen = ""  // id dokumentu kalendára (pamätá sa)
    @AppStorage("tvOverStamp") private var overStamp = 0     // zmena výberu v Nastaveniach
    @State private var month = TVPlan.now
    @FocusState private var day: Int?
    static var now: Int { let c = Cal.ymd(Cal.today); return c.y * 12 + c.m - 1 }
    private var plans: [DocInfo] { lib.docs("plan").filter { $0.file != nil } }
    private var key: String { plans.map { $0.id + ($0.file?.etag ?? "") }.joined() + chosen + (lib.lib?.path ?? "") + "\(overStamp)" }

    var body: some View {
        let y = month / 12, m = month % 12 + 1
        let first = Cal.num(y, m, 1), start = first - Cal.wd(first), rows = (Cal.wd(first) + Cal.daysIn(y, m) + 6) / 7
        VStack(spacing: 16) {
            HStack(spacing: 30) {
                Button { month -= 1 } label: { Image(systemName: "chevron.left") }
                Text("\(monthNames[m - 1]) \(String(y))").font(.title2.bold()).frame(width: 520)
                Button { month += 1 } label: { Image(systemName: "chevron.right") }
                Button("Dnes") { month = TVPlan.now }
                if plans.count > 1 { ForEach(plans) { p in Button(p.title) { chosen = p.id } } }
            }
            if let d = data {
                HStack(spacing: 8) { ForEach(wdNames, id: \.self) { Text($0).font(.caption.bold()).frame(maxWidth: .infinity) } }
                VStack(spacing: 8) {
                    ForEach(0..<rows, id: \.self) { r in
                        HStack(spacing: 8) { ForEach(0..<7, id: \.self) { c in cell(d, start + r * 7 + c, m) } }
                    }
                }
                .focusSection()
                Text(detail(d)).font(.caption).lineLimit(2).padding(.horizontal, 30).frame(maxWidth: .infinity, minHeight: 70).tvGlass(22)
            } else {
                Spacer()
                Text(lib.loading ? "Načítavam…" : "V tejto knižnici nie je kalendár.").foregroundStyle(.secondary)
                Spacer()
            }
        }
        .padding(.horizontal, 50)
        .task(id: key) { await load() }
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

    private func detail(_ d: PlanData) -> String {
        guard let n = day else { return "" }
        let iso = Cal.iso(n)
        var out = [prettyDate(iso)]
        if let h = d.hd[iso] { out.append(h) }
        for e in d.byDate[iso] ?? [] { if let p = d.byId[e.prod] { out.append([p.name, e.lbl, p.place, p.over].filter { !$0.isEmpty }.joined(separator: " ")) } }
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
    }
}
