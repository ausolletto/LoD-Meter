param([string]$ApplicationDirectory='dist/updater-preview',[string]$TestDirectory='dist/updater-tests',[string]$OutputDirectory='dist/LoD-Meter-Updater-Windows-Test-Kit')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
foreach($name in @('ApplicationDirectory','TestDirectory','OutputDirectory')) { $p=Get-Variable $name -ValueOnly;if(-not [IO.Path]::IsPathRooted($p)){Set-Variable $name (Join-Path $root $p)} }
if(Test-Path -LiteralPath $OutputDirectory){throw 'Use a new test kit output directory'}
New-Item -ItemType Directory -Path $OutputDirectory | Out-Null
Copy-Item -LiteralPath $ApplicationDirectory -Destination (Join-Path $OutputDirectory 'Preview') -Recurse
$validation=Join-Path $OutputDirectory 'Preview/validation.json'
$report=Get-Content -LiteralPath $validation -Raw | ConvertFrom-Json
$report.runtime.PSObject.Properties.Remove('assetRoot')
$report | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath $validation -Encoding utf8
Copy-Item -LiteralPath (Join-Path $TestDirectory 'Updater.WindowsTests.exe') -Destination $OutputDirectory
Copy-Item -LiteralPath (Join-Path $TestDirectory 'sandbox/results.json') -Destination (Join-Path $OutputDirectory 'local-test-results.json')
Copy-Item -LiteralPath (Join-Path $root 'docs/UPDATER.md'),(Join-Path $root 'docs/UPDATER_BASELINE.md') -Destination $OutputDirectory
@'
$ErrorActionPreference='Stop'
$sandbox=Join-Path $env:TEMP ('lu-kit-'+[guid]::NewGuid().ToString('N').Substring(0,8))
& (Join-Path $PSScriptRoot 'Updater.WindowsTests.exe') $sandbox (Join-Path $PSScriptRoot 'Preview')
if($LASTEXITCODE -ne 0){throw 'Updater tests failed'}
Write-Output "Synthetic test results: $sandbox\results.json"
'@ | Set-Content -LiteralPath (Join-Path $OutputDirectory 'Run-Windows-Tests.ps1') -Encoding utf8
@'
LoD Meter updater TEST KIT — not an approved release or installer.
Run Run-Windows-Tests.ps1 to exercise upgrades, rollback and corrupt/interrupted
packages in a fresh temporary synthetic installation. No game attachment occurs.
Preview/LoD Meter.exe retains the real Windows application and bundled runtime.
It has no production trust key; managed updates fail closed until commissioning.
Do not copy this preview onto your installed meter or change your G: shortcut.
See UPDATER.md for the reviewed release and one-time installation procedure.
'@ | Set-Content -LiteralPath (Join-Path $OutputDirectory 'README.txt') -Encoding utf8
Compress-Archive -LiteralPath $OutputDirectory -DestinationPath ($OutputDirectory+'.zip') -CompressionLevel Optimal
Get-FileHash -LiteralPath ($OutputDirectory+'.zip') -Algorithm SHA256 | Select-Object Hash
