namespace QRFlow.Application.Auth;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(AuthRequest request, CancellationToken cancellationToken = default);
    Task<AuthResponse> LoginAsync(AuthRequest request, CancellationToken cancellationToken = default);
}
