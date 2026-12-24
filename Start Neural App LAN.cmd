@echo off
setlocal
cd /d "%~dp0"
set "NEURAL_PYTHON=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\pythonw.exe"
set "NEURAL_CONSOLE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%NEURAL_PYTHON%" (
 if not exist "%~dp0launcher\NeuralApp.exe" "%NEURAL_CONSOLE%" "%~dp0tools\build_desktop_launcher.py"
 if exist "%~dp0launcher\NeuralApp.exe" (
  start "" "%~dp0launcher\NeuralApp.exe" "%~dp0desktop.py" --lan
  exit /b
 )
 start "" "%NEURAL_PYTHON%" "%~dp0desktop.py" --lan
 exit /b
)
py -3 "%~dp0desktop.py" --lan
if errorlevel 1 pause
