param(
    [ValidateRange(1, 65535)] [int] $Port = 8000,
    [switch] $Check
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $venvPython = Join-Path $PSScriptRoot '.venv/Scripts/python.exe'
    if (-not (Test-Path -LiteralPath $venvPython)) {
        & python -m venv .venv
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear el entorno virtual de Python.' }
    }
    & $venvPython -m pip install --disable-pip-version-check -r requirements.txt
    if ($LASTEXITCODE -ne 0) { throw 'No se pudieron instalar las dependencias de Django.' }

    if ($Check) {
        & $venvPython manage.py test --settings=bakery.local
        if ($LASTEXITCODE -ne 0) { throw 'Las pruebas de Django fallaron.' }
    } else {
        & $venvPython manage.py migrate --noinput --settings=bakery.local
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar la base de datos de Django.' }
        Write-Host "Django: http://127.0.0.1:$Port"
        & $venvPython manage.py runserver "127.0.0.1:$Port" --noreload --settings=bakery.local
        if ($LASTEXITCODE -ne 0) { throw 'Django se ha detenido con un error.' }
    }
} finally {
    Pop-Location
}
