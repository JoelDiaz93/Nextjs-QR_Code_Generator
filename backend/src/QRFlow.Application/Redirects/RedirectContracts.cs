namespace QRFlow.Application.Redirects;

public sealed record ScanContext(string? Country, string? UserAgent, string? Referrer);
public sealed record RedirectResult(string TargetUrl);
