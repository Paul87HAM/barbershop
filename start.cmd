@echo off
rem Double-click to run Hartley Barbers locally. Uses the bundled Node in .node\ if Node is not installed.
cd /d "%~dp0"
set "NODE=node"
if exist "%~dp0.node\node.exe" (
  set "NODE=%~dp0.node\node.exe"
  set "PATH=%~dp0.node;%PATH%"
)
if not exist "node_modules\vite\package.json" (
  echo Installing dependencies...
  call npm.cmd install --no-audit --no-fund
)
echo Starting Hartley Barbers at http://localhost:5176
"%NODE%" node_modules\vite\bin\vite.js --port 5176 --open
pause
