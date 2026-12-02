using Microsoft.Data.SqlClient;

namespace BeneficiaryManagement.Api.Infrastructure.Data;

public interface ISqlConnectionFactory
{
    /// <summary>Crea una conexión nueva (sin abrir). Cada llamador es dueño de su conexión.</summary>
    SqlConnection Create();
}
