param(
    [string]$OutputDirectory,
    [string]$NodeExecutable = (Get-Command node -ErrorAction Stop).Source,
    [switch]$NoArchive,
    [string]$Version = '0.7.0-beta.1',
    [string]$UpdatePublicKeyFile,
    [switch]$Production,
    [switch]$CoreResearch
)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$buildTemp=Join-Path $projectRoot ('.build-cache\temp-'+[guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $buildTemp -Force | Out-Null
$tempBefore=@{};foreach($key in @('TEMP','TMP','TMPDIR')){$tempBefore[$key]=[Environment]::GetEnvironmentVariable($key,'Process');[Environment]::SetEnvironmentVariable($key,$buildTemp,'Process')}
try {
if ($Production -and $CoreResearch) { throw 'Core research and production packaging are separate modes.' }
if ($Production -and $env:LOD_RENDER_PREVIEW) { throw 'Production builds refuse private render-preview inputs' }
$version = $Version
if ($version -notmatch '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(-beta\.(0|[1-9][0-9]*))?$') { throw 'Invalid release version' }
if (-not $OutputDirectory) { $OutputDirectory = Join-Path $projectRoot "dist\LoD-Meter-$version-win-x64" }
$destination = [System.IO.Path]::GetFullPath($OutputDirectory)
if (Test-Path -LiteralPath $destination) { throw 'Output already exists. Choose a new -OutputDirectory; existing recordings will never be erased by a build.' }
$nodeVersion = (& $NodeExecutable --version).Trim()
if ($LASTEXITCODE -ne 0 -or [int]($nodeVersion.Split('.')[0].TrimStart('v')) -lt 22) { throw 'Build requires Node >=22.' }
$platform = & $NodeExecutable -p 'process.platform+String.fromCharCode(47)+process.arch'
if ($platform -ne 'win32/x64') { throw 'Build requires the Windows x64 Node runtime.' }
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path -LiteralPath $csc)) { throw 'Windows .NET Framework compiler was not found.' }
$binding = Join-Path $projectRoot 'node_modules\frida\build\frida_binding.node'
if (-not (Test-Path -LiteralPath $binding)) { throw 'Run npm ci with install scripts enabled to obtain the Windows Frida native binding.' }
$cache = Join-Path $projectRoot '.build-cache'
New-Item -ItemType Directory -Path $cache -Force | Out-Null
$nodeLicense = Join-Path $cache "node-$nodeVersion-LICENSE.txt"
if (-not (Test-Path -LiteralPath $nodeLicense)) {
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/nodejs/node/$nodeVersion/LICENSE" -OutFile $nodeLicense
}
if ((Get-Item -LiteralPath $nodeLicense).Length -lt 10000) { throw 'Node license download is incomplete.' }
New-Item -ItemType Directory -Path $destination | Out-Null
$app = New-Item -ItemType Directory -Path (Join-Path $destination 'app')
$runtime = New-Item -ItemType Directory -Path (Join-Path $destination 'runtime')
$notices = New-Item -ItemType Directory -Path (Join-Path $destination 'licenses')
$assets = @(
 'attribution-hooks.js','defense-agent.js','recovery-hooks.js','live-agent.js','capture.mjs','capture-preflight.mjs','runtime-config.mjs','discover-agent.js','discover.mjs',
 'incoming-contract.mjs','capture-lifecycle.mjs','storage-guard.mjs','target-guard.mjs','event-identity.mjs','journal.mjs','recover.mjs','mark-interrupted.mjs','desktop-lifecycle-fixture.mjs',
 'engine-base.mjs','engine.mjs','engine-live.mjs','engine-v02.mjs','meter.mjs','reporting.mjs','farming.mjs','money.mjs','rift-profit.mjs',
 'telemetry.mjs','diagnostics.mjs','combat-analysis.mjs','combat-coverage.mjs','save-import.mjs','combat-reference-catalog.json',
 'server.mjs','server-live.mjs','viewer-server.mjs','index.html','session.mjs','replay.mjs','recording.mjs',
 'simulator.mjs','combat-mechanics.mjs','castle-mechanics.mjs','mechanics.mjs','mechanics-database.json','predict.mjs','prepare-model.mjs','desktop-check.mjs',
 'runtime-catalog.json','saved-history.json','unit-names.json','package.json','package-lock.json'
)
foreach ($asset in $assets) { Copy-Item -LiteralPath (Join-Path $projectRoot $asset) -Destination $app.FullName }
if (-not $Production -and -not $CoreResearch) {
New-Item -ItemType Directory -Path (Join-Path $app.FullName 'research\phase51') -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $app.FullName 'research\phase5') -Force | Out-Null
foreach ($researchFile in @('observe.mjs','adapter.mjs','agent.js','bundle.mjs','analyze.mjs','native-contract.json')) { Copy-Item -LiteralPath (Join-Path $projectRoot ('research\phase51\'+$researchFile)) -Destination (Join-Path $app.FullName 'research\phase51') }
New-Item -ItemType Directory -Path (Join-Path $app.FullName 'research\phase52') -Force | Out-Null
foreach ($researchFile in @('observe.mjs','adapter.mjs','agent.js','ledger.mjs','native-contract.json')) { Copy-Item -LiteralPath (Join-Path $projectRoot ('research\phase52\'+$researchFile)) -Destination (Join-Path $app.FullName 'research\phase52') }
Copy-Item -LiteralPath (Join-Path $projectRoot 'research\phase52\run-research.ps1') -Destination (Join-Path $destination 'Run-Phase52.ps1')
Copy-Item -LiteralPath (Join-Path $projectRoot 'docs\PHASE52_GOLD_RESEARCH.md'),(Join-Path $projectRoot 'docs\COMBAT_ANALYSIS.md'),(Join-Path $projectRoot 'docs\COMBAT_COVERAGE.md') -Destination $destination
Copy-Item -LiteralPath (Join-Path $projectRoot 'research\phase5\observation-bridge.mjs') -Destination (Join-Path $app.FullName 'research\phase5')
Copy-Item -LiteralPath (Join-Path $projectRoot 'docs\PHASE51_RESEARCH_TEST.md') -Destination (Join-Path $destination 'RESEARCH_TEST.md')
Copy-Item -LiteralPath (Join-Path $projectRoot 'docs\PHASE51_RESEARCH_TEST.md'),(Join-Path $projectRoot 'docs\PHASE51_STORAGE_RESTART.md') -Destination $destination
Copy-Item -LiteralPath (Join-Path $projectRoot 'docs\PHASE51_FAILED_CAPTURE_022B99EB.md') -Destination $destination
Copy-Item -LiteralPath (Join-Path $projectRoot 'research\phase51\run-research.ps1') -Destination (Join-Path $destination 'Run-Phase51.ps1')
}
if ($CoreResearch) {
 New-Item -ItemType Directory -Path (Join-Path $app.FullName 'research\core-dps') -Force | Out-Null
 foreach($file in @('accounting.mjs','agent.js','bundle.mjs','observe.mjs','native-contract.json')) { Copy-Item -LiteralPath (Join-Path $projectRoot ('research\core-dps\'+$file)) -Destination (Join-Path $app.FullName 'research\core-dps') }
 Copy-Item -LiteralPath (Join-Path $projectRoot 'docs\CORE_DPS_RESEARCH.md'),(Join-Path $projectRoot 'docs\CURRENT_DPS_ABI.md') -Destination $destination
}
Copy-Item -LiteralPath (Join-Path $projectRoot 'node_modules') -Destination $app.FullName -Recurse
New-Item -ItemType Directory -Path (Join-Path $app.FullName 'samples') | Out-Null
Copy-Item -LiteralPath (Join-Path $projectRoot 'samples\combat-first-200-events.ndjson'),(Join-Path $projectRoot 'samples\rift-profit-synthetic.ndjson') -Destination (Join-Path $app.FullName 'samples')
Copy-Item -LiteralPath (Join-Path $projectRoot 'samples\combat-analysis-synthetic.ndjson'),(Join-Path $projectRoot 'samples\phase5-synthetic.ndjson') -Destination (Join-Path $app.FullName 'samples')
Copy-Item -LiteralPath $NodeExecutable -Destination (Join-Path $runtime.FullName 'node.exe')
Copy-Item -LiteralPath $nodeLicense -Destination (Join-Path $notices.FullName 'node-LICENSE.txt')
Copy-Item -LiteralPath (Join-Path $projectRoot 'licenses\frida-LGPL-2.0.txt'),(Join-Path $projectRoot 'licenses\frida-WxWindows-exception.txt') -Destination $notices.FullName
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'THIRD_PARTY_NOTICES.md'),(Join-Path $PSScriptRoot 'PORTABLE_README.txt') -Destination $destination
$updateTrust = Join-Path $PSScriptRoot 'Updater\ReleaseTrust.cs'
if ($UpdatePublicKeyFile) {
 $publicKey = Get-Content -LiteralPath $UpdatePublicKeyFile -Raw
 $rsa = New-Object System.Security.Cryptography.RSACryptoServiceProvider
 $rsa.PersistKeyInCsp = $false
 $rsa.FromXmlString($publicKey)
 if ($rsa.PublicOnly -ne $true -or $rsa.KeySize -lt 3072) { throw 'Only RSA public keys of at least 3072 bits may be embedded' }
 $updateTrust = Join-Path $buildTemp 'ReleaseTrust.cs'
 ('namespace LoDMeter.Update { public static class ReleaseTrust { public const string PublicKey = @"'+$rsa.ToXmlString($false).Replace('"','""')+'"; public const int Protocol=1; } }') | Set-Content -LiteralPath $updateTrust -Encoding utf8
 $rsa.Dispose()
}
$assemblyVersion = Join-Path $buildTemp 'AssemblyVersion.cs'
('[assembly:System.Reflection.AssemblyVersion("'+($version.Split('-')[0])+'.0")]') | Set-Content -LiteralPath $assemblyVersion -Encoding utf8
$updateSources = @((Join-Path $PSScriptRoot 'Updater\UpdateCore.cs'),(Join-Path $PSScriptRoot 'Updater\Distribution.cs'),$updateTrust)
$updateRefs = @('/reference:System.dll','/reference:System.Core.dll','/reference:System.Windows.Forms.dll','/reference:System.Management.dll','/reference:System.Net.Http.dll','/reference:System.Web.Extensions.dll','/reference:System.IO.Compression.dll','/reference:System.IO.Compression.FileSystem.dll')
foreach ($tool in @('Helper','Launcher')) {
 $name = if ($tool -eq 'Helper') { 'LoD Meter Updater.exe' } else { 'LoD Meter Launcher.exe' }
 & $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 ("/out:"+(Join-Path $destination $name)) @updateRefs @updateSources (Join-Path $PSScriptRoot ("Updater\"+$tool+'.cs'))
 if ($LASTEXITCODE -ne 0) { throw 'Updater compilation failed' }
}
Copy-Item -LiteralPath (Join-Path $projectRoot 'docs\UPDATER.md') -Destination $destination
$executable = Join-Path $destination 'LoD Meter.exe'
& $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 "/out:$executable" "/win32manifest:$(Join-Path $PSScriptRoot 'app.manifest')" /reference:System.dll /reference:System.Core.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll /reference:System.Management.dll /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll @updateSources $assemblyVersion (Join-Path $PSScriptRoot 'LoDMeter.cs') (Join-Path $PSScriptRoot 'PortableRuntime.cs') (Join-Path $PSScriptRoot 'ReferenceReports.cs') (Join-Path $PSScriptRoot 'FarmingReports.cs') (Join-Path $PSScriptRoot 'RiftProfitReports.cs') (Join-Path $PSScriptRoot 'DiagnosticsReports.cs') (Join-Path $PSScriptRoot 'CombatReports.cs') (Join-Path $PSScriptRoot 'OfflineStartup.cs') (Join-Path $PSScriptRoot 'UpdateControls.cs') (Join-Path $PSScriptRoot 'LiveReadiness.cs')
if ($LASTEXITCODE -ne 0) { throw 'Desktop compilation failed.' }
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'LoD Meter.exe.config') -Destination $destination
# Run with PATH stripped to prove the bundled runtime resolves independently.
$smoke = Start-Process -FilePath $executable -ArgumentList @('--self-test',('"'+(Join-Path $destination 'validation.json')+'"')) -WindowStyle Hidden -Wait -PassThru
if ($smoke.ExitCode -ne 0) { throw 'Packaged application self-test failed; inspect validation.json.' }
if ($Production) { $report=Get-Content -LiteralPath (Join-Path $destination 'validation.json') -Raw | ConvertFrom-Json; $report.runtime.PSObject.Properties.Remove('assetRoot'); $report | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath (Join-Path $destination 'validation.json') -Encoding utf8 }
if (-not $Production -and -not $CoreResearch) {
& (Join-Path $runtime.FullName 'node.exe') (Join-Path $app.FullName 'research\phase51\observe.mjs') --self-test | Set-Content -LiteralPath (Join-Path $destination 'research-validation.json') -Encoding utf8
if ($LASTEXITCODE -ne 0) { throw 'Packaged offline research-host self-test failed.' }
& (Join-Path $runtime.FullName 'node.exe') (Join-Path $app.FullName 'research\phase52\observe.mjs') --self-test | Set-Content -LiteralPath (Join-Path $destination 'phase52-validation.json') -Encoding utf8
if ($LASTEXITCODE -ne 0) { throw 'Packaged Phase 5.2 offline self-test failed.' }
}
if ($CoreResearch) {
 & (Join-Path $runtime.FullName 'node.exe') (Join-Path $app.FullName 'research\core-dps\observe.mjs') --self-test | Set-Content -LiteralPath (Join-Path $destination 'core-research-validation.json') -Encoding utf8
 if ($LASTEXITCODE -ne 0) { throw 'Packaged current-build core research self-test failed.' }
}
$frida = Get-Content -LiteralPath (Join-Path $projectRoot 'node_modules\frida\package.json') -Raw | ConvertFrom-Json
$trustHash = $null
if ($UpdatePublicKeyFile) { $sha=[Security.Cryptography.SHA256]::Create();try {$trustHash=([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($publicKey.Trim())))).Replace('-','').ToLowerInvariant()} finally {$sha.Dispose()} }
$build = @{version=$version;production=[bool]$Production;coreResearch=[bool]$CoreResearch;productionHooksChanged=$false;updatePublicKeySha256=$trustHash;updaterProtocol=1;platform='win-x64';node=$nodeVersion;frida=$frida.version;builtAt=[DateTime]::UtcNow.ToString('o');executableSha256=(Get-FileHash -LiteralPath $executable -Algorithm SHA256).Hash;nativeBindingSha256=(Get-FileHash -LiteralPath $binding -Algorithm SHA256).Hash}
$build | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $destination 'build-info.json') -Encoding utf8
if (-not $NoArchive) { Compress-Archive -LiteralPath $destination -DestinationPath ($destination+'.zip') -CompressionLevel Optimal }
Write-Output "Portable application: $executable"
if (-not $NoArchive) { Write-Output "ZIP: $destination.zip" }
} finally {foreach($key in $tempBefore.Keys){[Environment]::SetEnvironmentVariable($key,$tempBefore[$key],'Process')}}
