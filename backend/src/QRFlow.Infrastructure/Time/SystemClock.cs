using QRFlow.Application.Common.Abstractions;

namespace QRFlow.Infrastructure.Time;

public sealed class SystemClock : IClock
{
    public DateTimeOffset UtcNow => DateTimeOffset.UtcNow;
}
