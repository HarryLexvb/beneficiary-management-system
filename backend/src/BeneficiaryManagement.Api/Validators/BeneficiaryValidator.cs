using BeneficiaryManagement.Api.DTOs;
using BeneficiaryManagement.Api.Models;

namespace BeneficiaryManagement.Api.Validators;

/// <summary>
/// Reglas de negocio de un beneficiario. Función pura: recibe el request ya normalizado (sin espacios
/// exteriores), el tipo de documento leído de SQL Server y la fecha actual. Las reglas del documento
/// (longitud y solo números) salen del catálogo, nunca están escritas aquí por país o tipo.
/// </summary>
public static class BeneficiaryValidator
{
    public const int MaxNameLength = 100;
    private const string Required = "Este campo es obligatorio.";

    // Claves en camelCase: coinciden con los nombres del JSON para que el frontend las asocie al campo.
    public const string FirstNamesKey = "firstNames";
    public const string LastNamesKey = "lastNames";
    public const string IdentityDocumentKey = "identityDocumentId";
    public const string DocumentNumberKey = "documentNumber";
    public const string BirthDateKey = "birthDate";
    public const string SexKey = "sex";

    public static Dictionary<string, string[]> Validate(BeneficiaryRequest request, IdentityDocument? document, DateOnly today)
    {
        var errors = new Dictionary<string, string[]>();

        ValidateName(errors, FirstNamesKey, request.FirstNames, "Los nombres");
        ValidateName(errors, LastNamesKey, request.LastNames, "Los apellidos");
        ValidateDocumentType(errors, request.IdentityDocumentId, document);
        ValidateDocumentNumber(errors, request.DocumentNumber, document);
        ValidateBirthDate(errors, request.BirthDate, today);
        ValidateSex(errors, request.Sex);

        return errors;
    }

    private static void ValidateName(Dictionary<string, string[]> errors, string key, string? value, string label)
    {
        if (string.IsNullOrWhiteSpace(value))
            errors[key] = [Required];
        else if (value.Length > MaxNameLength)
            errors[key] = [$"{label} no pueden superar los {MaxNameLength} caracteres."];
    }

    private static void ValidateDocumentType(Dictionary<string, string[]> errors, int? id, IdentityDocument? document)
    {
        if (id is null)
            errors[IdentityDocumentKey] = ["Seleccione un tipo de documento."];
        else if (document is null)
            errors[IdentityDocumentKey] = ["El tipo de documento seleccionado no existe."];
        else if (!document.IsActive)
            errors[IdentityDocumentKey] = ["El tipo de documento seleccionado no está activo. Seleccione un documento activo."];
    }

    private static void ValidateDocumentNumber(Dictionary<string, string[]> errors, string? number, IdentityDocument? document)
    {
        if (string.IsNullOrWhiteSpace(number))
        {
            errors[DocumentNumberKey] = [Required];
            return;
        }

        // Sin un tipo de documento válido no hay reglas que aplicar (el error ya se reportó en el tipo).
        if (document is null || !document.IsActive)
            return;

        var unit = document.OnlyNumbers ? "dígitos" : "caracteres";
        if (number.Length != document.Length)
            errors[DocumentNumberKey] = [$"Ingrese exactamente {document.Length} {unit}."];
        else if (document.OnlyNumbers && !IsAsciiDigits(number))
            errors[DocumentNumberKey] = [$"Ingrese solo dígitos (0-9), exactamente {document.Length}."];
    }

    // Solo '0'-'9' ASCII: char.IsDigit aceptaría dígitos de otros alfabetos Unicode.
    // Un bucle evita las trampas de la expresión regular ($ acepta un salto de línea final).
    public static bool IsAsciiDigits(string value) => value.All(c => c is >= '0' and <= '9');

    private static void ValidateBirthDate(Dictionary<string, string[]> errors, DateOnly? birthDate, DateOnly today)
    {
        if (birthDate is null)
            errors[BirthDateKey] = [Required];
        else if (birthDate > today)
            errors[BirthDateKey] = ["La fecha de nacimiento no puede ser futura."];
    }

    private static void ValidateSex(Dictionary<string, string[]> errors, string? sex)
    {
        if (string.IsNullOrWhiteSpace(sex))
            errors[SexKey] = [Required];
        else if (sex is not ("M" or "F"))
            errors[SexKey] = ["El sexo debe ser M (Masculino) o F (Femenino)."];
    }
}
