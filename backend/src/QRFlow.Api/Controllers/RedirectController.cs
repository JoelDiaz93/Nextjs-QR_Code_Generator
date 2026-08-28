using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using QRFlow.Application.Redirects;

namespace QRFlow.Api.Controllers;

[ApiController]
[AllowAnonymous]
public sealed class RedirectController(IRedirectService service) : ControllerBase
{
    [HttpGet("q/{slug}")]
    [EnableRateLimiting("redirects")]
    public async Task<IActionResult> Resolve(string slug, CancellationToken cancellationToken)
    {
        var context = new ScanContext(
            Request.Headers["CF-IPCountry"].FirstOrDefault() ?? Request.Headers["X-Country"].FirstOrDefault(),
            Request.Headers["User-Agent"].FirstOrDefault(),
            Request.Headers["Referer"].FirstOrDefault());

        var result = await service.ResolveAndTrackAsync(slug, context, cancellationToken);
        return result is null
            ? NotFound(new { message = "QR code is inactive, expired, or does not exist." })
            : Redirect(result.TargetUrl);
    }
}
