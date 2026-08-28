using QRFlow.Application.Common.Exceptions;
using QRFlow.Application.QrCodes;
using QRFlow.Domain.Entities;

namespace QRFlow.UnitTests;

public sealed class QrCodeServiceTests
{
    private static readonly DateTimeOffset Now = new(2026, 8, 28, 0, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Create_UsesGeneratedUniqueSlugAndPersists()
    {
        var ownerId = Guid.NewGuid();
        var repository = new FakeQrCodeRepository();
        repository.Items.Add(QrCode.Create(Guid.NewGuid(), "taken123", "Other", "https://example.com", null, Now));
        var unitOfWork = new FakeUnitOfWork();
        var service = new QrCodeService(repository, new FakeSlugGenerator("taken123", "fresh123"), new FakeClock(Now), unitOfWork);

        var result = await service.CreateAsync(new CreateQrCodeRequest("Portfolio", "https://example.com/portfolio"), ownerId);

        Assert.Equal("fresh123", result.Slug);
        Assert.Single(
            repository.Items,
            item => item.OwnerId == ownerId
        );
        Assert.Equal(1, unitOfWork.SaveCount);
    }

    [Fact]
    public async Task Update_DoesNotAllowAnotherOwnersQrCode()
    {
        var repository = new FakeQrCodeRepository();
        var qrCode = QrCode.Create(Guid.NewGuid(), "private1", "Private", "https://example.com", null, Now);
        repository.Items.Add(qrCode);
        var service = new QrCodeService(repository, new FakeSlugGenerator("unused1"), new FakeClock(Now), new FakeUnitOfWork());

        var result = await service.UpdateAsync(qrCode.Id, new UpdateQrCodeRequest("Hacked", "https://attacker.test", true), Guid.NewGuid());

        Assert.Null(result);
        Assert.Equal("Private", qrCode.Name);
    }

    [Fact]
    public async Task Create_RejectsDuplicateCustomSlug()
    {
        var repository = new FakeQrCodeRepository();
        repository.Items.Add(QrCode.Create(Guid.NewGuid(), "portfolio", "Existing", "https://example.com", null, Now));
        var service = new QrCodeService(repository, new FakeSlugGenerator("unused1"), new FakeClock(Now), new FakeUnitOfWork());

        await Assert.ThrowsAsync<ResourceConflictException>(() =>
            service.CreateAsync(new CreateQrCodeRequest("Portfolio", "https://example.com/new", "portfolio"), Guid.NewGuid()));
    }
}
