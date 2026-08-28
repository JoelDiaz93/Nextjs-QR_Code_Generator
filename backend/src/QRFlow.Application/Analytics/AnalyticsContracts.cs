namespace QRFlow.Application.Analytics;

public sealed record DailyScanPoint(string Date, int Count);
public sealed record TopQrCodePoint(string Name, string Slug, int Scans);
public sealed record AnalyticsOverviewResponse(
    int TotalQrCodes,
    int TotalScans,
    int ScansLast30Days,
    string TopCountry,
    IReadOnlyList<DailyScanPoint> DailyScans,
    IReadOnlyList<TopQrCodePoint> TopQrCodes);

public sealed record AnalyticsSnapshot(
    int TotalQrCodes,
    int TotalScans,
    int ScansLast30Days,
    string TopCountry,
    IReadOnlyDictionary<string, int> DailyScans,
    IReadOnlyList<TopQrCodePoint> TopQrCodes);
