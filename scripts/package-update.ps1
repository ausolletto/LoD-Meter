param([Parameter(Mandatory=$true)][string]$ApplicationDirectory,[Parameter(Mandatory=$true)][string]$OutputDirectory,[Parameter(Mandatory=$true)][string]$Version,[ValidateSet('stable','beta')][string]$Channel,[Parameter(Mandatory=$true)][string]$SourceCommit,[Parameter(Mandatory=$true)][string]$PublicKeyFile)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
if ($Version -notmatch '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(-beta\.(0|[1-9][0-9]*))?$' -or (($Version.Contains('-beta.')) -ne ($Channel -eq 'beta'))) { throw 'Version/channel mismatch' }
if ($SourceCommit -notmatch '^[0-9a-f]{40}$') { throw 'Source commit must be exact' }
if (Test-Path -LiteralPath $OutputDirectory) { throw 'Output must be a new directory' }
if (-not $env:LOD_RELEASE_SIGNING_KEY) { throw 'Signing key is unavailable; unsigned packages are never published' }
$app=[IO.Path]::GetFullPath($ApplicationDirectory).TrimEnd('\')
if ((Get-Item -LiteralPath $app).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Application directory may not be linked' }
$info=Get-Content -LiteralPath (Join-Path $app 'build-info.json') -Raw | ConvertFrom-Json
$publicText=(Get-Content -LiteralPath $PublicKeyFile -Raw).Trim()
$sha=[Security.Cryptography.SHA256]::Create();try {$trustHash=([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($publicText)))).Replace('-','').ToLowerInvariant()} finally {$sha.Dispose()}
if ($info.version -ne $Version -or $info.production -ne $true -or $info.updatePublicKeySha256 -ne $trustHash -or $info.updaterProtocol -ne 1) { throw 'Only a tested production build with matching public trust/version can be signed' }
if (Test-Path -LiteralPath (Join-Path $app 'app/research')) { throw 'Standalone research capture must not be shipped in production' }
$files=@(Get-ChildItem -LiteralPath $app -Recurse -File | Sort-Object FullName | ForEach-Object {
 if ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Linked files cannot be packaged' }
 @{path=$_.FullName.Substring($app.Length+1).Replace('\','/');size=$_.Length;sha256=(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()}
})
New-Item -ItemType Directory -Path $OutputDirectory | Out-Null
$zip=Join-Path $OutputDirectory 'payload.zip'
$archive=[IO.Compression.ZipFile]::Open($zip,[IO.Compression.ZipArchiveMode]::Create)
try {foreach($file in $files){[IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,(Join-Path $app $file.path),$file.path,[IO.Compression.CompressionLevel]::Optimal) | Out-Null}} finally {$archive.Dispose()}
$manifest=@{schema=1;protocol=1;version=$Version;channel=$Channel;sourceCommit=$SourceCommit;size=(Get-Item -LiteralPath $zip).Length;sha256=(Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLowerInvariant();files=$files}
$bytes=(New-Object Text.UTF8Encoding($false)).GetBytes(($manifest | ConvertTo-Json -Depth 6 -Compress))
$rsa=New-Object Security.Cryptography.RSACryptoServiceProvider
$rsa.PersistKeyInCsp=$false
try {
 try {$rsa.FromXmlString($env:LOD_RELEASE_SIGNING_KEY)} catch {throw 'Signing key could not be loaded'}
 if ($rsa.PublicOnly -or $rsa.KeySize -lt 3072) { throw 'RSA signing key must have at least 3072 bits' }
 $public=New-Object Security.Cryptography.RSACryptoServiceProvider
 $public.PersistKeyInCsp=$false
 $public.FromXmlString((Get-Content -LiteralPath $PublicKeyFile -Raw))
 if ($public.PublicOnly -ne $true -or $public.ToXmlString($false) -ne $rsa.ToXmlString($false)) { throw 'Signing key differs from pinned public trust' }
 $sig=$rsa.SignData($bytes,[Security.Cryptography.CryptoConfig]::MapNameToOID('SHA256'))
 if (-not $public.VerifyData($bytes,[Security.Cryptography.CryptoConfig]::MapNameToOID('SHA256'),$sig)) {throw 'Signature self-check failed'}
 [IO.File]::WriteAllBytes((Join-Path $OutputDirectory 'update.json'),$bytes)
 [IO.File]::WriteAllBytes((Join-Path $OutputDirectory 'update.sig'),$sig)
 [IO.File]::WriteAllBytes(($zip+'.json'),$bytes)
 [IO.File]::WriteAllBytes(($zip+'.sig'),$sig)
 Copy-Item -LiteralPath (Join-Path $app 'LoD Meter Updater.exe') -Destination (Join-Path $OutputDirectory 'LoD Meter Setup.exe')
 Copy-Item -LiteralPath (Join-Path $app 'LoD Meter.exe.config') -Destination (Join-Path $OutputDirectory 'LoD Meter Setup.exe.config')
} finally {$rsa.Dispose();if($public){$public.Dispose()}}
Copy-Item -LiteralPath (Join-Path (Split-Path $PSScriptRoot -Parent) 'docs/UPDATER.md') -Destination $OutputDirectory
Write-Output 'Signed update assets prepared. No release was published.'
