<#
  Ejecuta los scripts .sql de esta carpeta, en orden, sin necesitar sqlcmd.
  Interpreta el separador de lotes GO (que no es T-SQL, sino una convencion de los clientes).
  Uso (Windows PowerShell 5.1):
    .\Invoke-SqlScripts.ps1
    .\Invoke-SqlScripts.ps1 -ConnectionString "Server=localhost;Integrated Security=true;TrustServerCertificate=true"
  La cadena debe apuntar a la instancia (se conecta a master; los scripts hacen USE de la base).
#>
param(
    [string]$ConnectionString = "Server=(localdb)\MSSQLLocalDB;Integrated Security=true;",
    [string[]]$Files = @("01_create_database.sql", "02_create_tables.sql", "03_seed_identity_documents.sql", "04_stored_procedures.sql")
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Data
$connection = New-Object System.Data.SqlClient.SqlConnection $ConnectionString
$connection.Open()
try {
    foreach ($file in $Files) {
        $path = Join-Path $PSScriptRoot $file
        $sql = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
        $batches = [regex]::Split($sql, "(?im)^\s*GO\s*$") | Where-Object { $_.Trim() -ne "" }
        foreach ($batch in $batches) {
            $command = $connection.CreateCommand()
            $command.CommandText = $batch
            [void]$command.ExecuteNonQuery()
        }
        Write-Host "OK  $file ($($batches.Count) lotes)"
    }
}
finally {
    $connection.Dispose()
}
