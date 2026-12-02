namespace BeneficiaryManagement.Api.Models;

/// <summary>Beneficiario con los datos de su tipo de documento (resultado del JOIN).</summary>
public sealed record Beneficiary(
    int Id,
    string FirstNames,
    string LastNames,
    int IdentityDocumentId,
    string DocumentName,
    string DocumentAbbreviation,
    string DocumentCountry,
    bool DocumentIsActive,
    string DocumentNumber,
    DateOnly BirthDate,
    string Sex);
