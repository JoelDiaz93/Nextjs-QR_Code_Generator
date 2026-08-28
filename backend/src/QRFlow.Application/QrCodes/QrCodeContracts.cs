namespace QRFlow.Application.QrCodes;

public sealed record CreateQrCodeRequest(string Name, string TargetUrl, string? Slug = null, DateTimeOffset? ExpiresAt = null);
public sealed record UpdateQrCodeRequest(string Name, string TargetUrl, bool IsActive, DateTimeOffset? ExpiresAt = null);
public sealed record QrCodeResponse(Guid Id, string Slug, string Name, string TargetUrl, bool IsActive, DateTimeOffset? ExpiresAt, DateTimeOffset CreatedAt);
