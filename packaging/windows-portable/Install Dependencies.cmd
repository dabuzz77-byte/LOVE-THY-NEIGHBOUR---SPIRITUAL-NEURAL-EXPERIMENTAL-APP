@echo off
setlocal
pushd "%~dp0"
set "NEURAL_APP_ROOT=%CD%"
set "NEURAL_PYTHON=%CD%\dependencies\python\python.exe"
if not exist "%NEURAL_PYTHON%" (
  echo The archive is incomplete. Extract the entire Neural App folder first.
  pause
  exit /b 1
)
"%NEURAL_PYTHON%" -I "%CD%\Check Portable Dependencies.py"
if errorlevel 1 (
  echo The bundled dependencies failed their import and Java checks.
  pause
  exit /b 1
)
powershell.exe -NoLogo -NoProfile -Command "$ErrorActionPreference='Stop'; $id='{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'; $keys=@(('HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\'+$id),('HKLM:\SOFTWARE\Microsoft\EdgeUpdate\Clients\'+$id),('HKCU:\SOFTWARE\Microsoft\EdgeUpdate\Clients\'+$id)); function HasRuntime { foreach($key in $keys) { $item=Get-ItemProperty -LiteralPath $key -Name pv -ErrorAction SilentlyContinue; $version=[version]'0.0.0.0'; if($item -and [version]::TryParse([string]$item.pv,[ref]$version) -and $version -gt [version]'0.0.0.0'){return $true} }; return $false }; if(HasRuntime){Write-Host 'Microsoft WebView2 is already installed.';exit 0}; $file=Join-Path $env:NEURAL_APP_ROOT 'dependencies\WebView2-x64.exe'; $signature=Get-AuthenticodeSignature -LiteralPath $file; if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'CN=Microsoft Corporation(?:,|$)'){throw 'Bundled WebView2 installer signature could not be verified.'}; $setup=Start-Process -FilePath $file -ArgumentList '/silent','/install' -PassThru; if(-not $setup.WaitForExit(240000)){throw 'WebView2 setup is still running. Wait for it to finish, then run this setup again.'}; if($setup.ExitCode -ne 0 -and -not (HasRuntime)){throw ('WebView2 setup returned exit code '+$setup.ExitCode)}; if(-not (HasRuntime)){throw 'WebView2 has not registered yet. Restart Windows and run this setup again.'}; Write-Host 'Microsoft WebView2 installed successfully.'"
if errorlevel 1 (
  echo Dependency setup needs attention. See the message above.
  pause
  exit /b 1
)
echo.
echo Dependencies are ready. Open Start Neural App.cmd.
pause
popd
