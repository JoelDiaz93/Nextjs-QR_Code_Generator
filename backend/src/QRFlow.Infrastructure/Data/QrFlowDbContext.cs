using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using QRFlow.Domain.Entities;

namespace QRFlow.Infrastructure.Data;

public sealed class QrFlowDbContext(DbContextOptions<QrFlowDbContext> options)
    : IdentityDbContext<IdentityUser<Guid>, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<QrCode> QrCodes => Set<QrCode>();
    public DbSet<ScanEvent> ScanEvents => Set<ScanEvent>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<QrCode>(entity =>
        {
            entity.ToTable("qr_codes");
            entity.HasKey(qr => qr.Id);
            entity.HasIndex(qr => qr.Slug).IsUnique();
            entity.HasIndex(qr => qr.OwnerId);
            entity.Property(qr => qr.Slug).HasMaxLength(32).IsRequired();
            entity.Property(qr => qr.Name).HasMaxLength(120).IsRequired();
            entity.Property(qr => qr.TargetUrl).HasMaxLength(2048).IsRequired();
            entity.HasMany(qr => qr.ScanEvents)
                .WithOne(scan => scan.QrCode)
                .HasForeignKey(scan => scan.QrCodeId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ScanEvent>(entity =>
        {
            entity.ToTable("scan_events");
            entity.HasKey(scan => scan.Id);
            entity.HasIndex(scan => new { scan.QrCodeId, scan.ScannedAt });
            entity.Property(scan => scan.Country).HasMaxLength(80);
            entity.Property(scan => scan.UserAgent).HasMaxLength(512);
            entity.Property(scan => scan.Referrer).HasMaxLength(1024);
        });
    }
}
