@echo off
setlocal EnableExtensions DisableDelayedExpansion
rem Usar os modulos do Windows PowerShell mesmo se o processo pai for PowerShell 7.
set "PSModulePath=%SystemRoot%\System32\WindowsPowerShell\v1.0\Modules"
set "NODE_OPTIONS="
set "NODE_PATH="
set "ATLAS_NODE="
if not exist "%~dp0atlas.mjs" goto :extrair
if not exist "%~dp0web\mapa-mental.html" goto :extrair
cd /d "%SystemRoot%\System32" || goto :manual

rem Use o Node instalado no PATH, sem procurar no diretorio do ZIP.
for %%N in (node.exe) do set "ATLAS_NODE=%%~$PATH:N"
if not defined ATLAS_NODE goto :preparar
"%ATLAS_NODE%" -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)" 2>nul
if "%errorlevel%"=="0" goto :abrir

:preparar
if not defined LOCALAPPDATA goto :manual
set "ATLAS_ARCH=%PROCESSOR_ARCHITECTURE%"
if defined PROCESSOR_ARCHITEW6432 set "ATLAS_ARCH=%PROCESSOR_ARCHITEW6432%"
if /i "%ATLAS_ARCH%"=="ARM64" goto :arm64
if /i not "%ATLAS_ARCH%"=="AMD64" goto :manual

rem SHA256 oficiais do ZIP e de node.exe em https://nodejs.org/en/blog/release/v24.24.0/
set "ATLAS_PACKAGE=node-v24.24.0-win-x64"
set "ATLAS_ZIP_HASH=97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc"
set "ATLAS_EXE_HASH=48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e"
goto :verificar

:arm64
set "ATLAS_PACKAGE=node-v24.24.0-win-arm64"
set "ATLAS_ZIP_HASH=e182bd1026a6811c5ef22d8380dcc0bbb78006f752ee911f830f9b418e0da22f"
set "ATLAS_EXE_HASH=d195496fd982b3eb399836039a4e94a110c887aa500d33ac3e4c0a4f347de096"

:verificar
set "ATLAS_NODE=%LOCALAPPDATA%\Atlas-Plan\%ATLAS_PACKAGE%\node.exe"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command ^
  "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue';" ^
  "try {" ^
  "  if ((Test-Path -LiteralPath $env:ATLAS_NODE -PathType Leaf) -and (Get-FileHash -LiteralPath $env:ATLAS_NODE -Algorithm SHA256).Hash -eq $env:ATLAS_EXE_HASH) { exit 0 };" ^
  "  Write-Host 'Preparando o Atlas. Baixando o Node.js oficial para o primeiro uso...';" ^
  "  $dir=[IO.Path]::GetDirectoryName($env:ATLAS_NODE); [void][IO.Directory]::CreateDirectory($dir);" ^
  "  $temp=Join-Path $dir ([guid]::NewGuid().ToString('N')); $zip=$temp+'.zip'; $node=$temp+'.exe';" ^
  "  $url='https://nodejs.org/dist/v24.24.0/'+$env:ATLAS_PACKAGE+'.zip';" ^
  "  Invoke-WebRequest -Uri $url -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 180 -OutFile $zip;" ^
  "  if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $env:ATLAS_ZIP_HASH) { throw 'ZIP' };" ^
  "  Add-Type -AssemblyName System.IO.Compression.FileSystem;" ^
  "  $archive=[IO.Compression.ZipFile]::OpenRead($zip);" ^
  "  try {" ^
  "    $entry=$archive.GetEntry($env:ATLAS_PACKAGE+'/node.exe');" ^
  "    [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$node);" ^
  "  } finally { $archive.Dispose() };" ^
  "  if ((Get-FileHash -LiteralPath $node -Algorithm SHA256).Hash -ne $env:ATLAS_EXE_HASH) { throw 'EXE' };" ^
  "  Move-Item -LiteralPath $node -Destination $env:ATLAS_NODE -Force;" ^
  "} catch { exit 1 } finally {" ^
  "  if ($temp) { Remove-Item -LiteralPath $zip,$node -ErrorAction SilentlyContinue }" ^
  "}"
if not "%errorlevel%"=="0" goto :manual

:abrir
"%ATLAS_NODE%" "%~dp0atlas.mjs"
if "%errorlevel%"=="0" exit /b 0
pause
exit /b 1

:extrair
echo Clique em Extrair tudo no ZIP e abra Atlas-Windows.cmd na pasta extraida.
pause
exit /b 1

:manual
echo Falha ao preparar o Node.js. Confira a internet e tente de novo.
echo Se continuar, instale o Node.js 24 LTS em https://nodejs.org/pt-br/download
echo e abra Atlas-Windows.cmd novamente.
pause
exit /b 1
