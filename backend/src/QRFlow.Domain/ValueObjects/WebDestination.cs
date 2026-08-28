namespace QRFlow.Domain.ValueObjects;

public static class WebDestination
{
    public static string Normalize(string value)
    {
        var normalized = value.Trim();
        if (!Uri.TryCreate(normalized, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new ArgumentException("TargetUrl must be an absolute HTTP or HTTPS URL.", nameof(value));
        }

        return normalized;
    }
}
