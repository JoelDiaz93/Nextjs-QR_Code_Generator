namespace QRFlow.Application.Auth;

public interface IIdentityService
{
    Task<IdentityRegistrationResult> RegisterAsync(string email, string password, CancellationToken cancellationToken = default);
    Task<IdentityUserRecord?> ValidateCredentialsAsync(string email, string password, CancellationToken cancellationToken = default);
}
