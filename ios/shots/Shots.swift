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

    func pair() {
        if app.buttons["Prihlásiť ručne"].waitForExistence(timeout: 20) {
            shot("1-parovanie")
            tap(app.buttons["Prihlásiť ručne"])
            type(app.textFields.element(boundBy: 0), "http://127.0.0.1:8899")
            type(app.textFields.element(boundBy: 1), "test")
            type(app.secureTextFields.firstMatch, "pw\n")
            tap(app.buttons["Prihlásiť"])
        }
    }

    func testShots() {
        XCUIDevice.shared.appearance = .light
        app.launch()
        pair()
        _ = app.staticTexts["Reštaurácia Príklad"].waitForExistence(timeout: 25)
        sleep(2)
        shot("2-kniznica-svetla")
        XCUIDevice.shared.appearance = .dark
        shot("3-kniznica-tmava")
        if tap(app.staticTexts["Reštaurácia Príklad"].firstMatch) { sleep(9); shot("4-scenar"); app.navigationBars.buttons.element(boundBy: 0).tap(); sleep(1) }
        for (chip, n) in [("Dispozície", "4b-dispozicie"), ("Prezentácie", "4c-prezentacia")] {
            if tap(app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", chip)).firstMatch) { sleep(1); if tap(app.staticTexts["Penzión Vzor"].firstMatch) { sleep(3); shot(n); app.navigationBars.buttons.element(boundBy: 0).tap(); sleep(1) } }
        }
        app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Všetko")).firstMatch.tap()
        XCUIDevice.shared.appearance = .light
        tap(app.tabBars.buttons["Koncept"]); sleep(2)
        if tap(app.staticTexts["Penzión Koncept"].firstMatch) {
            sleep(5); shot("k1-koncept"); app.swipeUp(); sleep(1); shot("k2-koncept"); app.swipeUp(); sleep(1); shot("k3-koncept")
            app.navigationBars.buttons.element(boundBy: 0).tap(); sleep(1)
        }
        tap(app.tabBars.buttons["Knižnica"]); sleep(1)
        XCUIDevice.shared.appearance = .dark
        tap(app.tabBars.buttons["Kalendár"]); sleep(3); shot("5-kalendar-tmavy")
        XCUIDevice.shared.appearance = .light
        shot("6-kalendar-svetly")
        tap(app.buttons["Týždeň"]); sleep(1); shot("7-tyzden"); tap(app.buttons["Deň"]); sleep(1); shot("7a-den"); tap(app.buttons["Mesiac"]); sleep(1)
        app.swipeLeft(); sleep(1); shot("6b-mesiac-dalsi"); app.swipeRight(); sleep(1); shot("6c-mesiac-spat")
        // prekrytie, presun prstom, nová výroba
        func any(_ s: String) -> XCUIElement { app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", s)).firstMatch }
        func day(_ n: Int) -> String { let f = DateFormatter(); f.dateFormat = "dd.MM."; return f.string(from: Date().addingTimeInterval(Double(n) * 86400)) }
        tap(app.buttons["Týždeň"]); sleep(1)
        if tap(app.buttons["Prekryť kalendáre"]) {
            let s = app.switches.firstMatch
            if s.waitForExistence(timeout: 15) { s.coordinate(withNormalizedOffset: CGVector(dx: 0.93, dy: 0.5)).tap() } else { print("SHOTS chýba iný kalendár") }
            sleep(2); shot("7f-prekryt"); tap(app.buttons["Hotovo"].firstMatch); sleep(2); shot("7g-prekryte")
        }
        if tap(app.buttons["Vybrať viac"]) { tap(any("R02/D3")); tap(any("R02/D2"), 4); sleep(1); shot("7k-vyber"); tap(app.buttons["Vybrať viac"]) }
        let from = any("R02/D3"), to = any(day(2))
        if from.waitForExistence(timeout: 5), to.waitForExistence(timeout: 5) {
            from.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).press(forDuration: 1.2, thenDragTo: to.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)), withVelocity: .slow, thenHoldForDuration: 0.8); sleep(1); shot("7h-po-presune")
            print("SHOTS presun: \(app.staticTexts.allElementsBoundByIndex.map { $0.label }.filter { $0.contains(" je ") })")
        } else { print("SHOTS presun sa nedá skúsiť") }
        if tap(any("Nová výroba")) { sleep(1); type(app.textFields["Názov výroby"].firstMatch, "Skúšobná výroba"); sleep(1); shot("7i-nova-vyroba"); tap(app.buttons["Vytvoriť"].firstMatch); sleep(2); shot("7j-po-pridani") }
        tap(app.buttons["Mesiac"]); sleep(1)
        if tap(app.buttons["Export kalendára"]) { sleep(6); shot("7b-export"); tap(app.buttons["Štandard"]); sleep(4); shot("7c-export-standard"); tap(app.buttons["Hotovo"]) }
        if tap(app.buttons["Kalendár v iPhone"].firstMatch) {
            sleep(1)
            let sys = XCUIApplication(bundleIdentifier: "com.apple.springboard")
            func flip(_ n: String) { let s = app.switches[n].firstMatch; if s.waitForExistence(timeout: 5) { s.coordinate(withNormalizedOffset: CGVector(dx: 0.93, dy: 0.5)).tap() } else { print("SHOTS chýba prepínač \(n)") } }
            flip("Výroby v Kalendári iPhonu")
            for b in ["Allow Full Access", "Allow", "OK"] where sys.buttons[b].waitForExistence(timeout: 4) { sys.buttons[b].tap(); break }
            sleep(3); flip("Moje udalosti v appke"); sleep(2)
            shot("7d-kalendar-v-iphone")
            print("SHOTS zápis: \(app.staticTexts.allElementsBoundByIndex.map { $0.label }.filter { $0.contains("Kalendári iPhonu") || $0.contains("zlyhal") })")
            tap(app.buttons["Hotovo"].firstMatch); sleep(1)
            let c = XCUIApplication(bundleIdentifier: "com.apple.mobilecal"); c.launch(); sleep(4); shot("7e-apple-kalendar"); app.activate(); sleep(2)
        }
        tap(app.tabBars.buttons["Knižnica"]); sleep(1)
        let b = app.navigationBars.buttons; b.element(boundBy: b.count - 1).tap(); sleep(2); shot("8-nastavenia")
        XCUIDevice.shared.appearance = .dark
        shot("9-nastavenia-tmave")
        app.terminate(); app.launchArguments = ["-planMonth", "grid"]; app.launch()
        tap(app.tabBars.buttons["Kalendár"], 20); sleep(3); shot("9b-mesiac-kompaktny"); app.swipeLeft(); sleep(1); shot("9c-kompaktny-dalsi")
    }

    /// Nastavenia posunuté na „Prepisy videí“.
    func testPrepisy() {
        XCUIDevice.shared.appearance = .light
        app.launch()
        pair()
        tap(app.tabBars.buttons["Knižnica"], 30); sleep(1)
        let b = app.navigationBars.buttons; b.element(boundBy: b.count - 1).tap(); sleep(2)
        for _ in 0..<4 { if app.buttons["Uložiť token"].isHittable { break }; app.swipeUp(); sleep(1) }
        app.swipeUp(velocity: .slow); sleep(1); shot("8b-prepisy")
    }

    /// Preberanie správ z (napodobeného) WhatsApp Web až do textu konceptu.
    func testWA() {
        app.launchArguments = ["-shotWA", "http://127.0.0.1:8899/wa", "-waweb.help", "YES", "-waweb.groups.s5", "(\"Štáb epizóda\", \"Penzión – majiteľ\")"]
        app.launch()
        pair()
        tap(app.tabBars.buttons["Koncept"], 30); sleep(2)
        guard tap(app.staticTexts["Penzión Koncept"].firstMatch, 30) else { return }
        sleep(5)
        tap(app.buttons["Načítať nové správy"].firstMatch); sleep(15); shot("w1-whatsapp-okno")
        let done = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "pridané správy")).firstMatch
        _ = done.waitForExistence(timeout: 90)
        print("SHOTS WA stav: \(done.exists ? done.label : "bez stavu")")
        let texts = app.textViews.allElementsBoundByIndex + app.textFields.allElementsBoundByIndex
        print("SHOTS WA text: \(texts.compactMap { ($0.value as? String)?.replacingOccurrences(of: "\n", with: " / ") })")
        shot("w2-whatsapp-hore"); app.swipeUp(); sleep(1); shot("w3-whatsapp-text")
    }
}
