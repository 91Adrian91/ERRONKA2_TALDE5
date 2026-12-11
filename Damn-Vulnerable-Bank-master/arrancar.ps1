param(
    [ValidateSet('Ejecutar', 'Api', 'Comprobar', 'Instalar')] [string] $Modo = 'Ejecutar',
    [string] $Gradle,
    [string] $Dispositivo
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    if ($Modo -eq 'Instalar') {
        $health = Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/health' -TimeoutSec 5
        if (-not $health.ok) { throw 'La API de Arrue debe estar disponible en 127.0.0.1:3000.' }
    } else {
        $node = (Get-Command node -CommandType Application -ErrorAction Stop).Source
        $nodeVersion = & $node -p 'process.versions.node'
        if ($LASTEXITCODE -ne 0 -or [version]$nodeVersion -lt [version]'24.0.0') { throw 'Instala Node.js 24 o posterior.' }
    }
    if ($Modo -ne 'Api') {
        $sdk = $env:ANDROID_HOME
        if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
        if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA 'Android/Sdk' }
        if (-not (Test-Path -LiteralPath (Join-Path $sdk 'platforms/android-36/android.jar'))) { throw 'Instala Android SDK Platform 36 desde el SDK Manager.' }
        $env:ANDROID_HOME = $sdk
        if (-not $Gradle) {
            $gradleCommand = Get-Command gradle.bat -ErrorAction SilentlyContinue
            if ($gradleCommand) { $Gradle = $gradleCommand.Source }
        }
        if (-not $Gradle) {
            $gradleCache = if ($env:GRADLE_USER_HOME) { $env:GRADLE_USER_HOME } else { Join-Path $env:USERPROFILE '.gradle' }
            $Gradle = Get-ChildItem -LiteralPath (Join-Path $gradleCache 'wrapper/dists/gradle-8.13-bin') -Filter 'gradle.bat' -Recurse -ErrorAction SilentlyContinue |
                Select-Object -First 1 -ExpandProperty FullName
        }
        if (-not $Gradle) { throw 'Instala Gradle 8.13 o indica la ruta de gradle.bat con -Gradle.' }

        if ($Modo -eq 'Comprobar') {
            & $node --test BackendServer/server.test.mjs
            if ($LASTEXITCODE -ne 0) { throw 'Han fallado las pruebas de la API.' }
        }
        $androidProject = Join-Path $PSScriptRoot 'DamnVulnerableBank'
        & $Gradle --no-daemon -p $androidProject :app:assembleDebug
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo compilar el APK de depuración.' }
        if ($Modo -eq 'Comprobar') { return }

        $adbPath = Join-Path $sdk 'platform-tools/adb.exe'
        $adbSelection = if ($Dispositivo) { @('-s', $Dispositivo) } else { @() }
        & $adbPath @adbSelection get-state
        if ($LASTEXITCODE -ne 0) { throw 'Inicia un emulador Android o conecta un dispositivo con depuración USB.' }
        & $adbPath @adbSelection reverse tcp:3000 tcp:3000
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo conectar Android con la API local.' }
        & $adbPath @adbSelection install -r (Join-Path $androidProject 'app/build/outputs/apk/debug/app-debug.apk')
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo instalar la aplicación.' }
        & $adbPath @adbSelection shell am start -n 'eus.arrue.bank/.BankActivity'
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo abrir la aplicación.' }
    }
    if ($Modo -eq 'Instalar') { return }
    & $node BackendServer/server.mjs
    if ($LASTEXITCODE -ne 0) { throw 'La API local se ha detenido con un error.' }
} finally {
    Pop-Location
}
