$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$pg = Join-Path (Get-Location) ".local\pgsql\bin\pg_ctl.exe"
if (-not (Test-Path -LiteralPath $pg)) {
    $pg = "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe"
}
if (Test-Path -LiteralPath .local\db\PG_VERSION) {
    & $pg -D .local/db status
    if ($LASTEXITCODE -ne 0) {
        & $pg -D .local/db -l .local/server.log -o "-h 127.0.0.1 -p 55439" start
        if ($LASTEXITCODE -ne 0) { throw "Could not start the project database" }
    }
}
npm.cmd run dev -- --hostname 127.0.0.1
