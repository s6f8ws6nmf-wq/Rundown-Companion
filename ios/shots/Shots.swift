import XCTest

/// Prejde appku v simulátore a uloží snímky do /tmp/shots (iba kontrola v Actions, v appke sa nenachádza).
final class Shots: XCTestCase {
    let app = XCUIApplication()
    func shot(_ n: String) {
        sleep(1)
        try? FileManager.default.createDirectory(atPath: "/tmp/shots", withIntermediateDirectories: true)
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/shots/\(n).png"))
    }
    @discardableResult func tap(_ e: XCUIElement, _ t: TimeInterval = 8) -> Bool {
        guard e.waitForExistence(timeout: t) else { print("SHOTS chýba: \(e)"); return false }
        e.tap(); return true
    }
    func type(_ e: XCUIElement, _ s: String) { if tap(e) { e.typeText(s) } }

    func testShots() {
        XCUIDevice.shared.appearance = .light
        app.launch()
        if app.buttons["Prihlásiť ručne"].waitForExistence(timeout: 20) {
            shot("1-parovanie")
            tap(app.buttons["Prihlásiť ručne"])
            type(app.textFields.element(boundBy: 0), "http://127.0.0.1:8899")
            type(app.textFields.element(boundBy: 1), "test")
            type(app.secureTextFields.firstMatch, "pw\n")
            tap(app.buttons["Prihlásiť"])
        }
        _ = app.staticTexts["Reštaurácia Príklad"].waitForExistence(timeout: 25)
        sleep(2)
        shot("2-kniznica-svetla")
        XCUIDevice.shared.appearance = .dark
        shot("3-kniznica-tmava")
        if tap(app.staticTexts["Reštaurácia Príklad"].firstMatch) { sleep(3); shot("4-scenar"); app.navigationBars.buttons.element(boundBy: 0).tap(); sleep(1) }
        tap(app.tabBars.buttons["Kalendár"]); sleep(3); shot("5-kalendar-tmavy")
        XCUIDevice.shared.appearance = .light
        shot("6-kalendar-svetly")
        tap(app.buttons["Týždeň"]); sleep(1); shot("7-tyzden")
        if tap(app.buttons["Export kalendára"]) { sleep(6); shot("7b-export"); tap(app.buttons["Štandard"]); sleep(4); shot("7c-export-standard"); tap(app.buttons["Hotovo"]) }
        tap(app.tabBars.buttons["Knižnica"]); sleep(1)
        let b = app.navigationBars.buttons; b.element(boundBy: b.count - 1).tap(); sleep(2); shot("8-nastavenia")
        XCUIDevice.shared.appearance = .dark
        shot("9-nastavenia-tmave")
    }
}
