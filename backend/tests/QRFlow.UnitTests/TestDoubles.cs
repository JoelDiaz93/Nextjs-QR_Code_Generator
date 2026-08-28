using QRFlow.Application.Analytics;
using QRFlow.Application.Auth;
using QRFlow.Application.Common.Abstractions;
using QRFlow.Application.QrCodes;
using QRFlow.Application.Redirects;
using QRFlow.Domain.Entities;

namespace QRFlow.UnitTests;

internal sealed class FakeClock(DateTimeOffset now) : IClock
{
    public DateTimeOffset UtcNow { get; set; } = now;
}

internal sealed class FakeUnitOfWork : IUnitOfWork
{
    public int SaveCount { get; private set; }
    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        SaveCount++;
        return Task.CompletedTask;
    }
}

internal sealed class FakeSlugGenerator(params string[] values) : ISlugGenerator
{
    private readonly Queue<string> _values = new(values);
    public string Next() => _values.Count > 0 ? _values.Dequeue() : "fallback1";
}

internal sealed class FakeQrCodeRepository : IQrCodeRepository
{
    public List<QrCode> Items { get; } = [];

    public Task<IReadOnlyList<QrCode>> ListByOwnerAsync(Guid ownerId, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyList<QrCode>>(Items.Where(item => item.OwnerId == ownerId).ToList());

    public Task<QrCode?> GetByIdAsync(Guid id, Guid ownerId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.SingleOrDefault(item => item.Id == id && item.OwnerId == ownerId));

    public Task<QrCode?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.SingleOrDefault(item => item.Slug == slug));

    public Task<bool> SlugExistsAsync(string slug, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.Any(item => item.Slug == slug));

    public Task AddAsync(QrCode qrCode, CancellationToken cancellationToken = default)
    {
        Items.Add(qrCode);
        return Task.CompletedTask;
    }

    public void Remove(QrCode qrCode) => Items.Remove(qrCode);
}

internal sealed class FakeScanEventRepository : IScanEventRepository
{
    public List<ScanEvent> Items { get; } = [];
    public Task AddAsync(ScanEvent scanEvent, CancellationToken cancellationToken = default)
    {
        Items.Add(scanEvent);
        return Task.CompletedTask;
    }
}

internal sealed class FakeIdentityService : IIdentityService
{
    public IdentityRegistrationResult RegistrationResult { get; set; } = new(true, new IdentityUserRecord(Guid.NewGuid(), "test@qrflow.dev"), []);
    public IdentityUserRecord? LoginUser { get; set; } = new(Guid.NewGuid(), "test@qrflow.dev");
    public string? LastRegisteredEmail { get; private set; }

    public Task<IdentityRegistrationResult> RegisterAsync(string email, string password, CancellationToken cancellationToken = default)
    {
        LastRegisteredEmail = email;
        return Task.FromResult(RegistrationResult);
    }

    public Task<IdentityUserRecord?> ValidateCredentialsAsync(string email, string password, CancellationToken cancellationToken = default) =>
        Task.FromResult(LoginUser);
}

internal sealed class FakeTokenGenerator : IAccessTokenGenerator
{
    public AuthResponse Create(IdentityUserRecord user) =>
        new("test-token", user.Email, new DateTimeOffset(2030, 1, 1, 0, 0, 0, TimeSpan.Zero));
}

internal sealed class FakeAnalyticsRepository(AnalyticsSnapshot snapshot) : IAnalyticsReadRepository
{
    public Guid LastOwnerId { get; private set; }
    public Task<AnalyticsSnapshot> GetSnapshotAsync(Guid ownerId, DateTimeOffset now, CancellationToken cancellationToken = default)
    {
        LastOwnerId = ownerId;
        return Task.FromResult(snapshot);
    }
}
