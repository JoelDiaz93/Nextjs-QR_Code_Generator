using System.Security.Cryptography;
using QRFlow.Application.QrCodes;

namespace QRFlow.Infrastructure.Services;

public sealed class CryptoSlugGenerator : ISlugGenerator
{
    private const string Alphabet = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ";

    public string Next()
    {
        var bytes = RandomNumberGenerator.GetBytes(8);
        return new string(bytes.Select(value => Alphabet[value % Alphabet.Length]).ToArray());
    }
}
