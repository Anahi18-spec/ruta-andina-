# Ruta Andina — Edición Definitiva (WebGL2 / Three.js)

![Ruta Andina Header](assets/ui/steam/steam_header_capsule.png)

Videojuego 3D de conducción y simulación logística ambientado en las carreteras extremas de los Andes peruanos, desarrollado íntegramente en **JavaScript ES6 modular nativo** y **Three.js 0.180.0 (WebGL2)** bajo una estética retro **GoldSrc (1998)** (`MeshLambertMaterial` con `flatShading: true` y texturas `NearestFilter` sin *mipmaps*).

> **Curso:** Computación Gráfica y Visual · Sección `21529` · Universidad Privada del Norte (UPN – Lima Centro)  
> **Docente:** Giancarlo Daniel Calderón Pereda · Evaluación Final 2026-2

---

## Captura en Ejecución Real (Chromium WebGL2)

![Gameplay Ruta Andina](exports/qa_last_frame.png)

---

## Características Principales

- **12 Biomas Únicos (`1,040 m` – `1,400 m`):** Trazados con splines Hermite cúbicos (`src/diseno_mapas_unicos.js`), pendientes reales, baches físicos, precipicios con animitas, puentes nivelados, 1–2 rutas secretas por bioma y cordillera con validador matemático anti-clipping.
- **Modo Cabina en Primera Persona (`[C]`):** Interior 3D `cabina_primera_persona.glb` estilo *Andean Truck Simulator* con volante animado (`volante_pivote`), palanca, colgante andino reactivo a la inercia y lluvia/polvo en el parabrisas.
- **Físicas Andinas Reales (`src/fisica_andina.js`):** *Slip angle* y derrape por superficie (asfalto, lluvia, lodo, huaico `0.35`, hielo `0.32`), **frenos térmicos** con pérdida de eficacia (*fade*) y **freno de motor (`[B]`)**, y **soroche** por altitud sobre los `4,000 msnm`.
- **4 Eventos Dinámicos 3D Sincronizados:** Sismo andino (sacudida + polvo + rocas cayendo tras alerta de `2.0 s`), Huaico (lodo 3D con empuje lateral), Paro Comunal (barricada real + desvío señalizado) y Cruce de Alpacas 3D (`alpaca_andina.glb` *SkinnedMesh*).
- **Radio Andina AM Real (`[T]` / `[M]`):** 4 emisoras musicales `.wav` en bucle (**940 AM Sierra Viva**, **1020 AM Chicha Power**, **1180 AM Cumbre Rock** y **1420 AM Frecuencia Abismo**) con *ducking* automático al hablar Don Rogelio.
- **Progresión Completa y 5 Modos Jugables:** 3 ranuras de guardado persistentes con opción integrada de **borrar archivo / reiniciar desde cero**, Hub 3D evolutivo (*De Choza a Mansión*, niveles 1–4), 4 vehículos `.glb`, 5 mejoras de taller, 12 logros Steam, **Modo Historia**, **Turno Infinito**, **Carrera vs 3 IA**, **Pantalla Dividida (2P)** y **Salas P2P**.
- **Calidad Verificada:** **19 módulos ES6** (`0` comentarios residuales, `0` materiales PBR), **29 modelos `.glb`**, **31 texturas `.png`**, **122 sprites UI**, **16 pistas `.wav`**, **40/40 pruebas unitarias** y **QA automatizado en Chromium**.

---

## Los 12 Biomas de la Cordillera

| # | Bioma | Longitud | Clima / Reto Principal |
| :-: | :--- | :---: | :--- |
| 01 | **Valle del Cóndor** | `1,040 m` | Soleado · Curvas en `S`, puente colgante y *Trocha de las Chacras* |
| 02 | **Puente del Abismo** | `1,140 m` | Ventoso · Horquillas de acantilado y ráfagas laterales visibles |
| 03 | **Nevado Huascarán** | `1,220 m` | Helado · Hielo negro, quitanieves y soroche (`4,680 msnm`) |
| 04 | **Cañón de los Faroles** | `1,180 m` | Nocturno · Faroles cálidos, tráfico contrario y *Galería Nocturna* |
| 05 | **Ceja de Selva** | `1,240 m` | Lluvia · Descenso térmico, charcos de aquaplaning y lodo |
| 06 | **Dunas Costeras** | `1,160 m` | Dakar · Rampas de salto y 2 atajos rápidos en arena |
| 07 | **Mina Subterránea** | `1,200 m` | Caverna · Socavones iluminados con antorchas y vagonetas |
| 08 | **Pueblo en Fiesta** | `1,120 m` | Festivo · Arcos de aguayo, comparsas y *Callejón del Mercado* |
| 09 | **Ruta del Tren** | `1,280 m` | Industrial · Cruces ferroviarios con barreras y trenes en movimiento |
| 10 | **Cumbre Volcánica** | `1,340 m` | Volcánico · Ceniza, grietas de lava y rocas incandescentes |
| 11 | **Abra de Ticlio** | `1,380 m` | Extremo · 6 horquillas encadenadas a `4,818 msnm` y neblina espesa |
| 12 | **Espejo del Titicaca** | `1,400 m` | Maestro · Calzada de piedra sobre el lago bajo tormenta eléctrica |

---

## Ejecución Local y Pruebas

### Prerrequisitos
- **Node.js v20+** (probado en `v24.17.0`).
- Navegador de escritorio con **WebGL2** (Chrome, Edge, Brave u Opera).

### Iniciar el Juego
```bash
npm run dev
```
Abrir en el navegador:
- **Inicio normal:** `http://127.0.0.1:5173/`
- **Empezar completamente desde cero (borra el progreso del navegador):** `http://127.0.0.1:5173/?reset=1`  
  *(También puedes usar los botones **Borrar archivo** o **Reiniciar todo desde cero** dentro del menú inicial de 3 ranuras).*

### Pruebas Automatizadas y QA en Navegador
```bash
npm test
npm run qa:browser
```
- `npm test` ejecuta las **40 pruebas unitarias** (físicas, economía, colisiones OBB, FSM, GoldSrc, 0 comentarios, GLB, eventos 3D y cabina primera persona).
- `npm run qa:browser` lanza Chromium real con Playwright, recorre el flujo completo y guarda `exports/qa_browser_report.json` y `exports/qa_last_frame.png`.

### Generar el Tráiler Oficial de Steam (1080p 16:9 y 9:16)
Ejecutar en Windows `GENERAR_TRAILER_STEAM_PRO.bat` o:
```bash
python tools/generar_trailer_steam_pro.py
```
Genera automáticamente `exports/TRAILER_STEAM_OFICIAL_16x9_1080p.mp4` y `exports/TRAILER_REDES_9x16_VERTICAL.mp4` con 6 tomas reales WebGL2, voz neuronal en español peruano (`es-PE-AlexNeural`), música rock andino y efectos de sonido.

---

## Controles

| Tecla | Acción |
| :--- | :--- |
| `W` `A` `S` `D` / Flechas | Conducir, frenar y retroceder |
| `Espacio` | Freno de mano / derrape |
| `B` | Freno de motor (etapas `0–3` para enfriar frenos en bajadas) |
| `Shift` | Turbo / Nitro |
| `E` | Entregar suministros (detenido dentro de la bahía) |
| `H` | Bocina andina (despeja fauna y peatones) |
| `C` | Cambiar cámara (`Dinámica` → `Carga` → `Panorámica` → **`Cabina 1.ª Persona`**) |
| `T` / `M` | Cambiar emisora de Radio AM / silenciar radio |
| `F1` / `F3` / `F9` | Mostrar controles / visor OBB 85 % / cámara libre tráiler sin HUD |
| `R` / `Esc` | Reiniciar ruta / Menú de pausa |

---

## Estructura del Repositorio

```text
ruta-andina/
├── index.html                  Orquestador WebGL2, importmap y bucle principal
├── server.js                   Servidor HTTP ESM local seguro (puerto 5173)
├── favicon.svg                 Icono GoldSrc (0 errores 404)
├── src/                        19 módulos ES6 nativos (0 comentarios JS)
│   ├── fsm.js · estados_juego.js · guardado.js · cinematica.js
│   ├── escenario.js · diseno_mapas_unicos.js · escenario_helper_v3.js · escena_intro_maestra.js
│   ├── vehiculo.js · fisica_andina.js · colisiones.js · animacion_rig.js
│   ├── partida.js · quimica_eventos.js · radio_chicha.js · interfaz.js
│   └── goldsrc.js · catalogo_assets.js · mapas_modulares.js
├── assets/                     29 .glb, 31 texturas .png, 122 sprites UI, 16 .wav y 2 mapas .json
├── tests/verificar.test.js     Suite de 40 pruebas unitarias automatizadas
├── tools/                      QA en Chromium (Playwright) y productor automático de tráiler Steam
├── docs/
│   ├── entrega_final/          Informe_Final_Ruta_Andina_V2.docx y Presentacion_Ruta_Andina_5_Expositores.pptx
│   ├── GUIA_TRAILER_F9.md      Guía de captura cinematográfica F9
│   └── rescate_greenfield/     Módulos de referencia y ensamblador de video
└── exports/                    Evidencias QA (qa_last_frame.png, qa_browser_report.json) y tráilers
```

---

## Equipo de Desarrollo (UPN · Sección 21529)

| Integrante | Código | Rol Principal |
| :--- | :---: | :--- |
| **Karely Anahi Chamorro Silva** | `N00417840` | GDD, reglas de negocio, economía en soles, logros, narrativa y gestión del repositorio |
| **Josué Daniel Rázuri Paredes** | `N00421512` | Arquitectura ES6, FSM, política visual GoldSrc (1998), pipeline de assets 3D/audio y QA |
| **Leonardo David Galvez Gil** | `N00393057` | Escenarios 3D, 12 biomas Hermite, iluminación, climas, eventos 3D e intro cinematográfica |
| **Leonardo Favio Avalos Fuentes** | `N00244644` | Colisiones OBB al 85 %, físicas andinas, simulación vehicular, rigging y Cabina 1.ª Persona |
| **Kevin Miguel Restan Isasis** | `N00435514` | Interfaz HUD minimalista, notificaciones anti-spam, Radio AM, accesibilidad y pruebas |
