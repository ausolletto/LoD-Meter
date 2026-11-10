param([string]$OutputDirectory,[string]$ApplicationDirectory)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
if (-not $OutputDirectory) { $OutputDirectory=Join-Path $root ('dist\updater-tests-'+[guid]::NewGuid().ToString('N')) }
if (Test-Path -LiteralPath $OutputDirectory) { throw 'Choose a new test output directory' }
New-Item -ItemType Directory -Path $OutputDirectory | Out-Null
$output=[IO.Path]::GetFullPath($OutputDirectory)
$csc=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$sources=@('UpdateCore.cs','Distribution.cs','WindowsTests.cs') | ForEach-Object {Join-Path $root ('Desktop\Updater\'+$_)}
& $csc /nologo /target:exe /platform:x64 /optimize+ /codepage:65001 ("/out:"+(Join-Path $output 'Updater.WindowsTests.exe')) /reference:System.dll /reference:System.Core.dll /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll /reference:System.Management.dll /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll @sources
if ($LASTEXITCODE -ne 0) { throw 'Updater test compilation failed' }
$sandbox=Join-Path ([IO.Path]::GetTempPath()) ('lu-'+[guid]::NewGuid().ToString('N').Substring(0,8))
$testArgs=@($sandbox);if($ApplicationDirectory){$testArgs+=[IO.Path]::GetFullPath($ApplicationDirectory)}
& (Join-Path $output 'Updater.WindowsTests.exe') @testArgs
if ($LASTEXITCODE -ne 0) { throw 'Windows updater tests failed' }
New-Item -ItemType Directory -Path (Join-Path $output 'sandbox') | Out-Null
Copy-Item -LiteralPath (Join-Path $sandbox 'results.json') -Destination (Join-Path $output 'sandbox/results.json')
Write-Output "Windows updater test results: $output"
