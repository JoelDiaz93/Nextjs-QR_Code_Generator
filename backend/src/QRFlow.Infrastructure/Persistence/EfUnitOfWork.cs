using QRFlow.Application.Common.Abstractions;
using QRFlow.Infrastructure.Data;

namespace QRFlow.Infrastructure.Persistence;

public sealed class EfUnitOfWork(QrFlowDbContext dbContext) : IUnitOfWork
{
    public async Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        await dbContext.SaveChangesAsync(cancellationToken);
}
