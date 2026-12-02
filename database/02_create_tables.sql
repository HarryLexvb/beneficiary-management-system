USE BeneficiaryManagementDb;
GO

-- Catálogo de tipos de documento. Longitud y SoloNumeros son la fuente única
-- de las reglas de validación (frontend y backend las leen de aquí).
IF OBJECT_ID(N'dbo.DocumentoIdentidad', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.DocumentoIdentidad
    (
        Id           int         IDENTITY(1,1) NOT NULL,
        Nombre       varchar(50) NOT NULL,
        Abreviatura  varchar(10) NOT NULL,
        Pais         varchar(50) NOT NULL,
        Longitud     int         NOT NULL,
        SoloNumeros  bit         NOT NULL,
        Activo       bit         NOT NULL CONSTRAINT DF_DocumentoIdentidad_Activo DEFAULT (1),

        CONSTRAINT PK_DocumentoIdentidad PRIMARY KEY (Id),
        -- 20 = capacidad de Beneficiario.NumeroDocumento
        CONSTRAINT CK_DocumentoIdentidad_Longitud CHECK (Longitud > 0 AND Longitud <= 20),
        CONSTRAINT CK_DocumentoIdentidad_Textos CHECK
            (LEN(LTRIM(RTRIM(Nombre))) > 0 AND LEN(LTRIM(RTRIM(Abreviatura))) > 0 AND LEN(LTRIM(RTRIM(Pais))) > 0),
        -- Permite que el seed sea idempotente y evita duplicar el catálogo.
        CONSTRAINT UQ_DocumentoIdentidad_Abreviatura_Pais UNIQUE (Abreviatura, Pais)
    );
END
GO

IF OBJECT_ID(N'dbo.Beneficiario', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Beneficiario
    (
        Id                   int          IDENTITY(1,1) NOT NULL,
        Nombres              varchar(100) NOT NULL,
        Apellidos            varchar(100) NOT NULL,
        DocumentoIdentidadId int          NOT NULL,
        -- Texto (no numérico) para conservar ceros iniciales. COLLATE explícita => comparación
        -- insensible a mayúsculas también en la restricción UNIQUE, sin depender de la instancia.
        NumeroDocumento      varchar(20)  COLLATE Latin1_General_100_CI_AS NOT NULL,
        FechaNacimiento      date         NOT NULL,
        Sexo                 char(1)      NOT NULL,

        CONSTRAINT PK_Beneficiario PRIMARY KEY (Id),
        CONSTRAINT FK_Beneficiario_DocumentoIdentidad FOREIGN KEY (DocumentoIdentidadId)
            REFERENCES dbo.DocumentoIdentidad (Id),
        CONSTRAINT CK_Beneficiario_Sexo CHECK (Sexo IN ('M', 'F')),
        CONSTRAINT CK_Beneficiario_Textos CHECK
            (LEN(LTRIM(RTRIM(Nombres))) > 0 AND LEN(LTRIM(RTRIM(Apellidos))) > 0 AND LEN(LTRIM(RTRIM(NumeroDocumento))) > 0),
        -- Garantía definitiva contra duplicados, incluso con solicitudes concurrentes.
        CONSTRAINT UQ_Beneficiario_Documento UNIQUE (DocumentoIdentidadId, NumeroDocumento)
    );
END
GO
