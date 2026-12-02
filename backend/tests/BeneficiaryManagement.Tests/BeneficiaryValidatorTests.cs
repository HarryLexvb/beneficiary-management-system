using BeneficiaryManagement.Api.Models;
using BeneficiaryManagement.Api.Validators;

namespace BeneficiaryManagement.Tests;

public class BeneficiaryValidatorTests
{
    private static readonly DateOnly Today = new(2026, 12, 2);
    private static readonly IdentityDocument DniPeru = new(1, "DNI", "DNI", "Perú", 8, true, true);
    private static readonly IdentityDocument Pasaporte = new(2, "Pasaporte", "PAS", "Perú", 9, false, true);
    private static readonly IdentityDocument Inactivo = new(5, "CE", "CE", "Perú", 9, true, false);

    private static Dictionary<string, string[]> Validate(
        Api.DTOs.BeneficiaryRequest request, IdentityDocument? document) =>
        BeneficiaryValidator.Validate(request, document, Today);

    [Fact]
    public void ValidRequest_HasNoErrors() =>
        Assert.Empty(Validate(TestData.ValidRequest(), DniPeru));

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void FirstNames_Required(string? value) =>
        Assert.Contains(BeneficiaryValidator.FirstNamesKey, Validate(TestData.ValidRequest(firstNames: value), DniPeru).Keys);

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void LastNames_Required(string? value) =>
        Assert.Contains(BeneficiaryValidator.LastNamesKey, Validate(TestData.ValidRequest(lastNames: value), DniPeru).Keys);

    [Fact]
    public void Names_MaxLength100()
    {
        Assert.Empty(Validate(TestData.ValidRequest(firstNames: new string('a', 100), lastNames: new string('b', 100)), DniPeru));
        var errors = Validate(TestData.ValidRequest(firstNames: new string('a', 101), lastNames: new string('b', 101)), DniPeru);
        Assert.Contains(BeneficiaryValidator.FirstNamesKey, errors.Keys);
        Assert.Contains(BeneficiaryValidator.LastNamesKey, errors.Keys);
    }

    [Fact]
    public void DocumentType_Required() =>
        Assert.Contains(BeneficiaryValidator.IdentityDocumentKey, Validate(TestData.ValidRequest(documentId: null), null).Keys);

    [Fact]
    public void DocumentType_NonExistent() =>
        Assert.Contains(BeneficiaryValidator.IdentityDocumentKey, Validate(TestData.ValidRequest(documentId: 999), null).Keys);

    [Fact]
    public void DocumentType_Inactive_IsRejected() =>
        Assert.Contains(BeneficiaryValidator.IdentityDocumentKey,
            Validate(TestData.ValidRequest(documentId: 5, number: "123456789"), Inactivo).Keys);

    [Theory]
    [InlineData("1234567")]    // corto
    [InlineData("123456789")]  // largo
    public void DocumentNumber_WrongLength(string number) =>
        Assert.Contains(BeneficiaryValidator.DocumentNumberKey, Validate(TestData.ValidRequest(number: number), DniPeru).Keys);

    [Theory]
    [InlineData("1234567A")]
    [InlineData("1234-567")]
    [InlineData("1234 567")]
    [InlineData("12345.67")]
    [InlineData("١٢٣٤٥٦٧٨")] // dígitos arábigo-índicos: no son 0-9 ASCII
    public void OnlyNumbersDocument_RejectsNonAsciiDigits(string number) =>
        Assert.Contains(BeneficiaryValidator.DocumentNumberKey, Validate(TestData.ValidRequest(number: number), DniPeru).Keys);

    [Fact]
    public void OnlyNumbersDocument_RejectsTrailingNewline() =>
        Assert.Contains(BeneficiaryValidator.DocumentNumberKey, Validate(TestData.ValidRequest(number: "1234567\n"), DniPeru).Keys);

    [Fact]
    public void OnlyNumbersDocument_KeepsLeadingZeros() =>
        Assert.Empty(Validate(TestData.ValidRequest(number: "00000012"), DniPeru));

    [Theory]
    [InlineData("AB1234567")]
    [InlineData("123456789")]
    [InlineData("A-1234-56X")] // sin restricción de formato: solo la longitud (10 != 9 -> error), ver siguiente caso
    public void AlphanumericDocument_OnlyLengthMatters(string number)
    {
        var errors = Validate(TestData.ValidRequest(documentId: 2, number: number), Pasaporte);
        Assert.Equal(number.Length != 9, errors.ContainsKey(BeneficiaryValidator.DocumentNumberKey));
    }

    [Fact]
    public void DocumentRules_AdaptToCatalog_WithoutCodeChanges()
    {
        var same = TestData.ValidRequest(number: "1234567");
        Assert.Contains(BeneficiaryValidator.DocumentNumberKey, Validate(same, DniPeru).Keys);
        // El mismo valor es válido cuando el catálogo cambia la longitud a 7.
        Assert.Empty(Validate(same, DniPeru with { Length = 7 }));
        // Y si el catálogo deja de exigir solo números, las letras pasan.
        Assert.Empty(Validate(TestData.ValidRequest(number: "1234567A"), DniPeru with { OnlyNumbers = false }));
    }

    [Fact]
    public void DocumentNumber_Required() =>
        Assert.Contains(BeneficiaryValidator.DocumentNumberKey, Validate(TestData.ValidRequest(number: "  "), DniPeru).Keys);

    [Fact]
    public void BirthDate_Future_IsRejected() =>
        Assert.Contains(BeneficiaryValidator.BirthDateKey,
            Validate(TestData.ValidRequest(birthDate: Today.AddDays(1)), DniPeru).Keys);

    [Fact]
    public void BirthDate_Today_IsAccepted() =>
        Assert.Empty(Validate(TestData.ValidRequest(birthDate: Today), DniPeru));

    [Fact]
    public void BirthDate_Required()
    {
        var request = TestData.ValidRequest() with { BirthDate = null };
        Assert.Contains(BeneficiaryValidator.BirthDateKey, Validate(request, DniPeru).Keys);
    }

    [Theory]
    [InlineData("M", false)]
    [InlineData("F", false)]
    [InlineData("X", true)]
    [InlineData("m", true)]
    [InlineData("", true)]
    [InlineData(null, true)]
    public void Sex_OnlyMOrF(string? sex, bool hasError) =>
        Assert.Equal(hasError, Validate(TestData.ValidRequest(sex: sex), DniPeru).ContainsKey(BeneficiaryValidator.SexKey));
}
