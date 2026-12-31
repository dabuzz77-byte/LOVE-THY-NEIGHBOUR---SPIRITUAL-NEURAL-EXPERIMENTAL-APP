@echo off
setlocal
pushd "%~dp0"
set "NEURAL_PYTHON=%CD%\dependencies\python\pythonw.exe"
set "PYTHONHOME=%CD%\dependencies\python"
set "PYTHONPATH="
set "JAVA_HOME=%CD%\dependencies\java"
set "PATH=%JAVA_HOME%\bin;%PATH%"
if not exist "%NEURAL_PYTHON%" (
  echo Extract the entire Neural App folder, then run Install Dependencies.cmd.
  pause
  exit /b 1
)
start "" "%NEURAL_PYTHON%" "%CD%\desktop.py"
popd
