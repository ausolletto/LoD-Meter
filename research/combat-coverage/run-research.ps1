param(
 [ValidateSet('Prepare','Attach')][string]$Mode='Prepare',
 [Parameter(Mandatory=$true)][string]$GameRoot,
 [Parameter(Mandatory=$true)][string]$OutputDirectory,
 [Parameter(Mandatory=$true)][string]$TempDirectory,
 [Parameter(Mandatory=$true)][guid]$Session,
 [int]$MinFreeMiB=2048,[int]$MaxSessionMiB=512,[int]$MaxTempMiB=128
)
$ErrorActionPreference='Stop'
foreach($path in @($OutputDirectory,$TempDirectory)){if([IO.Path]::GetPathRoot([IO.Path]::GetFullPath($path)) -ne 'G:\'){throw 'Combat research requires explicit G: output and temp paths.'}}
# This launcher is copied to the portable package root. It changes only its
# own process environment and the child Node process, never Windows settings.
$node=Join-Path $PSScriptRoot 'runtime\node.exe'
$hostFile=Join-Path $PSScriptRoot 'app\research\combat-coverage\observe.mjs'
if(-not (Test-Path -LiteralPath $node) -or -not (Test-Path -LiteralPath $hostFile)){throw 'Run the launcher from the extracted research package.'}
if($env:NODE_OPTIONS){throw 'Unreviewed NODE_OPTIONS is set; use a shell without Node option overrides.'}
$names=@('TEMP','TMP','TMPDIR','NODE_DISABLE_COMPILE_CACHE','NODE_COMPILE_CACHE','NODE_V8_COVERAGE')
$previous=@{};foreach($name in $names){$previous[$name]=[Environment]::GetEnvironmentVariable($name,'Process')}
try {
 $taskTemp=[IO.Path]::GetFullPath($TempDirectory)
 # Windows process inspection may create its temp directory. Preparation must
 # therefore use separate scratch space, never consume the proposed session.
 $processTemp=$taskTemp
 if($Mode -eq 'Prepare'){$processTemp=Join-Path (Split-Path $taskTemp -Parent) ('preflight-'+[guid]::NewGuid().ToString());New-Item -ItemType Directory -Path $processTemp | Out-Null}
 $env:TEMP=$processTemp;$env:TMP=$processTemp;$env:TMPDIR=$processTemp;$env:NODE_DISABLE_COMPILE_CACHE='1'
 [Environment]::SetEnvironmentVariable('NODE_COMPILE_CACHE',$null,'Process');[Environment]::SetEnvironmentVariable('NODE_V8_COVERAGE',$null,'Process')
 $arguments=@('--game-root',$GameRoot,'--output',$OutputDirectory,'--temp-dir',$taskTemp,'--session',$Session.ToString(),'--seconds','60','--max-events','150000','--min-free-mib',$MinFreeMiB,'--max-session-mib',$MaxSessionMiB,'--max-temp-mib',$MaxTempMiB)
 if($Mode -eq 'Attach'){$arguments+=@('--attach','--acknowledge-research-only')}else{$arguments+=@('--prepare','--check-process')}
 & $node $hostFile @arguments
 if($LASTEXITCODE -ne 0){throw ('Research '+$Mode+' did not pass; no automatic retry. Exit '+$LASTEXITCODE)}
} finally {foreach($name in $names){[Environment]::SetEnvironmentVariable($name,$previous[$name],'Process')}}
