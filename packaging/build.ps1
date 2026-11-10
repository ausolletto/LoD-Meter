param([Parameter(Mandatory=$true)][string]$Destination)
$ErrorActionPreference = 'Stop'
$source = Split-Path $PSScriptRoot -Parent
if (Test-Path $Destination) { throw 'Use a new empty staging path' }
New-Item -ItemType Directory -Path $Destination | Out-Null
$files = @('server.mjs','server-live.mjs','viewer-server.mjs','engine.mjs','engine-live.mjs','engine-v02.mjs','event-contract.mjs','app-paths.mjs','game-path.mjs','capture-connection.mjs','capture.mjs','live-agent.js','discover.mjs','discover-agent.js','replay.mjs','migrate-data.mjs','runtime-catalog.json','unit-names.json','index.html','package.json','package-lock.json')
foreach ($file in $files) { Copy-Item (Join-Path $source $file) $Destination }
# Ship no personal reports or real capture excerpts. Keep source-project data untouched.
'{"source":"No personal history distributed","battles":[]}' | Set-Content -Encoding utf8 (Join-Path $Destination 'saved-history.json')
Copy-Item (Join-Path $PSScriptRoot 'README.txt') $Destination
$runtime = Join-Path $Destination 'runtime'
New-Item -ItemType Directory $runtime | Out-Null
$nodeHome = Split-Path (Get-Command node.exe).Source
Copy-Item (Join-Path $nodeHome 'node.exe') $runtime
Copy-Item (Join-Path $nodeHome 'LICENSE') (Join-Path $runtime 'LICENSE.txt')
& (Join-Path $runtime 'node.exe') -e "if(process.platform!=='win32'||process.arch!=='x64'||!process.version.startsWith('v22.'))process.exit(1)"
if ($LASTEXITCODE -ne 0) { throw 'Expected Windows x64 Node 22' }
Push-Location $Destination
try {
  # Use the committed lockfile, with real Windows native install scripts enabled.
  npm ci --omit=dev --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw 'Windows production dependency installation failed' }
  & '.\runtime\node.exe' --input-type=module -e "import frida from 'frida';const d=await frida.getLocalDevice();if(!d)throw Error('Missing native Frida device');console.log('Windows Frida native import passed; no process attachment');"
  if ($LASTEXITCODE -ne 0) { throw 'Windows Frida native binding failed to load' }
} finally { Pop-Location }
$csc = Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$app = Join-Path $Destination 'LoD_Meter.exe'
$appSource = (Resolve-Path (Join-Path $source 'Desktop/LoDMeter.cs')).Path
& $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 "/out:$app" /reference:System.dll /reference:System.Core.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll $appSource
if ($LASTEXITCODE -ne 0) { throw 'Existing WinForms compile failed' }
$nodeVersion = & (Join-Path $runtime 'node.exe') --version
$frida = Get-Content -Raw (Join-Path $Destination 'node_modules/frida/package.json') | ConvertFrom-Json
@("Node.js $nodeVersion - https://nodejs.org/ - runtime/LICENSE.txt", "Frida $($frida.version) - https://github.com/frida/frida-node - $($frida.license)", 'Production npm distributions and their license/source files are retained under node_modules.', 'No game files, credentials, private reports or captures are distributed.') | Set-Content (Join-Path $Destination 'THIRD-PARTY.txt')
# Record exact package contents (including the native module) for extraction checks.
$manifest = foreach ($file in Get-ChildItem $Destination -File -Recurse) {
  @{path=[IO.Path]::GetRelativePath($Destination,$file.FullName).Replace('\','/');sha256=(Get-FileHash $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()}
}
@{node=$nodeVersion;frida=$frida.version;files=@($manifest)} | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 (Join-Path $Destination 'packaging-manifest.json')
