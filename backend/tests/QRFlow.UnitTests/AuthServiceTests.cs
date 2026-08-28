using QRFlow.Application.Auth;
using QRFlow.Application.Common.Exceptions;

namespace QRFlow.UnitTests;

public sealed class AuthServiceTests
{
    [Fact]
    public async Task Register_NormalizesEmailAndReturnsSession()
    {
        var identity = new FakeIdentityService
        {
            RegistrationResult = new(true, new IdentityUserRecord(Guid.NewGuid(), "hello@qrflow.dev"), []),
        };
        var service = new AuthService(identity, new FakeTokenGenerator());

        var response = await service.RegisterAsync(new AuthRequest("  HELLO@QRFLOW.DEV ", "password1"));

        Assert.Equal("hello@qrflow.dev", identity.LastRegisteredEmail);
        Assert.Equal("test-token", response.AccessToken);
    }

    [Fact]
    public async Task Login_RejectsInvalidCredentials()
    {
        var identity = new FakeIdentityService { LoginUser = null };
        var service = new AuthService(identity, new FakeTokenGenerator());

        await Assert.ThrowsAsync<AuthenticationFailedException>(() => service.LoginAsync(new AuthRequest("hello@qrflow.dev", "password1")));
    }

    [Fact]
    public async Task Register_RejectsShortPassword()
    {
        var service = new AuthService(new FakeIdentityService(), new FakeTokenGenerator());
        await Assert.ThrowsAsync<RequestValidationException>(() => service.RegisterAsync(new AuthRequest("hello@qrflow.dev", "short")));
    }
}
