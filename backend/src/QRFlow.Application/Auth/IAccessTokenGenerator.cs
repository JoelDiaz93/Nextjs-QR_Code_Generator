namespace QRFlow.Application.Auth;

public interface IAccessTokenGenerator
{
    AuthResponse Create(IdentityUserRecord user);
}
