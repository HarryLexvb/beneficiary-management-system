using BeneficiaryManagement.Api.Models;

namespace BeneficiaryManagement.Api.Repositories;

public interface IIdentityDocumentRepository
{
    Task<IReadOnlyList<IdentityDocument>> GetActiveAsync(CancellationToken cancellationToken);

    /// <summary>Devuelve el documento (activo o no), o null si no existe.</summary>
    Task<IdentityDocument?> GetByIdAsync(int id, CancellationToken cancellationToken);
}
