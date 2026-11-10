@echo off
setlocal
cd /d "%~dp0"
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" (
  echo Windows C sharp compiler was not found.
  pause
  exit /b 1
)
"%CSC%" /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /out:"LoD_Meter.exe" /reference:System.dll /reference:System.Core.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll /reference:System.Net.Http.dll /reference:System.Web.Extensions.dll "LoDMeter.cs" "PortableRuntime.cs" "ReferenceReports.cs" "FarmingReports.cs" > "build.log" 2>&1
if errorlevel 1 (
  type "build.log"
  pause
  exit /b 1
)
start "" "LoD_Meter.exe"
