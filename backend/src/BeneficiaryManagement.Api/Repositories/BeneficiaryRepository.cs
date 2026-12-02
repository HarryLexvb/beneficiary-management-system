using System.Data;
using BeneficiaryManagement.Api.Infrastructure.Data;
using BeneficiaryManagement.Api.Models;
using Dapper;
using Microsoft.Data.SqlClient;

namespace BeneficiaryManagement.Api.Repositories;

public sealed class BeneficiaryRepository : IBeneficiaryRepository
{
    // Errores de SQL Server por violación de índice/restricción UNIQUE.
    private const int UniqueIndexViolation = 2601;
    private const int UniqueConstraintViolation = 2627;
    private const string DocumentUniqueConstraint = "UQ_Beneficiario_Documento";

    private readonly ISqlConnectionFactory _connectionFactory;

    public BeneficiaryRepository(ISqlConnectionFactory connectionFactory) => _connectionFactory = connectionFactory;

    public async Task<IReadOnlyList<Beneficiary>> GetAllAsync(CancellationToken cancellationToken)
    {
        await using var connection = _connectionFactory.Create();
        var command = new CommandDefinition(
            "dbo.usp_Beneficiario_Listar",
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        var rows = await connection.QueryAsync<Row>(command);
        return rows.Select(r => r.ToModel()).ToList();
    }

    public async Task<Beneficiary?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        await using var connection = _connectionFactory.Create();
        var command = new CommandDefinition(
            "dbo.usp_Beneficiario_ObtenerPorId",
            new { Id = id },
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        var row = await connection.QuerySingleOrDefaultAsync<Row>(command);
        return row?.ToModel();
    }

    public async Task<int> CreateAsync(BeneficiaryInput input, CancellationToken cancellationToken)
    {
        await using var connection = _connectionFactory.Create();
        var command = new CommandDefinition(
            "dbo.usp_Beneficiario_Crear",
            ToParameters(input),
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        try
        {
            return await connection.QuerySingleAsync<int>(command);
        }
        catch (SqlException ex) when (IsDocumentDuplicate(ex))
        {
            throw new DuplicateDocumentException(ex);
        }
    }

    public async Task<bool> UpdateAsync(int id, BeneficiaryInput input, CancellationToken cancellationToken)
    {
        await using var connection = _connectionFactory.Create();
        var parameters = ToParameters(input);
        parameters.Add("Id", id, DbType.Int32);
        var command = new CommandDefinition(
            "dbo.usp_Beneficiario_Actualizar",
            parameters,
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        try
        {
            return await connection.QuerySingleAsync<int>(command) > 0;
        }
        catch (SqlException ex) when (IsDocumentDuplicate(ex))
        {
            throw new DuplicateDocumentException(ex);
        }
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        await using var connection = _connectionFactory.Create();
        var command = new CommandDefinition(
            "dbo.usp_Beneficiario_Eliminar",
            new { Id = id },
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        return await connection.QuerySingleAsync<int>(command) > 0;
    }

    // Solo se traduce la restricción del documento: otros errores SQL deben seguir siendo errores.
    private static bool IsDocumentDuplicate(SqlException ex) =>
        ex.Number is UniqueIndexViolation or UniqueConstraintViolation
        && ex.Message.Contains(DocumentUniqueConstraint, StringComparison.OrdinalIgnoreCase);

    // Parámetros tipados con la longitud exacta de las columnas (varchar, no nvarchar).
    private static DynamicParameters ToParameters(BeneficiaryInput input)
    {
        var parameters = new DynamicParameters();
        parameters.Add("Nombres", input.FirstNames, DbType.AnsiString, size: 100);
        parameters.Add("Apellidos", input.LastNames, DbType.AnsiString, size: 100);
        parameters.Add("DocumentoIdentidadId", input.IdentityDocumentId, DbType.Int32);
        parameters.Add("NumeroDocumento", input.DocumentNumber, DbType.AnsiString, size: 20);
        // DateOnly -> DateTime explícito (DbType.Date): sin zonas horarias que desplacen la fecha.
        parameters.Add("FechaNacimiento", input.BirthDate.ToDateTime(TimeOnly.MinValue), DbType.Date);
        parameters.Add("Sexo", input.Sex, DbType.AnsiStringFixedLength, size: 1);
        return parameters;
    }

    // Mapeo explícito entre las columnas de SQL Server (español) y el modelo (inglés).
    private sealed class Row
    {
        public int Id { get; set; }
        public string Nombres { get; set; } = "";
        public string Apellidos { get; set; } = "";
        public int DocumentoIdentidadId { get; set; }
        public string DocumentoNombre { get; set; } = "";
        public string DocumentoAbreviatura { get; set; } = "";
        public string DocumentoPais { get; set; } = "";
        public bool DocumentoActivo { get; set; }
        public string NumeroDocumento { get; set; } = "";
        public DateTime FechaNacimiento { get; set; }
        public string Sexo { get; set; } = "";

        public Beneficiary ToModel() => new(
            Id, Nombres, Apellidos, DocumentoIdentidadId, DocumentoNombre, DocumentoAbreviatura,
            DocumentoPais, DocumentoActivo, NumeroDocumento, DateOnly.FromDateTime(FechaNacimiento), Sexo);
    }
}
