USE BeneficiaryManagementDb;
GO

-- Datos de demostración (idempotente: puede ejecutarse varias veces).
-- Longitud y formato son configuraciones ilustrativas, no las normas oficiales de cada país.
INSERT INTO dbo.DocumentoIdentidad (Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo)
SELECT v.Nombre, v.Abreviatura, v.Pais, v.Longitud, v.SoloNumeros, v.Activo
FROM (VALUES
    (N'Documento Nacional de Identidad',   N'DNI', N'Perú',   8, 1, 1),
    (N'Pasaporte',                         N'PAS', N'Perú',   9, 0, 1),
    (N'Documento Nacional de Identidad',   N'DNI', N'España', 9, 0, 1),
    (N'Número de Identidad de Extranjero', N'NIE', N'España', 9, 0, 1),
    -- Inactivo: solo para comprobar que el endpoint no lo devuelve.
    (N'Carné de Extranjería',              N'CE',  N'Perú',   9, 1, 0)
) AS v (Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo)
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.DocumentoIdentidad d
    WHERE d.Abreviatura = v.Abreviatura AND d.Pais = v.Pais
);
GO
