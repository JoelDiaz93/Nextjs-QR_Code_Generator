using QRFlow.Application.Redirects;
using QRFlow.Domain.Entities;
using QRFlow.Infrastructure.Data;

namespace QRFlow.Infrastructure.Persistence;

public sealed class EfScanEventRepository(QrFlowDbContext dbContext) : IScanEventRepository
{
    public async Task AddAsync(ScanEvent scanEvent, CancellationToken cancellationToken = default) =>
        await dbContext.ScanEvents.AddAsync(scanEvent, cancellationToken);
}
