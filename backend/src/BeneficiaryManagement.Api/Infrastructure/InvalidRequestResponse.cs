using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace BeneficiaryManagement.Api.Infrastructure;

/// <summary>
/// Respuesta 400 para errores que ocurren ANTES de las reglas de negocio (JSON ilegible, tipos incorrectos,
/// id de ruta inválido). Reemplaza los mensajes por defecto de ASP.NET Core, que están en inglés y
/// revelan nombres de tipos internos (p. ej. System.Nullable`1[System.DateOnly]).
/// </summary>
public static class InvalidRequestResponse
{
    private const string InvalidValue = "El valor enviado no es válido.";
    private const string InvalidBody = "El cuerpo de la solicitud es obligatorio y debe ser un JSON válido.";
    private const string InvalidId = "El identificador debe ser un número entero positivo.";

    public static IActionResult Create(ModelStateDictionary modelState)
    {
        var errors = new Dictionary<string, string[]>();

        foreach (var (key, entry) in modelState)
        {
            if (entry.Errors.Count == 0) continue;

            var field = NormalizeKey(key);
            // "" y "request" son avisos genéricos del binder; el detalle útil viene en la clave del campo.
            if (field is "" or "request") continue;

            errors[field] = [field == "id" ? InvalidId : InvalidValue];
        }

        if (errors.Count == 0)
            errors["request"] = [InvalidBody];

        return new BadRequestObjectResult(new ValidationProblemDetails(errors)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "Hay datos inválidos.",
            Detail = "Revise los campos indicados."
        });
    }

    // "$.birthDate" (ruta JSON) -> "birthDate", igual que los demás errores por campo.
    private static string NormalizeKey(string key)
    {
        var name = key.TrimStart('$', '.');
        return name.Length == 0 ? "" : char.ToLowerInvariant(name[0]) + name[1..];
    }
}
