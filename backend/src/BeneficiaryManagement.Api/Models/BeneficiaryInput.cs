namespace BeneficiaryManagement.Api.Models;

/// <summary>Datos ya validados y normalizados que se persisten al crear o actualizar.</summary>
public sealed record BeneficiaryInput(
    string FirstNames,
    string LastNames,
    int IdentityDocumentId,
    string DocumentNumber,
    DateOnly BirthDate,
    string Sex);
