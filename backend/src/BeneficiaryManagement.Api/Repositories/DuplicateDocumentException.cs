namespace BeneficiaryManagement.Api.Repositories;

/// <summary>La restricción UNIQUE (tipo de documento + número) rechazó la operación.</summary>
public sealed class DuplicateDocumentException : Exception
{
    public DuplicateDocumentException(Exception inner)
        : base("Ya existe un beneficiario con ese tipo y número de documento.", inner) { }
}
