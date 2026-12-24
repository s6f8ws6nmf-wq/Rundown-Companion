import SwiftUI

// Prehliadač knižnice – rovnaký ako v appke na Macu: riadky prezentácia | scenár | dispozícia, prepojené dokumenty do seba zapadajú ako puzzle.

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
    static let r: CGFloat = 15

    func path(in q: CGRect) -> Path {
        let c: CGFloat = 12, r = PuzzleShape.r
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

enum Route: Hashable {
    case doc(DocInfo), cast(DavItem), edit(DocInfo)
}

/// Karta dokumentu – ikona a názov, počet dní a scén, KONCEPT / WORK / FINAL, pripnutie hore, prepojenie.
struct DocCard: View {
    @EnvironmentObject var lib: LibStore
    let doc: DocInfo
    var logs: [DocInfo] = []
    var shape = PuzzleShape()
    let open: (Route) -> Void
    let link: (DocInfo) -> Void
    @State private var removing = false

    private static let day: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "sk_SK"); f.dateFormat = "d. M. yyyy"; return f }()
    private static let tag: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyyMMdd_HHmm"; return f }()
    private var kc: Color { Kind.color(doc.kind) }
    private var concept: Bool { doc.state == "KONCEPT" && doc.scenes == 0 }
    private var meta: String {
        var a: [String] = concept ? [] : ["\(doc.days) dní", "\(doc.scenes) scén"]
        if let m = doc.modified { a.append(DocCard.day.string(from: m)) }
        return a.joined(separator: " · ")
    }
    private var workTag: String {
        let d = doc.workAt > 0 ? Date(timeIntervalSince1970: doc.workAt / 1000) : (doc.modified ?? Date())
        return "W_" + DocCard.tag.string(from: d)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .center, spacing: 8) {
                KindIcon(kind: doc.kind).grayscale(concept ? 1 : 0).opacity(concept ? 0.6 : 1)
                Text(doc.title).font(.subheadline.weight(.bold)).foregroundColor(doc.work ? kc : concept ? .rdMut : .rdInk).lineLimit(2)
                if !doc.ep.isEmpty { Text(doc.ep).font(.caption2.weight(.bold)).foregroundColor(.rdMut) }
                Spacer(minLength: 0)
            }
            HStack(spacing: 8) {
                Text(meta).font(.caption).foregroundColor(.rdMut).lineLimit(1).minimumScaleFactor(0.8)
                if doc.work { Text(workTag).font(.caption2.weight(.bold)).foregroundColor(kc).lineLimit(1).minimumScaleFactor(0.7) }
                Spacer(minLength: 0)
                stateChip
                if let l = logs.first {
                    Menu { ForEach(logs) { x in Button(x.title) { open(.doc(x)) } } } label: { chip("LOG", Kind.color("log"), filled: false) } primaryAction: { open(.doc(l)) }
                }
            }
            HStack(spacing: 8) {
                Button { Task { await lib.togglePin(doc) } } label: { icon(doc.work ? "pin.fill" : "pin", doc.work ? kc : .rdMut) }
                    .accessibilityLabel(doc.work ? "Odopnúť" : "Pripnúť hore")
                Button { link(doc) } label: { icon("link", doc.link.isEmpty ? .rdMut : kc) }
                if doc.kind == "scen" { Button { open(.edit(doc)) } label: { icon("square.and.pencil", .rdMut) } }
                Spacer(minLength: 0)
                Button { removing = true } label: { icon("trash", .red) }.accessibilityLabel("Zmazať alebo archivovať")
                if doc.kind == "scen" && TCLog.installed { Button { Task { await TCLog.send(doc, lib) } } label: { icon("timer", Kind.color("log")) } }
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 14).padding(.vertical, 12)
        .padding(.top, shape.vertical && shape.start == .joint ? 10 : 0)
        .padding(.leading, !shape.vertical && shape.start == .joint ? 12 : 0)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .glass(shape, tint: doc.work ? kc.opacity(0.2) : concept ? Color.gray.opacity(0.18) : .clear, line: doc.work ? kc : nil)
        .contentShape(shape)
        .onTapGesture { open(.doc(doc)) }
        .accessibilityElement(children: .contain)
        .draggable(doc.id)
        .removeDialog(doc, $removing, lib)
    }

    /// KONCEPT sa neprepína, WORK ↔ FINAL ťuknutím
    @ViewBuilder private var stateChip: some View {
        if let st = doc.state {
            if st == "KONCEPT" { chip(st, Color(red: 0.82, green: 0.6, blue: 0), filled: false) }
            else {
                let c = st == "FINAL" ? Color(red: 0.12, green: 0.54, blue: 0.30) : Color(red: 0.23, green: 0.42, blue: 0.84)
                Button { Task { await lib.toggleFinal(doc) } } label: { chip(st, c, filled: false) }
                    .buttonStyle(.plain).accessibilityHint(st == "FINAL" ? "Vrátiť na WORK" : "Označiť ako FINAL")
            }
        }
    }

    private func chip(_ t: String, _ c: Color, filled: Bool) -> some View {
        Text(t).font(.system(size: 11, weight: .heavy)).kerning(0.6)
            .padding(.horizontal, 10).frame(height: 26)
            .foregroundColor(filled ? .white : c)
            .background(RoundedRectangle(cornerRadius: 7).fill(filled ? c : c.opacity(0.08)))
            .overlay(RoundedRectangle(cornerRadius: 7).stroke(filled ? c : c.opacity(0.5)))
    }
    private func icon(_ n: String, _ c: Color) -> some View {
        Image(systemName: n).font(.system(size: 14, weight: .semibold)).foregroundColor(c).frame(width: 34, height: 28)
            .background(RoundedRectangle(cornerRadius: 8).fill(GlassLook.pane)).overlay(RoundedRectangle(cornerRadius: 8).stroke(GlassLook.edge)).contentShape(Rectangle())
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

struct RowView: View {
    @EnvironmentObject var lib: LibStore
    let row: DocRow
    let wide: Bool
    let open: (Route) -> Void
    let link: (DocInfo) -> Void
    @State private var over = false

    var body: some View {
        Group {
            if wide {
                HStack(alignment: .top, spacing: 0) {
                    cell(row.pres, .round, row.scen != nil && !row.pres.isEmpty ? (row.pres.count == 1 ? .joint : .flat) : .round)
                    cell([row.scen].compactMap { $0 }, row.pres.isEmpty || row.scen == nil ? .round : (row.pres.count == 1 ? .joint : .flat),
                         row.dispo.isEmpty || row.scen == nil ? .round : (row.dispo.count == 1 ? .joint : .flat), logs: row.logs)
                    cell(row.dispo, row.scen != nil && !row.dispo.isEmpty ? (row.dispo.count == 1 ? .joint : .flat) : .round, .round)
                }
                .fixedSize(horizontal: false, vertical: true)
            } else {
                let a = row.all                                  // telefón na výšku: rovnaké poradie pod sebou, spoje hore a dole
                VStack(spacing: 0) {
                    ForEach(Array(a.enumerated()), id: \.element.id) { i, d in
                        DocCard(doc: d, logs: d.id == row.scen?.id ? row.logs : [], shape: PuzzleShape(start: i == 0 ? .round : .joint, end: i == a.count - 1 ? .round : .joint, vertical: true), open: open, link: link)
                            .zIndex(Double(a.count - i))
                    }
                }
            }
        }
        .padding(3)
        .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(Color.rdAcc, style: StrokeStyle(lineWidth: 2, dash: [6, 4])).opacity(over ? 1 : 0))
        .dropDestination(for: String.self) { ids, _ in
            guard let d = lib.docs.first(where: { ids.contains($0.id) }), ["pres", "dispo", "log"].contains(d.kind) else { return false }
            let s = row.scen?.kind == "scen" ? row.scen : nil
            if (s?.docId ?? "") == d.link { return false }
            Task { await lib.setLink(d, to: s) }
            return true
        } isTargeted: { over = $0 }
    }

    @ViewBuilder private func cell(_ ds: [DocInfo], _ s: PuzzleShape.Edge, _ e: PuzzleShape.Edge, logs: [DocInfo] = []) -> some View {
        VStack(spacing: 8) {
            if ds.isEmpty { Text("—").foregroundColor(.rdMut).opacity(0.35).frame(maxWidth: .infinity, maxHeight: .infinity) }
            ForEach(ds) { d in DocCard(doc: d, logs: logs, shape: PuzzleShape(start: s, end: e), open: open, link: link) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(.leading, s == .round ? 6 : 0).padding(.trailing, e == .round ? 6 : 0)
    }
}

struct BrowserTab: View {
    @EnvironmentObject var lib: LibStore
    @State private var settings = false
    @State private var newOpen = false
    @State private var newName = ""
    @State private var query = ""
    @State private var path: [Route] = []
    @State private var linkDoc: DocInfo?
    @State private var view = "all"            // po spustení vždy „Všetko“ (želanie používateľa)

    private func fold(_ s: String) -> String { s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil) }
    private func hit(_ d: DocInfo) -> Bool { query.isEmpty || fold(d.title + " " + d.ep + " " + d.folder.name).contains(fold(query)) }
    /// Prezentácie, ktoré sú iba v priečinku CASTING (bez vlastného dokumentu v knižnici)
    private var castOnly: [DavItem] {
        let have = Set(lib.docs("pres").flatMap { [fold($0.title), fold($0.folder.name)] })
        return lib.casting.filter { !have.contains(fold(castName($0))) }
    }
    private func castName(_ f: DavItem) -> String { f.name.replacingOccurrences(of: ".presentation.json", with: "") }

    var body: some View {
        NavigationStack(path: $path) {
            GeometryReader { g in
                let wide = g.size.width >= 700
                ScrollView {
                    LazyVStack(spacing: 14) {
                        LibBanner(lib: lib)
                        chips
                        if wide && view == "all" { heads }
                        content(wide)
                    }
                    .padding(.horizontal, 12).padding(.vertical, 10)
                }
                .background(GlassBackdrop())
                .refreshable { await lib.reload() }
            }
            .navigationTitle("Knižnica")
            .navigationBarTitleDisplayMode(.inline)
            .searchable(text: $query, prompt: "Hľadať v knižnici")
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) { Button { newOpen = true } label: { Image(systemName: "plus") } }
                ToolbarItem(placement: .navigationBarTrailing) { Button { settings = true } label: { Image(systemName: "slider.horizontal.3") } }
            }
            .navigationDestination(for: Route.self) { r in dest(r).glassScreen() }
            .sheet(isPresented: $settings) { SettingsView() }
            .sheet(item: $linkDoc) { d in
                NavigationStack { LinkView(doc: d).toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { linkDoc = nil } } } }
            }
            .alert("Nový scenár", isPresented: $newOpen) {
                TextField("Názov scenára", text: $newName)
                Button("Vytvoriť") { create() }
                Button("Zrušiť", role: .cancel) { newName = "" }
            } message: { Text("Scenár vznikne v otvorenej knižnici.") }
        }
        .overlay(alignment: .bottom) {
            if !lib.note.isEmpty {
                Text(lib.note).font(.footnote.weight(.semibold)).foregroundColor(.rdInk).multilineTextAlignment(.center)
                    .padding(.horizontal, 16).padding(.vertical, 10).glass(Capsule()).padding(.horizontal, 20).padding(.bottom, 14)
            }
        }
    }

    private var chips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(["all", "pres", "scen", "dispo"], id: \.self) { k in
                    let on = view == k
                    let n = k == "all" ? lib.docs.filter { $0.kind != "plan" }.count : lib.docs(k).count
                    Button { view = k } label: {
                        HStack(spacing: 6) {
                            if k == "all" { Image("rd-library").renderingMode(.template).resizable().frame(width: 16, height: 16).foregroundColor(.rdAcc) } else { KindIcon(kind: k, size: 16) }
                            Text(Kind.plural(k)).font(.footnote.weight(.semibold)).foregroundColor(.rdInk)
                            Text("\(n)").font(.caption2.weight(.bold)).foregroundColor(.rdMut)
                        }
                        .padding(.horizontal, 12).frame(height: 34)
                        .glass(Capsule(), tint: on ? (k == "all" ? Color.rdAcc : Kind.color(k)).opacity(0.18) : .clear, line: on ? (k == "all" ? Color.rdAcc : Kind.color(k)) : nil)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(1)
        }
    }

    private var heads: some View {
        HStack(spacing: 0) {
            ForEach(["pres", "scen", "dispo"], id: \.self) { k in
                HStack(spacing: 6) {
                    KindIcon(kind: k, size: 15)
                    Text(Kind.plural(k).uppercased()).font(.caption2.weight(.heavy)).kerning(0.8).foregroundColor(.rdMut)
                    Text("\(lib.docs(k).count)").font(.caption2).foregroundColor(.rdMut)
                    Spacer(minLength: 0)
                }
                .frame(maxWidth: .infinity).padding(.horizontal, 10)
            }
        }
    }

    @ViewBuilder private func content(_ wide: Bool) -> some View {
        if view == "all" {
            let rows = DocRow.build(lib.docs).filter { r in (r.all + r.logs).contains { hit($0) } }
            if rows.isEmpty && castOnly.isEmpty { Empty(text: query.isEmpty ? "Knižnica je prázdna – založte nový scenár." : "Nič sa nenašlo.") }
            ForEach(rows) { r in RowView(row: r, wide: wide, open: { path.append($0) }, link: { linkDoc = $0 }) }
            if lib.docs.contains(where: { !$0.link.isEmpty }) { unlink }
        } else {
            let list = lib.docs(view).filter { hit($0) }.sorted { $0.rank != $1.rank ? $0.rank > $1.rank : ($0.modified ?? .distantPast) > ($1.modified ?? .distantPast) }
            if list.isEmpty && !(view == "pres" && !castOnly.isEmpty) { Empty(text: query.isEmpty ? "V tejto knižnici nič nie je." : "Nič sa nenašlo.") }
            ForEach(list) { d in DocCard(doc: d, open: { path.append($0) }, link: { linkDoc = $0 }) }
        }
        if view == "all" || view == "pres" { casting }
    }

    /// Prezentácie z priečinka CASTING.
    @ViewBuilder private var casting: some View {
        let items = castOnly.filter { query.isEmpty || fold($0.name).contains(fold(query)) }
        if !items.isEmpty {
            Text("CASTING").font(.caption2.weight(.heavy)).kerning(0.8).foregroundColor(.rdMut).frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 8)
            ForEach(items) { f in
                Button { path.append(.cast(f)) } label: {
                    HStack(spacing: 8) {
                        KindIcon(kind: "pres", size: 16)
                        Text(castName(f)).font(.subheadline).foregroundColor(.rdInk).lineLimit(1)
                        Spacer(minLength: 0)
                    }
                    .padding(.horizontal, 14).padding(.vertical, 11)
                    .glass(14)
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var unlink: some View {
        Text("Podržte prezentáciu alebo dispozíciu a presuňte ju na scenár, s ktorým ju chcete prepojiť. Presunutím sem prepojenie zrušíte.")
            .font(.caption).foregroundColor(.rdMut).multilineTextAlignment(.center).padding(12).frame(maxWidth: .infinity)
            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color.rdLine, style: StrokeStyle(lineWidth: 1, dash: [5, 4])))
            .contentShape(Rectangle())
            .dropDestination(for: String.self) { ids, _ in
                guard let d = lib.docs.first(where: { ids.contains($0.id) }), !d.link.isEmpty, d.kind != "scen" else { return false }
                Task { await lib.setLink(d, to: nil) }
                return true
            }
    }

    @ViewBuilder private func dest(_ r: Route) -> some View {
        switch r {
        case .cast(let f): DocView(dav: lib.dav, path: f.path, title: castName(f), kind: "pres")
        case .edit(let d): ScenarioHub(dav: lib.dav, doc: d)
        case .doc(let d) where d.kind == "scen" && d.concept == true:      // scenár iba s konceptom sa otvára rovno v Koncepte
            ConceptView(dav: lib.dav, doc: d)
        case .doc(let d):
            DocView(dav: lib.dav, path: d.file?.path ?? "", title: d.title, kind: d.kind, tools: d.kind == "scen" ? AnyView(tools(d)) : nil, edit: true)
        }
    }

    private func tools(_ d: DocInfo) -> some View {
        Menu {
            Button { path.append(.edit(d)) } label: { Label("Upraviť scenár", systemImage: "square.and.pencil") }
            Button { linkDoc = d } label: { Label("Prepojené dokumenty", systemImage: "link") }
            if TCLog.installed { TCLogButton(doc: d) }
        } label: { Image(systemName: "ellipsis.circle") }
    }

    private func create() {
        let name = newName.trimmingCharacters(in: .whitespacesAndNewlines)
        newName = ""
        guard !name.isEmpty, let l = lib.lib else { return }
        let safe = name.replacingOccurrences(of: "/", with: "-")
        if lib.docs.contains(where: { $0.folder.name.lowercased() == safe.lowercased() }) { lib.say("Scenár s týmto názvom už existuje."); return }
        Task {
            do {
                guard let text = RDJS.shared.call("rdNewScenario", [l.name, name]) else { throw rdError("Nový scenár sa nepodarilo vytvoriť. \(RDJS.shared.lastError)") }
                let folder = l.path + "/" + safe
                try await lib.dav.mkcol(folder)
                try await lib.dav.put(folder + "/" + safe + ".rundown", Data(text.utf8))
                await lib.reload(force: false)
            } catch { lib.say(error.localizedDescription) }
        }
    }
}

/// Prepojenie dokumentov: pri scenári výber prezentácií a dispozícií, pri prezentácii / dispozícii výber scenára.
struct LinkView: View {
    @EnvironmentObject var lib: LibStore
    let doc: DocInfo
    @State private var busy = false
    private var now: DocInfo { lib.docs.first { $0.id == doc.id } ?? doc }

    var body: some View {
        GlassList {
            if doc.kind == "scen" {
                section("Prezentácie", "pres")
                section("Dispozície", "dispo")
                Section {} footer: { Text("Prepojené dokumenty majú spoločný názov, dni a postavy. Prepojenie sa prejaví aj v appke na Macu.") }
            } else {
                Section(header: Text("Scenár"), footer: Text("Prepojenie sa prejaví aj v appke na Macu.")) {
                    row("Bez prepojenia", kind: nil, on: now.link.isEmpty, sub: "") { await lib.setLink(now, to: nil) }
                    ForEach(lib.docs("scen")) { s in
                        row(s.title, kind: "scen", on: !s.docId.isEmpty && s.docId == now.link, sub: s.ep) { await lib.setLink(now, to: s) }
                    }
                }
            }
        }
        .disabled(busy)
        .navigationTitle(doc.title)
        .navigationBarTitleDisplayMode(.inline)
    }

    private func section(_ title: String, _ kind: String) -> some View {
        Section(title) {
            let ds = lib.docs(kind)
            if ds.isEmpty { Text("V tejto knižnici nič nie je.").foregroundColor(.secondary) }
            ForEach(ds) { d in
                let mine = !doc.docId.isEmpty && d.link == doc.docId
                let other = mine ? nil : lib.docs.first { !$0.docId.isEmpty && $0.docId == d.link }
                row(d.title, kind: kind, on: mine, sub: other.map { "teraz: " + $0.title } ?? "") { await lib.setLink(d, to: mine ? nil : doc) }
            }
        }
    }

    private func row(_ title: String, kind: String?, on: Bool, sub: String, _ act: @escaping () async -> Void) -> some View {
        Button { Task { busy = true; await act(); busy = false } } label: {
            HStack(spacing: 10) {
                if let k = kind { KindIcon(kind: k) }
                VStack(alignment: .leading, spacing: 1) {
                    Text(title).foregroundColor(.primary)
                    if !sub.isEmpty { Text(sub).font(.caption).foregroundColor(.secondary) }
                }
                Spacer(minLength: 0)
                if on { Image(systemName: "checkmark").foregroundColor(.rdAcc) }
            }
        }
    }
}

extension View {
    /// Otázka pred odstránením dokumentu.
    func removeDialog(_ d: DocInfo, _ on: Binding<Bool>, _ lib: LibStore) -> some View {
        confirmationDialog("„\(d.title)“", isPresented: on, titleVisibility: .visible) {
            Button("Archivovať") { Task { await lib.remove(d, archive: true) } }
            Button("Zmazať", role: .destructive) { Task { await lib.remove(d, archive: false) } }
            Button("Zrušiť", role: .cancel) {}
        } message: { Text("Archivovaný dokument ostane v knižnici v priečinku ARCHIVE. Zmazaný zmizne aj z Macu; obnoviť sa dá iba z koša v cloude.") }
    }
}
