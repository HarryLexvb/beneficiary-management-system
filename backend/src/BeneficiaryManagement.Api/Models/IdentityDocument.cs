namespace BeneficiaryManagement.Api.Models;

/// <summary>Tipo de documento del catálogo. Length y OnlyNumbers definen las reglas de validación.</summary>
public sealed record IdentityDocument(
    int Id,
    string Name,
    string Abbreviation,
    string Country,
    int Length,
    bool OnlyNumbers,
    bool IsActive);
