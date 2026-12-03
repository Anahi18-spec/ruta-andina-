@echo off
chcp 65001 >nul
title Ruta Andina - Productor Automatico de Trailer Steam PRO (1080p)
cd /d "%~dp0"
python "%~dp0tools\generar_trailer_steam_pro.py"
echo.
pause
