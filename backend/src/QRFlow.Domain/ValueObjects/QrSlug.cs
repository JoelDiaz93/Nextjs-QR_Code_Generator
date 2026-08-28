namespace QRFlow.Domain.ValueObjects;

public static class QrSlug
{
    public static string Normalize(string value)
    {
        var normalized = new string(value.Trim().Where(character => char.IsLetterOrDigit(character) || character is '-' or '_').ToArray());
        if (normalized.Length is < 3 or > 32)
        {
            throw new ArgumentException("Slug must contain 3 to 32 safe characters.", nameof(value));
        }

        return normalized;
    }
}
