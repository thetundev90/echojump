import XCTest

/// Plays the App Clip the way a person does: by touching the screen.
@MainActor final class ClipUITests: XCTestCase {
    let app = XCUIApplication()

    /// demo: JavaScript that jumps ahead, for the parts that take a while to reach by hand
    private func open(_ demo: String? = nil) {
        continueAfterFailure = false
        app.launchEnvironment["CLIP_DEMO"] = demo; app.launchEnvironment["CLIP_SLOW"] = "1"; app.launch()
        XCTAssert(app.staticTexts["tip"].waitForExistence(timeout: 20))
    }
    private func snap(_ name: String) { let a = XCTAttachment(screenshot: app.screenshot()); a.name = name; a.lifetime = .keepAlways; add(a) }
    private func spot(_ id: String) -> XCUICoordinate {
        let b = app.buttons[id]; XCTAssert(b.waitForExistence(timeout: 10), "\(id) is missing")
        return b.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
    }
    private func status(_ part: String, _ time: Double = 10) {
        let e = expectation(for: NSPredicate(format: "label CONTAINS %@", part), evaluatedWith: app.descendants(matching: .any)["status"])
        XCTAssertEqual(XCTWaiter().wait(for: [e], timeout: time), .completed, "expected \(part)")
    }
    private func finish(_ title: String) {
        XCTAssert(app.staticTexts[title].waitForExistence(timeout: 20)); sleep(1); snap("finished")
        XCTAssert(app.buttons["Get the full game"].isHittable); XCTAssert(app.buttons["Challenge a friend"].exists)
        app.buttons["Play again"].tap(); XCTAssert(app.staticTexts[title].waitForNonExistence(timeout: 5))
    }

    func testKeysAndEcho() {
        open(); snap("start")
        spot("right").press(forDuration: 0.4)
        spot("echo").tap(); status("1 of 2 echoes")
        spot("jump").tap(); snap("echo")
    }
    func testFinishing() {
        open("Clip.test.load(1); Clip.G.s.shard = true; Clip.G.s.won = true; Clip.G.end = 'won';")
        finish("Bell rung!")
    }
}
