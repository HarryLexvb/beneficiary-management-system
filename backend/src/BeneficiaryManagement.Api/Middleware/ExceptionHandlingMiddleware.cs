using Microsoft.AspNetCore.Mvc;

namespace BeneficiaryManagement.Api.Middleware;

/// <summary>
/// Último recurso para errores inesperados: registra el detalle técnico con ILogger y responde 500
/// con un mensaje genérico (sin stack trace, SQL ni cadenas de conexión).
/// </summary>
public sealed class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            // El cliente canceló la solicitud: no es un error del servidor.
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error no controlado en {Method} {Path}", context.Request.Method, context.Request.Path);

            if (context.Response.HasStarted)
                throw;

            context.Response.Clear();
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
            await context.Response.WriteAsJsonAsync(
                new ProblemDetails
                {
                    Status = StatusCodes.Status500InternalServerError,
                    Title = "Error interno del servidor.",
                    Detail = "Ocurrió un error inesperado. Intente nuevamente más tarde."
                },
                options: null,
                contentType: "application/problem+json");
        }
    }
}
