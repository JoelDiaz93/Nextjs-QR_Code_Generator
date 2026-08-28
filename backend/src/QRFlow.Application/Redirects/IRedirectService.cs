namespace QRFlow.Application.Redirects;

public interface IRedirectService
{
    Task<RedirectResult?> ResolveAndTrackAsync(string slug, ScanContext scanContext, CancellationToken cancellationToken = default);
}
