# Ruta Andina — Parte 3: colisiones

Rama de entrega: `feature/colisiones`. Demo independiente para probar el módulo real `src/colisiones.js` sin depender del código de los otros integrantes. El escenario, vehículo, entregas y HUD de esta demo son adaptadores de prueba, no sustituyen los módulos del grupo.

## Ejecutar (Windows / VS Code)
1. Abrir la carpeta `demo_colisiones` (la que contiene `package.json`).
2. Instalar Node.js 18 o superior si no está instalado. Abrir Terminal → New Terminal.
3. `npm run dev` y abrir http://localhost:5173 en Chrome o Edge. No requiere `npm install` ni Internet.
4. Alternativa sin Node: abrir `Demo_Ruta_Andina.html` con doble clic. Se genera con `node build-demo.js` a partir de los mismos fuentes.
5. `npm test` en otra terminal ejecuta las 5 pruebas unitarias.

## Demostración
- W/S: acelerar adelante/reversa. A/D: girar mientras se mueve. B: activar/ocultar cajas AABB. E: entregar cuando esté detenido en una zona verde. R: reiniciar.
- **Probar choque**: conduce automáticamente desde el almacén hacia la roca central; no llama directamente a registrarChoque. Debe mostrar 4 cajas, 1 impacto, velocidad 0 y posición igual al punto seguro. Esperar sin conducir: no hay descuento adicional. Repetir: 3 cajas y 2 impactos; tercer choque sin entregas: 2 cajas y derrota. Reiniciar: 5 cajas y 0 impactos.
- Cajas de depuración: verde = vehículo libre; naranja/rojo = evento de impacto reciente; amarillo = obstáculo. El vehículo regresa inmediatamente, por eso las cajas no quedan superpuestas en la captura posterior.
- Las evidencias son capturas reales del modo compatible Canvas 2D en Chromium headless 144.0.7559.96. El renderizador intenta WebGL primero; si no está habilitado, proyecta los mismos objetos 3D en Canvas 2D. No se validó la ruta WebGL en ese entorno. No se midieron FPS. El servidor HTTP respondió localmente; la política del navegador de pruebas bloqueó navegación local, por lo que se probó el HTML autónomo.

## Integración en Three.js (contrato propuesto)
El módulo no depende del motor: acepta objetos con `min/max` en X,Y,Z, incluidos `THREE.Box3`. El resto de la demo no se debe copiar encima de los módulos grupales.

```js
import * as THREE from 'three';
import { crearColisiones } from './colisiones.js';
const cajaVehiculo = new THREE.Box3();
const obstaculos = objetosSolidos.map((obj, i) => ({
  id: obj.name || String(i), caja: new THREE.Box3().setFromObject(obj)
}));
const colisiones = crearColisiones({
  obtenerCajaVehiculo: () => cajaVehiculo.setFromObject(camioneta),
  obtenerObstaculos: () => obstaculos,
  avisarChoque: evento => partida.registrarChoque(evento),
  volverPuntoSeguro: () => vehiculo.volverPuntoSeguro(),
  estaJugando: () => partida.estado === 'JUGANDO'
});
// En cada paso: mover vehículo → colisiones.actualizar() → renderizar.
// Al reiniciar: colisiones.reiniciar().
```
Acordar los nombres reales con integrantes 1, 2 y 4. Excluir carretera y zonas de entrega de obstáculos sólidos. Actualizar AABB de obstáculos móviles. Conducción debe guardar posición y orientación libres, devolverlas y poner velocidad a cero. El módulo emite una notificación por contacto; no descuenta cajas por sí mismo. AABB es conservadora para objetos rotados; usar pasos pequeños (demo: 1/120 s). No incluye física de deformación o detección continua de alta velocidad.

## Git: repositorio grupal existente
```bash
git clone URL_REAL_DEL_REPOSITORIO
cd NOMBRE_DEL_REPOSITORIO
git switch -c feature/colisiones
```
Copiar únicamente `src/colisiones.js` al `src/` grupal; opcionalmente añadir la demo completa dentro de `demos/colisiones/` si el equipo lo aprueba. No sobrescribir `vehiculo.js`, `escenario.js`, `partida.js` ni `interfaz.js`.
```bash
git add src/colisiones.js
git commit -m "Implementar deteccion y recuperacion de colisiones"
git push -u origin feature/colisiones
```
Si la rama ya existe: `git switch feature/colisiones` o `git switch --track origin/feature/colisiones`. Crear Pull Request en GitHub hacia la rama principal del equipo. La rama ya está publicada en el repositorio; si falta, revisa URL y permisos.

## Archivos
- `src/colisiones.js`: aporte individual.
- `src/demo.js`, `src/render.js`, `index.html`, `style.css`: laboratorio de prueba.
- `colisiones.test.js`: 5 pruebas automatizadas; `evidencias/`: capturas. El archivo `pruebas-navegador.txt` se genera al ejecutar `tests/prueba_navegador.py`.
- `server.js`, `build-demo.js`, `Demo_Ruta_Andina.html`: ejecución local y versión autónoma.

Geometrías y materiales procedurales propios; sin modelos/recursos externos. Asistencia de ChatGPT en implementación, pruebas y documentación. Three.js se usa como contrato de integración propuesto; no es dependencia de la demo independiente.
