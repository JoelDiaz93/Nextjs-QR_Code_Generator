using QRFlow.Domain.Entities;

namespace QRFlow.Application.Redirects;

public interface IScanEventRepository
{
    Task AddAsync(ScanEvent scanEvent, CancellationToken cancellationToken = default);
}
