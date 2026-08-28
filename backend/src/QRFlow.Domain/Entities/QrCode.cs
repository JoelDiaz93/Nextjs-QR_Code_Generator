using QRFlow.Domain.ValueObjects;

namespace QRFlow.Domain.Entities;

public sealed class QrCode
{
    private QrCode() { }

    private QrCode(Guid ownerId, string slug, string name, string targetUrl, DateTimeOffset? expiresAt, DateTimeOffset now)
    {
        Id = Guid.NewGuid();
        OwnerId = ownerId;
        Slug = QrSlug.Normalize(slug);
        Name = NormalizeName(name);
        TargetUrl = WebDestination.Normalize(targetUrl);
        IsActive = true;
        ExpiresAt = expiresAt;
        CreatedAt = now;
        UpdatedAt = now;
    }

    public Guid Id { get; private set; }
    public Guid OwnerId { get; private set; }
    public string Slug { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public string TargetUrl { get; private set; } = string.Empty;
    public bool IsActive { get; private set; }
    public DateTimeOffset? ExpiresAt { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }
    public ICollection<ScanEvent> ScanEvents { get; private set; } = new List<ScanEvent>();

    public static QrCode Create(Guid ownerId, string slug, string name, string targetUrl, DateTimeOffset? expiresAt, DateTimeOffset now)
    {
        if (ownerId == Guid.Empty) throw new ArgumentException("Owner is required.", nameof(ownerId));
        ValidateExpiration(expiresAt, now);
        return new QrCode(ownerId, slug, name, targetUrl, expiresAt, now);
    }

    public void Update(string name, string targetUrl, bool isActive, DateTimeOffset? expiresAt, DateTimeOffset now)
    {
        ValidateExpiration(expiresAt, now);
        Name = NormalizeName(name);
        TargetUrl = WebDestination.Normalize(targetUrl);
        IsActive = isActive;
        ExpiresAt = expiresAt;
        UpdatedAt = now;
    }

    public bool CanRedirect(DateTimeOffset now) => IsActive && (ExpiresAt is null || ExpiresAt > now);

    private static void ValidateExpiration(DateTimeOffset? expiresAt, DateTimeOffset now)
    {
        if (expiresAt is not null && expiresAt <= now)
        {
            throw new ArgumentException("Expiration must be in the future.", nameof(expiresAt));
        }
    }

    private static string NormalizeName(string value)
    {
        var normalized = value.Trim();
        if (normalized.Length is < 2 or > 120)
        {
            throw new ArgumentException("Name must contain 2 to 120 characters.", nameof(value));
        }

        return normalized;
    }
}
