@echo off
rem ----------------------------------------------------------------------------
rem  Distribuciones de Probabilidad - ejecutar en esta computadora
rem  Doble clic en este archivo: instala Node.js si hace falta, inicia la
rem  aplicacion y abre el navegador. Ver instalar-y-ejecutar.ps1.
rem ----------------------------------------------------------------------------
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar-y-ejecutar.ps1" %*
if errorlevel 1 (
    echo.
    echo  No se pudo completar. Revisa los mensajes de arriba.
    pause
)
endlocal
