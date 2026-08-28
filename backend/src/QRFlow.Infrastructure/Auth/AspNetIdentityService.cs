using Microsoft.AspNetCore.Identity;
using QRFlow.Application.Auth;

namespace QRFlow.Infrastructure.Auth;

public sealed class AspNetIdentityService(UserManager<IdentityUser<Guid>> userManager) : IIdentityService
{
    public async Task<IdentityRegistrationResult> RegisterAsync(string email, string password, CancellationToken cancellationToken = default)
    {
        var existing = await userManager.FindByEmailAsync(email);
        if (existing is not null)
        {
            return new IdentityRegistrationResult(false, null, ["An account with this email already exists."]);
        }

        var user = new IdentityUser<Guid>
        {
            Id = Guid.NewGuid(),
            UserName = email,
            Email = email,
        };

        var result = await userManager.CreateAsync(user, password);
        if (!result.Succeeded)
        {
            return new IdentityRegistrationResult(false, null, result.Errors.Select(error => error.Description).ToArray());
        }

        return new IdentityRegistrationResult(true, new IdentityUserRecord(user.Id, email), []);
    }

    public async Task<IdentityUserRecord?> ValidateCredentialsAsync(string email, string password, CancellationToken cancellationToken = default)
    {
        var user = await userManager.FindByEmailAsync(email);
        if (user is null) return null;
        if (!await userManager.CheckPasswordAsync(user, password)) return null;
        return new IdentityUserRecord(user.Id, user.Email ?? email);
    }
}
