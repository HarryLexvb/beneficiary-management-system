# Sistema de Gestión de Beneficiarios

Aplicación full stack para registrar, consultar, editar y eliminar beneficiarios de un programa social multipaís. Cada beneficiario se asocia a un tipo de documento de identidad cuyas reglas (longitud y si acepta solo números) se leen de SQL Server y se validan tanto en el frontend como en el backend.

> Proyecto de evaluación técnica. No es un producto oficial de ninguna empresa.

## Navegación

[Alcance](#alcance) · [Stack](#stack) · [Arquitectura](#arquitectura) · [Instalación](#requisitos-previos) · [API](#api) · [Pruebas](#pruebas) · [Reporte de validación y mejoras](docs/VALIDACION.md)

## Alcance

- CRUD de beneficiarios con base de datos SQL Server real (sin datos simulados).
- Catálogo de tipos de documento activos (`GET /api/identity-documents`) mostrado en el selector del formulario.
- Validación condicional del número de documento (longitud exacta y formato) dirigida por el catálogo.
- Documentos duplicados rechazados con HTTP 409 (restricción `UNIQUE` en SQL Server).
- Fecha de nacimiento no futura; nombres, apellidos, tipo de documento y sexo obligatorios.

No incluye (fuera de alcance): autenticación, paginación, búsqueda, administración del catálogo, eliminación lógica.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19, TypeScript (strict), Vite 7, Tailwind CSS 4, TanStack Query 5, Fetch API; fuentes autoalojadas (`@fontsource-variable`: Bricolage Grotesque y Public Sans), sin recursos remotos |
| Backend | C#, ASP.NET Core Web API, `net8.0`, Dapper, Microsoft.Data.SqlClient, Swagger |
| Base de datos | SQL Server (stored procedures para todo el acceso a datos) |
| Pruebas | xUnit (backend), Vitest (frontend) |

## Arquitectura

```
React → API REST → Controller → Service → Repository → Dapper → Stored Procedure → SQL Server
```

```mermaid
flowchart LR
    UI[React + TypeScript] -->|Fetch / JSON| API[ASP.NET Core Controllers]
    UI --- QUERY[TanStack Query: caché e invalidación]
    API --> SERVICE[Services: casos de uso]
    SERVICE --> VALIDATOR[Validators: reglas de negocio]
    SERVICE --> REPO[Repositories: Dapper]
    REPO --> SP[Stored procedures]
    SP --> DB[(SQL Server)]
```

Es una arquitectura por capas dentro de una única API, con inyección de dependencias por interfaces. El frontend se organiza por funcionalidad; los hooks gestionan consultas y mutaciones, los servicios encapsulan HTTP y los componentes presentan los datos.

El modelo relaciona `DocumentoIdentidad` (1) con `Beneficiario` (N) mediante `DocumentoIdentidadId`. El catálogo define `Longitud`, `SoloNumeros` y `Activo`; la restricción compuesta `(DocumentoIdentidadId, NumeroDocumento)` garantiza la unicidad incluso ante concurrencia.

- **Controllers**: HTTP, DTOs y códigos de estado. Sin lógica de negocio.
- **Services**: casos de uso y reglas de negocio; devuelven un `ServiceResult` (éxito, inválido, no encontrado, conflicto).
- **Repositories**: ejecutan los stored procedures con Dapper y parámetros tipados.
- **Validators**: reglas puras de validación (`BeneficiaryValidator`).
- **Middleware**: error 500 genérico + registro del detalle con `ILogger`.

```
beneficiary-management/
├── backend/   (src/BeneficiaryManagement.Api, tests/BeneficiaryManagement.Tests)
├── frontend/  (src/features/beneficiaries, src/features/identity-documents, src/components/ui, src/lib)
└── database/  (scripts SQL + Invoke-SqlScripts.ps1)
```

## Requisitos previos

- Clonar el repositorio: `git clone https://github.com/HarryLexvb/beneficiary-management-system.git` y entrar con `cd beneficiary-management-system`.
- Windows con SQL Server **LocalDB** (instancia `MSSQLLocalDB`) **o** cualquier instancia de SQL Server.
- .NET SDK capaz de compilar `net8.0` y runtime **ASP.NET Core 8** instalado.
- Node.js 20.19 o superior y npm.

## 1. Base de datos

Los scripts se ejecutan en este orden (no son destructivos y se pueden repetir):

1. `database/01_create_database.sql` — crea `BeneficiaryManagementDb` (collation `Latin1_General_100_CI_AS`).
2. `database/02_create_tables.sql` — tablas, claves, `CHECK` y `UNIQUE`.
3. `database/03_seed_identity_documents.sql` — catálogo de ejemplo (DNI y Pasaporte de Perú; DNI y NIE de España; un documento inactivo de prueba).
4. `database/04_stored_procedures.sql` — stored procedures del CRUD.

**Opción A — LocalDB (sin `sqlcmd`)**, desde la carpeta `database` en Windows PowerShell:

```powershell
sqllocaldb start MSSQLLocalDB
.\Invoke-SqlScripts.ps1
```

**Opción B — otra instancia de SQL Server:**

```powershell
.\Invoke-SqlScripts.ps1 -ConnectionString "Server=localhost;Integrated Security=true;TrustServerCertificate=true"
```

**Opción C — base con otro nombre** (instalación aislada; combínela con A o B):

```powershell
.\Invoke-SqlScripts.ps1 -DatabaseName "MiBaseDePrueba"
```

Si usa otro nombre, la cadena de conexión de la API debe usar ese mismo `Database=` (ver más abajo).

También puede ejecutar los cuatro archivos con `sqlcmd` o SSMS (el separador `GO` lo interpreta el cliente).

### Cadena de conexión

`backend/src/BeneficiaryManagement.Api/appsettings.json` apunta a LocalDB con autenticación integrada de Windows (sin credenciales en el repositorio). Para otra instancia, sobrescríbala con una variable de entorno, por ejemplo:

```powershell
$env:ConnectionStrings__BeneficiaryDb = "Server=localhost;Database=BeneficiaryManagementDb;Integrated Security=true;TrustServerCertificate=true"
```

`TrustServerCertificate=true` es solo una comodidad de desarrollo local.

## 2. Backend

```powershell
cd backend
dotnet restore
dotnet build --no-restore
dotnet test --no-build
dotnet run --project src/BeneficiaryManagement.Api --launch-profile http
```

API en `http://localhost:5080` · Swagger en `http://localhost:5080/swagger`.

## 3. Frontend

```powershell
cd frontend
npm ci
copy .env.example .env      # VITE_API_BASE_URL=http://localhost:5080
npm run dev
```

Aplicación en `http://127.0.0.1:5173`. Otros comandos: `npm run lint`, `npm run build`, `npm run test`.

Variable de entorno: `VITE_API_BASE_URL` (URL de la API; por defecto `http://localhost:5080`). El CORS del backend permite `http://localhost:5173` y `http://127.0.0.1:5173` (`Cors:AllowedOrigins`).

## API

| Método | Endpoint | Respuestas |
|---|---|---|
| GET | `/api/identity-documents` | 200 (solo activos) |
| GET | `/api/beneficiaries` | 200 |
| GET | `/api/beneficiaries/{id}` | 200, 400, 404 |
| POST | `/api/beneficiaries` | 201, 400, 409 |
| PUT | `/api/beneficiaries/{id}` | 200, 400, 404, 409 |
| DELETE | `/api/beneficiaries/{id}` | 204, 404 |

Errores: `ProblemDetails` / `ValidationProblemDetails`, con los mensajes por campo (`firstNames`, `lastNames`, `identityDocumentId`, `documentNumber`, `birthDate`, `sex`). Un error inesperado devuelve 500 con mensaje genérico.

## Reglas de negocio

- **Longitud y formato** del documento: salen de `DocumentoIdentidad.Longitud` y `SoloNumeros`. Si `SoloNumeros`, solo dígitos ASCII `0-9`. No hay reglas por país ni por nombre de documento en el código: cambiar el catálogo en SQL Server cambia la validación sin tocar el código.
- **Duplicados**: restricción `UNIQUE (DocumentoIdentidadId, NumeroDocumento)`. El backend traduce los errores 2601/2627 de esa restricción a 409; es la garantía incluso con solicitudes concurrentes. El mismo número puede existir con otro tipo de documento.
- **Edición**: se puede guardar conservando el propio documento; usar el de otro beneficiario devuelve 409.
- **Fecha de nacimiento**: obligatoria, no futura. "Hoy" es el día calendario de Perú (UTC-5) en frontend y backend.
- **Sexo**: `M` o `F` (se muestra Masculino / Femenino).

## Decisiones y supuestos

- `NumeroDocumento` es `varchar` y se maneja como texto en todo el sistema para conservar los ceros iniciales.
- Comparación de documentos **sin distinguir mayúsculas** (collation explícita en la columna, no depende de la instancia).
- Se recortan los espacios exteriores de los textos; en documentos numéricos se rechazan los espacios internos.
- `FechaNacimiento` es obligatoria (el enunciado no lo precisa).
- Un beneficiario con documento inactivo sigue apareciendo en el listado; al editarlo se avisa y se exige elegir un documento activo.
- No se creó el procedimiento `usp_Beneficiario_DocumentoExiste`: la restricción `UNIQUE` es la única fuente de verdad para duplicados.
- Longitud y formato del catálogo de ejemplo son ilustrativos, no las normas oficiales de cada país.
- El proyecto compila con `net8.0` usando un SDK más reciente; se ejecuta con el runtime ASP.NET Core 8.
- Eliminación física (no hay eliminación lógica, porque el enunciado no la pide).
- Además de lo pedido, el catálogo tiene `UNIQUE (Abreviatura, Pais)` para que el seed sea repetible sin duplicar tipos.
- `varchar` (como exige el enunciado) usa la página de códigos 1252: conserva tildes y ñ, pero no caracteres de otros alfabetos.
- Los errores de formato de la solicitud (JSON ilegible, id no numérico) se responden con 400 en español, sin detalles internos.

## Pruebas

```powershell
cd backend;  dotnet test           # reglas de validación y servicios (fakes manuales)
cd frontend; npm run test          # validación dinámica del formulario
```

GitHub Actions ejecuta las pruebas del backend y lint, pruebas y compilación del frontend en cada push y pull request. No necesita credenciales de base de datos porque los tests unitarios usan fakes.

Las pruebas de integración con SQL Server (CRUD completo, restricciones, concurrencia) se ejecutan manualmente contra la API en marcha y una base de datos dedicada; no forman parte del workflow. Los resultados ejecutados, las limitaciones y las mejoras priorizadas están en el [reporte de validación](docs/VALIDACION.md).
