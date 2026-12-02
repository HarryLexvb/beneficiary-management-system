using System.ComponentModel.DataAnnotations;
using BeneficiaryManagement.Api.DTOs;
using BeneficiaryManagement.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BeneficiaryManagement.Api.Controllers;

[ApiController]
[Route("api/beneficiaries")]
public sealed class BeneficiariesController : ControllerBase
{
    private readonly IBeneficiaryService _service;

    public BeneficiariesController(IBeneficiaryService service) => _service = service;

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<BeneficiaryResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<BeneficiaryResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var beneficiaries = await _service.GetAllAsync(cancellationToken);
        return Ok(beneficiaries.Select(BeneficiaryResponse.From));
    }

    // [Range] sobre el id: [ApiController] responde 400 automáticamente si no es un entero positivo.
    [HttpGet("{id}")]
    public async Task<ActionResult<BeneficiaryResponse>> GetById([Range(1, int.MaxValue)] int id, CancellationToken cancellationToken)
    {
        var result = await _service.GetByIdAsync(id, cancellationToken);
        return ToActionResult(result, b => Ok(BeneficiaryResponse.From(b)));
    }

    [HttpPost]
    public async Task<ActionResult<BeneficiaryResponse>> Create([FromBody] BeneficiaryRequest request, CancellationToken cancellationToken)
    {
        var result = await _service.CreateAsync(request, cancellationToken);
        return ToActionResult(result, b => CreatedAtAction(nameof(GetById), new { id = b.Id }, BeneficiaryResponse.From(b)));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<BeneficiaryResponse>> Update(
        [Range(1, int.MaxValue)] int id, [FromBody] BeneficiaryRequest request, CancellationToken cancellationToken)
    {
        var result = await _service.UpdateAsync(id, request, cancellationToken);
        return ToActionResult(result, b => Ok(BeneficiaryResponse.From(b)));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete([Range(1, int.MaxValue)] int id, CancellationToken cancellationToken)
    {
        var result = await _service.DeleteAsync(id, cancellationToken);
        return result.Status == ResultStatus.Success ? NoContent() : NotFoundProblem();
    }

    // Traduce el resultado de negocio a HTTP: 400, 404 o 409 con ProblemDetails.
    private ActionResult<BeneficiaryResponse> ToActionResult<T>(ServiceResult<T> result, Func<T, ActionResult<BeneficiaryResponse>> onSuccess) =>
        result.Status switch
        {
            ResultStatus.Success => onSuccess(result.Value!),
            ResultStatus.Invalid => ValidationProblem(new ValidationProblemDetails(ToMutable(result.Errors!))
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Hay datos inválidos.",
                Detail = "Revise los campos indicados."
            }),
            ResultStatus.Conflict => Conflict(new ValidationProblemDetails(ToMutable(result.Errors!))
            {
                Status = StatusCodes.Status409Conflict,
                Title = "Documento duplicado.",
                Detail = "Ya existe un beneficiario con ese tipo y número de documento."
            }),
            _ => NotFoundProblem()
        };

    private ObjectResult NotFoundProblem() =>
        Problem(statusCode: StatusCodes.Status404NotFound, title: "No encontrado.", detail: "El beneficiario solicitado no existe.");

    private static Dictionary<string, string[]> ToMutable(IReadOnlyDictionary<string, string[]> errors) =>
        errors.ToDictionary(e => e.Key, e => e.Value);
}
