USE BeneficiaryManagementDb;
GO

CREATE OR ALTER PROCEDURE dbo.usp_DocumentoIdentidad_ListarActivos
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo
    FROM dbo.DocumentoIdentidad
    WHERE Activo = 1
    ORDER BY Pais, Nombre, Id;
END
GO

-- Devuelve el documento aunque esté inactivo: el servicio decide si lo acepta.
CREATE OR ALTER PROCEDURE dbo.usp_DocumentoIdentidad_ObtenerPorId
    @Id int
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo
    FROM dbo.DocumentoIdentidad
    WHERE Id = @Id;
END
GO

-- No filtra por documento activo: un beneficiario con documento inactivo sigue visible.
CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Listar
AS
BEGIN
    SET NOCOUNT ON;

    SELECT b.Id, b.Nombres, b.Apellidos, b.DocumentoIdentidadId,
           d.Nombre AS DocumentoNombre, d.Abreviatura AS DocumentoAbreviatura,
           d.Pais AS DocumentoPais, d.Activo AS DocumentoActivo,
           b.NumeroDocumento, b.FechaNacimiento, b.Sexo
    FROM dbo.Beneficiario b
    INNER JOIN dbo.DocumentoIdentidad d ON d.Id = b.DocumentoIdentidadId
    ORDER BY b.Apellidos, b.Nombres, b.Id;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_ObtenerPorId
    @Id int
AS
BEGIN
    SET NOCOUNT ON;

    SELECT b.Id, b.Nombres, b.Apellidos, b.DocumentoIdentidadId,
           d.Nombre AS DocumentoNombre, d.Abreviatura AS DocumentoAbreviatura,
           d.Pais AS DocumentoPais, d.Activo AS DocumentoActivo,
           b.NumeroDocumento, b.FechaNacimiento, b.Sexo
    FROM dbo.Beneficiario b
    INNER JOIN dbo.DocumentoIdentidad d ON d.Id = b.DocumentoIdentidadId
    WHERE b.Id = @Id;
END
GO

-- Devuelve el Id generado. Un documento duplicado lanza el error 2627 (UNIQUE) que
-- el repositorio traduce a un conflicto; aquí no se silencia ninguna excepción.
CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Crear
    @Nombres varchar(100),
    @Apellidos varchar(100),
    @DocumentoIdentidadId int,
    @NumeroDocumento varchar(20),
    @FechaNacimiento date,
    @Sexo char(1)
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO dbo.Beneficiario (Nombres, Apellidos, DocumentoIdentidadId, NumeroDocumento, FechaNacimiento, Sexo)
    VALUES (@Nombres, @Apellidos, @DocumentoIdentidadId, @NumeroDocumento, @FechaNacimiento, @Sexo);

    SELECT CAST(SCOPE_IDENTITY() AS int) AS Id;
END
GO

-- Devuelve las filas afectadas (0 = el beneficiario no existe). Con SET NOCOUNT ON
-- no se puede confiar en el valor de ExecuteAsync, por eso se devuelve explícitamente.
CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Actualizar
    @Id int,
    @Nombres varchar(100),
    @Apellidos varchar(100),
    @DocumentoIdentidadId int,
    @NumeroDocumento varchar(20),
    @FechaNacimiento date,
    @Sexo char(1)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Beneficiario
    SET Nombres = @Nombres,
        Apellidos = @Apellidos,
        DocumentoIdentidadId = @DocumentoIdentidadId,
        NumeroDocumento = @NumeroDocumento,
        FechaNacimiento = @FechaNacimiento,
        Sexo = @Sexo
    WHERE Id = @Id;

    SELECT @@ROWCOUNT AS FilasAfectadas;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Eliminar
    @Id int
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM dbo.Beneficiario WHERE Id = @Id;

    SELECT @@ROWCOUNT AS FilasAfectadas;
END
GO
