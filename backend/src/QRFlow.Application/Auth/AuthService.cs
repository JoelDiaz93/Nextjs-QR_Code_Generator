using QRFlow.Application.Common.Exceptions;

namespace QRFlow.Application.Auth;

public sealed class AuthService(IIdentityService identityService, IAccessTokenGenerator tokenGenerator) : IAuthService
{
    public async Task<AuthResponse> RegisterAsync(AuthRequest request, CancellationToken cancellationToken = default)
    {
        var email = NormalizeEmail(request.Email);
        ValidatePassword(request.Password);

        var result = await identityService.RegisterAsync(email, request.Password, cancellationToken);
        if (!result.Succeeded || result.User is null)
        {
            throw new ResourceConflictException(string.Join(" ", result.Errors));
        }

        return tokenGenerator.Create(result.User);
    }

    public async Task<AuthResponse> LoginAsync(AuthRequest request, CancellationToken cancellationToken = default)
    {
        var email = NormalizeEmail(request.Email);
        var user = await identityService.ValidateCredentialsAsync(email, request.Password, cancellationToken);
        if (user is null) throw new AuthenticationFailedException("Invalid credentials.");
        return tokenGenerator.Create(user);
    }

    private static string NormalizeEmail(string value)
    {
        var email = value.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            throw new RequestValidationException("A valid email is required.");
        }

        return email;
    }

    private static void ValidatePassword(string password)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < 8)
        {
            throw new RequestValidationException("Password must contain at least 8 characters.");
        }
    }
}
