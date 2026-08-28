namespace QRFlow.Application.Analytics;

public interface IAnalyticsService
{
    Task<AnalyticsOverviewResponse> GetOverviewAsync(Guid ownerId, CancellationToken cancellationToken = default);
}
