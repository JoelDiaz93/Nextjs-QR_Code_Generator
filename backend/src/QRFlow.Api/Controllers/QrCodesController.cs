using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QRFlow.Application.QrCodes;

namespace QRFlow.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/qrcodes")]
public sealed class QrCodesController(IQrCodeService service, IConfiguration configuration) : ControllerBase
{
    private Guid OwnerId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken cancellationToken) =>
        Ok((await service.ListAsync(OwnerId, cancellationToken)).Select(WithShortUrl));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken cancellationToken) =>
        await service.GetAsync(id, OwnerId, cancellationToken) is { } qrCode
            ? Ok(WithShortUrl(qrCode))
            : NotFound();

    [HttpPost]
    public async Task<IActionResult> Create(CreateQrCodeRequest request, CancellationToken cancellationToken)
    {
        var qrCode = await service.CreateAsync(request, OwnerId, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = qrCode.Id }, WithShortUrl(qrCode));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateQrCodeRequest request, CancellationToken cancellationToken) =>
        await service.UpdateAsync(id, request, OwnerId, cancellationToken) is { } qrCode
            ? Ok(WithShortUrl(qrCode))
            : NotFound();

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken) =>
        await service.DeleteAsync(id, OwnerId, cancellationToken) ? NoContent() : NotFound();

    private object WithShortUrl(QrCodeResponse qrCode)
    {
        var configuredBaseUrl = configuration["PublicApiBaseUrl"]?.TrimEnd('/');
        var baseUrl = string.IsNullOrWhiteSpace(configuredBaseUrl)
            ? $"{Request.Scheme}://{Request.Host}"
            : configuredBaseUrl;
        return new
        {
            qrCode.Id,
            qrCode.Slug,
            qrCode.Name,
            qrCode.TargetUrl,
            qrCode.IsActive,
            qrCode.ExpiresAt,
            qrCode.CreatedAt,
            ShortUrl = $"{baseUrl}/q/{qrCode.Slug}",
        };
    }
}
