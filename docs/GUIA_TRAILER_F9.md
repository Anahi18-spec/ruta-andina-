# Guía de Captura Cinemática (F9) y Ensamblado de Tráiler · Ruta Andina

## 1. Requisitos
- Servidor local activo: `npm start` (`http://127.0.0.1:5173`).
- Python 3.11+ disponible en `PATH`.
- FFmpeg instalado en `PATH` (`winget install Gyan.FFmpeg`).

Verificación rápida del entorno de ensamblado:

```powershell
python docs/rescate_greenfield/trailer_assembler.py --check
```

Salida esperada:

```text
[CHECK OK] root=C:\proyectos\ruta-andina exports=C:\proyectos\ruta-andina\exports ffmpeg=...
```

## 2. Flujo de Cámara Tráiler (`F9`)
1. Inicia una partida en modo `GAMEPLAY` (desde cualquiera de las 3 ranuras `SLOT_1/2/3`).
2. Pulsa `F9` para activar el **Modo Tráiler**:
   - Activa `body[data-modo-trailer="true"]`.
   - Oculta limpiamente el HUD principal, walkie-talkie, radar circular, radio AM, avisos de eventos, notificaciones y aviso de puntero.
   - Inicia automáticamente una cámara orbital cinematográfica alrededor del vehículo.
3. Controles de cámara libre dentro del Modo Tráiler (`src/interfaz.js` -> `crearControladorCamaraTrailer`):
   - `I` / `K` o `↑` / `↓`: avanzar / retroceder.
   - `J` / `L` o `←` / `→`: desplazamiento lateral izquierdo / derecho.
   - `E` / `Q`: subir / bajar altura de cámara (mínimo `0.8 m`).
   - Movimiento de ratón: rotación libre (`yaw` / `pitch`).
   - Rueda del ratón: acercar / alejar radio orbital (`5.5 m` a `32 m`).
4. Pulsa `F9` nuevamente (o `ESC`) para desactivar el Modo Tráiler y restaurar el HUD de `GAMEPLAY`.

## 3. Manifiesto de Clips (`exports/trailer_manifest.json`)
Guarda tus capturas en `exports/clips/` (por ejemplo con OBS Studio a 60 FPS en 1920x1080) y crea `exports/trailer_manifest.json`:

```json
{
  "clips": [
    { "file": "clips/01_orbita_valle.mp4", "label": "Orbita F9 Valle del Condor" },
    { "file": "clips/02_puente_abismo.mp4", "label": "Camara libre Puente del Abismo" },
    { "file": "clips/03_ticlio_soroche.mp4", "label": "Subida Nevado Huascaran" }
  ],
  "music_track": "audio/tema_andino_trailer.mp3"
}
```

- Las rutas relativas en `clips[].file` y `music_track` se resuelven automáticamente respecto al directorio del manifiesto, `exports/` y la raíz del proyecto.
- Si `music_track` se deja vacío (`""`), el ensamblador genera vídeo limpio sin pista de audio adicional.

## 4. Ensamblado con FFmpeg (`docs/rescate_greenfield/trailer_assembler.py`)
Simulación previa sin renderizar:

```powershell
python docs/rescate_greenfield/trailer_assembler.py --dry-run
```

Renderizado final en ambos formatos:

```powershell
python docs/rescate_greenfield/trailer_assembler.py
```

Salidas generadas en `exports/`:
- `exports/trailer_steam_16x9.mp4` (`1920x1080 @ 60 FPS`, `libx264`, `yuv420p`, `crf 18`).
- `exports/trailer_redes_9x16.mp4` (`1080x1920 @ 60 FPS`, recorte vertical centrado para Shorts/Reels/TikTok).

Opciones avanzadas:
- `--manifest <ruta>`: usar un manifiesto alternativo.
- `--output-dir <carpeta>`: escribir los MP4 finales en otra carpeta.
- `--dry-run`: imprimir los comandos exactos de FFmpeg sin ejecutarlos.
- `--check`: verificar rutas del proyecto y presencia de FFmpeg.

## 5. Puerta de Calidad QA
Antes de cerrar cualquier entrega de tráiler o build:

```powershell
npm test
npm run qa:browser
```

Comprueba `exports/qa_browser_report.json` (`pageErrorCount: 0`, `consoleErrorCount: 0`, `modoTrailerVerificado: true`) e inspecciona visualmente `exports/qa_last_frame.png`.
