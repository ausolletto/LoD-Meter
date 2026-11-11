param([string]$OutputDirectory)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
if(-not $OutputDirectory){$OutputDirectory=Join-Path $root ('dist\signing-test-'+[guid]::NewGuid().ToString('N'))}
if(Test-Path -LiteralPath $OutputDirectory){throw 'Use a new signing-test output directory'}
if($env:LOD_RELEASE_SIGNING_KEY){throw 'Signing test refuses to run with a production signing key in the environment'}
New-Item -ItemType Directory -Path $OutputDirectory | Out-Null
$output=[IO.Path]::GetFullPath($OutputDirectory)
$rsa=New-Object Security.Cryptography.RSACryptoServiceProvider(3072)
$rsa.PersistKeyInCsp=$false
try {
 $public=Join-Path $output 'ephemeral-test-public.xml'
 [IO.File]::WriteAllText($public,$rsa.ToXmlString($false),(New-Object Text.UTF8Encoding($false)))
 & (Join-Path $root 'Desktop/build-desktop.ps1') -OutputDirectory (Join-Path $output 'app') -Version '9.0.0-beta.1' -UpdatePublicKeyFile $public -Production -NoArchive
 $env:LOD_RELEASE_SIGNING_KEY=$rsa.ToXmlString($true)
 & (Join-Path $PSScriptRoot 'package-update.ps1') -ApplicationDirectory (Join-Path $output 'app') -OutputDirectory (Join-Path $output 'signed') -Version '9.0.0-beta.1' -Channel beta -SourceCommit ('b'*40) -PublicKeyFile $public
 $csc=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
 & $csc /nologo /target:exe /platform:x64 /optimize+ ("/out:"+(Join-Path $output 'VerifySignedPackage.exe')) /reference:System.dll /reference:System.Core.dll /reference:System.Web.Extensions.dll /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll (Join-Path $root 'Desktop/Updater/UpdateCore.cs') (Join-Path $root 'Desktop/Updater/VerifySignedPackage.cs')
 if($LASTEXITCODE -ne 0){throw 'Signing validation compilation failed'}
 & (Join-Path $output 'VerifySignedPackage.exe') $public (Join-Path $output 'signed/payload.zip')
 if($LASTEXITCODE -ne 0){throw 'Signed packaging round-trip failed'}
} finally {Remove-Item Env:LOD_RELEASE_SIGNING_KEY -ErrorAction SilentlyContinue;$rsa.Dispose()}
