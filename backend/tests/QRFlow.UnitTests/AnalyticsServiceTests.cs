using QRFlow.Application.Analytics;

namespace QRFlow.UnitTests;

public sealed class AnalyticsServiceTests
{
    [Fact]
    public async Task Overview_FillsMissingDaysAndKeepsOwnerScope()
    {
        var now = new DateTimeOffset(2026, 8, 28, 15, 0, 0, TimeSpan.Zero);
        var snapshot = new AnalyticsSnapshot(
            3,
            12,
            9,
            "Ecuador",
            new Dictionary<string, int> { ["2026-08-28"] = 4 },
            [new TopQrCodePoint("Portfolio", "portfolio", 7)]);
        var repository = new FakeAnalyticsRepository(snapshot);
        var service = new AnalyticsService(repository, new FakeClock(now));
        var ownerId = Guid.NewGuid();

        var result = await service.GetOverviewAsync(ownerId);

        Assert.Equal(ownerId, repository.LastOwnerId);
        Assert.Equal(12, result.DailyScans.Count);
        Assert.Equal(4, result.DailyScans.Single(point => point.Date == "2026-08-28").Count);
        Assert.Equal("Portfolio", result.TopQrCodes.Single().Name);
    }
}
