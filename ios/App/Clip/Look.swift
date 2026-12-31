import SwiftUI

/// What makes this clip look like Echo Jump: its colours, its fonts and the game files it runs
enum Look {
    static let scripts = ["engine", "levels", "art"]
    static let edge: CGFloat = 12, tipHeight: CGFloat = 46       // the space beside the drawing, and above it for the tip
    static let page = Color(hex: 0xb02f5b), onPage = Color(hex: 0xffffff), shade = Color(hex: 0x3a0d25).opacity(0.55)
    static let card = Color(hex: 0xfff8ec), ink = Color(hex: 0x3a0d25), star = Color(hex: 0xffd23f)
    static let main = (back: Color(hex: 0xffd23f), text: Color(hex: 0x3a0d25)), second = (back: Color(hex: 0x8fe0d4), text: Color(hex: 0x3a0d25))
    static func title(_ size: CGFloat) -> Font { .custom("ClipFont-400", size: size, relativeTo: .title) }
    static func button(_ size: CGFloat) -> Font { .custom("ClipFont-400", size: size, relativeTo: .body) }
    static func text(_ size: CGFloat) -> Font { .custom("ClipFont-600", size: size, relativeTo: .body) }
}
