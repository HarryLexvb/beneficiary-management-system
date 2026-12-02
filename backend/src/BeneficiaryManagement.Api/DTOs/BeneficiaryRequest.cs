namespace BeneficiaryManagement.Api.DTOs;

/// <summary>
/// Contrato de entrada para crear y actualizar. Las propiedades son anulables a propósito:
/// un campo ausente lo reporta el validador con un mensaje por campo, en lugar del error genérico del binder.
/// El Id nunca viene en el cuerpo (lo define la ruta o la base de datos).
/// </summary>
public sealed record BeneficiaryRequest
{
    public string? FirstNames { get; init; }
    public string? LastNames { get; init; }
    public int? IdentityDocumentId { get; init; }
    public string? DocumentNumber { get; init; }
    public DateOnly? BirthDate { get; init; }
    public string? Sex { get; init; }
}
