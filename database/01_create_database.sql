-- Crea la base de datos dedicada a la evaluación (no destructivo: no hace DROP).
-- La collation se fija explícitamente para no depender de la instancia del evaluador:
--   * CI (insensible a mayúsculas): "ab123" y "AB123" cuentan como el mismo documento.
--   * Latin1_General (code page 1252): varchar conserva tildes y ñ.
IF DB_ID(N'BeneficiaryManagementDb') IS NULL
BEGIN
    CREATE DATABASE BeneficiaryManagementDb COLLATE Latin1_General_100_CI_AS;
END
GO
