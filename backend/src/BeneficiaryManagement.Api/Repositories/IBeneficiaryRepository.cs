using BeneficiaryManagement.Api.Models;

namespace BeneficiaryManagement.Api.Repositories;

public interface IBeneficiaryRepository
{
    Task<IReadOnlyList<Beneficiary>> GetAllAsync(CancellationToken cancellationToken);
    Task<Beneficiary?> GetByIdAsync(int id, CancellationToken cancellationToken);

    /// <exception cref="DuplicateDocumentException">El tipo y número de documento ya existen.</exception>
    Task<int> CreateAsync(BeneficiaryInput input, CancellationToken cancellationToken);

    /// <returns>false si el beneficiario no existe.</returns>
    /// <exception cref="DuplicateDocumentException">El documento pertenece a otro beneficiario.</exception>
    Task<bool> UpdateAsync(int id, BeneficiaryInput input, CancellationToken cancellationToken);

    /// <returns>false si el beneficiario no existe.</returns>
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken);
}
