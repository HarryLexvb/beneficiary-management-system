using BeneficiaryManagement.Api.Infrastructure;
using BeneficiaryManagement.Api.Services;

namespace BeneficiaryManagement.Tests;

public class BeneficiaryServiceTests
{
    // 2026-12-03 03:00 UTC = 2026-12-02 22:00 en Perú (UTC-5): "hoy" en Perú sigue siendo el 2.
    private static readonly TimeProvider Clock = new FixedTimeProvider(new DateTimeOffset(2026, 12, 3, 3, 0, 0, TimeSpan.Zero));

    private static (BeneficiaryService Service, FakeBeneficiaryRepository Repository) CreateService()
    {
        var documents = new FakeIdentityDocumentRepository();
        var repository = new FakeBeneficiaryRepository(documents);
        return (new BeneficiaryService(repository, documents, Clock), repository);
    }

    [Fact]
    public void PeruDate_UsesPeruCalendarDay() =>
        Assert.Equal(new DateOnly(2026, 12, 2), PeruDate.Today(Clock));

    [Fact]
    public async Task Create_Valid_Succeeds_AndKeepsLeadingZeros()
    {
        var (service, _) = CreateService();

        var result = await service.CreateAsync(TestData.ValidRequest(number: " 01234567 "), default);

        Assert.Equal(ResultStatus.Success, result.Status);
        Assert.Equal("01234567", result.Value!.DocumentNumber);
    }

    [Fact]
    public async Task Create_BirthDateTodayInPeru_Succeeds_TomorrowFails()
    {
        var (service, _) = CreateService();

        var today = await service.CreateAsync(TestData.ValidRequest(birthDate: new DateOnly(2026, 12, 2)), default);
        var tomorrow = await service.CreateAsync(TestData.ValidRequest(number: "11111111", birthDate: new DateOnly(2026, 12, 3)), default);

        Assert.Equal(ResultStatus.Success, today.Status);
        Assert.Equal(ResultStatus.Invalid, tomorrow.Status);
    }

    [Fact]
    public async Task Create_InactiveDocumentType_IsInvalid()
    {
        var (service, _) = CreateService();

        var result = await service.CreateAsync(TestData.ValidRequest(documentId: 5, number: "123456789"), default);

        Assert.Equal(ResultStatus.Invalid, result.Status);
        Assert.Contains("identityDocumentId", result.Errors!.Keys);
    }

    [Fact]
    public async Task Create_NonExistentDocumentType_IsInvalid()
    {
        var (service, _) = CreateService();

        var result = await service.CreateAsync(TestData.ValidRequest(documentId: 999), default);

        Assert.Equal(ResultStatus.Invalid, result.Status);
    }

    [Fact]
    public async Task Create_Duplicate_IsConflict_OnDocumentNumberField()
    {
        var (service, _) = CreateService();
        await service.CreateAsync(TestData.ValidRequest(), default);

        var result = await service.CreateAsync(TestData.ValidRequest(firstNames: "Otra"), default);

        Assert.Equal(ResultStatus.Conflict, result.Status);
        Assert.Contains("documentNumber", result.Errors!.Keys);
    }

    [Fact]
    public async Task Create_SameNumber_DifferentDocumentType_Succeeds()
    {
        var (service, _) = CreateService();
        await service.CreateAsync(TestData.ValidRequest(documentId: 2, number: "AB1234567"), default);

        var result = await service.CreateAsync(TestData.ValidRequest(documentId: 3, number: "AB1234567"), default);

        Assert.Equal(ResultStatus.Success, result.Status);
    }

    [Fact]
    public async Task Update_KeepingOwnDocument_Succeeds()
    {
        var (service, _) = CreateService();
        var created = await service.CreateAsync(TestData.ValidRequest(), default);

        var result = await service.UpdateAsync(created.Value!.Id, TestData.ValidRequest(firstNames: "Nombre Nuevo"), default);

        Assert.Equal(ResultStatus.Success, result.Status);
        Assert.Equal("Nombre Nuevo", result.Value!.FirstNames);
    }

    [Fact]
    public async Task Update_WithAnotherBeneficiarysDocument_IsConflict()
    {
        var (service, _) = CreateService();
        await service.CreateAsync(TestData.ValidRequest(number: "11111111"), default);
        var second = await service.CreateAsync(TestData.ValidRequest(number: "22222222"), default);

        var result = await service.UpdateAsync(second.Value!.Id, TestData.ValidRequest(number: "11111111"), default);

        Assert.Equal(ResultStatus.Conflict, result.Status);
    }

    [Fact]
    public async Task Update_NonExistent_IsNotFound()
    {
        var (service, _) = CreateService();

        var result = await service.UpdateAsync(123, TestData.ValidRequest(), default);

        Assert.Equal(ResultStatus.NotFound, result.Status);
    }

    [Fact]
    public async Task Update_InvalidData_IsInvalidEvenIfBeneficiaryMissing()
    {
        var (service, _) = CreateService();

        var result = await service.UpdateAsync(123, TestData.ValidRequest(firstNames: ""), default);

        Assert.Equal(ResultStatus.Invalid, result.Status);
    }

    [Fact]
    public async Task Delete_Existing_Succeeds_ThenNotFound()
    {
        var (service, _) = CreateService();
        var created = await service.CreateAsync(TestData.ValidRequest(), default);

        Assert.Equal(ResultStatus.Success, (await service.DeleteAsync(created.Value!.Id, default)).Status);
        Assert.Equal(ResultStatus.NotFound, (await service.DeleteAsync(created.Value!.Id, default)).Status);
    }

    [Fact]
    public async Task GetById_NonExistent_IsNotFound()
    {
        var (service, _) = CreateService();

        Assert.Equal(ResultStatus.NotFound, (await service.GetByIdAsync(1, default)).Status);
    }
}
