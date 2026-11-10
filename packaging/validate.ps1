param([Parameter(Mandatory=$true)][string]$Bundle,[Parameter(Mandatory=$true)][string]$Scratch)
$ErrorActionPreference='Stop'
$Bundle=(Resolve-Path $Bundle).Path
$repo=Split-Path $PSScriptRoot -Parent
$manifest=Get-Content -Raw (Join-Path $Bundle 'packaging-manifest.json') | ConvertFrom-Json
foreach($entry in $manifest.files) {
  $file=Join-Path $Bundle $entry.path
  if(!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing package asset: $($entry.path)" }
  if((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entry.sha256) { throw "Package hash mismatch: $($entry.path)" }
}
$required=@('LoD_Meter.exe','runtime/node.exe','runtime/LICENSE.txt','node_modules/frida/build/frida_binding.node','server.mjs','index.html','replay.mjs','engine.mjs','capture.mjs','live-agent.js','runtime-catalog.json','unit-names.json','README.txt','THIRD-PARTY.txt','app-paths.mjs')
foreach($name in $required){if(!(Test-Path (Join-Path $Bundle $name))){throw "Missing required asset: $name"}}
$allowed=@('LoD_Meter.exe','runtime','node_modules','README.txt','THIRD-PARTY.txt','packaging-manifest.json','saved-history.json','package.json','package-lock.json','server.mjs','server-live.mjs','viewer-server.mjs','engine.mjs','engine-live.mjs','engine-v02.mjs','event-contract.mjs','app-paths.mjs','game-path.mjs','capture-connection.mjs','capture.mjs','live-agent.js','discover.mjs','discover-agent.js','replay.mjs','migrate-data.mjs','runtime-catalog.json','unit-names.json','index.html')
foreach($item in Get-ChildItem $Bundle -Force){if($item.Name -notin $allowed){throw "Unexpected distributable file: $($item.Name)"}}
if((Get-Content -Raw (Join-Path $Bundle 'saved-history.json') | ConvertFrom-Json).battles.Count -ne 0){throw 'Private history must not be distributed'}
if(Get-ChildItem $Bundle -Recurse -File -Include '*.ndjson','GameAssembly.dll','global-metadata.dat','capture-config.json','*.log','.env','*.pdb'){throw 'Forbidden private/game/runtime file in bundle'}
$node=Join-Path $Bundle 'runtime/node.exe'
Push-Location $Bundle
try {
  & $node --input-type=module -e "import frida from 'frida';if(process.arch!=='x64'||process.platform!=='win32')throw Error('Incorrect architecture');await frida.getLocalDevice();console.log('PASS extracted Windows x64 Frida native dependency (no attachment)');"
  if($LASTEXITCODE -ne 0){throw 'Extracted native dependency check failed'}
  $strict=& $node .\replay.mjs (Join-Path $repo 'samples/combat-first-200-events.ndjson')
  if($LASTEXITCODE -ne 0){throw 'Packaged strict replay failed'}
  $legacy=& $node .\replay.mjs (Join-Path $repo 'samples/combat-first-200-events.ndjson') --legacy-order
  if($LASTEXITCODE -ne 0){throw 'Packaged legacy replay failed'}
  if(($strict -join "`n") -ne ($legacy -join "`n")){throw 'Packaged replay differs'}
  if(($strict -join "`n" | ConvertFrom-Json).totalDamage -ne 211815796){throw 'Unexpected replay damage'}
} finally {Pop-Location}
New-Item -ItemType Directory -Force $Scratch | Out-Null
$csc=Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$harness=Join-Path $Scratch 'PackagingSmoke.exe'
& $csc /nologo /target:exe /platform:x64 /codepage:65001 "/out:$harness" "/reference:$(Join-Path $Bundle 'LoD_Meter.exe')" /reference:System.dll /reference:System.Core.dll /reference:System.Net.Http.dll (Resolve-Path (Join-Path $PSScriptRoot 'PackagingSmoke.cs')).Path
if($LASTEXITCODE -ne 0){throw 'Packaging smoke harness compile failed'}
# CLR resolves the referenced WinForms assembly next to the harness.
Copy-Item (Join-Path $Bundle 'LoD_Meter.exe') $Scratch
# Deny writes to the extracted installation to prove runtime state goes elsewhere.
$identity=[Security.Principal.WindowsIdentity]::GetCurrent().Name
& icacls $Bundle /deny "${identity}:(OI)(CI)(WD,AD,WEA,WA)" /Q
if($LASTEXITCODE -ne 0){throw 'Could not protect package from runtime writes'}
try {
  $denied=$false
  try { [IO.File]::WriteAllText((Join-Path $Bundle 'write-probe.tmp'),'must not write') } catch [UnauthorizedAccessException] { $denied=$true }
  if(!$denied){throw 'Install tree still permits file creation'}
  $denied=$false
  try { $handle=[IO.File]::Open((Join-Path $Bundle 'LoD_Meter.exe'),[IO.FileMode]::Open,[IO.FileAccess]::Write);$handle.Dispose() } catch [UnauthorizedAccessException] { $denied=$true }
  if(!$denied){throw 'Install executable still permits writes'}
  & $harness $Bundle $Scratch
  if($LASTEXITCODE -ne 0){throw 'Extracted executable lifecycle validation failed'}
} finally {
  & icacls $Bundle /remove:d $identity /Q | Out-Null
}
Write-Host 'PASS package assets, content hashes, privacy exclusions, replay and real executable/service lifecycle'
