using BeneficiaryManagement.Api.DTOs;
using BeneficiaryManagement.Api.Models;
using BeneficiaryManagement.Api.Repositories;

namespace BeneficiaryManagement.Tests;

/// <summary>Fakes manuales en memoria: solo para aislar las reglas de negocio (no sustituyen a SQL Server).</summary>
internal sealed class FakeIdentityDocumentRepository : IIdentityDocumentRepository
{
    public List<IdentityDocument> Documents { get; } =
    [
        new(1, "Documento Nacional de Identidad", "DNI", "Perú", 8, true, true),
        new(2, "Pasaporte", "PAS", "Perú", 9, false, true),
        new(3, "Documento Nacional de Identidad", "DNI", "España", 9, false, true),
        new(5, "Carné de Extranjería", "CE", "Perú", 9, true, false)
    ];

    public Task<IReadOnlyList<IdentityDocument>> GetActiveAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<IdentityDocument>>(Documents.Where(d => d.IsActive).ToList());

    public Task<IdentityDocument?> GetByIdAsync(int id, CancellationToken cancellationToken) =>
        Task.FromResult(Documents.FirstOrDefault(d => d.Id == id));
}

/// <summary>Simula la restricción UNIQUE (tipo + número, sin distinguir mayúsculas) de SQL Server.</summary>
internal sealed class FakeBeneficiaryRepository : IBeneficiaryRepository
{
    private readonly FakeIdentityDocumentRepository _documents;
    private readonly Dictionary<int, BeneficiaryInput> _rows = new();
    private int _nextId = 1;

    public FakeBeneficiaryRepository(FakeIdentityDocumentRepository documents) => _documents = documents;

    public Task<IReadOnlyList<Beneficiary>> GetAllAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Beneficiary>>(_rows.Keys.Select(Build).ToList());

    public Task<Beneficiary?> GetByIdAsync(int id, CancellationToken cancellationToken) =>
        Task.FromResult(_rows.ContainsKey(id) ? Build(id) : null);

    public Task<int> CreateAsync(BeneficiaryInput input, CancellationToken cancellationToken)
    {
        EnsureUnique(input, ignoreId: null);
        var id = _nextId++;
        _rows[id] = input;
        return Task.FromResult(id);
    }

    public Task<bool> UpdateAsync(int id, BeneficiaryInput input, CancellationToken cancellationToken)
    {
        if (!_rows.ContainsKey(id)) return Task.FromResult(false);
        EnsureUnique(input, ignoreId: id);
        _rows[id] = input;
        return Task.FromResult(true);
    }

    public Task<bool> DeleteAsync(int id, CancellationToken cancellationToken) => Task.FromResult(_rows.Remove(id));

    private void EnsureUnique(BeneficiaryInput input, int? ignoreId)
    {
        var duplicated = _rows.Any(r => r.Key != ignoreId
            && r.Value.IdentityDocumentId == input.IdentityDocumentId
            && string.Equals(r.Value.DocumentNumber, input.DocumentNumber, StringComparison.OrdinalIgnoreCase));
        if (duplicated) throw new DuplicateDocumentException(new InvalidOperationException("UNIQUE"));
    }

    private Beneficiary Build(int id)
    {
        var i = _rows[id];
        var d = _documents.Documents.First(x => x.Id == i.IdentityDocumentId);
        return new Beneficiary(id, i.FirstNames, i.LastNames, d.Id, d.Name, d.Abbreviation, d.Country, d.IsActive,
            i.DocumentNumber, i.BirthDate, i.Sex);
    }
}

internal sealed class FixedTimeProvider : TimeProvider
{
    private readonly DateTimeOffset _utcNow;
    public FixedTimeProvider(DateTimeOffset utcNow) => _utcNow = utcNow;
    public override DateTimeOffset GetUtcNow() => _utcNow;
}

internal static class TestData
{
    public static BeneficiaryRequest ValidRequest(
        string? firstNames = "Juan Carlos", string? lastNames = "Pérez García", int? documentId = 1,
        string? number = "01234567", DateOnly? birthDate = null, string? sex = "M") => new()
        {
            FirstNames = firstNames,
            LastNames = lastNames,
            IdentityDocumentId = documentId,
            DocumentNumber = number,
            BirthDate = birthDate ?? new DateOnly(1995, 5, 20),
            Sex = sex
        };
}
