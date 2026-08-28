using QRFlow.Application.Common.Abstractions;
using QRFlow.Application.QrCodes;
using QRFlow.Domain.Entities;
using QRFlow.Domain.ValueObjects;

namespace QRFlow.Application.Redirects;

public sealed class RedirectService(IQrCodeRepository qrCodes, IScanEventRepository scans, IClock clock, IUnitOfWork unitOfWork) : IRedirectService
{
    public async Task<RedirectResult?> ResolveAndTrackAsync(string slug, ScanContext scanContext, CancellationToken cancellationToken = default)
    {
        string normalizedSlug;
        try
        {
            normalizedSlug = QrSlug.Normalize(slug);
        }
        catch (ArgumentException)
        {
            return null;
        }

        var qrCode = await qrCodes.GetBySlugAsync(normalizedSlug, cancellationToken);
        if (qrCode is null || !qrCode.CanRedirect(clock.UtcNow)) return null;

        var scan = ScanEvent.Create(qrCode.Id, scanContext.Country, scanContext.UserAgent, scanContext.Referrer, clock.UtcNow);
        await scans.AddAsync(scan, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new RedirectResult(qrCode.TargetUrl);
    }
}
