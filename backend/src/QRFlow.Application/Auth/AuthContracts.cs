namespace QRFlow.Application.Auth;

public sealed record AuthRequest(string Email, string Password);
public sealed record AuthResponse(string AccessToken, string Email, DateTimeOffset ExpiresAt);
public sealed record IdentityUserRecord(Guid Id, string Email);
public sealed record IdentityRegistrationResult(bool Succeeded, IdentityUserRecord? User, IReadOnlyList<string> Errors);
