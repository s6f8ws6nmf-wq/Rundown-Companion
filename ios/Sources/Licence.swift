import SwiftUI
import StoreKit

/// Moduly a licencie (rovnaké pravidlá ako web/license.js): Scenár a Casting zadarmo, Harmonogram a Dispozície sa dokupujú.
/// Kým je `enforce` false, je všetko voľné. Skúšobná verzia = jeden projekt na modul, exporty s vodoznakom.
enum PaidModule: String, CaseIterable {
    case plan, dispo
    var name: String { self == .plan ? "Harmonogram" : "Dispozície" }
    var product: String { "sk.creativision.rundown." + (self == .plan ? "harmonogram" : "dispozicie") }
}

enum Access { case full, trial, offer, locked }

@MainActor
final class Licence: ObservableObject {
    static let shared = Licence()
    static let enforce = false
    static let mark = "SKÚŠOBNÁ VERZIA"
    private static let key = "rd.ed.licence"      // rovnaký záznam číta aj editor (web) cez prefGet „licence“
    @Published private(set) var owned: Set<String> = []       // „plan“, „dispo“
    @Published private(set) var trial: [String: String] = [:]
    private var updates: Task<Void, Never>?

    var on: Bool { Self.enforce || UserDefaults.standard.bool(forKey: "rd.lic.test") }

    private init() {
        if let s = UserDefaults.standard.string(forKey: Self.key), let o = try? JSONSerialization.jsonObject(with: Data(s.utf8)) as? [String: Any] {
            owned = Set(o["owned"] as? [String] ?? []); trial = o["trial"] as? [String: String] ?? [:]
        }
        updates = Task { [weak self] in
            for await r in Transaction.updates { if case .verified(let t) = r { await t.finish(); await self?.refresh() } }
        }
        Task { await refresh() }
    }

    func access(_ m: PaidModule, _ project: String) -> Access {
        if !on || owned.contains(m.rawValue) { return .full }
        guard let t = trial[m.rawValue] else { return .offer }
        return t == project ? .trial : .locked
    }

    /// Editor (web) mohol medzitým zapísať skúšobný projekt.
    func reload() {
        if let s = UserDefaults.standard.string(forKey: Self.key), let o = try? JSONSerialization.jsonObject(with: Data(s.utf8)) as? [String: Any] {
            trial = o["trial"] as? [String: String] ?? [:]
        }
    }

    func startTrial(_ m: PaidModule, _ project: String) {
        if trial[m.rawValue] == nil && !project.isEmpty { trial[m.rawValue] = project; save() }
    }

    /// Kúpené moduly podľa obchodu.
    func refresh() async {
        var got: Set<String> = []
        for await r in Transaction.currentEntitlements {
            if case .verified(let t) = r, t.revocationDate == nil, let m = PaidModule.allCases.first(where: { $0.product == t.productID }) { got.insert(m.rawValue) }
        }
        reload(); owned = got; save()
    }

    func buy(_ m: PaidModule) async throws -> Bool {
        guard let p = try await Product.products(for: [m.product]).first else { throw LicError.missing }
        if case .success(let v) = try await p.purchase(), case .verified(let t) = v { await t.finish(); await refresh(); return true }
        return false
    }

    func restore() async { try? await AppStore.sync(); await refresh() }

    private func save() {
        let o: [String: Any] = ["owned": Array(owned), "trial": trial]
        if let d = try? JSONSerialization.data(withJSONObject: o), let s = String(data: d, encoding: .utf8) { UserDefaults.standard.set(s, forKey: Self.key) }
    }
}

enum LicError: LocalizedError {
    case missing
    var errorDescription: String? { "Produkt sa v obchode nenašiel." }
}

/// Ponuka namiesto zamknutého modulu.
struct PaywallView: View {
    let module: PaidModule
    let project: String
    @ObservedObject private var lic = Licence.shared
    @State private var err = ""
    @State private var busy = false
    var body: some View {
        VStack(spacing: 14) {
            Image(systemName: "lock").font(.largeTitle).foregroundColor(.secondary)
            Text("Modul " + module.name).font(.title2.weight(.semibold))
            Text(lic.access(module, project) == .locked ? "Skúšobnú verziu ste už použili v inom projekte." : "Modul sa dokupuje. Vyskúšať ho môžete v jednom projekte, exporty budú s vodoznakom.")
                .multilineTextAlignment(.center).foregroundColor(.secondary)
            if lic.access(module, project) == .offer { Button("Vyskúšať na tomto projekte") { lic.startTrial(module, project) }.buttonStyle(.bordered) }
            Button("Kúpiť modul") { run { _ = try await lic.buy(module) } }.buttonStyle(.borderedProminent).disabled(busy)
            Button("Obnoviť nákupy") { run { await lic.restore() } }.font(.footnote).disabled(busy)
            if !err.isEmpty { Text(err).font(.footnote).foregroundColor(.red).multilineTextAlignment(.center) }
        }
        .padding(28).frame(maxWidth: .infinity, maxHeight: .infinity)
    }
    private func run(_ f: @escaping () async throws -> Void) {
        busy = true; err = ""
        Task { do { try await f() } catch { err = error.localizedDescription }; busy = false }
    }
}
