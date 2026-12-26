import Foundation
import JavaScriptCore

/// Model scenára (web/model.js) a zostavenie zadania pre Claude (rdbridge.js) bežia v JavaScriptCore – rovnaký kód ako na Macu.
final class RDJS {
    static let shared = RDJS()
    #if os(tvOS)          // Apple TV iba zobrazuje
    private static let files = ["model", "disp", "tv"]
    #else
    private static let files = ["model", "ai", "docx", "plan", "transcript", "wa", "rdbridge"]
    #endif
    private let ctx: JSContext
    private(set) var loaded = 0
    var lastError = ""

    private init() {
        ctx = JSContext()!
        ctx.exceptionHandler = { c, e in c?.exception = e }
        ctx.evaluateScript("var self = this;")
        for n in RDJS.files {
            if let u = Bundle.main.url(forResource: n, withExtension: "js"), let s = try? String(contentsOf: u, encoding: .utf8) {
                ctx.evaluateScript(s)
                if ctx.exception == nil { loaded += 1 } else { lastError = ctx.exception.toString() ?? ""; ctx.exception = nil }
            }
        }
    }

    var ready: Bool { loaded == RDJS.files.count }

    /// Zavolá funkciu z rdbridge.js (argumenty aj výsledok sú reťazce).
    func call(_ fn: String, _ args: [String]) -> String? {
        guard ready, let f = ctx.objectForKeyedSubscript(fn), !f.isUndefined else { return nil }
        let r = f.call(withArguments: args)
        if ctx.exception != nil { lastError = ctx.exception.toString() ?? ""; ctx.exception = nil; return nil }
        guard let v = r, !v.isUndefined, !v.isNull else { return nil }
        return v.isBoolean ? (v.toBool() ? "true" : "false") : v.toString()
    }
}
