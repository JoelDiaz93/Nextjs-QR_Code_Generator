using QRFlow.Domain.Entities;
using QRFlow.Domain.ValueObjects;

namespace QRFlow.UnitTests;

public sealed class QrCodeDomainTests
{
    private static readonly DateTimeOffset Now = new(2026, 8, 28, 0, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Create_ProducesActiveQrCode()
    {
        var ownerId = Guid.NewGuid();
        var qrCode = QrCode.Create(ownerId, "summer-26", "Summer campaign", "https://example.com", null, Now);

        Assert.True(qrCode.IsActive);
        Assert.Equal(ownerId, qrCode.OwnerId);
        Assert.Equal("summer-26", qrCode.Slug);
        Assert.Equal("https://example.com", qrCode.TargetUrl);
        Assert.Equal(Now, qrCode.CreatedAt);
    }

    [Fact]
    public void Update_ChangesDestinationAndStatus()
    {
        var qrCode = QrCode.Create(Guid.NewGuid(), "menu-26", "Menu", "https://example.com/v1", null, Now);

        qrCode.Update("Menu updated", "https://example.com/v2", false, null, Now.AddHours(1));

        Assert.Equal("Menu updated", qrCode.Name);
        Assert.Equal("https://example.com/v2", qrCode.TargetUrl);
        Assert.False(qrCode.IsActive);
        Assert.False(qrCode.CanRedirect(Now.AddHours(2)));
    }

    [Fact]
    public void Create_RejectsUnsafeDestination() =>
        Assert.Throws<ArgumentException>(() => QrCode.Create(Guid.NewGuid(), "unsafe", "Unsafe", "javascript:alert(1)", null, Now));

    [Fact]
    public void Create_RejectsExpiredQrCode() =>
        Assert.Throws<ArgumentException>(() => QrCode.Create(Guid.NewGuid(), "expired", "Expired", "https://example.com", Now.AddMinutes(-1), Now));

    [Fact]
    public void Update_RejectsExpiredQrCode()
    {
        var qrCode = QrCode.Create(Guid.NewGuid(), "future1", "Future", "https://example.com", null, Now);

        Assert.Throws<ArgumentException>(() =>
            qrCode.Update("Future", "https://example.com/v2", true, Now.AddMinutes(-1), Now));
    }

    [Theory]
    [InlineData(" abc ", "abc")]
    [InlineData("hello world", "helloworld")]
    [InlineData("hello_world-26", "hello_world-26")]
    public void QrSlug_NormalizesSafeCharacters(string input, string expected) =>
        Assert.Equal(expected, QrSlug.Normalize(input));
}
