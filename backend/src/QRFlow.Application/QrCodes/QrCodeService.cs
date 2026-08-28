using QRFlow.Application.Common.Abstractions;
using QRFlow.Application.Common.Exceptions;
using QRFlow.Domain.Entities;
using QRFlow.Domain.ValueObjects;

namespace QRFlow.Application.QrCodes;

public sealed class QrCodeService(IQrCodeRepository repository, ISlugGenerator slugGenerator, IClock clock, IUnitOfWork unitOfWork) : IQrCodeService
{
    public async Task<IReadOnlyList<QrCodeResponse>> ListAsync(Guid ownerId, CancellationToken cancellationToken = default) =>
        (await repository.ListByOwnerAsync(ownerId, cancellationToken)).Select(Map).ToList();

    public async Task<QrCodeResponse?> GetAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdAsync(id, ownerId, cancellationToken);
        return entity is null ? null : Map(entity);
    }

    public async Task<QrCodeResponse> CreateAsync(CreateQrCodeRequest request, Guid ownerId, CancellationToken cancellationToken = default)
    {
        try
        {
            var slug = string.IsNullOrWhiteSpace(request.Slug)
                ? await CreateUniqueSlugAsync(cancellationToken)
                : QrSlug.Normalize(request.Slug);

            if (await repository.SlugExistsAsync(slug, cancellationToken))
            {
                throw new ResourceConflictException("Slug already exists.");
            }

            var qrCode = QrCode.Create(ownerId, slug, request.Name, request.TargetUrl, request.ExpiresAt, clock.UtcNow);
            await repository.AddAsync(qrCode, cancellationToken);
            await unitOfWork.SaveChangesAsync(cancellationToken);
            return Map(qrCode);
        }
        catch (ArgumentException exception)
        {
            throw new RequestValidationException(exception.Message);
        }
    }

    public async Task<QrCodeResponse?> UpdateAsync(Guid id, UpdateQrCodeRequest request, Guid ownerId, CancellationToken cancellationToken = default)
    {
        var qrCode = await repository.GetByIdAsync(id, ownerId, cancellationToken);
        if (qrCode is null) return null;

        try
        {
            qrCode.Update(request.Name, request.TargetUrl, request.IsActive, request.ExpiresAt, clock.UtcNow);
            await unitOfWork.SaveChangesAsync(cancellationToken);
            return Map(qrCode);
        }
        catch (ArgumentException exception)
        {
            throw new RequestValidationException(exception.Message);
        }
    }

    public async Task<bool> DeleteAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default)
    {
        var qrCode = await repository.GetByIdAsync(id, ownerId, cancellationToken);
        if (qrCode is null) return false;

        repository.Remove(qrCode);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }

    private async Task<string> CreateUniqueSlugAsync(CancellationToken cancellationToken)
    {
        for (var attempt = 0; attempt < 6; attempt++)
        {
            var candidate = slugGenerator.Next();
            if (!await repository.SlugExistsAsync(candidate, cancellationToken)) return candidate;
        }

        throw new ResourceConflictException("Could not allocate a unique QR slug. Try again.");
    }

    private static QrCodeResponse Map(QrCode qrCode) =>
        new(qrCode.Id, qrCode.Slug, qrCode.Name, qrCode.TargetUrl, qrCode.IsActive, qrCode.ExpiresAt, qrCode.CreatedAt);
}
