using QRFlow.Application.Common.Abstractions;

namespace QRFlow.Application.Analytics;

public sealed class AnalyticsService(IAnalyticsReadRepository repository, IClock clock) : IAnalyticsService
{
    public async Task<AnalyticsOverviewResponse> GetOverviewAsync(Guid ownerId, CancellationToken cancellationToken = default)
    {
        var now = clock.UtcNow;
        var snapshot = await repository.GetSnapshotAsync(ownerId, now, cancellationToken);
        var start = new DateTimeOffset(now.UtcDateTime.Date, TimeSpan.Zero).AddDays(-11);
        var points = Enumerable.Range(0, 12)
            .Select(offset => start.AddDays(offset))
            .Select(day => new DailyScanPoint(day.ToString("yyyy-MM-dd"), snapshot.DailyScans.GetValueOrDefault(day.ToString("yyyy-MM-dd"), 0)))
            .ToList();

        return new AnalyticsOverviewResponse(
            snapshot.TotalQrCodes,
            snapshot.TotalScans,
            snapshot.ScansLast30Days,
            snapshot.TopCountry,
            points,
            snapshot.TopQrCodes);
    }
}
