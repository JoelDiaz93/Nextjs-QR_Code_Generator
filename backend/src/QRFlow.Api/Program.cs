using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using QRFlow.Api;
using QRFlow.Application;
using QRFlow.Infrastructure;
using QRFlow.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);
var configuration = builder.Configuration;
var isDevelopment = builder.Environment.IsDevelopment();

var jwtSecret = configuration["Jwt:Secret"]
    ?? throw new InvalidOperationException("Jwt:Secret is required. Configure it through an environment variable or secret store.");
if (jwtSecret.Length < 32)
{
    throw new InvalidOperationException("Jwt:Secret must contain at least 32 characters.");
}

var allowedOrigins = configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [];
if (allowedOrigins.Length == 0 && isDevelopment)
{
    allowedOrigins = ["http://localhost:3000"];
}

ValidateProductionConfiguration(builder.Environment, allowedOrigins);

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddHealthChecks();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(configuration);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = configuration["Jwt:Issuer"],
            ValidAudience = configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ClockSkew = TimeSpan.FromMinutes(1),
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins)
                .AllowAnyHeader()
                .AllowAnyMethod();
        }
    }));

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;

    // Azure Container Apps ingress addresses can change. The app is only exposed through
    // the managed ingress in production, so forwarded headers are trusted at that boundary.
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("redirects", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: ClientPartitionKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 120,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0,
                AutoReplenishment = true,
            }));

    options.AddPolicy("auth", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: ClientPartitionKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 12,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0,
                AutoReplenishment = true,
            }));
});

var app = builder.Build();

app.UseExceptionHandler();
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
else
{
    app.UseForwardedHeaders();
}

app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapHealthChecks("/health");
app.MapControllers();

await InitializeDatabaseAsync(app);
await app.RunAsync();

static string ClientPartitionKey(HttpContext context) =>
    context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

static void ValidateProductionConfiguration(IHostEnvironment environment, IReadOnlyCollection<string> allowedOrigins)
{
    if (environment.IsDevelopment()) return;

    foreach (var origin in allowedOrigins)
    {
        if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)
        {
            throw new InvalidOperationException($"Production CORS origin must be an absolute HTTPS URL: '{origin}'.");
        }
    }
}

static async Task InitializeDatabaseAsync(WebApplication app)
{
    var defaultMode = app.Environment.IsDevelopment() ? "EnsureCreated" : "None";
    var mode = app.Configuration["Database:Initialization"] ?? defaultMode;

    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<QrFlowDbContext>();

    if (mode.Equals("EnsureCreated", StringComparison.OrdinalIgnoreCase))
    {
        if (!app.Environment.IsDevelopment())
        {
            throw new InvalidOperationException("Database:Initialization=EnsureCreated is restricted to Development.");
        }

        await db.Database.EnsureCreatedAsync();
        return;
    }

    if (mode.Equals("Migrate", StringComparison.OrdinalIgnoreCase))
    {
        var migrations = db.Database.GetMigrations();
        if (!migrations.Any())
        {
            throw new InvalidOperationException(
                "Database:Initialization=Migrate requires at least one EF Core migration. Run scripts/create-initial-migration.ps1 first.");
        }

        await db.Database.MigrateAsync();
        return;
    }

    if (!mode.Equals("None", StringComparison.OrdinalIgnoreCase))
    {
        throw new InvalidOperationException("Database:Initialization must be EnsureCreated, Migrate, or None.");
    }
}

public partial class Program { }
