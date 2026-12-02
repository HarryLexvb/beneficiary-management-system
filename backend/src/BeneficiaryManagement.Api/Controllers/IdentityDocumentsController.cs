using BeneficiaryManagement.Api.DTOs;
using BeneficiaryManagement.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BeneficiaryManagement.Api.Controllers;

[ApiController]
[Route("api/identity-documents")]
public sealed class IdentityDocumentsController : ControllerBase
{
    private readonly IIdentityDocumentService _service;

    public IdentityDocumentsController(IIdentityDocumentService service) => _service = service;

    /// <summary>Lista solo los tipos de documento activos (lista vacía si no hay ninguno).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<IdentityDocumentResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<IdentityDocumentResponse>>> GetActive(CancellationToken cancellationToken)
    {
        var documents = await _service.GetActiveAsync(cancellationToken);
        return Ok(documents.Select(IdentityDocumentResponse.From));
    }
}
