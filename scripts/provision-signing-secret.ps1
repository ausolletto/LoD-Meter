param([Parameter(Mandatory=$true)][string]$EncryptedKeyFile)
# Owner-run commissioning only. Never called by app, updater, tests or CI.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Security
$encrypted=[IO.File]::ReadAllBytes([IO.Path]::GetFullPath($EncryptedKeyFile))
$bytes=[Security.Cryptography.ProtectedData]::Unprotect($encrypted,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
$process=$null
try {
 $start=New-Object Diagnostics.ProcessStartInfo
 $start.FileName=(Get-Command gh -ErrorAction Stop).Source
 $start.Arguments='secret set LOD_RELEASE_SIGNING_KEY --repo ausolletto/LoD-Meter --env release-signing'
 $start.UseShellExecute=$false;$start.CreateNoWindow=$true;$start.WindowStyle=[Diagnostics.ProcessWindowStyle]::Hidden
 $start.RedirectStandardInput=$true;$start.RedirectStandardOutput=$true;$start.RedirectStandardError=$true
 $process=New-Object Diagnostics.Process;$process.StartInfo=$start
 if(-not $process.Start()){throw 'GitHub secret provisioning could not start'}
 $process.StandardInput.Write([Text.Encoding]::UTF8.GetString($bytes));$process.StandardInput.Close()
 $output=$process.StandardOutput.ReadToEnd();$errorOutput=$process.StandardError.ReadToEnd();$process.WaitForExit()
 if($process.ExitCode -ne 0){throw 'GitHub secret provisioning failed. Check gh authentication and environment permissions.'}
 Write-Output 'Signing secret provisioned to release-signing; no private key was printed.'
} finally {[Array]::Clear($bytes,0,$bytes.Length);if($process){$process.Dispose()}}
