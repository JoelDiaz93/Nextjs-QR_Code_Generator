using QRFlow.Application.Redirects;
using QRFlow.Domain.Entities;

namespace QRFlow.UnitTests;

public sealed class RedirectServiceTests
{
    private static readonly DateTimeOffset Now = new(2026, 8, 28, 0, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task ResolveAndTrack_ReturnsDestinationAndRecordsScan()
    {
        var qrCodes = new FakeQrCodeRepository();
        var qrCode = QrCode.Create(Guid.NewGuid(), "promo123", "Promo", "https://example.com/promo", null, Now);
        qrCodes.Items.Add(qrCode);
        var scans = new FakeScanEventRepository();
        var unitOfWork = new FakeUnitOfWork();
        var service = new RedirectService(qrCodes, scans, new FakeClock(Now), unitOfWork);

        var result = await service.ResolveAndTrackAsync("promo123", new ScanContext("EC", "browser", "https://referrer.test"));

        Assert.NotNull(result);
        Assert.Equal("https://example.com/promo", result!.TargetUrl);
        Assert.Single(scans.Items);
        Assert.Equal(qrCode.Id, scans.Items[0].QrCodeId);
        Assert.Equal(1, unitOfWork.SaveCount);
    }

    [Fact]
    public async Task ResolveAndTrack_DoesNotTrackPausedQrCode()
    {
        var qrCodes = new FakeQrCodeRepository();
        var qrCode = QrCode.Create(Guid.NewGuid(), "paused1", "Paused", "https://example.com", null, Now);
        qrCode.Update("Paused", "https://example.com", false, null, Now);
        qrCodes.Items.Add(qrCode);
        var scans = new FakeScanEventRepository();
        var service = new RedirectService(qrCodes, scans, new FakeClock(Now), new FakeUnitOfWork());

        var result = await service.ResolveAndTrackAsync("paused1", new ScanContext(null, null, null));

        Assert.Null(result);
        Assert.Empty(scans.Items);
    }
}
