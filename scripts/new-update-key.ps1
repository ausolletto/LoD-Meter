param([Parameter(Mandatory=$true)][string]$OutputDirectory)
$ErrorActionPreference='Stop'
$root=[IO.Path]::GetFullPath((Split-Path $PSScriptRoot -Parent)).TrimEnd('\')+'\'
$dest=[IO.Path]::GetFullPath($OutputDirectory).TrimEnd('\')
if ($dest.StartsWith($root,[StringComparison]::OrdinalIgnoreCase) -or (Test-Path -LiteralPath $dest)) {throw 'Use a NEW private directory outside the repository'}
New-Item -ItemType Directory -Path $dest | Out-Null
Add-Type -AssemblyName System.Security
$rsa=New-Object Security.Cryptography.RSACryptoServiceProvider(3072)
$rsa.PersistKeyInCsp=$false
try {
 [IO.File]::WriteAllText((Join-Path $dest 'update-public-key.xml'),$rsa.ToXmlString($false),(New-Object Text.UTF8Encoding($false)))
 $bytes=[Text.Encoding]::UTF8.GetBytes($rsa.ToXmlString($true))
 $encrypted=[Security.Cryptography.ProtectedData]::Protect($bytes,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
 [IO.File]::WriteAllBytes((Join-Path $dest 'signing-key.dpapi'),$encrypted)
 [Array]::Clear($bytes,0,$bytes.Length)
} finally {$rsa.Dispose()}
Write-Output 'Generated public trust and a DPAPI-encrypted private key. The private key was not printed. Back it up securely before commissioning releases.'
