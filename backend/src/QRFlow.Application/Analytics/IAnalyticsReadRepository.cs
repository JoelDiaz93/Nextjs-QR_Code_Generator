namespace QRFlow.Application.Analytics;

public interface IAnalyticsReadRepository
{
    Task<AnalyticsSnapshot> GetSnapshotAsync(Guid ownerId, DateTimeOffset now, CancellationToken cancellationToken = default);
}
