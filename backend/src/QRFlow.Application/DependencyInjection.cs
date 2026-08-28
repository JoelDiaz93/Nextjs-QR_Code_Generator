using Microsoft.Extensions.DependencyInjection;
using QRFlow.Application.Analytics;
using QRFlow.Application.Auth;
using QRFlow.Application.QrCodes;
using QRFlow.Application.Redirects;

namespace QRFlow.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IQrCodeService, QrCodeService>();
        services.AddScoped<IRedirectService, RedirectService>();
        services.AddScoped<IAnalyticsService, AnalyticsService>();
        return services;
    }
}
