namespace BeneficiaryManagement.Api.Infrastructure;

/// <summary>
/// "Hoy" para validar fechas de nacimiento: día calendario de Perú (UTC-5, sin horario de verano).
/// Así el backend coincide con el frontend aunque el servidor esté en otra zona horaria.
/// </summary>
public static class PeruDate
{
    private const int UtcOffsetHours = -5;

    public static DateOnly Today(TimeProvider timeProvider) =>
        DateOnly.FromDateTime(timeProvider.GetUtcNow().UtcDateTime.AddHours(UtcOffsetHours));
}
