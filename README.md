# Ruta Andina

Juego 3D de entregas en una carretera de montaña, hecho con **Three.js** y JavaScript puro. Conduces una camioneta, esquivas rocas, barriles y troncos, y debes entregar la carga en **3 puestos** antes de quedarte sin cajas.

## Cómo jugar

Al abrir el juego aparece la pantalla de inicio. Pulsa **Jugar** (o **Enter**) para comenzar.

| Tecla | Acción |
|---|---|
| `W` / `↑` | Acelerar |
| `S` / `↓` | Frenar y reversa |
| `A` / `D` (`←` / `→`) | Girar |
| `E` | Entregar cuando estás detenido en una zona de color |
| `R` | Reiniciar la partida |

Empiezas con **5 cajas**. Cada choque y cada entrega descuentan una caja. Si te quedas sin cajas para las entregas pendientes, pierdes. Si completas las 3 entregas, ganas.

## Ejecutar

### Opción 1: servidor incluido (recomendado)

Requiere Node.js 18 o superior.

```bash
cd ruta-andina-
npm run dev
```

Abre `http://localhost:5173`.

### Opción 2: VS Code Live Server

Abre `index.html` con la extensión **Live Server**. No abras `index.html` con doble clic: los módulos ES y el importmap no funcionan desde `file://`.

> Three.js se carga desde CDN, así que la primera vez necesitas conexión a Internet.

## Pruebas

```bash
npm test
```

Ejecuta las pruebas de `partida.js` y `colisiones.js` con `node:test`. La demo aislada tiene sus propias pruebas:

```bash
cd demo_colisiones
npm test
```

## Estructura

```
index.html                 Menú de inicio, estilos y punto de entrada del juego
server.js                  Servidor local sin dependencias
src/main.js                Escena, cámara, entrada, bucle y ensamblaje
src/vehiculo.js            Camioneta, física simple, forma orientada y punto seguro
src/escenario.js           Carretera, puente, montañas, puestos y obstáculos
src/colisiones.js          Detección por círculos y cajas orientadas, y recuperación tras choque
src/partida.js             Reglas de cajas, entregas y victoria/derrota
src/interfaz.js            HUD, modal de resultado y botón de reinicio
tests/                     Pruebas de partida y colisiones
demo_colisiones/           Laboratorio aislado del sistema de colisiones
prueba_escenario.*         Visor del escenario con OrbitControls
```

## Notas de diseño

- La carretera está centrada en `X = 0` y el vehículo avanza hacia `-Z`.
- Las colisiones usan círculos para rocas y barriles, cajas orientadas para la camioneta y el tronco. Así el contacto sigue la silueta visible y no infla las esquinas.
- El paso de simulación es fijo (`1/120 s`) para que las colisiones no dependan de los FPS.
- Los obstáculos tienen una forma propia: el tronco es ancho pero poco profundo, así no se siente como una pared invisible.
- La demo de `demo_colisiones/` es independiente y no sustituye los módulos del juego; sirve para probar el contrato de colisiones.
- Para depurar desde la consola del navegador: `window.rutaAndina` expone la escena, la camioneta, las colisiones y el HUD.

## Limitaciones conocidas

- No hay audio, controles táctiles ni multijugador.
- La cámara es de persecución; no hay vista libre dentro del juego (el visor `prueba_escenario.html` sí tiene OrbitControls).
- Three.js se carga desde CDN; para uso sin Internet habría que descargar la librería y cambiar el importmap.
- Los límites laterales son invisibles para no llenar la carretera de barandas; están al borde de la banquina.
