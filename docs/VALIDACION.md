# Reporte de validación y mejoras

Fecha de ejecución: 2 de diciembre de 2026.

## Alcance y entorno

Revisión del código versionado, configuración, dependencias, documentación y metadatos destinados a publicación. Validaciones ejecutadas en Windows, Node.js 24.22.0, SDK .NET 10.0.400 con destino `net8.0` y SQL Server LocalDB. El frontend se instaló desde una copia limpia de los archivos versionados, fuera de OneDrive, porque un binario nativo estaba bloqueado en el directorio de trabajo original.

## Resultados ejecutados

| Validación | Comando o procedimiento | Resultado |
|---|---|---|
| Backend Release y pruebas | `dotnet test backend/BeneficiaryManagement.sln --configuration Release` | 47 aprobadas, 0 fallidas, 0 omitidas |
| Instalación frontend limpia | `npm ci` en `frontend/` | Correcta |
| Análisis estático frontend | `npm run lint` | Correcto |
| Pruebas frontend | `npm run test` | 13 aprobadas |
| Compilación frontend | `npm run build` | Correcta; TypeScript y Vite |
| Dependencias npm | `npm audit --audit-level=low` | 0 vulnerabilidades reportadas |
| Dependencias NuGet | `dotnet list backend/BeneficiaryManagement.sln package --vulnerable --include-transitive` | Sin paquetes vulnerables reportados |
| Instalación SQL aislada | `database/Invoke-SqlScripts.ps1 -DatabaseName BeneficiaryPublishValidationDb` | Cuatro scripts ejecutados correctamente |
| Integración API y SQL | API Release en puerto 5082 contra la base aislada; runner local de auditoría | 44 comprobaciones aprobadas, 0 fallidas |

Los análisis de dependencias representan los resultados de las fuentes consultadas durante esta ejecución; no garantizan ausencia de vulnerabilidades futuras. npm emitió un aviso de deprecación de ESLint 9.39.5 y un aviso sobre la política de scripts de instalación de esbuild; lint, pruebas y build finalizaron correctamente.

## Cobertura funcional comprobada

- Catálogo: cuatro tipos activos y exclusión del documento inactivo.
- CRUD: alta con 201 y cabecera Location, consulta, edición, eliminación con 204 y posterior 404.
- Campos obligatorios, límites de nombres, fecha futura, sexo y tipo inexistente o inactivo: rechazo con 400.
- Longitud exacta y formato numérico ASCII dirigidos por el catálogo; conservación de ceros iniciales y tildes.
- Duplicados: 409 al crear o editar con documento ajeno; edición con documento propio permitida; mismo número con distinto tipo permitido.
- Comparación de documentos sin distinguir mayúsculas.
- Concurrencia: seis altas simultáneas con el mismo documento produjeron un 201 y cinco 409, con una sola fila persistida.
- Cambio de longitud de ocho a siete en el catálogo: la API aceptó siete y rechazó ocho sin cambiar código; configuración restaurada después.
- Documento desactivado: beneficiario visible con indicador inactivo y edición rechazada hasta elegir un tipo activo.
- JSON o fecha ilegibles y cuerpo vacío: 400; mensajes localizados sin nombres de tipos internos.

El runner de integración pertenece al entorno local de auditoría y no se incluye en esta entrega. Los casos descritos permiten repetir la comprobación con Swagger contra una base exclusiva de pruebas. No ejecutar cambios de catálogo ni pruebas de concurrencia sobre datos reales.

## Mejoras incluidas en la entrega

- README con instalación, stack, responsabilidades por capa, diagrama de arquitectura, relación de datos, API y decisiones técnicas.
- Workflow de GitHub Actions para ejecutar validaciones de backend y frontend en push y pull request.
- Reporte público con resultados ejecutados, alcance y pendientes explícitos.
- Publicación en un repositorio independiente con los 20 commits del desarrollo y la preparación de la entrega, conservando su secuencia, fechas y contenido. Se utilizó la identidad noreply de GitHub y se retiraron los trailers automáticos de coautoría de IA; posteriormente se actualizaron las referencias de clonación del README mediante un commit documental.

## Gaps y mejoras propuestas

| Prioridad | Hallazgo o limitación | Mejora propuesta / criterio de aceptación |
|---|---|---|
| Alta antes de producción | API sin autenticación ni autorización; adecuada para la evaluación local | Proteger endpoints y definir permisos de lectura/escritura; probar 401 y 403 |
| Alta para regresión | Integración SQL y UI fuera del repositorio | Incorporar runners reproducibles con base efímera y E2E del CRUD, validaciones y foco de diálogos |
| Media | Listado completo sin paginación ni búsqueda | Añadir paginación y filtros en SQL/API/UI; medir con un volumen representativo |
| Media | `varchar` con CP1252 limita alfabetos admitidos | Evaluar `nvarchar` o collation UTF-8 con migración y pruebas de Unicode si se amplía el alcance |
| Media | Escrituras concurrentes sin control de versión de edición | Añadir `rowversion` y conflicto explícito para evitar sobrescribir una edición anterior |
| Media | No hay historial de modificaciones ni eliminación lógica | Definir trazabilidad y retención según requisitos antes de incorporar datos reales |
| Media | Aviso de deprecación de ESLint durante instalación | Planificar actualización compatible con los plugins; verificar lint, pruebas y build |
| Baja | Respuestas HTTP tipadas mediante aserción TypeScript | Considerar validación de contratos en tiempo de ejecución o cliente generado desde OpenAPI |
| Baja | Operación y despliegue no automatizados | Añadir health checks, configuración de producción, gestión de secretos y procedimiento de migración y respaldo |

## Límites de la validación

Las 47 pruebas backend usan fakes y no sustituyen las 44 comprobaciones con SQL real. Las 13 pruebas frontend cubren validación pura; esta ejecución no repitió pruebas visuales, accesibilidad en navegador ni E2E. No se midió cobertura porcentual, rendimiento ni carga sostenida. Tras publicar, se verificó la [ejecución de GitHub Actions correspondiente al commit `6e6d220`](https://github.com/HarryLexvb/beneficiary-management-system/actions/runs/47034525395): las validaciones de backend y frontend finalizaron satisfactoriamente en Linux. El workflow no ejecuta las comprobaciones de integración con SQL Server ni las pruebas E2E de navegador.
