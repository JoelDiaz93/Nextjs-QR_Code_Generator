using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using QRFlow.Application.Analytics;
using QRFlow.Application.Auth;
using QRFlow.Application.Common.Abstractions;
using QRFlow.Application.QrCodes;
using QRFlow.Application.Redirects;
using QRFlow.Infrastructure.Auth;
using QRFlow.Infrastructure.Data;
using QRFlow.Infrastructure.Persistence;
using QRFlow.Infrastructure.Services;
using QRFlow.Infrastructure.Time;

namespace QRFlow.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Postgres")
            ?? throw new InvalidOperationException("Postgres connection string is required.");

        services.AddDbContext<QrFlowDbContext>(options =>
            options.UseNpgsql(connectionString, npgsql =>
                npgsql.EnableRetryOnFailure(
                    maxRetryCount: 5,
                    maxRetryDelay: TimeSpan.FromSeconds(5),
                    errorCodesToAdd: null)));
        services.AddIdentityCore<IdentityUser<Guid>>(options =>
            {
                options.Password.RequiredLength = 8;
                options.Password.RequireDigit = false;
                options.Password.RequireUppercase = false;
                options.Password.RequireLowercase = false;
                options.Password.RequireNonAlphanumeric = false;
                options.User.RequireUniqueEmail = true;
            })
            .AddRoles<IdentityRole<Guid>>()
            .AddEntityFrameworkStores<QrFlowDbContext>();

        services.AddScoped<IIdentityService, AspNetIdentityService>();
        services.AddScoped<IAccessTokenGenerator, JwtAccessTokenGenerator>();
        services.AddScoped<IQrCodeRepository, EfQrCodeRepository>();
        services.AddScoped<IScanEventRepository, EfScanEventRepository>();
        services.AddScoped<IAnalyticsReadRepository, EfAnalyticsReadRepository>();
        services.AddScoped<IUnitOfWork, EfUnitOfWork>();
        services.AddSingleton<ISlugGenerator, CryptoSlugGenerator>();
        services.AddSingleton<IClock, SystemClock>();

        return services;
    }
}
