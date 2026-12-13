import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';

const cmd=readFileSync(new URL('../Abrir-Atlas.cmd',import.meta.url),'ascii').replaceAll('\r\n','\n');
const partes=cmd.split('-Command ^\n')[1].split('\nif not "%errorlevel%"')[0].split('\n');
const script=partes.map(line=>line.trim().replace(/ \^$/,'').slice(1,-1)).join(' ');

test('o atalho exige o mapa extraído e reutiliza Node 22 ou superior do PATH',()=>{
  assert.ok(cmd.indexOf('goto :extrair')<cmd.indexOf('%%~$PATH:N'));
  assert.match(cmd,/if not exist "%~dp0web\\mapa-mental.html" goto :extrair/);
  assert.match(cmd,/set "ATLAS_NODE=%%~\$PATH:N"/);
  const check=cmd.match(/"%ATLAS_NODE%" -e "([^"]+)" 2>nul\nif "%errorlevel%"=="0" goto :abrir\n\n:preparar/);
  assert.ok(check);
  for(const [version,expected] of [['21.7.3',1],['22.0.0',0],['24.24.0',0],['26.1.0',0]]){
    const result=spawnSync(process.execPath,['-e',check[1].replace('process.versions.node',JSON.stringify(version))]);
    assert.equal(result.status,expected,version);
  }
  assert.match(cmd,/^:abrir\n"%ATLAS_NODE%" "%~dp0atlas.mjs"/m);
});

test('cada arquitetura usa os SHA256 oficiais do ZIP e do executável do Node.js 24.24.0',()=>{
  // https://nodejs.org/en/blog/release/v24.24.0/
  const pacotes=Array.from(cmd.matchAll(/set "ATLAS_PACKAGE=([^"]+)"\nset "ATLAS_ZIP_HASH=([a-f0-9]{64})"\nset "ATLAS_EXE_HASH=([a-f0-9]{64})"/g),m=>m.slice(1));
  assert.deepEqual(pacotes,[
    ['node-v24.24.0-win-x64','97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc','48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e'],
    ['node-v24.24.0-win-arm64','e182bd1026a6811c5ef22d8380dcc0bbb78006f752ee911f830f9b418e0da22f','d195496fd982b3eb399836039a4e94a110c887aa500d33ac3e4c0a4f347de096']
  ]);
  assert.match(cmd,/if \/i "%ATLAS_ARCH%"=="ARM64" goto :arm64/);
  assert.match(cmd,/if \/i not "%ATLAS_ARCH%"=="AMD64" goto :manual/);
  assert.match(cmd,/:arm64\nset "ATLAS_PACKAGE=node-v24\.24\.0-win-arm64"/);
});

test('a cópia local e a nova são verificadas antes do uso, sem privilégios ou redirecionamentos',()=>{
  assert.match(cmd,/set "ATLAS_NODE=%LOCALAPPDATA%\\Atlas-Plan\\%ATLAS_PACKAGE%\\node.exe"/);
  assert.doesNotMatch(cmd,/ExecutionPolicy|Bypass|Unblock-File|SkipCertificateCheck|CertificateValidationCallback|RunAs|Invoke-Expression|\biex\b/i);
  let anterior=-1;
  for(const etapa of [
    '(Get-FileHash -LiteralPath $env:ATLAS_NODE -Algorithm SHA256).Hash -eq $env:ATLAS_EXE_HASH) { exit 0 }',
    "$url='https://nodejs.org/dist/v24.24.0/'+$env:ATLAS_PACKAGE+'.zip'",
    'Invoke-WebRequest -Uri $url -UseBasicParsing -MaximumRedirection 0',
    '(Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $env:ATLAS_ZIP_HASH) { throw',
    '::OpenRead($zip)',
    "$archive.GetEntry($env:ATLAS_PACKAGE+'/node.exe')",
    '::ExtractToFile($entry,$node)',
    '(Get-FileHash -LiteralPath $node -Algorithm SHA256).Hash -ne $env:ATLAS_EXE_HASH) { throw',
    'Move-Item -LiteralPath $node -Destination $env:ATLAS_NODE',
    'catch { exit 1 } finally',
    'Remove-Item -LiteralPath $zip,$node',
    'if not "%errorlevel%"=="0" goto :manual',
    ':abrir\n"%ATLAS_NODE%"'
  ]){
    const pos=cmd.indexOf(etapa);
    assert.ok(pos>anterior,etapa);
    anterior=pos;
  }
  assert.match(cmd,/https:\/\/nodejs\.org\/pt-br\/download/);
});

test('o PowerShell fica em um único comando do CMD com aspas e continuação válidas',()=>{
  for(const line of partes.slice(0,-1))assert.match(line,/^ +"[^"%]*" \^$/);
  assert.equal(partes.at(-1).trim(),'"}"');
  assert.ok(script.length+500<8191);
});

test('o parser do Windows PowerShell aceita o comando sem executá-lo',{skip:process.platform!=='win32'},()=>{
  const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
    '$tokens=$null; $errors=$null; [void][System.Management.Automation.Language.Parser]::ParseInput($env:ATLAS_TEST_INPUT,[ref]$tokens,[ref]$errors); if ($errors.Count) { $errors; exit 1 }'
  ],{env:{...process.env,ATLAS_TEST_INPUT:script},encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
});

// Windows real: se reemplaza únicamente la red, el escritorio y el módulo que
// abriría el navegador. El CMD, el ZIP y la extracción se ejecutan en una carpeta temporal.
test('la descarga instala en una ruta con espacios, abre el acceso directo y rechaza un ZIP modificado',
 {skip:process.platform!=='win32',timeout:60000},async t=>{
 const {mkdtemp,readFile,writeFile,rm}=await import('node:fs/promises');
 const {join}=await import('node:path');
 const {tmpdir}=await import('node:os');
 const {createHash}=await import('node:crypto');
 const {zipPlan}=await import('../../../dist/mapa-plan-zip.js');
 const dir=await mkdtemp(join(tmpdir(),'Atlas con espacios & prueba! '));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const env={...process.env,LOCALAPPDATA:dir,ATLAS_FIXTURE:dir};
 const run=(args)=>spawnSync(process.env.ComSpec,['/d','/v:off','/c',args],
  {cwd:dir,env,timeout:20000,encoding:'utf8',input:'\r\n'});
 const contenido={'Atlas-Windows.cmd':cmd.replaceAll('\n','\r\n'),
  'atlas.mjs':"import {appendFileSync} from 'node:fs';import {join} from 'node:path';appendFileSync(join(process.env.ATLAS_FIXTURE,'inicio.txt'),process.env.ATLAS_PRIMER_INICIO||'2');",
  'atalho.mjs':'','chave.mjs':'','versao.json':'{}','web/mapa-mental.html':'mapa'};
 const zip=zipPlan(Object.entries(contenido).map(([file,value])=>['Atlas-Plan/'+file,Buffer.from(value)]));
 const hash=createHash('sha256').update(zip).digest('hex');
 const original=await readFile(new URL('../Atlas-Windows.bat',import.meta.url),'ascii');
 const bat=original.replace('__ZIP_SHA256__',hash)
  .replace('Invoke-WebRequest -Uri $url -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 180 -OutFile $zip',"[IO.File]::Copy((Join-Path $env:ATLAS_FIXTURE 'prueba.zip'),$zip)")
  .replace("[Environment]::GetFolderPath('DesktopDirectory')",'$env:ATLAS_FIXTURE')
  .replace(/\r?\n/g,'\r\n');
 assert.doesNotMatch(bat,/Invoke-WebRequest|DesktopDirectory/);
 await writeFile(join(dir,'Atlas-Windows.bat'),bat);
 await writeFile(join(dir,'prueba.zip'),'invalido');
 const roto=run('Atlas-Windows.bat');
 assert.equal(roto.status,1,roto.stdout+roto.stderr);
 assert.match(roto.stdout,/El paquete cambio/);
 await writeFile(join(dir,'prueba.zip'),zip);
 const ok=run('Atlas-Windows.bat');
 assert.equal(ok.status,0,ok.stdout+ok.stderr);
 const marca=join(dir,'inicio.txt');
 assert.equal(await readFile(marca,'utf8'),'1');
 await rm(join(dir,'prueba.zip'));
 const nuevo=run('Atlas-Windows.bat');
 assert.equal(nuevo.status,0,nuevo.stdout+nuevo.stderr);
 assert.equal(await readFile(marca,'utf8'),'12');
 const link=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
  "$l=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $env:ATLAS_FIXTURE 'Atlas Viral.lnk')); if (!$l.TargetPath) { exit 1 }; Start-Process -FilePath $l.TargetPath -WorkingDirectory $l.WorkingDirectory -ArgumentList $l.Arguments -Wait -NoNewWindow"
 ],{cwd:dir,env,encoding:'utf8',timeout:15000});
 assert.equal(link.status,0,link.stdout+link.stderr);
 assert.equal(await readFile(marca,'utf8'),'122');
});
