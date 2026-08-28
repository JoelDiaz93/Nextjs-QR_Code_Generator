namespace QRFlow.Domain.Entities;

public sealed class ScanEvent
{
    private ScanEvent() { }

    private ScanEvent(Guid qrCodeId, string? country, string? userAgent, string? referrer, DateTimeOffset scannedAt)
    {
        Id = Guid.NewGuid();
        QrCodeId = qrCodeId;
        Country = Truncate(country, 80);
        UserAgent = Truncate(userAgent, 512);
        Referrer = Truncate(referrer, 1024);
        ScannedAt = scannedAt;
    }

    public Guid Id { get; private set; }
    public Guid QrCodeId { get; private set; }
    public QrCode QrCode { get; private set; } = null!;
    public DateTimeOffset ScannedAt { get; private set; }
    public string? Country { get; private set; }
    public string? UserAgent { get; private set; }
    public string? Referrer { get; private set; }

    public static ScanEvent Create(Guid qrCodeId, string? country, string? userAgent, string? referrer, DateTimeOffset now)
    {
        if (qrCodeId == Guid.Empty) throw new ArgumentException("QR code id is required.", nameof(qrCodeId));
        return new ScanEvent(qrCodeId, country, userAgent, referrer, now);
    }

    private static string? Truncate(string? value, int maxLength) =>
        string.IsNullOrWhiteSpace(value) ? null : value[..Math.Min(value.Length, maxLength)];
}
