import Foundation

/// Čítanie a zápis dokumentu v cloude (spoločné pre iPhone aj Apple TV).
enum DocIO {
    static func dict(_ dav: Dav, _ path: String) async throws -> [String: Any] {
        let d = try await dav.get(path)
        guard let o = try JSONSerialization.jsonObject(with: d) as? [String: Any] else { throw DavError.parse }
        return o
    }
    @discardableResult
    static func save(_ dav: Dav, _ path: String, _ o: [String: Any]) async throws -> Data {
        var x = o
        x["m"] = Int64(Date().timeIntervalSince1970 * 1000)
        let d = try JSONSerialization.data(withJSONObject: x)
        try await dav.put(path, d)
        return d
    }
}

func rdError(_ s: String) -> NSError { NSError(domain: "rd", code: 0, userInfo: [NSLocalizedDescriptionKey: s]) }
