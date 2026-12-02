using BeneficiaryManagement.Api.Models;

namespace BeneficiaryManagement.Api.DTOs;

public sealed record IdentityDocumentResponse(
    int Id,
    string Name,
    string Abbreviation,
    string Country,
    int Length,
    bool OnlyNumbers,
    bool IsActive)
{
    public static IdentityDocumentResponse From(IdentityDocument d) =>
        new(d.Id, d.Name, d.Abbreviation, d.Country, d.Length, d.OnlyNumbers, d.IsActive);
}
