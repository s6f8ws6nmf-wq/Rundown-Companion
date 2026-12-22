import SwiftUI

func plain(_ html: String) -> String {
    var s = html
    for (a, b) in [("</div>", "\n"), ("</p>", "\n"), ("<br>", "\n"), ("<br/>", "\n"), ("</li>", "\n"), ("<li>", "• ")] { s = s.replacingOccurrences(of: a, with: b) }
    s = s.replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression)
    for (a, b) in [("&nbsp;", " "), ("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""), ("&#39;", "'")] { s = s.replacingOccurrences(of: a, with: b) }
    return s.trimmingCharacters(in: .whitespacesAndNewlines)
}
