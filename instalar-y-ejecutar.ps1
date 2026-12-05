<#
.SYNOPSIS
    Instala lo necesario y ejecuta "Distribuciones de Probabilidad" en esta computadora.

.DESCRIPTION
    La aplicación es un sitio web estático. Para ejecutarla localmente solo necesita
    Node.js 18 o posterior, que se usa para el servidor local (server.js). No hay paquetes
    de npm que instalar: la única librería (KaTeX, para las fórmulas) ya viene incluida
    en la carpeta vendor/katex.

    El script:
      1. Busca Node.js 18 o posterior en la computadora.
      2. Si no lo encuentra, instala Node.js LTS con winget. Si winget no está disponible
         o la instalación falla, descarga la versión portátil oficial de nodejs.org en la
         carpeta .runtime del proyecto (sin permisos de administrador) y verifica su firma
         SHA-256 antes de usarla.
      3. Inicia el servidor local en un puerto libre y abre la aplicación en el navegador.

    La forma más fácil de usarlo es hacer doble clic en Ejecutar.cmd (en esta misma carpeta).

.PARAMETER Puerto
    Puerto del servidor local (por defecto 5173). Si está ocupado se usa el siguiente libre.

.PARAMETER SinNavegador
    No abre el navegador automáticamente.

.PARAMETER SoloInstalar
    Solo instala lo necesario; no inicia la aplicación.

.PARAMETER Verificar
    Instala lo necesario, ejecuta las pruebas automáticas, comprueba que el servidor
    responde y termina.

.PARAMETER Portable
    Usa Node.js portátil dentro de la carpeta .runtime del proyecto (lo descarga si hace
    falta) en lugar del Node.js instalado en el sistema. No requiere administrador.

.EXAMPLE
    .\instalar-y-ejecutar.ps1
    Instala Node.js si hace falta, inicia la aplicación y abre el navegador.

.EXAMPLE
    .\instalar-y-ejecutar.ps1 -Verificar
    Comprueba que todo funciona (pruebas automáticas y servidor) y termina.

.EXAMPLE
    .\instalar-y-ejecutar.ps1 -Portable -Puerto 8080
    Usa Node.js portátil y el puerto 8080.
#>
[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Puerto = 5173,
    [switch]$SinNavegador,
    [switch]$SoloInstalar,
    [switch]$Verificar,
    [switch]$Portable
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # las descargas son mucho más rápidas sin la barra de progreso
try {
    # Windows PowerShell 5.1 en equipos antiguos no activa TLS 1.2 por defecto (nodejs.org lo exige)
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
} catch { }

$Raiz = $PSScriptRoot
$NodeMinimo = 18
$DirPortable = Join-Path $Raiz '.runtime'
$NodePortable = Join-Path $DirPortable 'node\node.exe'

# ----------------------------------------------------------------------------------------
# Mensajes
# ----------------------------------------------------------------------------------------
function Write-Paso([string]$Texto) { Write-Host ''; Write-Host "==> $Texto" -ForegroundColor Cyan }
function Write-Ok([string]$Texto) { Write-Host "    [OK] $Texto" -ForegroundColor Green }
function Write-Info([string]$Texto) { Write-Host "    $Texto" }
function Write-Aviso([string]$Texto) { Write-Host "    [AVISO] $Texto" -ForegroundColor Yellow }

# Si el script se abrió con doble clic o "Ejecutar con PowerShell", espera antes de cerrar
# la ventana para que se puedan leer los mensajes.
function Wait-SiSeAbrioConDobleClic {
    try {
        $padre = (Get-CimInstance Win32_Process -Filter "ProcessId=$PID").ParentProcessId
        $nombre = (Get-Process -Id $padre -ErrorAction SilentlyContinue).ProcessName
        if ($nombre -eq 'explorer') { [void](Read-Host '    Presiona Enter para cerrar') }
    } catch { }
}

# ----------------------------------------------------------------------------------------
# Node.js
# ----------------------------------------------------------------------------------------
function Get-VersionNode([string]$Exe) {
    try {
        $salida = & $Exe --version 2>$null | Select-Object -First 1
        if ("$salida" -match '^v(\d+)\.\d+\.\d+') {
            return [pscustomobject]@{ Mayor = [int]$Matches[1]; Texto = "$salida".Trim() }
        }
    } catch { }
    return $null
}

# Devuelve { Ruta, Version } del primer Node.js 18+ disponible, o $null.
function Find-Node {
    $candidatos = New-Object System.Collections.Generic.List[string]
    if ($Portable) {
        if (Test-Path $NodePortable) { $candidatos.Add($NodePortable) }
    } else {
        $enPath = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($enPath) { $candidatos.Add($enPath.Source) }
        foreach ($ruta in @(
                (Join-Path $env:ProgramFiles 'nodejs\node.exe'),
                (Join-Path $env:LOCALAPPDATA 'Programs\nodejs\node.exe'),
                $NodePortable)) {
            if ($ruta -and (Test-Path $ruta)) { $candidatos.Add($ruta) }
        }
    }
    foreach ($exe in ($candidatos | Select-Object -Unique)) {
        $version = Get-VersionNode $exe
        if ($version -and $version.Mayor -ge $NodeMinimo) {
            return [pscustomobject]@{ Ruta = $exe; Version = $version.Texto }
        }
    }
    return $null
}

# Vuelve a leer el PATH del sistema (después de instalar algo con winget).
function Update-PathDeLaSesion {
    $maquina = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $usuario = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = (@($maquina, $usuario) | Where-Object { $_ }) -join ';'
}

function Install-NodeConWinget {
    $winget = Get-Command winget -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $winget) {
        Write-Aviso 'winget no está disponible en esta computadora.'
        return
    }
    Write-Info 'Instalando Node.js LTS con winget. Si Windows pide permiso de administrador, acepta.'
    & $winget.Source install --id OpenJS.NodeJS.LTS --exact --source winget --silent `
        --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) { Write-Aviso "winget terminó con el código $LASTEXITCODE." }
    Update-PathDeLaSesion
}

# Descarga la versión LTS portátil oficial de nodejs.org en .runtime\node (sin administrador).
function Install-NodePortable {
    $arquitectura = switch ($env:PROCESSOR_ARCHITECTURE) {
        'ARM64' { 'arm64' }
        'x86' { if ($env:PROCESSOR_ARCHITEW6432 -eq 'AMD64') { 'x64' } else { 'x86' } }
        default { 'x64' }
    }
    Write-Info 'Consultando la versión LTS más reciente en nodejs.org...'
    $versiones = Invoke-RestMethod -Uri 'https://nodejs.org/dist/index.json' -UseBasicParsing
    $lts = $versiones | Where-Object { $_.lts -and ($_.files -contains "win-$arquitectura-zip") } | Select-Object -First 1
    if (-not $lts) { throw "nodejs.org no ofrece una versión LTS para Windows $arquitectura." }

    $nombre = "node-$($lts.version)-win-$arquitectura"
    $base = "https://nodejs.org/dist/$($lts.version)"
    New-Item -ItemType Directory -Path $DirPortable -Force | Out-Null
    # Se trabaja dentro de .runtime para que mover la carpeta final sea un simple cambio de nombre
    $trabajo = Join-Path $DirPortable ('descarga-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $trabajo | Out-Null
    try {
        $zip = Join-Path $trabajo "$nombre.zip"
        Write-Info "Descargando Node.js $($lts.version) portátil ($arquitectura, unos 30 MB)..."
        Invoke-WebRequest -Uri "$base/$nombre.zip" -OutFile $zip -UseBasicParsing

        $sumas = [string](Invoke-WebRequest -Uri "$base/SHASUMS256.txt" -UseBasicParsing).Content
        $linea = ($sumas -split "`r?`n") |
            Where-Object { $_ -match ('\s' + [regex]::Escape("$nombre.zip") + '$') } |
            Select-Object -First 1
        if (-not $linea) { throw 'No se encontró la firma SHA-256 de la descarga en nodejs.org.' }
        $esperada = ($linea -split '\s+')[0]
        $obtenida = (Get-FileHash -Path $zip -Algorithm SHA256).Hash
        if ($obtenida -ne $esperada) {
            throw "La firma SHA-256 de la descarga no coincide (esperada $esperada, obtenida $obtenida). Se canceló la instalación."
        }
        Write-Ok 'Firma SHA-256 de la descarga verificada.'

        Write-Info 'Descomprimiendo...'
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        [IO.Compression.ZipFile]::ExtractToDirectory($zip, $trabajo)
        $destino = Join-Path $DirPortable 'node'
        if (Test-Path $destino) { Remove-Item $destino -Recurse -Force }
        Move-Item -Path (Join-Path $trabajo $nombre) -Destination $destino
    } finally {
        Remove-Item $trabajo -Recurse -Force -ErrorAction SilentlyContinue
    }
}

# ----------------------------------------------------------------------------------------
# Servidor
# ----------------------------------------------------------------------------------------
function Test-PuertoLibre([int]$Numero) {
    # Ocupado si algo ya responde en ese puerto...
    $cliente = New-Object Net.Sockets.TcpClient
    try {
        $intento = $cliente.BeginConnect('127.0.0.1', $Numero, $null, $null)
        if ($intento.AsyncWaitHandle.WaitOne(250) -and $cliente.Connected) { return $false }
    } catch { } finally { $cliente.Close() }
    # ...o si no se puede abrir.
    $escucha = $null
    try {
        $escucha = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $Numero)
        $escucha.Start()
        return $true
    } catch {
        return $false
    } finally {
        if ($escucha) { $escucha.Stop() }
    }
}

# ----------------------------------------------------------------------------------------
# Programa principal
# ----------------------------------------------------------------------------------------
try {
    Write-Host ''
    Write-Host '  Distribuciones de Probabilidad' -ForegroundColor Magenta
    Write-Host '  Instalación y ejecución local' -ForegroundColor DarkGray

    if (-not (Test-Path (Join-Path $Raiz 'server.js')) -or -not (Test-Path (Join-Path $Raiz 'index.html'))) {
        throw "No se encontraron los archivos de la aplicación en $Raiz. Ejecuta este script desde la carpeta del proyecto."
    }

    # 1. Node.js -----------------------------------------------------------------------
    Write-Paso "Buscando Node.js $NodeMinimo o posterior"
    $node = Find-Node
    if ($node) {
        Write-Ok "Node.js $($node.Version) encontrado: $($node.Ruta)"
    } else {
        if ($Portable) {
            Write-Info 'Se usará Node.js portátil dentro de la carpeta del proyecto.'
        } else {
            Write-Aviso "Node.js no está instalado (o es anterior a la versión $NodeMinimo)."
            Install-NodeConWinget
            $node = Find-Node
            if (-not $node) {
                Write-Info 'Se descargará Node.js portátil dentro de la carpeta del proyecto (no requiere administrador).'
            }
        }
        if (-not $node) {
            Install-NodePortable
            $node = Find-Node
        }
        if (-not $node) {
            throw 'No se pudo instalar Node.js. Instálalo manualmente desde https://nodejs.org y vuelve a ejecutar este script.'
        }
        Write-Ok "Node.js $($node.Version) listo: $($node.Ruta)"
    }
    Write-Info 'No hay más dependencias: la librería de fórmulas (KaTeX) ya viene incluida en el proyecto.'

    if ($SoloInstalar) {
        Write-Paso 'Instalación completa'
        Write-Info 'Para abrir la aplicación, haz doble clic en Ejecutar.cmd o ejecuta este script sin -SoloInstalar.'
        Wait-SiSeAbrioConDobleClic
        exit 0
    }

    # 2. Pruebas (opcional) --------------------------------------------------------------
    if ($Verificar) {
        Write-Paso 'Ejecutando las pruebas automáticas'
        foreach ($prueba in @('accuracy.test.js', 'procedure.test.js')) {
            & $node.Ruta (Join-Path $Raiz "tests\$prueba")
            if ($LASTEXITCODE -ne 0) { throw "La prueba $prueba falló." }
        }
        Write-Ok 'Pruebas superadas.'
    }

    # 3. Servidor ------------------------------------------------------------------------
    Write-Paso 'Iniciando la aplicación'
    $puertoLibre = $Puerto
    while (-not (Test-PuertoLibre $puertoLibre)) {
        if ($puertoLibre -ge [Math]::Min($Puerto + 50, 65535)) { throw "No hay puertos libres entre $Puerto y $puertoLibre." }
        $puertoLibre++
    }
    if ($puertoLibre -ne $Puerto) { Write-Aviso "El puerto $Puerto está ocupado; se usará el $puertoLibre." }

    $env:PORT = [string]$puertoLibre
    $env:HOST = '127.0.0.1'   # solo esta computadora (así Windows no muestra el aviso del firewall)
    $servidor = Start-Process -FilePath $node.Ruta -ArgumentList ('"{0}"' -f (Join-Path $Raiz 'server.js')) `
        -WorkingDirectory $Raiz -NoNewWindow -PassThru

    $url = "http://localhost:$puertoLibre/"
    $listo = $false
    for ($i = 0; $i -lt 60 -and -not $servidor.HasExited; $i++) {
        try {
            $respuesta = Invoke-WebRequest -Uri "http://127.0.0.1:$puertoLibre/" -UseBasicParsing -TimeoutSec 2
            if ($respuesta.StatusCode -eq 200) { $listo = $true; break }
        } catch {
            Start-Sleep -Milliseconds 250
        }
    }
    if (-not $listo) {
        if (-not $servidor.HasExited) { Stop-Process -Id $servidor.Id -Force }
        throw 'El servidor no respondió. Revisa los mensajes de arriba.'
    }
    Write-Ok "Servidor funcionando en $url"

    if ($Verificar) {
        foreach ($archivo in @('js/app.js', 'js/procedure.js', 'css/styles.css', 'vendor/katex/katex.min.js')) {
            $respuesta = Invoke-WebRequest -Uri "http://127.0.0.1:$puertoLibre/$archivo" -UseBasicParsing -TimeoutSec 5
            if ($respuesta.StatusCode -ne 200) { throw "El servidor no entregó $archivo." }
        }
        Stop-Process -Id $servidor.Id -Force
        Write-Paso 'Verificación completa'
        Write-Ok 'Todo listo: la aplicación se puede ejecutar en esta computadora.'
        Wait-SiSeAbrioConDobleClic
        exit 0
    }

    if (-not $SinNavegador) { Start-Process $url }
    Write-Host ''
    Write-Host "  La aplicación está abierta en $url" -ForegroundColor Green
    Write-Host '  Deja esta ventana abierta mientras la usas. Para cerrarla, presiona Ctrl+C o cierra la ventana.' -ForegroundColor DarkGray
    Write-Host ''
    try {
        Wait-Process -Id $servidor.Id
    } finally {
        if (-not $servidor.HasExited) { Stop-Process -Id $servidor.Id -Force -ErrorAction SilentlyContinue }
    }
}
catch {
    Write-Host ''
    Write-Host "  [ERROR] $($_.Exception.Message)" -ForegroundColor Red
    Wait-SiSeAbrioConDobleClic
    exit 1
}
