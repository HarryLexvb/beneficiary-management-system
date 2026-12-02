namespace BeneficiaryManagement.Api.Services;

public enum ResultStatus
{
    Success,
    Invalid,
    NotFound,
    Conflict
}

/// <summary>Resultado de un caso de uso: los fallos de negocio esperados no usan excepciones.</summary>
public class ServiceResult
{
    protected ServiceResult(ResultStatus status, IReadOnlyDictionary<string, string[]>? errors)
    {
        Status = status;
        Errors = errors;
    }

    public ResultStatus Status { get; }

    /// <summary>Mensajes por campo (claves camelCase) cuando el estado es Invalid o Conflict.</summary>
    public IReadOnlyDictionary<string, string[]>? Errors { get; }

    public static ServiceResult Success() => new(ResultStatus.Success, null);
    public static ServiceResult NotFound() => new(ResultStatus.NotFound, null);
}

public sealed class ServiceResult<T> : ServiceResult
{
    private ServiceResult(ResultStatus status, T? value, IReadOnlyDictionary<string, string[]>? errors)
        : base(status, errors)
    {
        Value = value;
    }

    public T? Value { get; }

    public static ServiceResult<T> Success(T value) => new(ResultStatus.Success, value, null);
    public static new ServiceResult<T> NotFound() => new(ResultStatus.NotFound, default, null);
    public static ServiceResult<T> Invalid(IReadOnlyDictionary<string, string[]> errors) => new(ResultStatus.Invalid, default, errors);
    public static ServiceResult<T> Conflict(IReadOnlyDictionary<string, string[]> errors) => new(ResultStatus.Conflict, default, errors);
}
