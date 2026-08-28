using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace QRFlow.Infrastructure.Data;

public sealed class QrFlowDbContextFactory : IDesignTimeDbContextFactory<QrFlowDbContext>
{
    public QrFlowDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Postgres")
            ?? "Host=localhost;Port=5433;Database=qrflow;Username=qrflow;Password=qrflow";

        var options = new DbContextOptionsBuilder<QrFlowDbContext>()
            .UseNpgsql(connectionString)
            .Options;

        return new QrFlowDbContext(options);
    }
}
