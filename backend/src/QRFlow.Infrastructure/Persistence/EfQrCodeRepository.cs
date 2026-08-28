using Microsoft.EntityFrameworkCore;
using QRFlow.Application.QrCodes;
using QRFlow.Domain.Entities;
using QRFlow.Infrastructure.Data;

namespace QRFlow.Infrastructure.Persistence;

public sealed class EfQrCodeRepository(QrFlowDbContext dbContext) : IQrCodeRepository
{
    public async Task<IReadOnlyList<QrCode>> ListByOwnerAsync(Guid ownerId, CancellationToken cancellationToken = default) =>
        await dbContext.QrCodes.AsNoTracking().Where(qr => qr.OwnerId == ownerId).OrderByDescending(qr => qr.CreatedAt).ToListAsync(cancellationToken);

    public Task<QrCode?> GetByIdAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default) =>
        dbContext.QrCodes.SingleOrDefaultAsync(qr => qr.Id == id && qr.OwnerId == ownerId, cancellationToken);

    public Task<QrCode?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default) =>
        dbContext.QrCodes.SingleOrDefaultAsync(qr => qr.Slug == slug, cancellationToken);

    public Task<bool> SlugExistsAsync(string slug, CancellationToken cancellationToken = default) =>
        dbContext.QrCodes.AnyAsync(qr => qr.Slug == slug, cancellationToken);

    public async Task AddAsync(QrCode qrCode, CancellationToken cancellationToken = default) =>
        await dbContext.QrCodes.AddAsync(qrCode, cancellationToken);

    public void Remove(QrCode qrCode) => dbContext.QrCodes.Remove(qrCode);
}
