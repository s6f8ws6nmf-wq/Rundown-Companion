import SwiftUI
import EventKit
import UIKit

// Prepojenie s Kalendárom v iPhone (EventKit, bez účtu a bez servera):
// 1. výroby sa zapisujú do vlastného kalendára „Rundown: …“, ktorý appka udržiava podľa harmonogramu,
// 2. udalosti z kalendárov iPhonu sa ukážu v kalendári appky (iba čítanie).
// Appka mení a maže VÝHRADNE udalosti, ktoré sama vytvorila (vlastná adresa udalosti vo vlastnom kalendári).

struct MyEvent: Identifiable {
    let id: String
    let title: String
    let time: String          // prázdne = celý deň
    let color: Color
    let hex: String
}

struct PhoneCal: Identifiable {
    let id: String
    let title: String
    let color: Color
}

@MainActor
final class CalLink: ObservableObject {
    static let shared = CalLink()
    static let prefix = "Rundown: "
    private let store = EKEventStore()
    private let set = UserDefaults.standard
    private var watch: NSObjectProtocol?
    private var again: Task<Void, Never>?
    private var busy: Task<Void, Never>?

    @Published var on: Bool { didSet { set.set(on, forKey: "ekOn") } }
    @Published var marks: Bool { didSet { set.set(marks, forKey: "ekMarks") } }
    @Published var mineOn: Bool { didSet { set.set(mineOn, forKey: "ekMine"); loadMine() } }
    @Published var tvOn: Bool { didSet { set.set(tvOn, forKey: "ekTV"); publishTV() } }
    var dav: Dav?                             // kam sa ukladajú udalosti pre Apple TV
    static let tvFile = "Rundown – môj kalendár.json"     // v koreni účtu, mimo spoločného priečinka RUNDOWN APPS
    @Published var hidden: Set<String> { didSet { set.set(Array(hidden), forKey: "ekHidden"); loadMine() } }
    @Published private(set) var mine: [String: [MyEvent]] = [:]
    @Published private(set) var cals: [PhoneCal] = []
    @Published private(set) var denied = false
    @Published private(set) var note = ""

    private init() {
        on = set.bool(forKey: "ekOn")
        marks = set.object(forKey: "ekMarks") as? Bool ?? true
        mineOn = set.bool(forKey: "ekMine")
        tvOn = set.bool(forKey: "ekTV")
        hidden = Set(set.stringArray(forKey: "ekHidden") ?? [])
        if Self.allowed {
            loadMine()
        } else {
            denied = (on || mineOn)
        }
        // zmena v Kalendári iPhonu → načítať znova (viac oznámení za sebou = raz)
        watch = NotificationCenter.default.addObserver(forName: .EKEventStoreChanged, object: store, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.soon() }
        }
    }

    private func soon() {
        again?.cancel()
        again = Task { [weak self] in
            try? await Task.sleep(nanoseconds: 700_000_000)
            if !Task.isCancelled { self?.loadMine() }
        }
    }

    static var allowed: Bool {
        let s = EKEventStore.authorizationStatus(for: .event)
        if #available(iOS 17.0, *) { return s == .fullAccess }
        return s == .authorized
    }

    /// Opýta sa iPhonu na prístup ku kalendárom (systémová otázka sa ukáže iba raz).
    func ask() async -> Bool {
        if !Self.allowed {
            if #available(iOS 17.0, *) { _ = try? await store.requestFullAccessToEvents() }
            else {
                _ = await withCheckedContinuation { (c: CheckedContinuation<Bool, Never>) in store.requestAccess(to: .event) { ok, _ in c.resume(returning: ok) } }
            }
        }
        denied = !Self.allowed
        if !denied { loadMine() }
        return !denied
    }

    // MARK: moje udalosti → do appky

    func loadMine() {
        guard Self.allowed else { mine = [:]; publishTV(); return }
        let all = store.calendars(for: .event).filter { !$0.title.hasPrefix(Self.prefix) }
        cals = all.map { PhoneCal(id: $0.calendarIdentifier, title: $0.title, color: Color(cgColor: $0.cgColor)) }.sorted { $0.title.localizedCompare($1.title) == .orderedAscending }
        let use = all.filter { !hidden.contains($0.calendarIdentifier) }
        guard mineOn, !use.isEmpty else { mine = [:]; publishTV(); return }
        let a = Self.date(Cal.today - 366), b = Self.date(Cal.today + 731), st = store
        Task {
            let r = await Task.detached(priority: .utility) { () -> [String: [MyEvent]] in
                let g = Calendar.current, f = DateFormatter()
                f.locale = Locale(identifier: "sk_SK"); f.dateFormat = "H:mm"
                var out: [String: [MyEvent]] = [:]
                let evs = st.events(matching: st.predicateForEvents(withStart: a, end: b, calendars: use)).sorted { $0.startDate < $1.startDate }
                for (k, e) in evs.enumerated() {
                    guard let s = e.startDate, let z = e.endDate else { continue }
                    let first = CalLink.num(s, g), last = max(first, CalLink.num(z > s ? z.addingTimeInterval(-1) : z, g))
                    for n in first...min(last, first + 60) {
                        let ev = MyEvent(id: "\(k)-\(n)", title: e.title ?? "", time: e.isAllDay ? "" : (n == first ? f.string(from: s) + (n == last ? "–" + f.string(from: z) : "") : ""), color: Color(cgColor: e.calendar.cgColor), hex: CalLink.hex(e.calendar.cgColor))
                        out[Cal.iso(n), default: []].append(ev)
                    }
                }
                return out
            }.value
            if mineOn { mine = r; publishTV() }
        }
    }

    nonisolated static func hex(_ c: CGColor) -> String {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        UIColor(cgColor: c).getRed(&r, green: &g, blue: &b, alpha: &a)
        let v = { (x: CGFloat) in Int((min(max(x, 0), 1) * 255).rounded()) }
        return String(format: "#%02X%02X%02X", v(r), v(g), v(b))
    }

    /// Udalosti pre Apple TV (mesiac dozadu, rok dopredu). Po vypnutí sa v cloude nahradia prázdnym zoznamom.
    func publishTV() {
        guard let dav else { return }
        var days: [String: [[String: String]]] = [:]
        if tvOn && mineOn {
            let a = Cal.iso(Cal.today - 31), b = Cal.iso(Cal.today + 366)
            for (k, v) in mine where k >= a && k <= b { days[k] = v.map { ["t": $0.title, "h": $0.time, "c": $0.hex] } }
        }
        guard let data = try? JSONSerialization.data(withJSONObject: ["days": days], options: [.sortedKeys]) else { return }
        let new = dav.user + "|" + String(decoding: data, as: UTF8.self), old = set.string(forKey: "ekTVSent") ?? ""
        if new == old || (old.isEmpty && days.isEmpty) { return }
        set.set(new, forKey: "ekTVSent")
        Task {
            do { try await dav.put(CalLink.tvFile, data) } catch { set.set(old, forKey: "ekTVSent") }      // nabudúce znova
        }
    }

    nonisolated static func num(_ d: Date, _ g: Calendar) -> Int { let c = g.dateComponents([.year, .month, .day], from: d); return Cal.num(c.year ?? 2026, c.month ?? 1, c.day ?? 1) }
    nonisolated static func date(_ n: Int) -> Date { let c = Cal.ymd(n); return Calendar.current.date(from: DateComponents(year: c.y, month: c.m, day: c.d)) ?? Date() }

    // MARK: výroby → do iPhonu

    private struct Want { let key: String, title: String, place: String, notes: String, from: Int, to: Int }

    /// Zosúladí kalendár v iPhone s harmonogramom: doplní nové dni, posunie zmenené, odstráni zrušené.
    /// Zápisy idú po jednom (rýchle úpravy za sebou by inak udalosti zdvojili).
    func sync(_ plan: PlanData, id: String, name: String) async {
        let before = busy
        let t = Task { await before?.value; await write(plan, id: id, name: name) }
        busy = t
        await t.value
    }

    private func write(_ plan: PlanData, id: String, name: String) async {
        guard on, !id.isEmpty else { return }
        guard Self.allowed else { denied = true; return }
        var want: [String: Want] = [:]
        for e in plan.entries {
            guard let q = plan.byId[e.prod], let n = Cal.parse(e.date) else { continue }
            let key = "\(q.id)|\(e.lbl)"
            want[key] = Want(key: key, title: (q.code.isEmpty ? "" : q.code + "/") + e.lbl + " " + q.name, place: q.place,
                             notes: [plan.teams[q.team] ?? "", q.note].filter { !$0.isEmpty }.joined(separator: "\n"), from: n, to: n)
        }
        if marks {
            for m in plan.marks { if let a = Cal.parse(m.from), let b = Cal.parse(m.to), b >= a, !m.text.isEmpty { let key = "mark|\(m.from)|\(m.text)"; want[key] = Want(key: key, title: m.text, place: "", notes: "Obmedzenie", from: a, to: b) } }
        }
        let wants = want
        let st = store, title = Self.prefix + name
        var ids = (set.dictionary(forKey: "ekCals") as? [String: String]) ?? [:]
        let known = ids[id], taken = Set(ids.filter { $0.key != id }.values), head = Self.head(id)
        do {
            let r = try await Task.detached(priority: .utility) { () throws -> (String, Int) in
                let cal = try CalLink.calendar(st, known, title, taken)
                if cal.title != title { cal.title = title; try? st.saveCalendar(cal, commit: true) }
                // iPhone hľadá najviac v 4-ročnom okne → po častiach
                let today = Cal.today, lo = min(today, wants.values.map(\.from).min() ?? today) - 800, hi = max(today, wants.values.map(\.to).max() ?? today) + 800
                var have: [String: EKEvent] = [:], drop: [EKEvent] = [], seen = Set<String>(), at = lo
                while at < hi {
                    let to = min(at + 1200, hi)
                    for e in st.events(matching: st.predicateForEvents(withStart: CalLink.date(at), end: CalLink.date(to), calendars: [cal])) {
                        guard let u = e.url?.absoluteString, u.hasPrefix(head), let ident = e.eventIdentifier, seen.insert(ident).inserted else { continue }      // cudzie udalosti nechá tak
                        if have[u] == nil { have[u] = e } else { drop.append(e) }
                    }
                    at = to
                }
                let g = Calendar.current
                var n = 0
                for w in wants.values {
                    let u = head + CalLink.enc(w.key), a = CalLink.date(w.from), b = CalLink.date(w.to)
                    let e = have.removeValue(forKey: u)
                    if let e, e.isAllDay, e.title == w.title, (e.location ?? "") == w.place, (e.notes ?? "") == w.notes, CalLink.num(e.startDate, g) == w.from, CalLink.num(e.endDate, g) == w.to { continue }
                    let ev = e ?? EKEvent(eventStore: st)
                    ev.calendar = cal; ev.url = URL(string: u); ev.isAllDay = true
                    ev.title = w.title; ev.location = w.place.isEmpty ? nil : w.place; ev.notes = w.notes.isEmpty ? nil : w.notes
                    ev.startDate = a; ev.endDate = b
                    try st.save(ev, span: .thisEvent, commit: false); n += 1
                }
                for e in Array(have.values) + drop { try st.remove(e, span: .thisEvent, commit: false); n += 1 }
                if n > 0 { try st.commit() }
                return (cal.calendarIdentifier, n)
            }.value
            ids = (set.dictionary(forKey: "ekCals") as? [String: String]) ?? [:]
            ids[id] = r.0; set.set(ids, forKey: "ekCals")
            let f = DateFormatter(); f.dateFormat = "H:mm"
            note = "V Kalendári iPhonu: \(wants.count) · aktualizované o \(f.string(from: Date()))"
        } catch {
            st.reset()
            note = "Zápis do Kalendára zlyhal: \(error.localizedDescription)"
        }
    }

    nonisolated private static func head(_ id: String) -> String { "rundownapp://plan/" + enc(id) + "/" }
    nonisolated private static func enc(_ s: String) -> String { s.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? "x" }

    /// Vlastný kalendár appky: známy podľa id, inak podľa názvu (po preinštalovaní), inak nový – najradšej v iCloude, aby bol aj na Macu.
    nonisolated private static func calendar(_ st: EKEventStore, _ known: String?, _ title: String, _ taken: Set<String>) throws -> EKCalendar {
        if let k = known, let c = st.calendar(withIdentifier: k) { return c }
        if let c = st.calendars(for: .event).first(where: { $0.title == title && $0.allowsContentModifications && !taken.contains($0.calendarIdentifier) }) { return c }
        let all = st.sources
        var src = all.filter { $0.sourceType == .calDAV && $0.title.lowercased().contains("icloud") }
        if let d = st.defaultCalendarForNewEvents?.source { src.append(d) }
        src += all.filter { $0.sourceType == .local } + all.filter { $0.sourceType == .calDAV }
        var last: Error = NSError(domain: "Rundown", code: 1, userInfo: [NSLocalizedDescriptionKey: "V iPhone nie je účet, do ktorého sa dá pridať kalendár."])
        for s in src {
            let c = EKCalendar(for: .event, eventStore: st)
            c.title = title; c.source = s; c.cgColor = UIColor(red: 0.18, green: 0.50, blue: 0.93, alpha: 1).cgColor
            do { try st.saveCalendar(c, commit: true); return c } catch { last = error }
        }
        throw last
    }

    /// Odstráni z iPhonu iba kalendáre, ktoré vytvorila appka.
    func removeAll() {
        let ids = (set.dictionary(forKey: "ekCals") as? [String: String]) ?? [:]
        for i in ids.values { if let c = store.calendar(withIdentifier: i), c.title.hasPrefix(Self.prefix) { try? store.removeCalendar(c, commit: true) } }
        set.removeObject(forKey: "ekCals"); note = ""
    }
}

/// Obrazovka „Kalendár v iPhone“ (z Kalendára aj z Nastavení).
struct CalLinkView: View {
    @ObservedObject private var link = CalLink.shared
    @State private var off = false
    var body: some View {
        GlassList {
            Section(footer: Text("Appka si v iPhone vytvorí vlastný kalendár a zapíše doň dni výrob. Keď sa harmonogram zmení, upraví ho pri otvorení Kalendára v appke. Udalosti vo vašich ostatných kalendároch nemení.")) {
                Toggle("Výroby v Kalendári iPhonu", isOn: Binding(get: { link.on }, set: { v in
                    if v { Task { if await link.ask() { link.on = true } } } else { link.on = false; off = true }
                }))
                if link.on {
                    Toggle("Aj obmedzenia", isOn: $link.marks)
                    if !link.note.isEmpty { Text(link.note).font(.footnote).foregroundColor(.secondary) }
                }
            }
            Section(footer: Text("Vaše udalosti uvidíte pri dňoch v appke. Ostávajú iba v tomto telefóne. Ak zapnete Apple TV, uložia sa do súboru vo vašom cloude (mimo priečinka RUNDOWN APPS), odkiaľ ich číta televízor – uvidí ich každý, kto sa prihlási vaším účtom. Aktualizujú sa, keď otvoríte appku v iPhone.")) {
                Toggle("Moje udalosti v appke", isOn: Binding(get: { link.mineOn }, set: { v in
                    if v { Task { if await link.ask() { link.mineOn = true } } } else { link.mineOn = false }
                }))
                if link.mineOn {
                    Toggle("Zobraziť aj na Apple TV", isOn: $link.tvOn)
                    ForEach(link.cals) { c in
                        Toggle(isOn: Binding(get: { !link.hidden.contains(c.id) }, set: { v in if v { link.hidden.remove(c.id) } else { link.hidden.insert(c.id) } })) {
                            HStack(spacing: 10) { Circle().fill(c.color).frame(width: 12, height: 12); Text(c.title) }
                        }
                    }
                }
            }
            if link.denied {
                Section(footer: Text("V Nastaveniach iPhonu povoľte appke Rundown úplný prístup ku kalendárom.")) {
                    Button("Otvoriť Nastavenia iPhonu") { if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) } }
                }
            }
        }
        .navigationTitle("Kalendár v iPhone")
        .navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Odstrániť z iPhonu aj kalendár, ktorý vytvorila appka?", isPresented: $off, titleVisibility: .visible) {
            Button("Odstrániť kalendár", role: .destructive) { link.removeAll() }
            Button("Nechať ho v iPhone", role: .cancel) {}
        }
    }
}
