using BeneficiaryManagement.Api.Models;
using BeneficiaryManagement.Api.Repositories;

namespace BeneficiaryManagement.Api.Services;

public sealed class IdentityDocumentService : IIdentityDocumentService
{
    private readonly IIdentityDocumentRepository _repository;

    public IdentityDocumentService(IIdentityDocumentRepository repository) => _repository = repository;

    public Task<IReadOnlyList<IdentityDocument>> GetActiveAsync(CancellationToken cancellationToken) =>
        _repository.GetActiveAsync(cancellationToken);
}
