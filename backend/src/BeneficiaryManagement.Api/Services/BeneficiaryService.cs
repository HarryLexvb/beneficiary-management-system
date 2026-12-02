using BeneficiaryManagement.Api.DTOs;
using BeneficiaryManagement.Api.Infrastructure;
using BeneficiaryManagement.Api.Models;
using BeneficiaryManagement.Api.Repositories;
using BeneficiaryManagement.Api.Validators;

namespace BeneficiaryManagement.Api.Services;

public sealed class BeneficiaryService : IBeneficiaryService
{
    private readonly IBeneficiaryRepository _beneficiaries;
    private readonly IIdentityDocumentRepository _documents;
    private readonly TimeProvider _timeProvider;

    public BeneficiaryService(
        IBeneficiaryRepository beneficiaries,
        IIdentityDocumentRepository documents,
        TimeProvider timeProvider)
    {
        _beneficiaries = beneficiaries;
        _documents = documents;
        _timeProvider = timeProvider;
    }

    public Task<IReadOnlyList<Beneficiary>> GetAllAsync(CancellationToken cancellationToken) =>
        _beneficiaries.GetAllAsync(cancellationToken);

    public async Task<ServiceResult<Beneficiary>> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var beneficiary = await _beneficiaries.GetByIdAsync(id, cancellationToken);
        return beneficiary is null
            ? ServiceResult<Beneficiary>.NotFound()
            : ServiceResult<Beneficiary>.Success(beneficiary);
    }

    public async Task<ServiceResult<Beneficiary>> CreateAsync(BeneficiaryRequest request, CancellationToken cancellationToken)
    {
        var validation = await ValidateAsync(request, cancellationToken);
        if (validation.Errors.Count > 0)
            return ServiceResult<Beneficiary>.Invalid(validation.Errors);

        try
        {
            var id = await _beneficiaries.CreateAsync(validation.Input, cancellationToken);
            var created = await _beneficiaries.GetByIdAsync(id, cancellationToken);
            return ServiceResult<Beneficiary>.Success(created!);
        }
        catch (DuplicateDocumentException ex)
        {
            return ServiceResult<Beneficiary>.Conflict(DuplicateErrors(ex));
        }
    }

    public async Task<ServiceResult<Beneficiary>> UpdateAsync(int id, BeneficiaryRequest request, CancellationToken cancellationToken)
    {
        var validation = await ValidateAsync(request, cancellationToken);
        if (validation.Errors.Count > 0)
            return ServiceResult<Beneficiary>.Invalid(validation.Errors);

        try
        {
            // Editar conservando el propio documento no choca con la restricción UNIQUE:
            // la fila que se actualiza no cuenta como duplicado de sí misma.
            var found = await _beneficiaries.UpdateAsync(id, validation.Input, cancellationToken);
            if (!found)
                return ServiceResult<Beneficiary>.NotFound();

            var updated = await _beneficiaries.GetByIdAsync(id, cancellationToken);
            return ServiceResult<Beneficiary>.Success(updated!);
        }
        catch (DuplicateDocumentException ex)
        {
            return ServiceResult<Beneficiary>.Conflict(DuplicateErrors(ex));
        }
    }

    public async Task<ServiceResult> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var deleted = await _beneficiaries.DeleteAsync(id, cancellationToken);
        return deleted ? ServiceResult.Success() : ServiceResult.NotFound();
    }

    private async Task<(Dictionary<string, string[]> Errors, BeneficiaryInput Input)> ValidateAsync(
        BeneficiaryRequest request, CancellationToken cancellationToken)
    {
        // Política de normalización: se recortan los espacios exteriores de todos los textos.
        var normalized = request with
        {
            FirstNames = request.FirstNames?.Trim(),
            LastNames = request.LastNames?.Trim(),
            DocumentNumber = request.DocumentNumber?.Trim(),
            Sex = request.Sex?.Trim()
        };

        // Las reglas del documento se leen siempre de SQL Server, nunca del cliente.
        var document = normalized.IdentityDocumentId is { } documentId
            ? await _documents.GetByIdAsync(documentId, cancellationToken)
            : null;

        var errors = BeneficiaryValidator.Validate(normalized, document, PeruDate.Today(_timeProvider));
        if (errors.Count > 0)
            return (errors, default!);

        var input = new BeneficiaryInput(
            normalized.FirstNames!,
            normalized.LastNames!,
            normalized.IdentityDocumentId!.Value,
            normalized.DocumentNumber!,
            normalized.BirthDate!.Value,
            normalized.Sex!);

        return (errors, input);
    }

    private static Dictionary<string, string[]> DuplicateErrors(DuplicateDocumentException ex) =>
        new() { [BeneficiaryValidator.DocumentNumberKey] = [ex.Message] };
}
