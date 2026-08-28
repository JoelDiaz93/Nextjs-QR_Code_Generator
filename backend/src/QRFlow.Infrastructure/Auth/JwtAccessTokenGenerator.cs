using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using QRFlow.Application.Auth;
using QRFlow.Application.Common.Abstractions;

namespace QRFlow.Infrastructure.Auth;

public sealed class JwtAccessTokenGenerator(IConfiguration configuration, IClock clock) : IAccessTokenGenerator
{
    public AuthResponse Create(IdentityUserRecord user)
    {
        var secret = configuration["Jwt:Secret"] ?? throw new InvalidOperationException("Jwt:Secret is required.");
        var issuer = configuration["Jwt:Issuer"] ?? "QRFlow.Api";
        var audience = configuration["Jwt:Audience"] ?? "QRFlow.Web";
        var lifetimeMinutes = int.TryParse(configuration["Jwt:LifetimeMinutes"], out var configuredLifetime) ? configuredLifetime : 120;
        var expiresAt = clock.UtcNow.AddMinutes(lifetimeMinutes);
        var credentials = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)), SecurityAlgorithms.HmacSha256);
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
        };

        var token = new JwtSecurityToken(
            issuer,
            audience,
            claims,
            notBefore: clock.UtcNow.UtcDateTime,
            expires: expiresAt.UtcDateTime,
            signingCredentials: credentials);

        return new AuthResponse(new JwtSecurityTokenHandler().WriteToken(token), user.Email, expiresAt);
    }
}
