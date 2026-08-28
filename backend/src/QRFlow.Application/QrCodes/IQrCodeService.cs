namespace QRFlow.Application.QrCodes;

public interface IQrCodeService
{
    Task<IReadOnlyList<QrCodeResponse>> ListAsync(Guid ownerId, CancellationToken cancellationToken = default);
    Task<QrCodeResponse?> GetAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default);
    Task<QrCodeResponse> CreateAsync(CreateQrCodeRequest request, Guid ownerId, CancellationToken cancellationToken = default);
    Task<QrCodeResponse?> UpdateAsync(Guid id, UpdateQrCodeRequest request, Guid ownerId, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default);
}
