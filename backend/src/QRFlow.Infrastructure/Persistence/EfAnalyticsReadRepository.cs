using Microsoft.EntityFrameworkCore;
using QRFlow.Application.Analytics;
using QRFlow.Infrastructure.Data;

namespace QRFlow.Infrastructure.Persistence;

public sealed class EfAnalyticsReadRepository(QrFlowDbContext dbContext) : IAnalyticsReadRepository
{
    public async Task<AnalyticsSnapshot> GetSnapshotAsync(Guid ownerId, DateTimeOffset now, CancellationToken cancellationToken = default)
    {
        var from30Days = now.AddDays(-30);
        var from12Days = new DateTimeOffset(now.UtcDateTime.Date, TimeSpan.Zero).AddDays(-11);
        var ownedQrIds = dbContext.QrCodes.Where(qr => qr.OwnerId == ownerId).Select(qr => qr.Id);
        var ownedScans = dbContext.ScanEvents.Where(scan => ownedQrIds.Contains(scan.QrCodeId));

        var totalQrCodes = await dbContext.QrCodes.CountAsync(qr => qr.OwnerId == ownerId, cancellationToken);
        var totalScans = await ownedScans.CountAsync(cancellationToken);
        var scansLast30Days = await ownedScans.CountAsync(scan => scan.ScannedAt >= from30Days, cancellationToken);
        var topCountry = await ownedScans
            .Where(scan => scan.Country != null)
            .GroupBy(scan => scan.Country!)
            .OrderByDescending(group => group.Count())
            .Select(group => group.Key)
            .FirstOrDefaultAsync(cancellationToken) ?? "—";

        var groupedScans = await ownedScans
            .Where(scan => scan.ScannedAt >= from12Days)
            .GroupBy(scan => scan.ScannedAt.Date)
            .Select(group => new { Date = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken);

        var dailyScans = groupedScans.ToDictionary(
            item => item.Date.ToString("yyyy-MM-dd"),
            item => item.Count);

        var topRows = await dbContext.QrCodes
            .Where(qr => qr.OwnerId == ownerId)
            .Select(qr => new { qr.Name, qr.Slug, Scans = qr.ScanEvents.Count })
            .OrderByDescending(qr => qr.Scans)
            .ThenBy(qr => qr.Name)
            .Take(5)
            .ToListAsync(cancellationToken);
        var topQrCodes = topRows.Select(qr => new TopQrCodePoint(qr.Name, qr.Slug, qr.Scans)).ToList();

        return new AnalyticsSnapshot(totalQrCodes, totalScans, scansLast30Days, topCountry, dailyScans, topQrCodes);
    }
}
