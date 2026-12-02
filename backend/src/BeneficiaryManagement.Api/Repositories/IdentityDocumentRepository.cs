using System.Data;
using BeneficiaryManagement.Api.Infrastructure.Data;
using BeneficiaryManagement.Api.Models;
using Dapper;

namespace BeneficiaryManagement.Api.Repositories;

public sealed class IdentityDocumentRepository : IIdentityDocumentRepository
{
    private readonly ISqlConnectionFactory _connectionFactory;

    public IdentityDocumentRepository(ISqlConnectionFactory connectionFactory) => _connectionFactory = connectionFactory;

    public async Task<IReadOnlyList<IdentityDocument>> GetActiveAsync(CancellationToken cancellationToken)
    {
        await using var connection = _connectionFactory.Create();
        var command = new CommandDefinition(
            "dbo.usp_DocumentoIdentidad_ListarActivos",
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        var rows = await connection.QueryAsync<Row>(command);
        return rows.Select(r => r.ToModel()).ToList();
    }

    public async Task<IdentityDocument?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        await using var connection = _connectionFactory.Create();
        var command = new CommandDefinition(
            "dbo.usp_DocumentoIdentidad_ObtenerPorId",
            new { Id = id },
            commandType: CommandType.StoredProcedure,
            cancellationToken: cancellationToken);

        var row = await connection.QuerySingleOrDefaultAsync<Row>(command);
        return row?.ToModel();
    }

    // Mapeo explícito entre las columnas de SQL Server (español) y el modelo (inglés).
    private sealed class Row
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = "";
        public string Abreviatura { get; set; } = "";
        public string Pais { get; set; } = "";
        public int Longitud { get; set; }
        public bool SoloNumeros { get; set; }
        public bool Activo { get; set; }

        public IdentityDocument ToModel() => new(Id, Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo);
    }
}
