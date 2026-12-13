@echo off
setlocal EnableExtensions DisableDelayedExpansion
rem Usar os modulos do Windows PowerShell mesmo se o processo pai for PowerShell 7.
set "PSModulePath=%SystemRoot%\System32\WindowsPowerShell\v1.0\Modules"
title Atlas Viral - ChatGPT en el mapa
cd /d "%SystemRoot%\System32" || goto :error
if not defined LOCALAPPDATA goto :error

rem Este archivo solo instala la copia publica de Atlas. No contiene mapas ni cuentas.
set "ATLAS_HASH=__ZIP_SHA256__"
set "ATLAS_HOME=%LOCALAPPDATA%\Atlas-Plan\app-%ATLAS_HASH:~0,16%"
set "ATLAS_START=%ATLAS_HOME%\Atlas-Plan\Atlas-Windows.cmd"
set "ATLAS_PRIMER_INICIO="
if exist "%ATLAS_START%" goto :abrir

echo Preparando Atlas Viral para este usuario...
echo Se creara un acceso directo de Atlas Viral en el escritorio.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command ^
  "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue';" ^
  "$dest=$env:ATLAS_HOME; $root=[IO.Path]::GetDirectoryName($dest);" ^
  "$temp=Join-Path $root ([guid]::NewGuid().ToString('N')); $zip=$temp+'.zip';" ^
  "try {" ^
  "  [void][IO.Directory]::CreateDirectory($root);" ^
  "  $url='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/Atlas-Plan.zip';" ^
  "  Invoke-WebRequest -Uri $url -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 180 -OutFile $zip;" ^
  "  if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $env:ATLAS_HASH) { throw 'El paquete cambio. Descarga Atlas-Windows.bat de nuevo desde el sitio oficial.' };" ^
  "  Add-Type -AssemblyName System.IO.Compression.FileSystem;" ^
  "  [IO.Compression.ZipFile]::ExtractToDirectory($zip,$temp);" ^
  "  foreach ($file in 'Atlas-Windows.cmd','atlas.mjs','atalho.mjs','chave.mjs','versao.json','web\mapa-mental.html') {" ^
  "    if (![IO.File]::Exists((Join-Path $temp ('Atlas-Plan\'+$file)))) { throw 'Faltan archivos de Atlas.' }" ^
  "  };" ^
  "  [IO.Directory]::Move($temp,$dest);" ^
  "} catch { Write-Host $_.Exception.Message; exit 1 } finally {" ^
  "  Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue;" ^
  "  if ([IO.Directory]::Exists($temp)) { Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue }" ^
  "};" ^
  "try {" ^
  "  $desktop=[Environment]::GetFolderPath('DesktopDirectory');" ^
  "  $link=Join-Path $desktop 'Atlas Viral.lnk';" ^
  "  if (!(Test-Path -LiteralPath $link)) {" ^
  "    $shell=New-Object -ComObject WScript.Shell; $shortcut=$shell.CreateShortcut($link);" ^
  "    $shortcut.TargetPath=Join-Path $env:SystemRoot 'System32\cmd.exe';" ^
  "    $shortcut.WorkingDirectory=[IO.Path]::GetDirectoryName($env:ATLAS_START);" ^
  "    $shortcut.Arguments='/d /v:off /c .\Atlas-Windows.cmd';" ^
  "    $shortcut.Description='Atlas Viral - ChatGPT en el mapa'; $shortcut.Save()" ^
  "  }" ^
  "} catch { Write-Host 'Sin acceso al escritorio. Para volver a abrir Atlas, usa el mismo archivo descargado.' }"
if not "%errorlevel%"=="0" goto :error
set "ATLAS_PRIMER_INICIO=1"

:abrir
if not exist "%ATLAS_START%" goto :error
echo Abriendo el mapa. Deja esta ventana abierta mientras estudias.
"%ATLAS_START%"
exit /b 1

:error
echo No se pudo preparar Atlas. Revisa la conexion o descarga el ZIP desde el sitio oficial.
pause
exit /b 1
