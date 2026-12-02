using Microsoft.Data.SqlClient;

namespace BeneficiaryManagement.Api.Infrastructure.Data;

public sealed class SqlConnectionFactory : ISqlConnectionFactory
{
    private readonly string _connectionString;

    public SqlConnectionFactory(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("BeneficiaryDb")
            ?? throw new InvalidOperationException("Falta la cadena de conexión 'BeneficiaryDb'.");
    }

    public SqlConnection Create() => new(_connectionString);
}
