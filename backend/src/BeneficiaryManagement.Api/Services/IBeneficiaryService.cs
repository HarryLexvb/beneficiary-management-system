using BeneficiaryManagement.Api.DTOs;
using BeneficiaryManagement.Api.Models;

namespace BeneficiaryManagement.Api.Services;

public interface IBeneficiaryService
{
    Task<IReadOnlyList<Beneficiary>> GetAllAsync(CancellationToken cancellationToken);
    Task<ServiceResult<Beneficiary>> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<ServiceResult<Beneficiary>> CreateAsync(BeneficiaryRequest request, CancellationToken cancellationToken);
    Task<ServiceResult<Beneficiary>> UpdateAsync(int id, BeneficiaryRequest request, CancellationToken cancellationToken);
    Task<ServiceResult> DeleteAsync(int id, CancellationToken cancellationToken);
}
