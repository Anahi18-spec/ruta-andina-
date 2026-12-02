# PLAN DE REFACTORIZACION DEFINITIVO · RUTA ANDINA (ESTILO GOLDSRC + RESCATE MECANICO)

## Reglas Inquebrantables de Ingenieria
1. **JavaScript ES6 Modular Nativo (.js):** Prohibido TypeScript, bundlers externos o cambiar el arranque de `server.js` e `index.html`.
2. **Cero Comentarios:** Ningun archivo `.js`, `.mjs` o bloque `<script type="module">` de `index.html` puede contener comentarios `//` ni `/* */` (validado automaticamente por `tests/verificar.test.js`).
3. **Preservacion Quirurgica:** PROHIBIDO reescribir desde cero los 5 modulos base (`src/escenario.js`, `src/vehiculo.js`, `src/colisiones.js`, `src/partida.js`, `src/interfaz.js`). Toda nueva capacidad se construye en modulos ES6 limpios y se conecta quirurgicamente manteniendo 100% de compatibilidad con `npm test`.
4. **Estandar Estetico GoldSrc (1998):** Todas las texturas pasan por `GoldSrcMaterialFactory.GoldSrcTexturePolicy` (`THREE.NearestFilter` en `minFilter` y `magFilter`, `generateMipmaps = false`). Mallas con `flatShading = true` usando `MeshLambertMaterial` o `MeshBasicMaterial` (prohibidos `normalMap`, `roughnessMap` y materiales PBR pesados).
5. **Puerta de Calidad Obligatoria por Bloque:** Todo bloque debe aprobar los tres comandos antes de cerrarse:
   - `node --check` sobre archivos tocados
   - `npm test` (`node --test tests/verificar.test.js`)
   - `npm run qa:browser` (`0` errores reales en Chromium WebGL)

## Modulos de la Nueva Arquitectura
- **Modulo 1 — Mapas Modulares (`src/mapas_modulares.js` + `assets/maps/*.json`):** Tilesets 3D dirigidos por JSON (nodos, posiciones, rotaciones, pasillos, puentes, tuneles, estaciones, zonas de mantenimiento), colisiones OBB asincronas y triggers de eventos sin geometria copiada y pegada.
- **Modulo 2 — Pipeline de Animacion y Rigging (`src/animacion_rig.js`):** Normalizacion de matrices locales al importar GLTF/GLB, `SkinnedMesh` con esqueletos jerarquicos y `PivotSocketRegistry` estandarizado para personaje, sombrero, accesorios y carga sin clipping.
- **Modulo 3 — Maquina de Estados, Guardado 3 Ranuras y Cinematica (`src/fsm.js`, `src/cinematica.js`, `src/guardado.js`, `src/estados_juego.js`):** Ciclo global `INITIAL_MENU` (3 ranuras `SLOT_1/2/3`) -> `INTRO_CINEMATIC` (27 s en `CatmullRomCurve3`, saltable con Espacio) -> `LOADING_SCREEN` (barrera asincrona real) -> `GAMEPLAY`, con limpieza total de memoria (`dispose`) y desmontaje del DOM en cada transicion.
- **Modulo 4 — Estetica GoldSrc (`src/goldsrc.js`):** `GoldSrcMaterialFactory` y `aplicarPoliticaEscena(grupo3D)` aplicados a toda la escena, mapas modulares, vehiculos y modelos importados.

## Sistemas Rescatados de `chicha-overdrive-greenfield` (en `docs/rescate_greenfield/`)
- `ThermalBrakeSystem.js`: Fatiga termica de frenos en bajadas + freno de motor.
- `AltitudeHypoxia.js`: Perdida de potencia por soroche sobre 4,000 msnm.
- `CargoChemistry.js`: Reacciones fisicas/quimicas de carga con lluvia, golpes o calor.
- `DynamicEventsEngine.js`: Huaicos, sismos con vibracion de camara, paros y cruces de alpacas.
- `RadioCumbreAM.js` y `ParanormalRadio.js`: Locuciones de radio andina y eventos nocturnos.
- `TuneoChichaVisuals.js`: Frases chicha, santitos con bonificaciones RPG y mejoras Frankenstein.
- `trailer_assembler.py`: Ensamblador FFmpeg conectado a la camara libre `F9`.
