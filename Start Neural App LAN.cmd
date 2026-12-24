@echo off
setlocal
cd /d "%~dp0"
set "NEURAL_PYTHON=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\pythonw.exe"
if exist "%NEURAL_PYTHON%" (
 "%NEURAL_PYTHON%" "%~dp0desktop.py" --lan
 exit /b
)
py -3.12 "%~dp0desktop.py" --lan
if errorlevel 1 pause
