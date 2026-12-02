using BeneficiaryManagement.Api.Models;

namespace BeneficiaryManagement.Api.Services;

public interface IIdentityDocumentService
{
    Task<IReadOnlyList<IdentityDocument>> GetActiveAsync(CancellationToken cancellationToken);
}
