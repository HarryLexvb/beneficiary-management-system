using BeneficiaryManagement.Api.Models;

namespace BeneficiaryManagement.Api.DTOs;

public sealed record BeneficiaryResponse(
    int Id,
    string FirstNames,
    string LastNames,
    int IdentityDocumentId,
    string IdentityDocumentName,
    string IdentityDocumentAbbreviation,
    string Country,
    bool IsIdentityDocumentActive,
    string DocumentNumber,
    DateOnly BirthDate,
    string Sex)
{
    public static BeneficiaryResponse From(Beneficiary b) => new(
        b.Id, b.FirstNames, b.LastNames, b.IdentityDocumentId, b.DocumentName,
        b.DocumentAbbreviation, b.DocumentCountry, b.DocumentIsActive,
        b.DocumentNumber, b.BirthDate, b.Sex);
}
