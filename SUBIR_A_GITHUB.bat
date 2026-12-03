@echo off
chcp 65001 >nul
title Ruta Andina - Subir Version Definitiva a GitHub
cd /d "C:\proyectos\ruta-andina"
echo === 1. Verificando estado de Git ===
git remote -v
git add -A
git commit -m "chore: incluir trailers y evidencia final de Ruta Andina" 2>nul
echo.
echo === 2. Subiendo rama main a https://github.com/Anahi18-spec/ruta-andina-.git ===
git push -u origin main
if %errorlevel% neq 0 (
  echo.
  echo [AVISO] Si GitHub rechazo el push porque hay commits remotos nuevos, ejecuta:
  echo   git pull --rebase origin main
  echo   git push -u origin main
  echo Si dice Permission denied 403, asegurate de estar invitado como Collaborator en el repo de Anahi18-spec.
)
echo.
pause
