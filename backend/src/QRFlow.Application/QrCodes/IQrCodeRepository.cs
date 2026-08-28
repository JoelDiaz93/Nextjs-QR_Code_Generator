using QRFlow.Domain.Entities;

namespace QRFlow.Application.QrCodes;

public interface IQrCodeRepository
{
    Task<IReadOnlyList<QrCode>> ListByOwnerAsync(Guid ownerId, CancellationToken cancellationToken = default);
    Task<QrCode?> GetByIdAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default);
    Task<QrCode?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<bool> SlugExistsAsync(string slug, CancellationToken cancellationToken = default);
    Task AddAsync(QrCode qrCode, CancellationToken cancellationToken = default);
    void Remove(QrCode qrCode);
}
