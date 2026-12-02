import * as THREE from 'three';
import { crearEscenario } from './escenario.js';
import { crearVehiculo } from './vehiculo.js';
import { crearColisiones, intersectan } from './colisiones.js';
import {
  registrarChoque,
  registrarEntrega,
  obtenerResumenPartida,
  reiniciarPartida,
  estaPuestoAtendido
} from './partida.js';
import { crearInterfaz } from './interfaz.js';

const contenedor = document.getElementById('juego') || document.body;
const menuInicio = document.getElementById('menu-inicio');
const botonJugar = document.getElementById('boton-jugar');

//1 Escena, camara y renderizador
const escena = new THREE.Scene();
const escenario = crearEscenario(escena);
const camioneta = crearVehiculo(escena);

const camara = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1200);
camara.position.set(0, 5, 17);

let renderizador;
try {
  renderizador = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (error) {
  const ayuda = document.getElementById('ayuda');
  if (ayuda) ayuda.textContent = 'No se pudo iniciar WebGL. Prueba con Chrome/Edge actualizado o activa la aceleracion por hardware.';
  throw error;
}
renderizador.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderizador.setSize(innerWidth, innerHeight);
renderizador.domElement.setAttribute('aria-label', 'Juego de entregas Ruta Andina');
contenedor.appendChild(renderizador.domElement);

//2 Limites invisibles: mantienen la camioneta en la via y evitan caer al canon.
const limites = [];
function agregarLimite(x, z, hx, hz, alto = 1.4) {
  limites.push({
    id: 'limite',
    caja: new THREE.Box3(
      new THREE.Vector3(x - hx, 0, z - hz),
      new THREE.Vector3(x + hx, alto, z + hz)
    )
  });
}
// La carretera va de z=10 a z=-320. El terreno continua hasta z=40, asi que
// el limite trasero queda lejos para que la reversa tenga espacio real.
agregarLimite(-4.95, -141, 0.2, 177);
agregarLimite(4.95, -141, 0.2, 177);
agregarLimite(0, 36, 5.2, 0.3);
agregarLimite(0, -318, 5.2, 0.3);

//3 Obstaculos: se conserva la forma exacta y la caja queda como respaldo.
const obstaculosSolidos = [
  ...limites,
  ...escenario.obstaculos.map((obstaculo, i) => ({
    id: `${obstaculo.tipo}-${i + 1}`,
    forma: obstaculo.forma,
    caja: obstaculo.caja ?? new THREE.Box3(
      new THREE.Vector3(obstaculo.x - obstaculo.radio, 0, obstaculo.z - obstaculo.radio),
      new THREE.Vector3(obstaculo.x + obstaculo.radio, 2, obstaculo.z + obstaculo.radio)
    )
  }))
];

//4 Interfaz y avisos
const avisoEl = document.getElementById('aviso');
const mensajeEl = document.getElementById('mensaje');
const velocidadEl = document.getElementById('velocidad');
let avisoHasta = 0;
let ultimoMensaje = '';
let ultimaVelocidad = -1;
let esperarSoltar = false;
// La simulacion no avanza hasta que el jugador pulsa "Jugar" en el menu de inicio.
let enMenu = true;

function mostrarAviso(texto, duracion = 1800) {
  if (!avisoEl) return;
  avisoEl.textContent = texto;
  avisoEl.classList.add('visible');
  avisoHasta = performance.now() + duracion;
}

function actualizarAviso(ahora) {
  if (avisoEl && avisoHasta > 0 && ahora > avisoHasta) {
    avisoEl.classList.remove('visible');
    avisoHasta = 0;
  }
}

function actualizarMensaje() {
  if (!mensajeEl) return;
  const resumen = obtenerResumenPartida();
  let texto;

  if (resumen.estado !== 'jugando') {
    texto = 'Pulsa R o el boton Reiniciar para volver a jugar.';
  } else if (esperarSoltar) {
    texto = 'Choque registrado. Suelta W/A/S/D para volver a conducir.';
  } else {
    const puesto = escenario.puestoEn(camioneta.x, camioneta.z);
    if (puesto && estaPuestoAtendido(puesto.id)) {
      texto = `${puesto.nombre} ya fue atendido. Busca el siguiente puesto.`;
    } else if (puesto) {
      texto = camioneta.estaDetenido()
        ? `Pulsa E para entregar en ${puesto.nombre}.`
        : `Detente en ${puesto.nombre} para entregar.`;
    } else {
      texto = `Entregas ${resumen.entregas}/${resumen.entregasNecesarias}. Busca las zonas de color.`;
    }
  }

  if (texto !== ultimoMensaje) {
    mensajeEl.textContent = texto;
    ultimoMensaje = texto;
  }
}

function actualizarIndicadores() {
  actualizarMensaje();
  if (!velocidadEl) return;
  const kmh = Math.round(camioneta.velocidadKmh);
  if (kmh !== ultimaVelocidad) {
    velocidadEl.textContent = `${kmh} km/h`;
    ultimaVelocidad = kmh;
  }
}

// Cierra el menu de inicio y arranca la simulacion.
function iniciarJuego() {
  if (!enMenu) return;

  enMenu = false;
  document.body.classList.remove('menu-inicio-abierto');

  if (menuInicio) {
    menuInicio.classList.add('oculto');
    menuInicio.setAttribute('aria-hidden', 'true');
    menuInicio.inert = true;
  }

  botonJugar?.blur();
  teclas.clear();
  anterior = performance.now();
  acumulador = 0;
  actualizarIndicadores();
}

botonJugar?.addEventListener('click', iniciarJuego);

//5 Colisiones conectadas con las reglas de partida.
const colisiones = crearColisiones({
  obtenerCajaVehiculo: () => camioneta.cajaAABB(),
  obtenerFormaVehiculo: () => camioneta.formaOBB(),
  obtenerObstaculos: () => obstaculosSolidos,
  avisarChoque: ({ obstaculoId }) => {
    if (registrarChoque()) {
      esperarSoltar = true;
      mostrarAviso(`Choque con ${obstaculoId}. -1 caja.`, 2000);
      ui.actualizar();
    }
  },
  volverPuntoSeguro: () => camioneta.volverPuntoSeguro(),
  estaJugando: () => obtenerResumenPartida().estado === 'jugando'
});

//6 La interfaz solo reinicia las reglas; este callback reinicia todo el juego.
function reiniciarJuego() {
  reiniciarPartida();
  colisiones.reiniciar();
  camioneta.reiniciar();
  actualizarCamara(0, true);
  esperarSoltar = false;
  actualizarIndicadores();
  mostrarAviso('Partida reiniciada.', 1200);
}

const ui = crearInterfaz({ alReiniciar: reiniciarJuego });

function actualizarPuntoSeguro() {
  const cajaConMargen = camioneta.cajaAABB(1.2);
  if (!obstaculosSolidos.some(obstaculo => intersectan(cajaConMargen, obstaculo.caja))) {
    camioneta.guardarPuntoSeguro();
  }
}

function intentarEntrega() {
  if (obtenerResumenPartida().estado !== 'jugando') return;

  if (!camioneta.estaDetenido()) {
    mostrarAviso('Detente sobre la zona para entregar.');
    return;
  }

  const puesto = escenario.puestoEn(camioneta.x, camioneta.z);
  if (!puesto) {
    mostrarAviso('Acercate a una zona de entrega.');
    return;
  }

  if (registrarEntrega(puesto.id, true)) {
    mostrarAviso(`Entrega registrada en ${puesto.nombre}.`, 2200);
    ui.actualizar();
  } else {
    mostrarAviso(`${puesto.nombre} ya fue atendido.`, 1800);
  }
}

//7 Entrada de teclado
const teclas = new Set();
const TECLAS_JUEGO = new Set([
  'w', 'a', 's', 'd',
  'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
  'e', 'r'
]);

addEventListener('keydown', evento => {
  const tecla = evento.key.toLowerCase();

  if (enMenu) {
    if (tecla === 'enter' || tecla === ' ') {
      evento.preventDefault();
      iniciarJuego();
    }
    return;
  }

  if (TECLAS_JUEGO.has(tecla)) evento.preventDefault();
  teclas.add(tecla);
  if (evento.repeat) return;

  if (tecla === 'e') intentarEntrega();
  if (tecla === 'r') ui.reiniciar();
});

addEventListener('keyup', evento => teclas.delete(evento.key.toLowerCase()));
addEventListener('blur', () => teclas.clear());

function leerEntrada() {
  return {
    adelante: teclas.has('w') || teclas.has('arrowup'),
    atras: teclas.has('s') || teclas.has('arrowdown'),
    izquierda: teclas.has('a') || teclas.has('arrowleft'),
    derecha: teclas.has('d') || teclas.has('arrowright')
  };
}

function hayTeclaDeMovimiento() {
  return ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']
    .some(tecla => teclas.has(tecla));
}

//8 Camara perseguidora suave
const objetivoCamara = new THREE.Vector3();
function actualizarCamara(dt, inmediato = false) {
  const adelante = new THREE.Vector3(-Math.sin(camioneta.yaw), 0, -Math.cos(camioneta.yaw));
  const atras = adelante.clone().multiplyScalar(-1);
  const objetivo = new THREE.Vector3(camioneta.x, 1.7, camioneta.z).addScaledVector(adelante, 4.5);
  const deseada = new THREE.Vector3(camioneta.x, 4.8, camioneta.z).addScaledVector(atras, 8.5);
  const suavizado = inmediato ? 1 : 1 - Math.exp(-6 * Math.max(dt, 0.001));

  camara.position.lerp(deseada, suavizado);
  objetivoCamara.lerp(objetivo, suavizado);
  camara.lookAt(objetivoCamara);
}

//9 Simulacion a paso fijo: 120 pasos por segundo como maximo.
const PASO = 1 / 120;
let anterior = performance.now();
let acumulador = 0;

function paso(dt) {
  if (enMenu) return;
  if (obtenerResumenPartida().estado !== 'jugando') return;

  if (esperarSoltar) {
    if (hayTeclaDeMovimiento()) return;
    esperarSoltar = false;
  }

  camioneta.actualizar(dt, leerEntrada());
  const huboChoque = colisiones.actualizar();
  if (!huboChoque) actualizarPuntoSeguro();
}

function bucle(ahora) {
  requestAnimationFrame(bucle);

  const delta = Math.min((ahora - anterior) / 1000, 0.1);
  anterior = ahora;
  acumulador += delta;

  let pasos = 0;
  while (acumulador >= PASO && pasos < 8) {
    paso(PASO);
    acumulador -= PASO;
    pasos++;
  }

  actualizarAviso(ahora);
  actualizarIndicadores();
  actualizarCamara(delta);
  renderizador.render(escena, camara);
}

addEventListener('resize', () => {
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  renderizador.setSize(innerWidth, innerHeight);
});

// Objeto de depuracion accesible desde la consola del navegador.
window.rutaAndina = { escena, escenario, camioneta, colisiones, obstaculosSolidos, ui, obtenerResumenPartida, leerEntrada, paso };

actualizarCamara(0, true);
actualizarPuntoSeguro();
ui.actualizar();
actualizarIndicadores();
requestAnimationFrame(bucle);
