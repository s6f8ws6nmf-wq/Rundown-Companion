import XCTest

/// Snímky pre App Store (iba na vetve claude/appstore-shots).
final class Shots: XCTestCase {
    let app = XCUIApplication()
    func shot(_ n: String) {
        sleep(1)
        try? FileManager.default.createDirectory(atPath: "/tmp/shots", withIntermediateDirectories: true)
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/shots/\(n).png"))
    }
    @discardableResult func tap(_ e: XCUIElement, _ t: TimeInterval = 10) -> Bool {
        guard e.waitForExistence(timeout: t) else { print("SHOTS chýba: \(e)"); return false }
        e.tap(); return true
    }
    func type(_ e: XCUIElement, _ s: String) { if tap(e) { e.typeText(s) } }
    func tab(_ n: String) {
        let t = app.tabBars.buttons[n]
        if t.waitForExistence(timeout: 5) { t.tap() } else { tap(app.buttons[n].firstMatch) }
    }
    func chip(_ n: String) { tap(app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", n)).firstMatch) }
    func back() { app.navigationBars.buttons.element(boundBy: 0).tap(); sleep(1) }

    func testStore() {
        XCUIDevice.shared.appearance = .light
        app.launchArguments = ["-AppleLanguages", "(sk)", "-AppleLocale", "sk_SK"]
        app.launch()
        if app.buttons["Prihlásiť ručne"].waitForExistence(timeout: 60) {
            tap(app.buttons["Prihlásiť ručne"])
            type(app.textFields.element(boundBy: 0), "http://127.0.0.1:8899")
            type(app.textFields.element(boundBy: 1), "test")
            type(app.secureTextFields.firstMatch, "pw\n")
            tap(app.buttons["Prihlásiť"])
        }
        _ = app.staticTexts["Hostinec U Lipy"].firstMatch.waitForExistence(timeout: 40)
        sleep(4); shot("1-kniznica")
        if tap(app.staticTexts["Hostinec U Lipy"].firstMatch) { sleep(12); shot("2-scenar"); back() }
        for (c, n) in [("Dispozície", "3-dispozicie"), ("Prezentácie", "4-prezentacia")] {
            chip(c); sleep(1)
            if tap(app.staticTexts["Hostinec U Lipy"].firstMatch) { sleep(10); shot(n); back() }
        }
        chip("Všetko")
        tab("Koncept"); sleep(2)
        if tap(app.staticTexts["Bistro Stará pošta"].firstMatch) { sleep(6); shot("5-koncept"); back() }
        tab("Kalendár"); sleep(4); shot("6-kalendar")
        if tap(app.buttons["Týždeň"]) { sleep(2); shot("7-tyzden") }
        XCUIDevice.shared.appearance = .dark; sleep(2); shot("8-tyzden-tmavy")
    }
}
