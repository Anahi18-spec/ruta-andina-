import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import http from 'node:http';
import { register } from 'node:module';
import {
  DINERO_INICIAL,
  TIEMPO_GRACIA_FUERA_CARRETERA,
  MULTA_FUERA_CARRETERA,
  MULTA_FAUNA_PEATON,
  BONO_TIEMPO_TURNO_INFINITO,
  PASO_MULTIPLICADOR_TURNO_INFINITO,
  MAPAS_RUTA,
  NIVELES_CASA,
  CATALOGO_LOGROS,
  CATALOGO_VEHICULOS,
  CATALOGO_MEJORAS,
  PALETAS_PINTURA,
  CATALOGO_SOMBREROS,
  TIPOS_CARGA,
  ESCALA_SLOW_MO,
  DURACION_SLOW_MO,
  registrarEntrega,
  registrarChoque,
  obtenerUltimoEventoChoque,
  registrarMulta,
  registrarUsoBocina,
  reiniciarPartida,
  reiniciarProgresoCarrera,
  cargarProgresoPersistido,
  actualizarPartida,
  obtenerResumenPartida,
  obtenerEconomia,
  obtenerGaraje,
  obtenerEspecificacionesActivas,
  comprarVehiculo,
  seleccionarVehiculo,
  comprarMejoraTaller,
  comprarPintura,
  comprarSombrero,
  seleccionarTipoCarga,
  obtenerEstadoCarga,
  reportarTelemetriaCarga,
  registrarDetonacionCarga,
  registrarRupturaCargaDelicada,
  activarSlowMo,
  aplicarEscalaTiempo,
  obtenerEstadoTiempoEscala,
  registrarEsquiveCercano,
  obtenerNivelCasa,
  mejorarCasa,
  acreditarDinero,
  solicitarAdelantoDonRogelio,
  obtenerTemporizadorPaquete,
  activarPaqueteExpresDorado,
  obtenerEstadoRadarMulta,
  obtenerLogros,
  consumirLogrosPendientes,
  marcarCinematicaVista,
  esCinematicaVista,
  esPuestoAtendido,
  iniciarTurnoInfinito,
  obtenerEstadoTurnoInfinito,
  MODOS_CARRERA,
  TEMAS_MUSICALES_BIOMA,
  UMBRAL_URGENCIA_MUSICA,
  FACTOR_TEMPO_URGENCIA,
  calcularPuntajeCarrera,
  calcularPodioCarrera,
  iniciarModoCarrera,
  actualizarParticipanteCarrera,
  obtenerEstadoModoCarrera,
  finalizarModoCarrera,
  salirModoCarrera,
  generarCodigoSala,
  normalizarCodigoSala,
  crearSalaP2P,
  establecerTemaMusicalBioma,
  establecerUrgenciaMusical,
  obtenerEstadoMusicaAdaptativa,
  actualizarAudioClima,
  reproducirRogerBeepWalkie,
  obtenerEstadoQuimicaCarga,
  configurarBahiaQuimicaCarga,
  obtenerEstadoEventosAndinos,
  dispararEventoAndino,
  obtenerEstadoRadioAndina,
  sintonizarRadioAndina,
  alternarRadioAndina,
  establecerHoraAndina,
  ofrecerChallaAndina,
  responderPasajeraFantasma,
  obtenerTuneoChichaPartida,
  configurarTuneoChichaPartida,
  instalarModFrankensteinPartida,
  obtenerResumenMecanicasAndinas
} from '../src/partida.js';
import {
  crearCajaAABB,
  crearOBB,
  intersectan,
  intersectanOBB,
  crearColisiones,
  clasificarObstaculoColision,
  evaluarOndaBocina,
  ESCALA_HITBOX_OBB
} from '../src/colisiones.js';
import {
  crearInterfaz,
  crearControladorCamaraTrailer,
  obtenerConsejoDonRogelio,
  calcularDatosRadarCircular,
  MAPAS_INTERFAZ
} from '../src/interfaz.js';
import { crearServidor, resolverRutaArchivo } from '../server.js';

const MODULOS = [
  'src/escenario.js',
  'src/vehiculo.js',
  'src/colisiones.js',
  'src/partida.js',
  'src/interfaz.js'
];

const MODULOS_NUEVOS_BLOQUE_1 = [
  'src/fsm.js',
  'src/cinematica.js',
  'src/guardado.js',
  'src/estados_juego.js',
  'src/goldsrc.js'
];

const MODULOS_NUEVOS_BLOQUE_2 = [
  'src/mapas_modulares.js'
];

const MODULOS_NUEVOS_BLOQUE_3 = [
  'src/animacion_rig.js'
];

const MODULOS_NUEVOS_BLOQUE_4 = [
  'src/fisica_andina.js',
  'src/quimica_eventos.js',
  'src/radio_chicha.js'
];

function contieneComentariosJS(codigo) {
  let enCadena = null;
  let escapado = false;
  for (let i = 0; i < codigo.length; i++) {
    const actual = codigo[i];
    const siguiente = codigo[i + 1];
    if (enCadena) {
      if (escapado) {
        escapado = false;
      } else if (actual === '\\') {
        escapado = true;
      } else if (actual === enCadena) {
        enCadena = null;
      }
      continue;
    }
    if (actual === '"' || actual === "'" || actual === '`') {
      enCadena = actual;
      continue;
    }
    if (actual === '/' && (siguiente === '/' || siguiente === '*')) {
      return true;
    }
  }
  return false;
}

test('todos los modulos en src/, server.js, index.html y tests estan libres de comentarios JS', () => {
  const todosSrc = readdirSync('src')
    .filter(nombre => nombre.endsWith('.js'))
    .sort()
    .map(nombre => `src/${nombre}`);
  const archivosJS = [...new Set([
    ...MODULOS,
    ...MODULOS_NUEVOS_BLOQUE_1,
    ...MODULOS_NUEVOS_BLOQUE_2,
    ...MODULOS_NUEVOS_BLOQUE_3,
    ...MODULOS_NUEVOS_BLOQUE_4,
    ...todosSrc,
    'server.js',
    'tests/verificar.test.js',
    'tools/qa_browser_ruta_andina.mjs'
  ])];
  for (const ruta of archivosJS) {
    const contenido = readFileSync(ruta, 'utf8');
    assert.equal(contieneComentariosJS(contenido), false, `${ruta} contiene comentarios`);
  }
  const html = readFileSync('index.html', 'utf8');
  assert.equal(html.includes('<!--'), false, 'index.html contiene comentarios HTML');
  const estilo = html.match(/<style>([\s\S]*?)<\/style>/);
  if (estilo) {
    assert.equal(estilo[1].includes('/*'), false, 'index.html contiene comentarios CSS');
  }
  const scriptModulo = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(scriptModulo, 'index.html no contiene script de tipo module');
  assert.equal(contieneComentariosJS(scriptModulo[1]), false, 'index.html contiene comentarios JS');
  const trailerPy = readFileSync('docs/rescate_greenfield/trailer_assembler.py', 'utf8');
  const lineasConComentarioPy = trailerPy.split(/\r?\n/).filter(l => /(^|\s)#/.test(l));
  assert.equal(lineasConComentarioPy.length, 0, 'trailer_assembler.py contiene comentarios Python');
});

test('index.html importa los 5 modulos requeridos', () => {
  const html = readFileSync('index.html', 'utf8');
  for (const ruta of MODULOS) {
    assert.ok(html.includes(`./${ruta}`), `index.html no importa ./${ruta}`);
  }
});

test('partida: entregas validas llevan a victoria', () => {
  reiniciarPartida();
  assert.equal(registrarEntrega(1, false), false);
  assert.equal(registrarEntrega(9, true), false);
  assert.equal(registrarEntrega(1, true), true);
  assert.equal(registrarEntrega(1, true), false);
  assert.equal(esPuestoAtendido(1), true);
  assert.equal(obtenerResumenPartida().cajas, 5);
  assert.equal(registrarEntrega(2, true), true);
  assert.equal(registrarEntrega(3, true), true);
  assert.deepEqual(obtenerResumenPartida(), {
    cajas: 5,
    entregas: 3,
    entregasNecesarias: 3,
    estado: 'victoria'
  });
  assert.equal(registrarChoque(), false);
});

test('partida: choques excesivos llevan a derrota al llegar a 0 cajas', () => {
  reiniciarPartida();
  for (let i = 0; i < 4; i++) {
    assert.equal(registrarChoque(), true);
    assert.equal(obtenerResumenPartida().estado, 'jugando');
  }
  assert.equal(obtenerResumenPartida().cajas, 1);
  assert.equal(registrarChoque(), true);
  assert.deepEqual(obtenerResumenPartida(), {
    cajas: 0,
    entregas: 0,
    entregasNecesarias: 3,
    estado: 'derrota'
  });
  assert.equal(registrarEntrega(1, true), false);
  assert.equal(registrarChoque(), false);
});

test('partida: entregas no descuentan cajas y permiten victoria con 1 caja restante', () => {
  reiniciarPartida();
  for (let i = 0; i < 4; i++) {
    assert.equal(registrarChoque(), true);
  }
  assert.equal(registrarEntrega(1, true), true);
  assert.equal(registrarEntrega(2, true), true);
  assert.equal(registrarEntrega(3, true), true);
  assert.deepEqual(obtenerResumenPartida(), {
    cajas: 1,
    entregas: 3,
    entregasNecesarias: 3,
    estado: 'victoria'
  });
});

test('colisiones: AABB, rebote unico y reinicio', () => {
  const caja = x => crearCajaAABB(x + 0.5, 0.5, 1, 1, 1);
  assert.equal(intersectan(caja(0), caja(4)), false);
  assert.equal(intersectan(caja(4), caja(4)), true);

  let x = 0;
  let avisos = 0;
  let retornos = 0;
  let jugando = true;
  let recupera = true;

  const sistema = crearColisiones({
    obtenerCajaVehiculo: () => caja(x),
    obtenerObstaculos: () => [
      { id: 'roca', caja: caja(4) },
      { id: 'barril', caja: caja(4) }
    ],
    avisarChoque: () => {
      avisos += 1;
    },
    volverPuntoSeguro: () => {
      retornos += 1;
      if (recupera) {
        x = 0;
      }
    },
    estaJugando: () => jugando
  });

  assert.equal(sistema.actualizar(), false);
  x = 4;
  assert.equal(sistema.actualizar(), true);
  assert.deepEqual([avisos, retornos, x], [1, 1, 0]);

  recupera = false;
  x = 4;
  for (let i = 0; i < 10; i++) {
    sistema.actualizar();
  }
  assert.deepEqual([avisos, retornos, x], [2, 2, 4]);

  sistema.reiniciar();
  assert.equal(sistema.actualizar(), true);
  jugando = false;
  assert.equal(sistema.actualizar(), false);

  let ultimoId = null;
  const sistemaRadial = crearColisiones({
    obtenerCajaVehiculo: () => caja(4),
    obtenerObstaculos: () => [{ tipo: 'roca', x: 4.5, z: 0.5, radio: 1.2 }],
    avisarChoque: ({ obstaculoId }) => {
      ultimoId = obstaculoId;
    }
  });
  assert.equal(sistemaRadial.actualizar(), true);
  assert.equal(ultimoId, 'roca');
});

test('colisiones: respeta cooldown temporal y detecta fuera de limites', () => {
  const caja = x => crearCajaAABB(x + 0.5, 0.5, 1, 1, 1);
  let pos = { x: 0, y: 0, z: 0 };
  let avisos = 0;
  let ultimoFuera = false;

  const sistema = crearColisiones({
    obtenerCajaVehiculo: () => caja(pos.x),
    obtenerObstaculos: () => [{ id: 'roca', caja: caja(4) }],
    obtenerPosicionVehiculo: () => pos,
    estaFueraDeLimites: p => p.y < -2.5 || Math.abs(p.x) > 15.5,
    cooldownSegundos: 1.25,
    avisarChoque: ({ fueraDeLimites }) => {
      avisos += 1;
      ultimoFuera = fueraDeLimites;
    },
    volverPuntoSeguro: () => {
      pos = { x: 0, y: 0, z: 0 };
    }
  });

  pos = { x: 20, y: 0, z: -10 };
  assert.equal(sistema.actualizar(0.016), true);
  assert.equal(avisos, 1);
  assert.equal(ultimoFuera, true);

  pos = { x: 4, y: 0, z: 0 };
  assert.equal(sistema.actualizar(0.5), false);
  assert.equal(avisos, 1);

  assert.equal(sistema.actualizar(0.8), true);
  assert.equal(avisos, 2);
  assert.equal(ultimoFuera, false);
});

test('escenario: preserva firmas y exportaciones de la rama feature/escenario', () => {
  const codigo = readFileSync('src/escenario.js', 'utf8');
  for (const simbolo of ['ANCHO_CARRETERA', 'LARGO_CARRETERA', 'PUENTE', 'crearEscenario']) {
    assert.match(codigo, new RegExp(`export\\s+(?:const|function)\\s+${simbolo}\\b`));
  }
  for (const miembro of [
    'grupo',
    'puestos',
    'obstaculos',
    'puestoEn',
    'estaEnPuente',
    'estaFueraDeLimites',
    'obtenerPuntoSeguroMasCercano',
    'obtenerPuntoInicio',
    'actualizar'
  ]) {
    assert.match(codigo, new RegExp(`\\b${miembro}\\b`));
  }
});

test('vehiculo: exporta constructor, calculo AABB y metodos requeridos por index.html', () => {
  const codigo = readFileSync('src/vehiculo.js', 'utf8');
  for (const simbolo of ['calcularCajaVehiculo', 'crearVehiculo']) {
    assert.match(codigo, new RegExp(`export\\s+function\\s+${simbolo}\\b`));
  }
  for (const metodo of [
    'actualizar',
    'actualizarCamara',
    'actualizarCarga',
    'aplicarSacudidaImpacto',
    'guardarPuntoSeguro',
    'volverPuntoSeguro',
    'resetToSafePoint',
    'reiniciar',
    'obtenerCaja',
    'obtenerPosicion',
    'obtenerVelocidad',
    'estaDetenido',
    'obtenerEstado',
    'destruir'
  ]) {
    assert.match(codigo, new RegExp(`\\b${metodo}\\b`));
  }
});

test('interfaz: inicializa de forma segura fuera del navegador', () => {
  const ui = crearInterfaz();
  assert.equal(typeof ui.actualizar, 'function');
  assert.equal(typeof ui.notificar, 'function');
  assert.equal(typeof ui.reiniciar, 'function');
  assert.equal(typeof ui.mostrarMenuInicio, 'function');
  assert.equal(typeof ui.ocultarMenuInicio, 'function');
  ui.mostrarMenuInicio();
  ui.ocultarMenuInicio();
  ui.actualizar({
    resumen: { cajas: 5, entregas: 0, entregasNecesarias: 3, estado: 'jugando' },
    vehiculo: { velocidadKmh: 0, detenido: true },
    puestoActual: null,
    esPuestoAtendido
  });
  ui.reiniciar();
});

test('index.html utiliza elementos dialog nativos para menu inicial y panel final', () => {
  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /<dialog\b[^>]*id="panel-inicio"/);
  assert.match(html, /<dialog\b[^>]*id="panel-final"/);
  assert.doesNotMatch(html, /<dialog\b[^>]*role="dialog"/);
  assert.doesNotMatch(html, /<dialog\b[^>]*aria-modal=/);
});

test('todos los simbolos importados por index.html se exportan en src/', () => {
  const html = readFileSync('index.html', 'utf8');
  const patronImport = /import\s*\{([^}]+)\}\s*from\s*'\.\/(src\/[^']+)';/g;
  let coincidencia;
  let totalVerificados = 0;
  while ((coincidencia = patronImport.exec(html)) !== null) {
    const simbolos = coincidencia[1]
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const codigoModulo = readFileSync(coincidencia[2], 'utf8');
    for (const simbolo of simbolos) {
      const exportado =
        new RegExp(`export\\s+(?:function|const|let|var|class)\\s+${simbolo}\\b`).test(codigoModulo) ||
        new RegExp(`export\\s*\\{[^}]*\\b${simbolo}\\b[^}]*\\}`).test(codigoModulo);
      assert.equal(exportado, true, `${coincidencia[2]} no exporta ${simbolo}`);
      totalVerificados += 1;
    }
  }
  assert.ok(totalVerificados >= 10);
});

test('package.json define ESM y scripts dev y test', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.scripts.dev, 'node server.js');
  assert.equal(pkg.scripts.test, 'node --test tests/verificar.test.js');
});

test('server.js sirve index.html, los 5 modulos y bloquea rutas externas', async () => {
  assert.equal(resolverRutaArchivo('/../package.json'), null);
  assert.equal(resolverRutaArchivo('/%2e%2e/package.json'), null);
  const servidor = crearServidor();
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  const { port } = servidor.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    const inicio = await fetch(`${base}/`);
    assert.equal(inicio.status, 200);
    assert.match(inicio.headers.get('content-type') || '', /text\/html/);
    const html = await inicio.text();
    assert.ok(html.includes('./src/escenario.js'));

    for (const ruta of MODULOS) {
      const respuesta = await fetch(`${base}/${ruta}`);
      assert.equal(respuesta.status, 200, `Fallo al servir /${ruta}`);
      assert.match(respuesta.headers.get('content-type') || '', /text\/javascript/);
    }

    const estadoProhibido = await new Promise((resolve, reject) => {
      http.get({ host: '127.0.0.1', port, path: '/%2e%2e/package.json' }, res => {
        res.resume();
        resolve(res.statusCode);
      }).on('error', reject);
    });
    assert.equal(estadoProhibido, 403);

    const faltante = await fetch(`${base}/no-existe.js`);
    assert.equal(faltante.status, 404);
  } finally {
    await new Promise(resolve => servidor.close(resolve));
  }
});

test('colisiones fase 1: hitboxes OBB al 85%, roce sin perdida de carga y visor debug F3', () => {
  assert.equal(ESCALA_HITBOX_OBB, 0.85);

  const obbA = crearOBB(0, 0, 0, 2, 2, 4, 0);
  assert.equal(obbA.escalaAplicada, true);
  assert.ok(Math.abs(obbA.halfExtents.x - 0.85) < 1e-6);
  assert.ok(Math.abs(obbA.halfExtents.z - 1.7) < 1e-6);

  const obbB = crearOBB(1.9, 0, 0, 2, 2, 4, 0);
  assert.equal(intersectanOBB(obbA, obbB), false);

  let posX = 1.62;
  let choques = 0;
  let roces = 0;
  let sacudidas = 0;

  const sistema = crearColisiones({
    obtenerHitboxVehiculo: () => crearOBB(posX, 0, 0, 2, 2, 4, 0),
    obtenerObstaculos: () => [{ id: 'roca #1', tipo: 'roca', halfExtents: { x: 1, y: 1, z: 1 }, posicion: { x: 0, y: 0, z: 0 }, rotacionY: 0 }],
    aplicarSacudida: () => {
      sacudidas += 1;
    },
    alRoce: () => {
      roces += 1;
    },
    avisarChoque: () => {
      choques += 1;
    }
  });

  assert.equal(sistema.actualizar(0.016), false);
  assert.equal(roces, 1);
  assert.equal(choques, 0);
  assert.equal(sacudidas, 1);
  assert.ok(sistema.obtenerParticulasImpacto().length > 0);

  assert.equal(sistema.estaDebugHitboxesActivo(), false);
  assert.equal(sistema.alternarDebugHitboxes(), true);
  const debugLibreOImpacto = sistema.obtenerHitboxesDebug();
  assert.equal(debugLibreOImpacto.length, 2);
  assert.equal(debugLibreOImpacto[0].id, 'vehiculo');
  assert.equal(debugLibreOImpacto[1].color, 0xef4444);

  posX = 0.5;
  assert.equal(sistema.actualizar(0.016), true);
  assert.equal(choques, 1);

  posX = 8;
  sistema.reiniciar();
  const debugLibre = sistema.obtenerHitboxesDebug();
  assert.equal(debugLibre[0].color, 0x22c55e);
  assert.equal(debugLibre[1].color, 0x22c55e);
  assert.equal(sistema.alternarDebugHitboxes(false), false);
  sistema.destruir();
});

test('interfaz fase 1: Pointer Lock, camara trailer F9 y pantalla de carga tematica', async () => {
  const ui = crearInterfaz();
  assert.equal(typeof ui.solicitarPointerLock, 'function');
  assert.equal(typeof ui.liberarPointerLock, 'function');
  assert.equal(typeof ui.estaPointerLockActivo, 'function');
  assert.equal(typeof ui.alternarModoTrailer, 'function');
  assert.equal(typeof ui.estaModoTrailerActivo, 'function');
  assert.equal(typeof ui.actualizarCamaraTrailer, 'function');
  assert.equal(typeof ui.mostrarPantallaCarga, 'function');
  assert.equal(typeof ui.actualizarProgresoCarga, 'function');
  assert.equal(typeof ui.ocultarPantallaCarga, 'function');
  assert.equal(typeof ui.ejecutarCargaTematica, 'function');

  assert.equal(ui.estaModoTrailerActivo(), false);
  assert.equal(ui.alternarModoTrailer(true), true);
  assert.equal(ui.obtenerEstadoUI().modoTrailerActivo, true);

  let lookAtLlamado = false;
  const camMock = {
    position: { x: 0, y: 5, z: 10 },
    up: { set() {} },
    fov: 60,
    updateProjectionMatrix() {},
    lookAt() {
      lookAtLlamado = true;
    }
  };
  assert.equal(ui.actualizarCamaraTrailer(camMock, { x: 2, y: 0, z: -20, yaw: 0.2 }, 1 / 60), true);
  assert.equal(lookAtLlamado, true);
  assert.equal(ui.alternarModoTrailer(false), false);

  const pasos = [];
  await ui.ejecutarCargaTematica('nevado-huascaran', async reportar => {
    reportar(40, 'Generando hielo...');
    pasos.push(ui.obtenerEstadoUI().progresoCarga);
    reportar(85, 'Colocando rampas...');
    pasos.push(ui.obtenerEstadoUI().progresoCarga);
  });
  assert.deepEqual(pasos, [40, 85]);
  assert.equal(ui.estaCargando(), false);
  assert.ok(obtenerConsejoDonRogelio('valle-del-condor', 0).includes('Don Rogelio'));
  ui.destruir();
});

test('vehiculo y escenario fase 1: camara dinamica, hitbox 85% y carga progresiva', () => {
  const codigoVehiculo = readFileSync('src/vehiculo.js', 'utf8');
  assert.match(codigoVehiculo, /\bESCALA_HITBOX_OBB\b/);
  assert.match(codigoVehiculo, /\banticipacionCurva\b/);
  assert.match(codigoVehiculo, /\binclinacionCamara\b/);
  assert.match(codigoVehiculo, /\bemitirChispasRoce\b/);

  const codigoEscenario = readFileSync('src/escenario.js', 'utf8');
  assert.match(codigoEscenario, /export\s+async\s+function\s+cargarMapaProgresivo\b/);
});

function crearStorageMemoria() {
  const mapa = new Map();
  return {
    getItem(clave) {
      return mapa.has(clave) ? mapa.get(clave) : null;
    },
    setItem(clave, valor) {
      mapa.set(clave, String(valor));
    },
    removeItem(clave) {
      mapa.delete(clave);
    }
  };
}

test('partida fase 2: economia en soles, temporizadores, paquete expres dorado y localStorage', () => {
  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('valle-del-condor', { enMenu: false });

  assert.equal(obtenerEconomia().dinero, DINERO_INICIAL);
  const tempInicial = obtenerTemporizadorPaquete(1);
  assert.ok(tempInicial && tempInicial.tiempoLimite > 0);
  actualizarPartida(0.2, { enCarretera: true, velocidad: 8 });
  assert.ok(obtenerTemporizadorPaquete(1).tiempoRestante < tempInicial.tiempoLimite);

  assert.equal(registrarEntrega(1, true), true);
  const ecoTrasEntrega1 = obtenerEconomia();
  assert.ok(ecoTrasEntrega1.dinero > DINERO_INICIAL);
  assert.ok(ecoTrasEntrega1.ultimoCobro.pagoBase > 0);
  assert.ok(ecoTrasEntrega1.ultimoCobro.propinaVelocidad > 0);
  assert.ok(ecoTrasEntrega1.ultimoCobro.bonoCargaIntacta > 0);

  const expres = activarPaqueteExpresDorado(2);
  assert.equal(expres.esExpresDorado, true);
  assert.equal(expres.multiplicador, 3);
  const dineroAntesExpres = obtenerEconomia().dinero;
  assert.equal(registrarEntrega(2, true), true);
  const ecoTrasExpres = obtenerEconomia();
  assert.equal(ecoTrasExpres.ultimoCobro.esExpresDorado, true);
  assert.ok(ecoTrasExpres.dinero - dineroAntesExpres >= 360);

  marcarCinematicaVista(true, storage);
  const cargado = cargarProgresoPersistido(storage);
  assert.equal(cargado.dinero, ecoTrasExpres.dinero);
  assert.equal(esCinematicaVista(), true);
});

test('partida fase 2: radar de transito (2.5s gracia), multas, adelanto y mejoras de casa 1 a 4', () => {
  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('valle-del-condor', { enMenu: false });

  assert.equal(TIEMPO_GRACIA_FUERA_CARRETERA, 2.5);
  for (let i = 0; i < 8; i++) {
    actualizarPartida(0.25, { enCarretera: false, enPuente: false, velocidad: 6 });
  }
  const radarEnGracia = obtenerEstadoRadarMulta();
  assert.equal(radarEnGracia.activo, true);
  assert.ok(radarEnGracia.graciaRestante > 0);
  assert.equal(obtenerEconomia().dinero, DINERO_INICIAL);

  for (let i = 0; i < 3; i++) {
    actualizarPartida(0.25, { enCarretera: false, enPuente: false, velocidad: 6 });
  }
  assert.equal(obtenerEconomia().dinero, DINERO_INICIAL - MULTA_FUERA_CARRETERA);
  assert.equal(obtenerEconomia().ultimaMulta.monto, MULTA_FUERA_CARRETERA);

  const multaFauna = registrarMulta({ motivo: 'fauna', silencioso: true });
  assert.equal(multaFauna.monto, MULTA_FAUNA_PEATON);
  assert.equal(obtenerEconomia().dinero, 0);

  const adelanto = solicitarAdelantoDonRogelio();
  assert.equal(adelanto.ok, true);
  assert.equal(obtenerEconomia().dinero, 50);

  assert.equal(NIVELES_CASA.length, 4);
  assert.equal(obtenerNivelCasa(), 1);
  assert.equal(mejorarCasa(storage).ok, false);

  acreditarDinero(6000, 'prueba');
  assert.equal(mejorarCasa(storage).nivelCasa, 2);
  assert.equal(mejorarCasa(storage).nivelCasa, 3);
  const resMansion = mejorarCasa(storage);
  assert.equal(resMansion.ok, true);
  assert.equal(resMansion.nivelCasa, 4);
  assert.equal(mejorarCasa(storage).ok, false);
});

test('partida fase 2: 12 logros persistentes y cola de notificaciones', () => {
  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('valle-del-condor', { enMenu: false });

  assert.equal(CATALOGO_LOGROS.length, 12);
  assert.equal(obtenerLogros().length, 12);
  consumirLogrosPendientes();

  registrarUsoBocina(20);
  assert.equal(registrarEntrega(1, true), true);
  assert.equal(registrarEntrega(2, true), true);
  assert.equal(registrarEntrega(3, true), true);

  const desbloqueados = obtenerLogros().filter(item => item.desbloqueado).map(item => item.id);
  assert.ok(desbloqueados.includes('primer-sueldo'));
  assert.ok(desbloqueados.includes('intocable'));
  assert.ok(desbloqueados.includes('rey-de-la-bocina'));
  assert.ok(desbloqueados.includes('conductor-ejemplar'));

  const cola = consumirLogrosPendientes();
  assert.ok(cola.length >= 4);
  assert.equal(consumirLogrosPendientes().length, 0);
});

test('escenario e interfaz fase 2: cinematica inicial (25-30s) y Hub 3D evolutivo niveles 1 a 4', () => {
  const codigoEscenario = readFileSync('src/escenario.js', 'utf8');
  for (const simbolo of [
    'DURACION_CINEMATICA_INTRO',
    'NIVELES_HUB_CASA',
    'ACTOS_CINEMATICA_INTRO',
    'cargarHubCasa',
    'establecerNivelCasaHub',
    'actualizarCamaraHub',
    'iniciarCinematicaIntro',
    'actualizarCinematicaIntro',
    'saltarCinematicaIntro'
  ]) {
    assert.match(codigoEscenario, new RegExp(`export\\s+(?:const|function)\\s+${simbolo}\\b`));
  }

  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  const ui = crearInterfaz({ storage });
  assert.equal(ui.iniciarCinematicaIntro(), true);
  assert.equal(ui.estaEnCinematica(), true);
  assert.equal(ui.actualizarCinematicaIntro({ acto: 2, progreso: 0.4, subtitulo: 'Cartel volando', terminada: false }), true);
  assert.equal(ui.finalizarCinematicaIntro(true), true);
  assert.equal(ui.estaEnCinematica(), false);
  assert.equal(ui.seleccionarPestanaMenu('casa'), 'casa');
  assert.equal(ui.seleccionarPestanaMenu('logros'), 'logros');
  assert.equal(ui.alternarVistaHub3D(true), true);
  assert.equal(ui.obtenerEstadoUI().explorandoHub3D, true);
  assert.equal(ui.mostrarBoletaMulta({ monto: 25, titulo: 'MULTA FUERA DE CARRETERA', dineroRestante: 25 }), true);
  assert.equal(ui.mostrarPopupLogro({ titulo: 'Primer Sueldo', descripcion: 'Entrega pagada' }), true);
  ui.destruir();
});

test('partida fase 3: flota de 4 vehiculos, taller de 5 mejoras (niveles 1-3) y cosmeticos persistentes', () => {
  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('valle-del-condor', { enMenu: false });

  assert.equal(CATALOGO_VEHICULOS.length, 4);
  assert.equal(CATALOGO_MEJORAS.length, 5);
  assert.equal(PALETAS_PINTURA.length, 6);
  assert.equal(CATALOGO_SOMBREROS.length, 5);
  assert.equal(TIPOS_CARGA.length, 4);

  assert.equal(comprarVehiculo('el-toro', storage).ok, false);
  acreditarDinero(16000, 'prueba-fase-3');

  assert.equal(comprarVehiculo('el-toro', storage).ok, true);
  assert.equal(comprarVehiculo('el-condor', storage).ok, true);
  assert.equal(comprarVehiculo('el-titan', storage).ok, true);
  assert.equal(obtenerGaraje().vehiculoActual, 'el-titan');
  assert.equal(obtenerGaraje().vehiculosDesbloqueados.length, 4);

  assert.equal(seleccionarVehiculo('el-condor', storage).ok, true);
  assert.equal(obtenerEspecificacionesActivas().stats.velMax > 22, true);

  for (const mejora of CATALOGO_MEJORAS) {
    assert.equal(comprarMejoraTaller(mejora.id, storage).nivel, 1);
    assert.equal(comprarMejoraTaller(mejora.id, storage).nivel, 2);
    assert.equal(comprarMejoraTaller(mejora.id, storage).nivel, 3);
    assert.equal(comprarMejoraTaller(mejora.id, storage).ok, false);
  }
  const specs = obtenerEspecificacionesActivas();
  assert.ok(specs.radioBocinaFactor >= 2);
  assert.ok(specs.amortiguacionReboteCajas <= 0.3);
  assert.ok(specs.consumoNitroFactor <= 0.5);

  assert.equal(comprarPintura('oro-inca', storage).ok, true);
  assert.equal(comprarSombrero('corona-dorada', storage).ok, true);

  const persistido = cargarProgresoPersistido(storage);
  assert.equal(persistido.garaje.vehiculoActual, 'el-condor');
  assert.equal(persistido.garaje.pinturaActual, 'oro-inca');
  assert.equal(persistido.garaje.sombreroActual, 'corona-dorada');
  assert.equal(persistido.garaje.mejoras['parachoques-reforzado'], 3);
});

test('partida fase 3: parachoques reforzado absorbe impactos y 4 tipos de carga fisicos', () => {
  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  acreditarDinero(2500, 'prueba-escudo');
  assert.equal(comprarMejoraTaller('parachoques-reforzado', storage).ok, true);

  reiniciarPartida('valle-del-condor', { enMenu: false });
  assert.equal(registrarChoque({ obstaculoId: 'roca' }), false);
  assert.equal(obtenerUltimoEventoChoque().absorbidoPorEscudo, true);
  assert.equal(obtenerResumenPartida().cajas, 5);
  assert.equal(registrarChoque({ obstaculoId: 'roca' }), true);
  assert.equal(obtenerResumenPartida().cajas, 4);

  assert.equal(seleccionarTipoCarga('delicada', storage).ok, true);
  reiniciarPartida('valle-del-condor', { enMenu: false });
  reportarTelemetriaCarga({ integridadDelicada: 40 });
  assert.equal(obtenerEstadoCarga().integridadDelicada, 40);
  assert.equal(registrarEntrega(1, true), true);
  const cobroAgrietado = obtenerEconomia().ultimoCobro.propinaVelocidad;
  assert.equal(registrarEntrega(2, true), true);
  const cobroIntacto = obtenerEconomia().ultimoCobro.propinaVelocidad;
  assert.ok(cobroIntacto > cobroAgrietado);
  assert.equal(registrarRupturaCargaDelicada({ motivo: 'vibracion' }).ok, true);

  assert.equal(seleccionarTipoCarga('ultra-pesada', storage).ok, true);
  assert.equal(obtenerEstadoCarga().masa > 2, true);

  assert.equal(seleccionarTipoCarga('explosivo', storage).ok, true);
  reiniciarPartida('valle-del-condor', { enMenu: false });
  const det = registrarDetonacionCarga({ motivo: 'impacto-fuerte' });
  assert.equal(det.ok, true);
  assert.equal(det.cajasRestantes, 4);
  assert.equal(obtenerEstadoTiempoEscala().activo, true);
});

test('partida y colisiones fase 3: Slow-Mo (0.35x / 0.45s) + Hit-Stop por explosion, esquive y entrega <3s', () => {
  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('valle-del-condor', { enMenu: false });

  assert.equal(ESCALA_SLOW_MO, 0.35);
  assert.equal(DURACION_SLOW_MO, 0.45);

  const slow = activarSlowMo({ motivo: 'prueba' });
  assert.equal(slow.enHitStop, true);
  const pasoHitStop = aplicarEscalaTiempo(0.05);
  assert.equal(pasoHitStop.dtEscalado, 0);
  assert.equal(pasoHitStop.enHitStop, true);
  aplicarEscalaTiempo(0.05);
  const pasoSlow = aplicarEscalaTiempo(0.1);
  assert.equal(pasoSlow.enHitStop, false);
  assert.equal(pasoSlow.slowMoActivo, true);
  assert.ok(Math.abs(pasoSlow.dtEscalado - 0.035) < 1e-6);
  aplicarEscalaTiempo(0.25);
  aplicarEscalaTiempo(0.25);
  assert.equal(obtenerEstadoTiempoEscala().activo, false);

  let esquives = 0;
  const col = crearColisiones({
    obtenerHitboxVehiculo: () => crearOBB(2.15, 0, 0, 2, 2, 4, 0),
    obtenerObstaculos: () => [{ id: 'barril-1', tipo: 'barril', halfExtents: { x: 1, y: 1, z: 1 }, posicion: { x: 0, y: 0, z: 0 }, rotacionY: 0 }],
    obtenerVelocidadVehiculo: () => 14,
    alEsquiveCercano: ({ distancia, obstaculoId }) => {
      esquives += 1;
      const res = registrarEsquiveCercano(distancia, { obstaculoId });
      assert.equal(res.ok, true);
    }
  });
  assert.equal(col.actualizar(0.016), false);
  assert.equal(esquives, 1);
  assert.equal(obtenerEstadoTiempoEscala().motivo, 'esquive-cercano');
  col.destruir();

  reiniciarPartida('valle-del-condor', { enMenu: false });
  assert.equal(registrarEntrega(1, true), true);
  assert.equal(registrarEntrega(2, true), true);
  const limiteP3 = obtenerTemporizadorPaquete(3).tiempoLimite;
  for (let t = 0; t < limiteP3 - 2; t += 0.25) {
    actualizarPartida(0.25, { enCarretera: true, velocidad: 5 });
  }
  assert.ok(obtenerTemporizadorPaquete(3).tiempoRestante < 3);
  assert.equal(registrarEntrega(3, true), true);
  assert.equal(obtenerEstadoTiempoEscala().motivo, 'entrega-ultimo-segundo');
  assert.equal(obtenerEstadoTiempoEscala().escalaSlowMo, 0.35);
});

test('vehiculo e interfaz fase 3: 4 modelos 3D, 5 sombreros, 6 pinturas, 4 cargas y pestana garaje', () => {
  const codigoVehiculo = readFileSync('src/vehiculo.js', 'utf8');
  for (const simbolo of [
    'FLOTA_VEHICULOS',
    'PALETAS_PINTURA_VEHICULO',
    'TIPOS_CARGA_VEHICULO',
    'SOMBREROS_CONDUCTOR',
    'ESCALA_SLOW_MO_VEHICULO',
    'DURACION_SLOW_MO_VEHICULO',
    'construirModeloLaChatita',
    'construirModeloElToro',
    'construirModeloElCondor',
    'construirModeloElTitan',
    'construirSombrero3D',
    'construirMejoras3D',
    'aplicarImpulsoExplosivo',
    'establecerConfiguracionGaraje',
    'establecerTipoCarga'
  ]) {
    assert.match(codigoVehiculo, new RegExp(`\\b${simbolo}\\b`));
  }

  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  const ui = crearInterfaz({ storage });
  assert.equal(ui.seleccionarPestanaMenu('garaje'), 'garaje');
  assert.equal(typeof ui.actualizarPanelGaraje, 'function');
  ui.destruir();
});

test('colisiones fase 4: clasificacion de fauna/peatones/trenes y onda expansiva de bocina H', () => {
  const clasFauna = clasificarObstaculoColision({ id: 'llama-1', tipo: 'llama', categoria: 'fauna' });
  assert.equal(clasFauna.esFaunaPeaton, true);
  assert.equal(clasFauna.motivoMulta, 'fauna');
  assert.equal(clasFauna.multaSugerida, 60);

  const clasTren = clasificarObstaculoColision({ id: 'tren-1', tipo: 'tren', categoria: 'tren' });
  assert.equal(clasTren.esTren, true);
  assert.equal(clasTren.esFaunaPeaton, false);

  const onda = evaluarOndaBocina({ x: 0, y: 0, z: -50 }, 12, [
    { id: 'bailarin-1', tipo: 'peaton', categoria: 'peaton', posicion: { x: 1, y: 0, z: -54 } },
    { id: 'llama-1', tipo: 'llama', categoria: 'fauna', posicion: { x: -2, y: 0, z: -58 } },
    { id: 'auto-1', tipo: 'auto-lento', categoria: 'vehiculo', posicion: { x: 2, y: 0, z: -56 } },
    { id: 'lejos-1', tipo: 'llama', categoria: 'fauna', posicion: { x: 0, y: 0, z: -90 } }
  ]);
  assert.equal(onda.cantidad, 3);
  assert.equal(onda.afectados.find(a => a.id === 'bailarin-1').reaccion, 'saltando-acera');
  assert.equal(onda.afectados.find(a => a.id === 'llama-1').reaccion, 'asustado');
  assert.equal(onda.afectados.find(a => a.id === 'auto-1').reaccion, 'orillado');

  let multasFauna = 0;
  let choquesTren = 0;
  let posX = 0;
  const col = crearColisiones({
    obtenerHitboxVehiculo: () => crearOBB(posX, 0, -50, 2, 2, 4, 0),
    obtenerObstaculos: () => [
      { id: 'peaton-1', tipo: 'peaton', categoria: 'peaton', esFaunaPeaton: true, halfExtents: { x: 0.6, y: 0.9, z: 0.6 }, posicion: { x: 0, y: 0, z: -50 }, rotacionY: 0 },
      { id: 'tren-cruce-1', tipo: 'tren', categoria: 'tren', esTren: true, halfExtents: { x: 9, y: 1.9, z: 1.55 }, posicion: { x: 14, y: 0, z: -50 }, rotacionY: 0 }
    ],
    alAtropellarFaunaPeaton: ev => {
      assert.equal(ev.motivoMulta, 'peaton');
      assert.equal(ev.multaSugerida, 60);
      multasFauna += 1;
    },
    alChoqueTren: ev => {
      assert.equal(ev.esTren, true);
      assert.ok(ev.intensidad >= 1.4);
      choquesTren += 1;
    }
  });

  assert.equal(col.actualizar(0.016), true);
  assert.equal(multasFauna, 1);

  col.reiniciar();
  posX = 14;
  assert.equal(col.actualizar(0.016), true);
  assert.equal(choquesTren, 1);
  col.destruir();
});

test('partida e interfaz fase 4: 10 biomas sincronizados y Turno Infinito (+18s y multiplicador)', () => {
  assert.equal(MAPAS_RUTA.length, 10);
  assert.equal(MAPAS_INTERFAZ.length, 10);
  for (const id of MAPAS_RUTA) {
    assert.ok(MAPAS_INTERFAZ.some(m => m.id === id), `MAPAS_INTERFAZ no incluye ${id}`);
    assert.ok(obtenerConsejoDonRogelio(id, 0).includes('Don Rogelio'));
  }

  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  const inf = iniciarTurnoInfinito(2026, { tiempoInicial: 30 });
  assert.equal(inf.activo, true);
  assert.equal(inf.semilla, 2026);
  assert.equal(inf.multiplicador, 1.0);
  assert.equal(BONO_TIEMPO_TURNO_INFINITO, 18);
  assert.equal(PASO_MULTIPLICADOR_TURNO_INFINITO, 0.5);

  for (let i = 1; i <= 4; i++) {
    assert.equal(registrarEntrega(i, true), true);
    assert.equal(obtenerResumenPartida().estado, 'jugando');
  }
  const estadoTras4 = obtenerEstadoTurnoInfinito();
  assert.equal(estadoTras4.entregas, 4);
  assert.equal(estadoTras4.multiplicador, 3.0);
  assert.ok(estadoTras4.tiempoRestante > 95);

  for (let i = 0; i < 600 && obtenerResumenPartida().estado === 'jugando'; i++) {
    actualizarPartida(0.25, { enCarretera: true, velocidad: 6 });
  }
  assert.equal(obtenerResumenPartida().estado, 'derrota');
});

test('escenario fase 4: 10 biomas tematicos, clima, trenes, trafico vivo reactivo a H y Turno Infinito determinista', async () => {
  const codigoThreeMock = [
    'class Vec3 { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;this.isVector3=true;} set(x,y,z){this.x=x;this.y=y;this.z=z;return this;} setScalar(s){this.x=s;this.y=s;this.z=s;return this;} copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;} clone(){return new Vec3(this.x,this.y,this.z);} lerp(v,a){this.x+=(v.x-this.x)*a;this.y+=(v.y-this.y)*a;this.z+=(v.z-this.z)*a;return this;} add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;} }',
    'class Obj3D { constructor(){this.isObject3D=true;this.children=[];this.position=new Vec3();this.rotation=new Vec3();this.scale=new Vec3(1,1,1);this.visible=true;this.name="";this.parent=null;this.userData={};this.matrixAutoUpdate=true;} add(...cs){for(const c of cs){if(!c)continue;c.parent=this;this.children.push(c);}} remove(c){const i=this.children.indexOf(c);if(i>=0){this.children.splice(i,1);c.parent=null;}} traverse(fn){fn(this);for(const c of this.children){if(c&&c.traverse)c.traverse(fn);}} getObjectByName(n){if(this.name===n)return this;for(const c of this.children){if(c&&c.getObjectByName){const r=c.getObjectByName(n);if(r)return r;}}return null;} clone(rec=true){const copy=new this.constructor(this.geometry,this.material);copy.name=this.name;copy.visible=this.visible;copy.position.copy(this.position);copy.rotation.copy(this.rotation);copy.scale.copy(this.scale);copy.userData={...this.userData};if(this.isSkinnedMesh&&this.skeleton){copy.bind(this.skeleton);}if(rec){for(const c of this.children){if(c&&c.clone)copy.add(c.clone(true));}}return copy;} updateMatrix(){this.matrixUpdated=true;} updateMatrixWorld(){this.matrixWorldUpdated=true;} }',
    'class BaseGeom { constructor(){this.attributes={};this.parameters={};} setAttribute(n,a){this.attributes[n]=a;} getAttribute(n){return this.attributes[n]||null;} setIndex(){} computeVertexNormals(){} computeBoundingBox(){} computeBoundingSphere(){} translate(){} applyMatrix4(m){this.appliedMatrix=m;} rotateX(){} rotateY(){} rotateZ(){} dispose(){} }',
    'class BaseMat { constructor(o={}){this.isMaterial=true;this.userData={};Object.assign(this,o);if(!this.color||!this.color.isColor)this.color=new Color(o.color??0xffffff);if(!this.emissive||!this.emissive.isColor)this.emissive=new Color(o.emissive??0x000000);} dispose(){this.disposed=true;} }',
    'export const SRGBColorSpace = "srgb";',
    'export const NoColorSpace = "";',
    'export const NearestFilter = 1003;',
    'export const RepeatWrapping = 1000;',
    'export const FrontSide = 0;',
    'export const DoubleSide = 2;',
    'export const BackSide = 1;',
    'export const MathUtils = { lerp(a,b,t){return a+(b-a)*t;} };',
    'export class Vector3 extends Vec3 {}',
    'export class Object3D extends Obj3D {}',
    'export class Color { constructor(c=0xffffff){this.isColor=true;this.c=c;this.r=0.5;this.g=0.5;this.b=0.5;} setHex(h){this.c=h;return this;} getHex(){return typeof this.c==="number"?this.c:0;} clone(){return new Color(this.c);} }',
    'export class FogExp2 { constructor(c,d){this.c=c;this.d=d;} }',
    'export class Group extends Obj3D {}',
    'export class Scene extends Obj3D { constructor(){super();this.isScene=true;} }',
    'export class Mesh extends Obj3D { constructor(g,m){super();this.isMesh=true;this.geometry=g;this.material=m;} }',
    'export class Bone extends Obj3D { constructor(){super();this.isBone=true;} }',
    'export class Skeleton { constructor(bones=[]){this.bones=bones;this.updatedCount=0;} update(){this.updatedCount+=1;} calculateInverses(){} dispose(){this.disposed=true;} }',
    'export class SkinnedMesh extends Mesh { constructor(g,m){super(g,m);this.isSkinnedMesh=true;this.skeleton=null;} bind(sk){this.skeleton=sk;} }',
    'export class Matrix4 { constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];} makeScale(x,y,z){this.elements[0]=x;this.elements[5]=y;this.elements[10]=z;return this;} }',
    'export class AnimationMixer { constructor(root){this.root=root;this.time=0;} clipAction(clip){return { clip, played:false, reset(){return this;}, play(){this.played=true;return this;}, fadeOut(){return this;}, setEffectiveTimeScale(){return this;} };} update(dt){this.time+=dt;} stopAllAction(){} }',
    'export class Sprite extends Obj3D { constructor(m){super();this.material=m;} }',
    'export class AmbientLight extends Obj3D {}',
    'export class HemisphereLight extends Obj3D {}',
    'export class PointLight extends Obj3D {}',
    'export class SpotLight extends Obj3D {}',
    'export class DirectionalLight extends Obj3D { constructor(){super();this.shadow={mapSize:{set(){}},camera:{}}; } }',
    'export class CanvasTexture { constructor(){this.isTexture=true;this.colorSpace="";this.repeat={set(){}};this.offset={x:0,y:0};} dispose(){} }',
    'export class CatmullRomCurve3 { constructor(p){this.points=p;} getPointAt(u,target=new Vec3()){const idx=Math.min(this.points.length-1,Math.floor(u*(this.points.length-1)));const p=this.points[idx]||new Vec3();target.copy(p);return target;} }',
    'export class BufferGeometry extends BaseGeom {}',
    'export class Float32BufferAttribute { constructor(a,s){this.array=a;this.itemSize=s;this.count=Math.floor(a.length/s);} }',
    'export class Uint16BufferAttribute { constructor(a,s){this.array=a;this.itemSize=s;this.count=Math.floor(a.length/s);} }',
    'export class BoxGeometry extends BaseGeom { constructor(w=1,h=1,d=1){super();this.parameters={width:w,height:h,depth:d};} }',
    'export class PlaneGeometry extends BaseGeom {}',
    'export class SphereGeometry extends BaseGeom { constructor(r=1){super();this.parameters={radius:r};} }',
    'export class CylinderGeometry extends BaseGeom { constructor(rt=1,rb=1,h=1){super();this.parameters={radiusTop:rt,radiusBottom:rb,height:h};} }',
    'export class ConeGeometry extends BaseGeom {}',
    'export class CapsuleGeometry extends BaseGeom {}',
    'export class CircleGeometry extends BaseGeom {}',
    'export class RingGeometry extends BaseGeom {}',
    'export class TubeGeometry extends BaseGeom {}',
    'export class TorusGeometry extends BaseGeom {}',
    'export class IcosahedronGeometry extends BaseGeom {}',
    'export class DodecahedronGeometry extends BaseGeom {}',
    'export class OctahedronGeometry extends BaseGeom {}',
    'export class MeshStandardMaterial extends BaseMat { constructor(o={}){super(o);this.isMeshStandardMaterial=true;} }',
    'export class MeshLambertMaterial extends BaseMat { constructor(o={}){super(o);this.isMeshLambertMaterial=true;} }',
    'export class MeshBasicMaterial extends BaseMat { constructor(o={}){super(o);this.isMeshBasicMaterial=true;} }',
    'export class SpriteMaterial extends BaseMat { constructor(o={}){super(o);this.isSpriteMaterial=true;} }'
  ].join('\n');

  const loaderSrc = `export async function resolve(specifier, context, nextResolve) {
    if (specifier === 'three') {
      return { shortCircuit: true, url: 'mock:three' };
    }
    return nextResolve(specifier, context);
  }
  export async function load(url, context, nextLoad) {
    if (url === 'mock:three') {
      return { shortCircuit: true, format: 'module', source: ${JSON.stringify(codigoThreeMock)} };
    }
    return nextLoad(url, context);
  }`;
  register(`data:text/javascript,${encodeURIComponent(loaderSrc)}`);

  const escMod = await import('../src/escenario.js');
  assert.equal(escMod.MAPAS_DISPONIBLES.length, 10);
  assert.equal(escMod.BIOMAS_TEMATICOS.length, 10);

  const escenaMock = { children: [], add(c) { this.children.push(c); } };
  const esc = escMod.crearEscenario(escenaMock, 'valle-del-condor');

  for (const mapa of escMod.MAPAS_DISPONIBLES) {
    const cargado = esc.cargarMapa(mapa.id);
    assert.equal(cargado.id, mapa.id);
    esc.actualizar(0.2, 2.0, { x: 0, y: 0, z: -50 });
    assert.ok(esc.obtenerPuestos().length >= 3);
  }

  esc.cargarMapa('puente-del-abismo');
  esc.actualizar(0.1, 1.6, { x: 0, y: 0, z: -130 });
  const climaViento = esc.obtenerEstadoClima();
  assert.equal(climaViento.tipoParticulas, 'viento');
  assert.ok(Math.abs(climaViento.vientoLateral) > 0.5);
  assert.ok(Math.abs(esc.obtenerInfoTerreno(0, -130).vientoLateral) > 0.5);

  esc.cargarMapa('ceja-de-selva');
  esc.actualizar(0.1, 1.0, { x: 0, y: 0, z: -45 });
  const terrenoSelva = esc.obtenerInfoTerreno(0, -45);
  assert.equal(terrenoSelva.enLluvia, true);
  assert.equal(terrenoSelva.enCharco, true);
  assert.ok(terrenoSelva.friccion < 0.5);

  esc.cargarMapa('ruta-del-tren');
  esc.actualizar(0.1, 8.2, { x: 0, y: 0, z: -94 });
  const trenes = esc.obtenerTrenes();
  assert.equal(trenes.length, 2);
  assert.ok(esc.obtenerObstaculos().some(o => o.tipo === 'tren'));

  esc.cargarMapa('pueblo-en-fiesta');
  esc.actualizar(0.1, 0.5, { x: 0, y: 0, z: -42 });
  const resBocina = esc.aplicarBocina({ x: 0, y: 0, z: -42 }, 16);
  assert.ok(resBocina.afectados >= 1);
  assert.equal(resBocina.detalles[0].reaccion, 'saltando-acera');
  esc.actualizar(0.25, 0.75, { x: 0, y: 0, z: -42 });
  const actorBailarin = esc.obtenerTraficoVivo().find(a => a.id === resBocina.detalles[0].id);
  assert.equal(actorBailarin.reaccionEstado, 'saltando-acera');

  const segA1 = escMod.generarSegmentoInfinito(777, 0);
  const segA2 = escMod.generarSegmentoInfinito(777, 0);
  const segB = escMod.generarSegmentoInfinito(999, 1);
  assert.deepEqual(segA1, segA2);
  assert.notEqual(segA1.semilla, segB.semilla);

  const estadoInf = esc.iniciarTurnoInfinito(777);
  assert.equal(estadoInf.activo, true);
  assert.equal(estadoInf.semilla, 777);
  assert.ok(estadoInf.segmentosGenerados >= 3);
  esc.actualizar(0.1, 1.0, { x: 0, y: 0, z: -380 });
  const estadoAvanzado = esc.obtenerEstadoTurnoInfinito();
  assert.ok(estadoAvanzado.segmentosGenerados >= 7);
  const terrenoInf = esc.obtenerInfoTerreno(0, -380);
  assert.equal(terrenoInf.modoInfinito, true);
  assert.equal(terrenoInf.limiteZMin, -Infinity);
  esc.destruir();
});

test('partida fase 5: Modo Carrera (podio Velocidad + Paquetes - Multas) y salas P2P de 4 letras', () => {
  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);

  const puntAlto = calcularPuntajeCarrera({ velocidadPromedioKmh: 72, tiempoSegundos: 55, cajasIntactas: 5, entregas: 3, multasSoles: 0 });
  const puntMultado = calcularPuntajeCarrera({ velocidadPromedioKmh: 72, tiempoSegundos: 55, cajasIntactas: 4, entregas: 3, multasSoles: 85 });
  assert.ok(puntAlto.total > puntMultado.total);
  assert.equal(puntMultado.descuentoMultas, 170);

  const podio = calcularPodioCarrera([
    { id: 'ia-1', nombre: 'Mateo', velocidadPromedioKmh: 60, cajas: 4, entregas: 3, multas: 25, tiempoSegundos: 70 },
    { id: 'jugador-1', nombre: 'Tú', esJugador: true, velocidadPromedioKmh: 68, cajas: 5, entregas: 3, multas: 0, tiempoSegundos: 62 },
    { id: 'ia-2', nombre: 'Camila', velocidadPromedioKmh: 65, cajas: 5, entregas: 2, multas: 0, tiempoSegundos: 78 }
  ]);
  assert.equal(podio[0].id, 'jugador-1');
  assert.equal(podio[0].posicion, 1);
  assert.equal(podio[0].medalla, 'oro');
  assert.equal(podio[1].medalla, 'plata');
  assert.equal(podio[2].medalla, 'bronce');

  const carrera = iniciarModoCarrera(MODOS_CARRERA.CARRERA_IA, { mapaId: 'valle-del-condor' });
  assert.equal(carrera.activo, true);
  assert.equal(carrera.submodo, 'carrera-ia');
  actualizarParticipanteCarrera('jugador-1', { velocidadKmh: 75, cajas: 5, entregas: 3, multas: 0, terminado: true });
  actualizarParticipanteCarrera('ia-el-toro', { nombre: 'Mateo', esIA: true, velocidadKmh: 62, cajas: 4, entregas: 2, multas: 25 });
  const fin = finalizarModoCarrera();
  assert.equal(fin.finalizada, true);
  assert.equal(fin.podio[0].id, 'jugador-1');
  salirModoCarrera();
  assert.equal(obtenerEstadoModoCarrera().activo, false);

  const codigo = generarCodigoSala();
  assert.match(codigo, /^[A-Z0-9]{4}$/);
  assert.equal(normalizarCodigoSala('ab-12!'), 'AB12');

  const canalesBus = new Map();
  const busPrueba = {
    suscribir(cod, fn) {
      if (!canalesBus.has(cod)) canalesBus.set(cod, new Set());
      canalesBus.get(cod).add(fn);
      return () => canalesBus.get(cod).delete(fn);
    },
    publicar(cod, msg) {
      for (const fn of canalesBus.get(cod) || []) {
        fn(msg);
      }
    }
  };

  let ultimoRecibidoPorB = null;
  const salaA = crearSalaP2P({ peerId: 'peer-A', nombre: 'Host Andino', bus: busPrueba });
  const salaB = crearSalaP2P({
    peerId: 'peer-B',
    nombre: 'Amigo Cordillera',
    bus: busPrueba,
    alRecibirEstado: reg => {
      ultimoRecibidoPorB = reg;
    }
  });
  const infoA = salaA.crearSala('Host Andino', 'ANDS');
  assert.equal(infoA.codigoSala, 'ANDS');
  const infoB = salaB.unirseSala('ANDS', 'Amigo Cordillera');
  assert.equal(infoB.conectada, true);
  assert.equal(salaA.obtenerPeers().length, 1);

  assert.equal(salaA.enviarEstado({ x: 1.5, y: 0, z: -48, yaw: 0.2, cajas: 4, entregas: 2, puntaje: 1250 }), true);
  assert.ok(ultimoRecibidoPorB);
  assert.equal(ultimoRecibidoPorB.z, -48);
  assert.equal(ultimoRecibidoPorB.cajas, 4);
  assert.equal(ultimoRecibidoPorB.puntaje, 1250);
  salaA.cerrarSala();
  salaB.cerrarSala();
});

test('vehiculo fase 5: 3 repartidores IA con esquive, Jugador 2 split-screen, P2P remoto y render dual', async () => {
  const vehMod = await import('../src/vehiculo.js');
  const escenaMock = { children: [], add(c) { this.children.push(c); }, remove(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); } };

  const ia = vehMod.crearRepartidoresIA(escenaMock, {
    obtenerInfoTerreno: (x, z) => ({ centroX: 0, alturaY: 0, enCarretera: Math.abs(x) <= 4.5, enPuente: false, friccion: 1 }),
    obtenerObstaculos: () => [{ id: 'roca-ia', x: 0, z: -12, radio: 1.2 }],
    obtenerPuestos: () => [{ id: 1, x: 4, z: -70, radio: 4.6 }]
  });
  assert.equal(ia.competidores.length, 3);
  const modelos = ia.competidores.map(c => c.vehiculoId);
  assert.deepEqual(modelos, ['el-toro', 'el-condor', 'el-titan']);

  for (let i = 0; i < 45; i++) {
    ia.actualizar(1 / 60);
  }
  const estadosIA = ia.obtenerEstados();
  assert.ok(estadosIA.every(e => e.z < 4));
  assert.ok(estadosIA.some(e => e.velocidadKmh > 10));
  ia.destruir();

  const j2 = vehMod.crearVehiculoJugador2(escenaMock);
  assert.equal(j2.obtenerEsquemaTeclado(), vehMod.ESQUEMAS_TECLADO.JUGADOR_2);
  const estJ2 = j2.actualizar(0.05, { acelerar: 1, girar: 0, turbo: true });
  assert.ok(estJ2.velocidad > 0);
  j2.destruir();

  const remoto = vehMod.crearVehiculoRemotoP2P(escenaMock);
  remoto.aplicarEstadoRemoto({ x: -2.2, y: 0.4, z: -85, yaw: 0.35, cajas: 3, vehiculoId: 'el-titan' });
  const estRem = remoto.actualizarInterpolacion(0.05);
  assert.equal(estRem.cajasVisibles, 3);
  assert.equal(estRem.vehiculoId, 'el-titan');
  remoto.destruir();

  const llamadasViewport = [];
  const llamadasRender = [];
  let scissorActivo = false;
  const rendererMock = {
    setScissorTest(v) { scissorActivo = v; },
    setViewport(x, y, w, h) { llamadasViewport.push([x, y, w, h]); },
    setScissor() {},
    render(esc, cam) { llamadasRender.push(cam.id); }
  };
  const cam1 = { id: 'cam1', aspect: 1, updateProjectionMatrix() {} };
  const cam2 = { id: 'cam2', aspect: 1, updateProjectionMatrix() {} };
  assert.equal(vehMod.renderizarPantallaDividida(rendererMock, escenaMock, cam1, cam2, 1280, 720), true);
  assert.deepEqual(llamadasRender, ['cam1', 'cam2']);
  assert.deepEqual(llamadasViewport[0], [0, 0, 640, 720]);
  assert.deepEqual(llamadasViewport[1], [640, 0, 640, 720]);
  assert.equal(scissorActivo, false);
});

test('partida e interfaz fase 6: musica adaptativa 10 biomas (+15% <10s), HUD Toy-Box, radar circular y Walkie-Talkie', () => {
  assert.equal(Object.keys(TEMAS_MUSICALES_BIOMA).length, 10);
  assert.equal(UMBRAL_URGENCIA_MUSICA, 10);
  assert.equal(FACTOR_TEMPO_URGENCIA, 1.15);

  for (const mapaId of MAPAS_RUTA) {
    const tema = establecerTemaMusicalBioma(mapaId);
    assert.equal(tema.id, mapaId);
    assert.ok(tema.melodia.length >= 16);
    assert.ok(tema.bpmBase >= 110);
  }

  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('cumbre-volcanica', { enMenu: false });
  const musNormal = obtenerEstadoMusicaAdaptativa();
  assert.equal(musNormal.biomaId, 'cumbre-volcanica');
  assert.equal(musNormal.urgente, false);
  assert.equal(musNormal.factorTempo, 1);

  const limiteP1 = obtenerTemporizadorPaquete(1).tiempoLimite;
  for (let t = 0; t < limiteP1 - 6; t += 0.25) {
    actualizarPartida(0.25, { enCarretera: true, velocidad: 8, clima: { viento: 0.6, lluvia: 0 } });
  }
  const musUrgente = obtenerEstadoMusicaAdaptativa();
  assert.equal(musUrgente.urgente, true);
  assert.equal(musUrgente.pulsoTensionActivo, true);
  assert.equal(musUrgente.factorTempo, 1.15);
  assert.ok(musUrgente.bpmActual > musNormal.bpmActual);
  establecerUrgenciaMusical(false);
  actualizarAudioClima({ viento: 0, lluvia: 0 });
  reproducirRogerBeepWalkie(300);

  const radar = calcularDatosRadarCircular({
    vehiculo: { x: 0, z: -50, yaw: 0 },
    puestos: [{ id: 1, x: 6, z: -70 }],
    rivales: [{ id: 'ia-1', x: -2, z: -62 }],
    trafico: [{ id: 'tren-1', tipo: 'tren', posicion: { x: 3, z: -80 } }],
    atajos: [{ x: -5, z: -60 }],
    radarMulta: { activo: true }
  });
  assert.equal(radar.radarMultaActivo, true);
  assert.ok(radar.ruta.length >= 10);
  assert.equal(radar.puestos.length, 1);
  assert.equal(radar.rivales.length, 1);
  assert.equal(radar.trafico[0].tipo, 'tren');
  assert.equal(radar.atajos.length, 1);

  const ui = crearInterfaz({ storage });
  assert.equal(ui.seleccionarPestanaMenu('carrera'), 'carrera');
  assert.equal(ui.transmitirWalkieTalkie('¡Atención al puente, sobrino!', { silencioso: true }), true);
  assert.equal(ui.obtenerEstadoWalkieTalkie().transmitiendo, true);
  assert.equal(ui.mostrarPopupFlotante('+S/ 150 ¡ENTREGA PERFECTA!', 'exito', 'Puesto 1'), true);
  const snapRadar = ui.actualizarRadarCircular({ vehiculo: { x: 0, z: -40, yaw: 0 }, puestos: [{ id: 1, x: 4, z: -70 }] });
  assert.equal(snapRadar.puestos.length, 1);
  assert.equal(ui.obtenerEstadoUI().ultimoPopupFlotante.texto, '+S/ 150 ¡ENTREGA PERFECTA!');
  ui.destruir();
});

test('bloque 1: GoldSrcMaterialFactory, SistemaGuardado 3 ranuras, FSM completa con LOADING_SCREEN y EstadoGameplay', async () => {
  const THREE = await import('three');
  const { ESTADOS_JUEGO, GameStateMachine } = await import('../src/fsm.js');
  const { CinematicCameraTrack } = await import('../src/cinematica.js');
  const { SistemaGuardado, RANURAS_GUARDADO } = await import('../src/guardado.js');
  const {
    EstadoMenuInicial,
    EstadoIntroCinematica,
    EstadoPantallaCarga,
    EstadoGameplay
  } = await import('../src/estados_juego.js');
  const { GoldSrcMaterialFactory } = await import('../src/goldsrc.js');

  const tex = new THREE.CanvasTexture();
  const matPbr = new THREE.MeshStandardMaterial({
    color: 0xcc6633,
    map: tex,
    normalMap: new THREE.CanvasTexture(),
    roughnessMap: new THREE.CanvasTexture()
  });
  const escenaGold = new THREE.Scene();
  const malla = new THREE.Mesh(new THREE.BoxGeometry(), matPbr);
  escenaGold.add(malla);
  const reporteGold = GoldSrcMaterialFactory.aplicarPoliticaEscena(escenaGold);
  assert.equal(reporteGold.mallasProcesadas, 1);
  assert.equal(reporteGold.materialesConvertidos, 1);
  assert.equal(malla.material.isMeshLambertMaterial, true);
  assert.equal(malla.material.flatShading, true);
  assert.equal(malla.material.normalMap, null);
  assert.equal(malla.material.roughnessMap, undefined);
  assert.equal(tex.minFilter, THREE.NearestFilter);
  assert.equal(tex.magFilter, THREE.NearestFilter);
  assert.equal(tex.generateMipmaps, false);

  const storageAnterior = globalThis.localStorage;
  globalThis.localStorage = crearStorageMemoria();
  try {
    assert.equal(SistemaGuardado.establecerRanuraActiva('SLOT_2'), true);
    assert.equal(SistemaGuardado.obtenerRanuraActiva(), RANURAS_GUARDADO.SLOT_2);
    const datosSlot2 = SistemaGuardado.cargarDatosRanura('SLOT_2');
    assert.equal(datosSlot2.slotId, RANURAS_GUARDADO.SLOT_2);
    assert.equal(datosSlot2.dinero, 50);
    datosSlot2.dinero = 320;
    assert.equal(SistemaGuardado.guardarDatosRanura('SLOT_2', datosSlot2), true);
    const catalogo = SistemaGuardado.obtenerCatalogoRanuras();
    assert.equal(catalogo.length, 3);
    assert.equal(catalogo[1].id, 'SLOT_2');
    assert.equal(catalogo[1].ocupada, true);
    assert.equal(catalogo[1].dinero, 320);
  } finally {
    globalThis.localStorage = storageAnterior;
  }

  let trackCompletado = false;
  const track = CinematicCameraTrack.crearSecuenciaIntroAndina({}, {
    onCompletar: () => {
      trackCompletado = true;
    }
  });
  track.iniciar();
  assert.equal(track.duracionTotal, 27);
  assert.equal(track.saltar(), true);
  assert.equal(trackCompletado, true);

  const escenaFsm = new THREE.Scene();
  const camFsm = { position: new THREE.Vector3(), up: new THREE.Vector3(), lookAt() {} };
  let renders = 0;
  const rendererFsm = { render() { renders += 1; } };
  let pasosVehiculo = 0;
  let actualizacionesEscenario = 0;
  let actualizacionesColisiones = 0;
  let actualizacionesInterfaz = 0;
  const progresosCarga = [];

  const escenarioStub = {
    grupo: new THREE.Group(),
    obstaculos: [],
    obtenerInfoTerreno: () => ({ enCarretera: true, enPuente: false, centroX: 0 }),
    obtenerEstadoClima: () => ({ vientoLateral: 0, tipoParticulas: 'ninguno' }),
    obtenerPuestos: () => [],
    obtenerTraficoVivo: () => [],
    puestoEn: () => null,
    actualizar: () => { actualizacionesEscenario += 1; }
  };
  const vehiculoStub = {
    grupo: new THREE.Group(),
    actualizar: () => { pasosVehiculo += 1; },
    obtenerEstado: () => ({ x: 0, y: 0, z: -10, velocidad: 5, detenido: false, vehiculoId: 'la-chatita' }),
    obtenerCaja: () => ({ minX: -1, maxX: 1, minZ: -11, maxZ: -9 }),
    guardarPuntoSeguro: () => {},
    actualizarCamara: () => {}
  };
  const colisionesStub = {
    actualizar: () => { actualizacionesColisiones += 1; return false; },
    estaDebugHitboxesActivo: () => false,
    intersectan: () => false
  };
  const partidaStub = {
    aplicarEscalaTiempo: dt => ({ dtEscalado: dt, enHitStop: false }),
    actualizarPartida: () => {},
    obtenerResumenPartida: () => ({ cajas: 5, entregas: 0, entregasNecesarias: 3, estado: 'jugando' }),
    obtenerEstadoModoCarrera: () => ({ activo: false }),
    esPuestoAtendido: () => false
  };
  const interfazStub = {
    estaPausado: () => false,
    estaEnCinematica: () => false,
    estaCargando: () => false,
    estaModoTrailerActivo: () => false,
    ocultarMenuInicio: () => {},
    actualizar: () => { actualizacionesInterfaz += 1; }
  };

  const estadoCarga = new EstadoPantallaCarga({
    onProgreso: p => progresosCarga.push(p.porcentaje)
  });
  const estadoGameplay = new EstadoGameplay({
    escenario: escenarioStub,
    vehiculo: vehiculoStub,
    colisiones: colisionesStub,
    partida: partidaStub,
    interfaz: interfazStub
  });

  const fsm = new GameStateMachine({ scene: escenaFsm, camera: camFsm, renderer: rendererFsm });
  fsm.registrarEstados([
    new EstadoMenuInicial(),
    new EstadoIntroCinematica(),
    estadoCarga,
    estadoGameplay
  ]);

  await fsm.cambiarEstado(ESTADOS_JUEGO.INITIAL_MENU);
  assert.equal(fsm.obtenerIdEstadoActual(), ESTADOS_JUEGO.INITIAL_MENU);
  fsm.actualizar(1 / 60);
  fsm.renderizar();
  assert.equal(renders, 1);

  await fsm.cambiarEstado(ESTADOS_JUEGO.INTRO_CINEMATIC);
  assert.equal(fsm.obtenerIdEstadoActual(), ESTADOS_JUEGO.INTRO_CINEMATIC);
  assert.equal(escenaFsm.children.some(c => c.name === 'fondo_menu_inicial_goldsrc'), false);

  let bloqueadoDuranteCarga = false;
  await fsm.transicionarConCarga(ESTADOS_JUEGO.GAMEPLAY, [
    {
      etiqueta: 'Paso 1',
      ejecutar: async reportar => {
        bloqueadoDuranteCarga = fsm.estaSimulacionBloqueada() && estadoCarga.estaBloqueandoSimulacion();
        fsm.actualizar(1 / 30);
        reportar(0.5, 'Mitad');
        await Promise.resolve();
        reportar(1, 'Completo');
      }
    }
  ]);

  assert.equal(bloqueadoDuranteCarga, true);
  assert.equal(pasosVehiculo, 0);
  assert.ok(progresosCarga.includes(50));
  assert.ok(progresosCarga.includes(100));
  assert.equal(fsm.obtenerIdEstadoActual(), ESTADOS_JUEGO.GAMEPLAY);
  assert.equal(fsm.estaSimulacionBloqueada(), false);

  fsm.actualizar(1 / 30);
  fsm.renderizar();
  assert.ok(pasosVehiculo >= 1);
  assert.ok(actualizacionesEscenario >= 1);
  assert.ok(actualizacionesColisiones >= 1);
  assert.ok(actualizacionesInterfaz >= 1);

  await fsm.destruir();

  const html = readFileSync('index.html', 'utf8');
  assert.ok(html.includes('./src/fsm.js'));
  assert.ok(html.includes('./src/estados_juego.js'));
  assert.ok(html.includes('./src/goldsrc.js'));
  assert.ok(html.includes('GameStateMachine'));
  assert.ok(html.includes('GoldSrcMaterialFactory.aplicarPoliticaEscena'));
});

test('bloque 2: mapas modulares JSON, tilesets 3D GoldSrc, colisiones OBB asincronas, triggers y cola LOADING_SCREEN', async () => {
  const THREE = await import('three');
  const { ESTADOS_JUEGO, GameStateMachine } = await import('../src/fsm.js');
  const { EstadoPantallaCarga, EstadoGameplay } = await import('../src/estados_juego.js');
  const {
    TIPOS_MODULO_MAPA,
    MAPAS_MODULARES_CATALOGO,
    resolverMapaModularParaBioma,
    validarEsquemaMapaModular,
    CargadorMapasModulares
  } = await import('../src/mapas_modulares.js');

  assert.equal(Object.keys(MAPAS_MODULARES_CATALOGO).length, 2);
  assert.equal(resolverMapaModularParaBioma('valle-del-condor'), 'paso_andino');
  assert.equal(resolverMapaModularParaBioma('mina-de-potosi'), 'sector_minero');
  assert.equal(resolverMapaModularParaBioma('sector_minero'), 'sector_minero');

  const tiposEsperados = Object.values(TIPOS_MODULO_MAPA);
  for (const idMapa of ['paso_andino', 'sector_minero']) {
    const crudo = JSON.parse(readFileSync(`assets/maps/${idMapa}.json`, 'utf8'));
    const validacion = validarEsquemaMapaModular(crudo);
    assert.equal(validacion.valido, true, `${idMapa}.json invalido: ${validacion.errores.join(', ')}`);
    const tiposEnMapa = new Set(crudo.nodos.map(n => n.tipo));
    for (const tipo of tiposEsperados) {
      assert.equal(tiposEnMapa.has(tipo), true, `${idMapa}.json no incluye modulo tipo ${tipo}`);
    }
    assert.ok(Array.isArray(crudo.triggers) && crudo.triggers.length >= 4);
  }

  const servidor = crearServidor();
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  const { port } = servidor.address();
  try {
    for (const idMapa of ['paso_andino', 'sector_minero']) {
      const res = await fetch(`http://127.0.0.1:${port}/assets/maps/${idMapa}.json`);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type') || '', /application\/json/);
      const jsonHttp = await res.json();
      assert.equal(jsonHttp.id, idMapa);
    }
  } finally {
    await new Promise(resolve => servidor.close(resolve));
  }

  const escenaPaso = new THREE.Scene();
  const eventosDisparados = [];
  const cargador = new CargadorMapasModulares({
    escena: escenaPaso,
    alDispararTrigger: ev => eventosDisparados.push(ev)
  });

  const resumenPaso = await cargador.cargarMapaAsincrono('paso_andino');
  assert.equal(resumenPaso.id, 'paso_andino');
  assert.equal(resumenPaso.tema, 'andino');
  assert.equal(resumenPaso.tiposPresentes.length, 5);
  assert.ok(resumenPaso.cantidadColisionesOBB >= 10);
  assert.ok(resumenPaso.cantidadTriggers >= 4);
  assert.ok(resumenPaso.reporteGoldSrc.mallasProcesadas > 30);

  const conteoMallasPorTipo = new Map();
  for (const mod of cargador.obtenerModulos()) {
    assert.equal(mod.grupo.userData.goldSrcProcesado, true);
    let mallas = 0;
    mod.grupo.traverse(nodo => {
      if (nodo && nodo.isMesh) {
        mallas += 1;
        assert.equal(
          Boolean(nodo.material.isMeshLambertMaterial || nodo.material.isMeshBasicMaterial),
          true,
          `Material no GoldSrc en ${mod.id}`
        );
        assert.equal(nodo.material.flatShading, true);
        assert.equal(nodo.material.normalMap ?? null, null);
        assert.equal(nodo.material.roughnessMap, undefined);
        assert.equal(nodo.material.userData.goldSrcEstilizado, true);
      }
    });
    assert.ok(mallas >= 4, `Modulo ${mod.id} tiene geometria insuficiente`);
    conteoMallasPorTipo.set(mod.tipo, mallas);
  }
  assert.equal(conteoMallasPorTipo.size, 5);

  const obbLibre = crearOBB(0, 0, -24, 2, 2, 4, 0);
  const resLibre = await cargador.evaluarColisionesOBBAsincronas(obbLibre);
  assert.equal(resLibre.colision, false);
  assert.equal(resLibre.totalEvaluados, resumenPaso.cantidadColisionesOBB);

  const obbChoqueMuro = crearOBB(-8.1, 0, -96, 2, 2, 4, 0);
  const resChoque = await cargador.evaluarColisionesOBBAsincronas(obbChoqueMuro);
  assert.equal(resChoque.colision, true);
  assert.ok(resChoque.impactos.some(imp => imp.nodoId === 'paso_tunel_quebrada'));

  let choquesModular = 0;
  const colConModular = crearColisiones({
    obtenerHitboxVehiculo: () => crearOBB(-8.1, 0, -96, 2, 2, 4, 0),
    obtenerObstaculos: () => cargador.obtenerObstaculosCompatibles(),
    avisarChoque: () => {
      choquesModular += 1;
    }
  });
  assert.equal(colConModular.actualizar(0.016), true);
  assert.equal(choquesModular, 1);
  colConModular.destruir();

  const trgEntrada = cargador.evaluarTriggers({ x: 0, y: 0.5, z: -82, yaw: 0 }, 1.0);
  assert.equal(trgEntrada.length, 1);
  assert.equal(trgEntrada[0].id, 'trg_paso_tunel_entrada');
  assert.equal(eventosDisparados.length, 1);

  const trgRepetidoDentro = cargador.evaluarTriggers({ x: 0, y: 0.5, z: -82, yaw: 0 }, 1.5);
  assert.equal(trgRepetidoDentro.length, 0);

  cargador.evaluarTriggers({ x: 0, y: 0.5, z: -20, yaw: 0 }, 2.0);
  const trgEnCooldown = cargador.evaluarTriggers({ x: 0, y: 0.5, z: -82, yaw: 0 }, 2.5);
  assert.equal(trgEnCooldown.length, 0);

  cargador.evaluarTriggers({ x: 0, y: 0.5, z: -20, yaw: 0 }, 4.5);
  const trgPostCooldown = cargador.evaluarTriggers({ x: 0, y: 0.5, z: -82, yaw: 0 }, 5.0);
  assert.equal(trgPostCooldown.length, 1);

  const escenaFsm = new THREE.Scene();
  const camFsm = { position: new THREE.Vector3(), up: new THREE.Vector3(), lookAt() {} };
  const rendererFsm = { render() {} };
  const cargadorFsm = new CargadorMapasModulares({ escena: escenaFsm });
  const triggersFsm = [];
  cargadorFsm.suscribirTrigger(ev => triggersFsm.push(ev));

  let pasosSimulacion = 0;
  let bloqueadoEnCargaModular = false;
  const progresosModular = [];

  const estadoCarga = new EstadoPantallaCarga({
    onProgreso: p => progresosModular.push(p.porcentaje)
  });
  const estadoGameplay = new EstadoGameplay({
    mapasModulares: cargadorFsm,
    escenario: {
      grupo: new THREE.Group(),
      obstaculos: [],
      obtenerInfoTerreno: () => ({ enCarretera: true, enPuente: false, centroX: 0 }),
      obtenerEstadoClima: () => ({ vientoLateral: 0, tipoParticulas: 'ninguno' }),
      obtenerPuestos: () => [],
      obtenerTraficoVivo: () => [],
      puestoEn: () => null,
      actualizar: () => {}
    },
    vehiculo: {
      grupo: new THREE.Group(),
      actualizar: () => { pasosSimulacion += 1; },
      obtenerEstado: () => ({ x: 0, y: 0.5, z: -56, velocidad: 6, detenido: false, vehiculoId: 'la-chatita' }),
      obtenerCaja: () => crearCajaAABB(0, -56, 2, 4, 2),
      guardarPuntoSeguro: () => {},
      actualizarCamara: () => {}
    },
    colisiones: {
      actualizar: () => false,
      estaDebugHitboxesActivo: () => false,
      intersectan: () => false
    },
    partida: {
      aplicarEscalaTiempo: dt => ({ dtEscalado: dt, enHitStop: false }),
      actualizarPartida: () => {},
      obtenerResumenPartida: () => ({ cajas: 5, entregas: 0, entregasNecesarias: 3, estado: 'jugando' }),
      obtenerEstadoModoCarrera: () => ({ activo: false }),
      esPuestoAtendido: () => false
    },
    interfaz: {
      estaPausado: () => false,
      estaEnCinematica: () => false,
      estaCargando: () => false,
      estaModoTrailerActivo: () => false,
      ocultarMenuInicio: () => {},
      actualizar: () => {}
    }
  });

  const fsm = new GameStateMachine({
    scene: escenaFsm,
    camera: camFsm,
    renderer: rendererFsm,
    datosCompartidos: { mapasModulares: cargadorFsm }
  });
  fsm.registrarEstados([estadoCarga, estadoGameplay]);

  const tareasSectorMinero = cargadorFsm.crearTareasCargaModular('sector_minero', { escena: escenaFsm });
  assert.equal(tareasSectorMinero.length, 3);
  const tareaOriginal = tareasSectorMinero[1].ejecutar;
  tareasSectorMinero[1].ejecutar = async (reportar, ctx) => {
    bloqueadoEnCargaModular = fsm.estaSimulacionBloqueada() && estadoCarga.estaBloqueandoSimulacion();
    fsm.actualizar(1 / 30);
    return tareaOriginal(reportar, ctx);
  };

  await fsm.transicionarConCarga(ESTADOS_JUEGO.GAMEPLAY, tareasSectorMinero);
  assert.equal(bloqueadoEnCargaModular, true);
  assert.equal(pasosSimulacion, 0);
  assert.ok(progresosModular.includes(100));
  assert.equal(fsm.obtenerIdEstadoActual(), ESTADOS_JUEGO.GAMEPLAY);
  assert.equal(cargadorFsm.obtenerResumenMapa().id, 'sector_minero');
  assert.equal(cargadorFsm.obtenerResumenMapa().tiposPresentes.length, 5);
  assert.equal(escenaFsm.children.includes(cargadorFsm.grupoRaiz), true);

  fsm.actualizar(1 / 30);
  assert.ok(pasosSimulacion >= 1);
  assert.ok(triggersFsm.some(t => t.id === 'trg_minero_socavon_entrada'));

  cargador.destruir();
  assert.equal(cargador.grupoRaiz.children.length, 0);
  cargadorFsm.destruir();
  await fsm.destruir();

  const html = readFileSync('index.html', 'utf8');
  assert.ok(html.includes('./src/mapas_modulares.js'));
  assert.ok(html.includes('CargadorMapasModulares'));
  assert.ok(html.includes('crearTareasCargaModular'));
});

test('bloque 3: animacion_rig (GltfModelNormalizer, SkeletonRigController, PivotSocketRegistry) integrado en vehiculo y escenario', async () => {
  const THREE = await import('three');
  const {
    NOMBRES_HUESOS_REPARTIDOR,
    ESTADOS_ANIMACION_RIG,
    SOCKETS_ESTANDAR_REPARTIDOR,
    PERFILES_RIG_VEHICULO,
    GltfModelNormalizer,
    SkeletonRigController,
    PivotSocketRegistry,
    crearRigRepartidorProcedural
  } = await import('../src/animacion_rig.js');
  const vehMod = await import('../src/vehiculo.js');
  const escMod = await import('../src/escenario.js');

  assert.ok(Object.keys(SOCKETS_ESTANDAR_REPARTIDOR).includes('sombrero'));
  assert.ok(Object.keys(SOCKETS_ESTANDAR_REPARTIDOR).includes('carga'));
  assert.ok(Object.keys(SOCKETS_ESTANDAR_REPARTIDOR).includes('accesorio_espalda'));
  assert.ok(Object.keys(SOCKETS_ESTANDAR_REPARTIDOR).includes('brazo_izquierdo'));
  assert.ok(Object.keys(SOCKETS_ESTANDAR_REPARTIDOR).includes('pierna_derecha'));
  assert.equal(Object.keys(PERFILES_RIG_VEHICULO).length, 4);

  const texGltf = new THREE.CanvasTexture();
  const matPbrGltf = new THREE.MeshStandardMaterial({
    color: 0xcc4422,
    map: texGltf,
    normalMap: new THREE.CanvasTexture(),
    roughnessMap: new THREE.CanvasTexture()
  });
  const gltfSceneMock = new THREE.Group();
  gltfSceneMock.name = 'repartidor_glb';
  gltfSceneMock.position.set(12, 5, -7);
  gltfSceneMock.scale.set(2, 2, 2);

  const boneRaiz = new THREE.Bone();
  boneRaiz.name = 'Root';
  const boneTorso = new THREE.Bone();
  boneTorso.name = 'Spine';
  const boneCabeza = new THREE.Bone();
  boneCabeza.name = 'Head';
  boneCabeza.position.set(0, 0.5, 0);
  boneRaiz.add(boneTorso);
  boneTorso.add(boneCabeza);

  const skinnedGeo = new THREE.CylinderGeometry(0.2, 0.25, 1.0);
  const skinnedMock = new THREE.SkinnedMesh(skinnedGeo, matPbrGltf);
  skinnedMock.add(boneRaiz);
  const skelMock = new THREE.Skeleton([boneRaiz, boneTorso, boneCabeza]);
  skinnedMock.bind(skelMock);
  gltfSceneMock.add(skinnedMock);

  const staticProp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: 0x336699 }));
  staticProp.scale.set(0, 1.5, 1.5);
  gltfSceneMock.add(staticProp);

  const loaderMock = {
    async loadAsync(url) {
      if (url.includes('inexistente')) {
        throw new Error('404-no-encontrado');
      }
      return {
        scene: gltfSceneMock,
        animations: [{ name: 'ConducirClip', duration: 1.5 }]
      };
    }
  };

  const normalizador = new GltfModelNormalizer({ loader: loaderMock });
  const resGltf = await normalizador.cargarModelo('./assets/models/repartidor.glb', {
    alturaObjetivo: 1.8,
    hornearMatricesEstaticas: true
  });
  assert.equal(resGltf.ok, true);
  assert.equal(resGltf.esFallback, false);
  assert.equal(resGltf.skinnedMeshes.length, 1);
  assert.equal(resGltf.huesos.length, 3);
  assert.equal(resGltf.reporteGoldSrc.mallasProcesadas, 2);
  assert.equal(resGltf.reporteGoldSrc.materialesConvertidos, 2);
  assert.equal(skinnedMock.material.isMeshLambertMaterial, true);
  assert.equal(skinnedMock.material.flatShading, true);
  assert.equal(skinnedMock.material.normalMap, null);
  assert.equal(skinnedMock.material.roughnessMap, undefined);
  assert.equal(texGltf.minFilter, THREE.NearestFilter);
  assert.equal(texGltf.magFilter, THREE.NearestFilter);
  assert.equal(texGltf.generateMipmaps, false);
  assert.equal(staticProp.scale.x, 1);
  assert.ok(resGltf.metricasNormalizacion.matricesNormalizadas > 0);
  assert.equal(resGltf.raiz.userData.normalizadoRig, true);

  const ctrlGltf = new SkeletonRigController({
    raiz: resGltf.raiz,
    huesos: resGltf.huesos,
    skinnedMeshes: resGltf.skinnedMeshes,
    esqueletos: resGltf.esqueletos,
    animaciones: resGltf.animaciones
  });
  assert.equal(ctrlGltf.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.CABEZA), boneCabeza);
  assert.equal(ctrlGltf.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.TORSO), boneTorso);
  assert.equal(ctrlGltf.reproducirClip('ConducirClip'), true);
  ctrlGltf.actualizarConduccion(0.05, { anguloDireccion: 0.4, rollSuspension: 0.15, pitchSuspension: -0.1, velocidad: 14 });
  assert.ok(Math.abs(boneCabeza.rotation.z) > 0.05);
  assert.ok(skelMock.updatedCount >= 1);
  ctrlGltf.destruir();

  const resFallback = await normalizador.cargarModelo('./assets/models/inexistente.glb', {
    fallbackBuilder: () => crearRigRepartidorProcedural({ modo: 'peaton' }).raiz
  });
  assert.equal(resFallback.ok, true);
  assert.equal(resFallback.esFallback, true);
  assert.equal(resFallback.origen, 'fallback-procedural');

  const rigProc = crearRigRepartidorProcedural({ modo: 'conduccion' });
  assert.ok(rigProc.skinnedMesh && rigProc.skinnedMesh.isSkinnedMesh);
  assert.ok(rigProc.huesos.length >= 13);
  assert.equal(rigProc.sockets.tieneSocket('sombrero'), true);
  assert.equal(rigProc.sockets.tieneSocket('accesorio_espalda'), true);
  assert.equal(rigProc.sockets.tieneSocket('mano_derecha'), true);
  assert.equal(rigProc.sockets.tieneSocket('carga'), true);

  const sombreroPrueba = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
  sombreroPrueba.position.set(0, -0.5, 0);
  const resAcoploSombrero = rigProc.sockets.acoplarObjeto('sombrero', sombreroPrueba, { preservarTransformacion: true });
  assert.equal(resAcoploSombrero.ok, true);
  assert.equal(resAcoploSombrero.corregido, true);
  assert.equal(sombreroPrueba.material.isMeshLambertMaterial, true);
  assert.equal(sombreroPrueba.material.flatShading, true);

  const mochilaPrueba = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.15), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
  const resAcoploAcc = rigProc.sockets.acoplarObjeto('accesorio_espalda', mochilaPrueba, { offset: { x: 0, y: 0, z: -0.2 } });
  assert.equal(resAcoploAcc.ok, true);
  assert.equal(resAcoploAcc.corregido, true);

  const validacionSockets = rigProc.sockets.validarAntiClipping();
  assert.equal(validacionSockets.sinClipping, true);
  assert.ok(validacionSockets.verificados >= 10);
  rigProc.destruir();

  const escenaTest = new THREE.Scene();
  const veh = vehMod.crearVehiculo(escenaTest, { registrarComoPrincipal: false });
  const rigVeh = veh.obtenerRigRepartidor();
  const socketsVeh = veh.obtenerPivotSockets();
  assert.ok(rigVeh instanceof SkeletonRigController);
  assert.ok(socketsVeh instanceof PivotSocketRegistry);
  assert.equal(socketsVeh.tieneSocket('sombrero'), true);
  assert.equal(socketsVeh.tieneSocket('carga_0'), true);
  assert.equal(socketsVeh.tieneSocket('mano_izquierda'), true);
  veh.actualizar(0.05, { acelerar: 1, girar: 0.7 });
  assert.ok(Math.abs(rigVeh.obtenerResumen().rotacionCabeza.y) > 0.01);
  veh.establecerSombrero('chullo-andino');
  veh.cambiarVehiculo('el-titan');
  assert.equal(socketsVeh.validarAntiClipping().sinClipping, true);
  const resGltfFallbackVeh = await veh.cargarModeloRepartidorGLTF('./assets/models/inexistente.glb', { loader: loaderMock });
  assert.equal(resGltfFallbackVeh.usandoFallbackProcedural, true);
  const resGltfOkVeh = await veh.cargarModeloRepartidorGLTF('./assets/models/repartidor.glb', { loader: loaderMock });
  assert.equal(resGltfOkVeh.ok, true);
  assert.equal(resGltfOkVeh.usandoFallbackProcedural, false);
  assert.equal(socketsVeh.validarAntiClipping().sinClipping, true);
  veh.destruir();

  const esc = escMod.crearEscenario(escenaTest, 'pueblo-en-fiesta');
  const rigsFiesta = esc.obtenerRigsActivos();
  assert.ok(rigsFiesta.length >= 5);
  assert.ok(rigsFiesta[0].rig instanceof SkeletonRigController);
  assert.equal(rigsFiesta[0].sockets.tieneSocket('sombrero'), true);
  assert.equal(rigsFiesta[0].sockets.validarAntiClipping().sinClipping, true);
  esc.actualizar(0.1, 1.2, { x: 0, y: 0, z: -42 });
  assert.equal(rigsFiesta[0].rig.obtenerResumen().estadoActual, ESTADOS_ANIMACION_RIG.BAILANDO);

  esc.iniciarCinematicaIntro();
  const rigsCine = esc.obtenerRigsActivos();
  assert.equal(rigsCine.length, 1);
  assert.equal(rigsCine[0].id, 'repartidor-intro');
  const camMock = { position: new THREE.Vector3(), lookAt() {} };
  for (let i = 0; i < 160; i++) {
    esc.actualizarCinematicaIntro(camMock, 0.1);
  }
  assert.equal(rigsCine[0].sockets.validarAntiClipping().sinClipping, true);

  const actorFallback = await esc.cargarModeloActorGLTF('./assets/models/inexistente.glb', { loader: loaderMock });
  assert.equal(actorFallback.ok, true);
  assert.equal(actorFallback.esFallback, true);
  assert.ok(actorFallback.controlador instanceof SkeletonRigController);
  actorFallback.controlador.destruir();
  esc.destruir();
});

test('bloque 4: rescate fisicas y mecanicas (slip angle, frenos termicos + motor, soroche >4000m, quimica, eventos andinos, radio y chicha)', async () => {
  const THREE = await import('three');
  const {
    calcularDerrapeSlipAngle,
    ThermalBrakeSystem,
    AltitudeHypoxia,
    ETAPAS_FRENO_MOTOR,
    calcularAltitudBioma
  } = await import('../src/fisica_andina.js');
  const {
    crearBusEventosAndinos,
    CargoChemistry,
    crearBahiaCargaDesdeTipo,
    DynamicEventsEngine,
    TIPOS_EVENTO_ANDINO,
    CADENA_ALIMENTICIA,
    FUEGO_FIESTA,
    HUMEDAD_FATAL
  } = await import('../src/quimica_eventos.js');
  const {
    RadioCumbreAM,
    ParanormalRadio,
    TuneoChichaVisuals,
    PARANORMAL_EVENTS,
    CHICHA_BUMPER_PHRASES,
    SANTITOS_RPG_CATALOG,
    FRANKENSTEIN_MODS
  } = await import('../src/radio_chicha.js');
  const vehMod = await import('../src/vehiculo.js');

  const resSlip = calcularDerrapeSlipAngle({
    dt: 0.05,
    velocidad: 16,
    velocidadLateral: -2.2,
    velocidadAngular: 2.1,
    girar: 1,
    friccion: 0.42,
    frenoMano: true,
    inerciaLateral: 1.15
  });
  assert.equal(resSlip.derrapando, true);
  assert.ok(Math.abs(resSlip.slipAngleDeg) > 5);
  assert.ok(resSlip.intensidadDerrape > 0.2);

  const frenosSys = new ThermalBrakeSystem();
  const frenosEst = frenosSys.createState({ classId: 'el-titan' });
  for (let i = 0; i < 240; i += 1) {
    frenosSys.step(
      frenosEst,
      { brake: 1, throttle: 0, gear: 3, engineBrakeStage: ETAPAS_FRENO_MOTOR.OFF },
      { classId: 'el-titan', speedMs: 22, massKg: 6200, altitudeMeters: 4400, slopeRad: -0.14, tick: i },
      0.1
    );
  }
  assert.ok(frenosEst.temperatureC > 450);
  assert.ok(frenosEst.fadeFactor > 0.15);
  assert.ok(frenosEst.smokeIntensity > 0.3);

  const resShock = frenosSys.step(
    frenosEst,
    { brake: 0.5, throttle: 0, gear: 2, engineBrakeStage: ETAPAS_FRENO_MOTOR.HIGH },
    { classId: 'el-titan', speedMs: 16, massKg: 6200, altitudeMeters: 4400, slopeRad: -0.12, wetness: 0.9, waterImmersion: 0.8 },
    0.1
  );
  assert.equal(resShock.engineBrakeActive, true);
  assert.ok(resShock.engineBrakeForceN > 1000);
  if (frenosEst.temperatureC >= 510) {
    assert.equal(resShock.thermalShockTriggered, true);
    assert.ok(frenosEst.warpedFactor > 0);
  }
  frenosSys.coolDownAndBleed(frenosEst);
  assert.equal(frenosEst.failed, false);
  assert.ok(frenosEst.temperatureC <= 60);

  const sorocheSys = new AltitudeHypoxia();
  const estBajo = sorocheSys.createState({ nitroInstalled: true, nitroTank: 100 });
  const resBajo = sorocheSys.step(estBajo, { throttle: 1, nitro: false }, { classId: 'la-chatita', altitudeMeters: 500, rpm: 3200 }, 0.1);
  assert.equal(resBajo.sorocheActive, false);
  assert.ok(resBajo.powerMultiplier > 0.92);

  const estAlto = sorocheSys.createState({ nitroInstalled: true, nitroTank: 100 });
  const resAlto = sorocheSys.step(estAlto, { throttle: 1, nitro: false }, { classId: 'la-chatita', altitudeMeters: 4850, rpm: 3200 }, 0.1);
  assert.equal(resAlto.sorocheActive, true);
  assert.ok(resAlto.powerMultiplier < resBajo.powerMultiplier - 0.25);
  assert.equal(resAlto.band.id, 'janca_ticlio');
  const resAltoNitro = sorocheSys.step(estAlto, { throttle: 1, nitro: true }, { classId: 'la-chatita', altitudeMeters: 4850, rpm: 3200 }, 0.1);
  assert.equal(resAltoNitro.nitroActive, true);
  assert.ok(resAltoNitro.powerMultiplier > resAlto.powerMultiplier + 0.3);

  assert.ok(calcularAltitudBioma('nevado-huascaran', 0, -100) > 4600);
  assert.ok(calcularAltitudBioma('dunas-costeras', 0, 0) < 500);

  const bus = crearBusEventosAndinos();
  const quim = new CargoChemistry({ eventBus: bus });
  const estQuim = quim.createState();
  const bahiaMixta = crearBahiaCargaDesdeTipo('estandar', {
    items: [
      'perro_chacra',
      'gallinas_jaula',
      'saco_maiz',
      'olla_pachamanca',
      'caja_cohetes',
      'balon_gas_glp',
      'saco_cemento'
    ],
    tarpEquipped: false
  });
  const reaccionesVistas = new Set();
  let impulsoDetectado = false;
  for (let i = 0; i < 40; i += 1) {
    const rep = quim.step(
      estQuim,
      bahiaMixta,
      { impactG: i === 25 ? 4.0 : 0.8, brakeSparkIntensity: 0.9, rainIntensity: 0.95, sloshWaterLiters: 1.5, tick: i },
      0.15
    );
    for (const r of rep.reactionsTriggered) reaccionesVistas.add(r);
    if (Math.abs(rep.netImpulseN.fz) > 1000) impulsoDetectado = true;
  }
  assert.equal(reaccionesVistas.has(CADENA_ALIMENTICIA), true);
  assert.equal(reaccionesVistas.has(FUEGO_FIESTA), true);
  assert.equal(reaccionesVistas.has(HUMEDAD_FATAL), true);
  assert.equal(reaccionesVistas.has('gas_missile'), true);
  assert.equal(impulsoDetectado, true);
  assert.ok(estQuim.chickensInCabin >= 3);
  assert.ok(estQuim.cabinVisionPenalty > 0.4);
  assert.ok(estQuim.petrifiedCount >= 1);

  const radio = new RadioCumbreAM({ eventBus: bus });
  const eventos = new DynamicEventsEngine({ eventBus: bus });
  const resHuaico = eventos.triggerEvent(TIPOS_EVENTO_ANDINO.HUAICO, { biomeId: 'ceja-de-selva', intensity: 0.8 }, 10);
  assert.equal(resHuaico.ok, true);
  assert.ok(resHuaico.event.effects.frictionMultiplier < 0.7);
  const repRadio = radio.step(0.1, { biomeId: 'ceja-de-selva', altitudeMeters: 1650, rainIntensity: 0.4, inTunnel: false, timeOfDayHours: 14, tick: 11 });
  assert.equal(repRadio.speaking, true);
  assert.ok(repRadio.currentBroadcast.text.toLowerCase().includes('huaico'));
  const repTunel = radio.computeReception({ inTunnel: true, altitudeMeters: 4300, stormIntensity: 0.8, timeOfDayHours: 14 });
  assert.ok(repTunel.signalQuality < 0.25);
  radio.dispose();

  const para = new ParanormalRadio({ eventBus: bus });
  const telDia = para.step(0.1, { timeOfDayHours: 14, radioFrequencyKhz: 1313, altitudeMeters: 4400 });
  assert.equal(telDia.inWindow, false);
  assert.equal(telDia.active, false);
  const telMadrugada = para.step(0.1, { timeOfDayHours: 2, radioFrequencyKhz: 1313, altitudeMeters: 4400, fogDensity: 0.7, nearAnimita: true });
  assert.equal(telMadrugada.inWindow, true);
  assert.equal(telMadrugada.active, true);
  assert.ok(para.triggerEncounter(PARANORMAL_EVENTS.PASAJERA_FANTASMA, { intensity: 0.7 }, 20).ok);
  const resPasajera = para.respondToPasajera('respectful_drop', { karma: 10 }, 21);
  assert.equal(resPasajera.outcome, 'blessing_of_the_road');
  assert.ok(para.triggerEncounter(PARANORMAL_EVENTS.IRA_DE_LOS_APUS, { intensity: 0.8 }, 22).ok);
  const resChalla = para.offerChalla({ hasCocaLeaves: true }, 23);
  assert.equal(resChalla.outcome, 'apus_appeased');

  const tuneo = new TuneoChichaVisuals();
  assert.ok(CHICHA_BUMPER_PHRASES.length >= 6);
  assert.ok(SANTITOS_RPG_CATALOG.ekeko.tipMultiplier > 1.1);
  assert.ok(FRANKENSTEIN_MODS.bus_engine_swap.powerFactor > 1.3);
  tuneo.applyChichaPreset({ phrase: CHICHA_BUMPER_PHRASES[2], santitoId: 'ekeko', frankensteinArmor: true });
  tuneo.installFrankensteinMod('tractor_tires');
  const perks = tuneo.getActivePerks();
  assert.equal(perks.santito, 'Ekeko de la Abundancia');
  assert.ok(perks.mudGripBonus >= 0.45);
  assert.ok(perks.rockImpactMitigation >= 0.4);

  const escenaTest = new THREE.Scene();
  const veh = vehMod.crearVehiculo(escenaTest, { registrarComoPrincipal: false });
  veh.configurarTuneoChicha({ phrase: 'NO CORRO, VUELO BAJITO', santitoId: 'senor_muruhuay', neonColor: 0x00ffff });
  const grupoChicha = veh.carroceriaGrupo.getObjectByName('tuneo_chicha_goldsrc');
  assert.ok(grupoChicha);
  let mallasChicha = 0;
  grupoChicha.traverse((n) => {
    if (n && n.isMesh) {
      mallasChicha += 1;
      assert.equal(Boolean(n.material.isMeshBasicMaterial || n.material.isMeshLambertMaterial), true);
      assert.equal(n.material.normalMap ?? null, null);
      assert.equal(n.material.roughnessMap, undefined);
    }
  });
  assert.ok(mallasChicha >= 3);

  for (let i = 0; i < 35; i += 1) {
    veh.actualizar(0.05, { acelerar: 1, girar: 0 }, { alturaY: 0, friccion: 1, enCarretera: true, altitudMsnm: 500 });
  }
  const velCosta = veh.obtenerVelocidad();
  veh.reiniciar();
  for (let i = 0; i < 35; i += 1) {
    veh.actualizar(0.05, { acelerar: 1, girar: 0 }, { alturaY: 0, friccion: 1, enCarretera: true, altitudMsnm: 4900 });
  }
  const estSorocheVeh = veh.obtenerEstado();
  assert.equal(estSorocheVeh.sorocheActivo, true);
  assert.ok(estSorocheVeh.velocidad < velCosta, 'Soroche sobre 4000 msnm debe reducir potencia del vehiculo');

  const estDerrapeVeh = veh.actualizar(0.05, { acelerar: 0, girar: 1, frenoMano: true }, { alturaY: 0, friccion: 0.4, enCarretera: true, altitudMsnm: 3200 });
  assert.equal(estDerrapeVeh.derrapando, true);
  assert.ok(Math.abs(estDerrapeVeh.slipAngleDeg) > 0);

  veh.establecerEtapaFrenoMotor(ETAPAS_FRENO_MOTOR.HIGH);
  const estMotorBrake = veh.actualizar(0.05, { acelerar: 0, girar: 0 }, { alturaY: 0, friccion: 1, enCarretera: true, pendienteRad: -0.15 });
  assert.equal(estMotorBrake.frenoMotorEtapa, ETAPAS_FRENO_MOTOR.HIGH);
  assert.ok(estMotorBrake.marchaRecomendada <= 3);

  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('nevado-huascaran', { enMenu: false });
  configurarBahiaQuimicaCarga({ tipoCarga: 'ultra-pesada', items: ['saco_cemento'], tarpEquipped: false });
  const evSismo = dispararEventoAndino(TIPOS_EVENTO_ANDINO.SISMO, { intensity: 0.85, durationSec: 10 });
  assert.equal(evSismo.ok, true);
  assert.ok(obtenerEstadoEventosAndinos().activeEvent.type === TIPOS_EVENTO_ANDINO.SISMO);
  assert.ok(obtenerEstadoEventosAndinos().effects.cameraShake > 0);

  establecerHoraAndina(2);
  assert.equal(sintonizarRadioAndina('frecuencia_misterio').ok, true);
  actualizarPartida(0.2, {
    velocidad: 12,
    acelerando: true,
    enCarretera: true,
    altitudMsnm: 4700,
    clima: { viento: 0.3, lluvia: 0.9 }
  });
  const radioPartida = obtenerEstadoRadioAndina();
  assert.equal(radioPartida.paranormal.inWindow, true);
  assert.equal(radioPartida.paranormal.active, true);
  assert.equal(ofrecerChallaAndina({ hasCocaLeaves: true }).ok, true);
  assert.equal(alternarRadioAndina(false), false);
  assert.equal(alternarRadioAndina(true), true);
  const resPasajeraPartida = responderPasajeraFantasma('respectful_drop');
  if (radioPartida.paranormal.activeEvent && radioPartida.paranormal.activeEvent.type === PARANORMAL_EVENTS.PASAJERA_FANTASMA) {
    assert.equal(resPasajeraPartida.ok, true);
    assert.equal(resPasajeraPartida.outcome, 'blessing_of_the_road');
  } else {
    assert.equal(resPasajeraPartida.ok, false);
  }

  dispararEventoAndino(TIPOS_EVENTO_ANDINO.CRUCE_ALPACAS, { intensity: 0.6 });
  assert.equal(obtenerEstadoEventosAndinos().activeEvent.type, TIPOS_EVENTO_ANDINO.CRUCE_ALPACAS);
  registrarUsoBocina(1);
  assert.equal(obtenerEstadoEventosAndinos().active, false);

  configurarTuneoChichaPartida({ phrase: 'EL REY DEL ABISMO', santitoId: 'ekeko' });
  assert.equal(instalarModFrankensteinPartida('bus_engine_swap').ok, true);
  assert.equal(obtenerTuneoChichaPartida().phrase, 'EL REY DEL ABISMO');
  const resumenAndino = obtenerResumenMecanicasAndinas();
  assert.equal(resumenAndino.tuneoChicha.santitoId, 'ekeko');
  assert.ok(obtenerEstadoQuimicaCarga().items.length >= 1);

  veh.destruir();
});

test('bloque 5: pulido UI/UX GoldSrc (frenos termicos, altitud/soroche, eventos dinamicos, radio andina y desmontaje DOM FSM sin fugas)', async () => {
  const THREE = await import('three');
  const { ESTADOS_JUEGO, GameStateMachine } = await import('../src/fsm.js');
  const {
    EstadoMenuInicial,
    EstadoIntroCinematica,
    EstadoPantallaCarga,
    EstadoGameplay
  } = await import('../src/estados_juego.js');

  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('nevado-huascaran', { enMenu: false });

  const ui = crearInterfaz({ storage, montarInicialmente: false });
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, false);
  assert.equal(ui.obtenerEstadoUI().listenersActivos, 0);

  ui.sincronizarEstadoFSM(ESTADOS_JUEGO.GAMEPLAY);
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, true);
  assert.equal(ui.obtenerEstadoUI().estadoFSM, ESTADOS_JUEGO.GAMEPLAY);

  const resNormal = ui.actualizar({
    resumen: { cajas: 5, entregas: 0, entregasNecesarias: 3, estado: 'jugando' },
    vehiculo: {
      velocidadKmh: 48,
      detenido: false,
      temperaturaFrenosC: 85,
      fadeFrenos: 0,
      frenosFallados: false,
      frenoMotorEtapa: 0,
      marchaRecomendada: 3,
      altitudMsnm: 1200,
      bandaAltitud: 'Yunga',
      sorocheActivo: false,
      factorPotenciaAltitud: 0.98
    },
    eventosAndinos: { active: false, activeEvent: null, effects: { frictionMultiplier: 1 } },
    radioAndina: {
      cumbreAM: { poweredOn: true, stationId: 'cumbre_am', stationName: 'Radio Cumbre AM', frequencyKhz: 890, signalQuality: 0.95, currentBroadcast: null },
      paranormal: { inWindow: false, active: false, activeEvent: null }
    },
    esPuestoAtendido
  });
  assert.equal(resNormal.telemetriaAndina.frenos.nivelAlerta, 'normal');
  assert.equal(resNormal.telemetriaAndina.altitud.sorocheActivo, false);
  assert.equal(resNormal.telemetriaAndina.eventoDinamico.activo, false);
  assert.equal(resNormal.telemetriaAndina.radioAndina.frecuenciaKhz, 890);

  const resCritico = ui.actualizar({
    resumen: { cajas: 4, entregas: 1, entregasNecesarias: 3, estado: 'jugando' },
    vehiculo: {
      velocidadKmh: 72,
      detenido: false,
      temperaturaFrenosC: 590,
      fadeFrenos: 0.55,
      frenosFallados: true,
      frenoMotorEtapa: 3,
      marchaRecomendada: 2,
      altitudMsnm: 4850,
      bandaAltitud: 'Janca / Ticlio',
      sorocheActivo: true,
      factorPotenciaAltitud: 0.62,
      soroche: { misfireActive: true }
    },
    eventosAndinos: {
      active: true,
      activeEvent: { id: 'ev-huaico-1', type: 'huaico', remainingSec: 11.4, alertaTexto: 'Deslizamiento de lodo y piedras en la curva.' },
      effects: { frictionMultiplier: 0.45 }
    },
    radioAndina: {
      cumbreAM: {
        poweredOn: true,
        stationId: 'frecuencia_misterio',
        stationName: 'Frecuencia Misterio',
        frequencyKhz: 1313,
        signalQuality: 0.72,
        currentBroadcast: { text: 'Alerta de huaico en Ticlio' }
      },
      paranormal: {
        inWindow: true,
        active: true,
        activeEvent: { type: 'pasajera_fantasma', label: 'La Pasajera Fantasma' }
      }
    },
    esPuestoAtendido
  });
  assert.equal(resCritico.telemetriaAndina.frenos.nivelAlerta, 'falla');
  assert.equal(resCritico.telemetriaAndina.frenos.engineBrakeStage, 3);
  assert.equal(resCritico.telemetriaAndina.altitud.sorocheActivo, true);
  assert.equal(resCritico.telemetriaAndina.altitud.altitudMsnm, 4850);
  assert.equal(resCritico.telemetriaAndina.eventoDinamico.activo, true);
  assert.equal(resCritico.telemetriaAndina.eventoDinamico.tipo, 'huaico');
  assert.equal(resCritico.telemetriaAndina.radioAndina.paranormalActivo, true);
  assert.ok(resCritico.telemetriaAndina.radioAndina.boletin.includes('1313 AM'));

  const resTune = ui.sintonizarSiguienteRadioUI();
  assert.equal(Boolean(resTune && resTune.ok), true);
  assert.equal(ui.alternarRadioUI(), false);
  assert.equal(ui.alternarRadioUI(), true);

  let montajesGameplay = 0;
  let desmontajesGameplay = 0;
  const uiCiclo = {
    montarDOMGameplay() {
      montajesGameplay += 1;
      return ui.montarDOMGameplay();
    },
    desmontarDOMGameplay() {
      desmontajesGameplay += 1;
      return ui.desmontarDOMGameplay();
    },
    ocultarMenuInicio() {},
    estaPausado: () => false,
    estaEnCinematica: () => false,
    estaCargando: () => false,
    estaModoTrailerActivo: () => false,
    actualizar() {}
  };

  const escenaFsm = new THREE.Scene();
  const camFsm = { position: new THREE.Vector3(), up: new THREE.Vector3(), lookAt() {} };
  const rendererFsm = { render() {} };
  const fsm = new GameStateMachine({ scene: escenaFsm, camera: camFsm, renderer: rendererFsm });
  fsm.registrarEstados([
    new EstadoMenuInicial(),
    new EstadoIntroCinematica(),
    new EstadoPantallaCarga(),
    new EstadoGameplay({
      escenario: {
        grupo: new THREE.Group(),
        obstaculos: [],
        obtenerInfoTerreno: () => ({ enCarretera: true, enPuente: false, centroX: 0 }),
        obtenerEstadoClima: () => ({ vientoLateral: 0, tipoParticulas: 'ninguno' }),
        obtenerPuestos: () => [],
        obtenerTraficoVivo: () => [],
        puestoEn: () => null,
        actualizar: () => {}
      },
      vehiculo: {
        grupo: new THREE.Group(),
        actualizar: () => {},
        obtenerEstado: () => ({ x: 0, y: 0, z: 0, velocidad: 0, detenido: true, vehiculoId: 'la-chatita' }),
        obtenerCaja: () => crearCajaAABB(0, 0, 2, 4, 2),
        guardarPuntoSeguro: () => {},
        actualizarCamara: () => {}
      },
      colisiones: { actualizar: () => false, estaDebugHitboxesActivo: () => false, intersectan: () => false },
      partida: {
        aplicarEscalaTiempo: dt => ({ dtEscalado: dt, enHitStop: false }),
        actualizarPartida: () => {},
        obtenerResumenPartida: () => ({ cajas: 5, entregas: 0, entregasNecesarias: 3, estado: 'jugando' }),
        obtenerEstadoModoCarrera: () => ({ activo: false }),
        esPuestoAtendido: () => false
      },
      interfaz: uiCiclo
    })
  ]);

  ui.desmontarDOMGameplay();
  await fsm.cambiarEstado(ESTADOS_JUEGO.INITIAL_MENU);
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, false);
  await fsm.cambiarEstado(ESTADOS_JUEGO.INTRO_CINEMATIC);
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, false);
  await fsm.transicionarConCarga(ESTADOS_JUEGO.GAMEPLAY, [
    { etiqueta: 'Bloque 5', ejecutar: async reportar => { reportar(1, 'Listo'); } }
  ]);
  assert.equal(montajesGameplay, 1);
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, true);

  await fsm.cambiarEstado(ESTADOS_JUEGO.INITIAL_MENU);
  assert.equal(desmontajesGameplay, 1);
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, false);
  assert.equal(ui.obtenerEstadoUI().listenersActivos, 0);

  await fsm.cambiarEstado(ESTADOS_JUEGO.GAMEPLAY);
  assert.equal(montajesGameplay, 2);
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, true);

  await fsm.destruir();
  assert.equal(ui.obtenerEstadoUI().domGameplayMontado, false);
  assert.equal(ui.obtenerEstadoUI().listenersActivos, 0);

  const html = readFileSync('index.html', 'utf8');
  const codigoInterfaz = readFileSync('src/interfaz.js', 'utf8');
  assert.ok(html.includes('montarInicialmente: false'));
  assert.ok(html.includes('sincronizarEstadoFSM'));
  assert.ok(html.includes('alVolverMenuRanuras'));
  assert.ok(codigoInterfaz.includes('hud-telemetria-frenos'));
  assert.ok(codigoInterfaz.includes('hud-telemetria-altitud'));
  assert.ok(codigoInterfaz.includes('hud-evento-dinamico'));
  assert.ok(codigoInterfaz.includes('hud-radio-andina'));
  assert.ok(codigoInterfaz.includes('desmontarDOMGameplay'));
  assert.ok(codigoInterfaz.includes('montarDOMGameplay'));
});

test('bloque 6: auditoria integral GoldSrc (0 comentarios, 0 PBR residuales en src/server/index, flujo F9 y trailer_assembler.py)', async () => {
  const todosSrc = readdirSync('src')
    .filter(nombre => nombre.endsWith('.js'))
    .sort()
    .map(nombre => `src/${nombre}`);
  const archivosAuditados = [...todosSrc, 'server.js', 'index.html'];
  const patronMaterialPBR = /\b(MeshStandardMaterial|MeshPhysicalMaterial|MeshPhongMaterial)\b/;
  const patronPropiedadPBR = /\b(normalMap|roughnessMap|metalnessMap|bumpMap|aoMap|displacementMap|clearcoat)\b|(?:\b(?:roughness|metalness)\s*:)/;

  for (const ruta of archivosAuditados) {
    const contenido = readFileSync(ruta, 'utf8');
    assert.equal(patronMaterialPBR.test(contenido), false, `${ruta} conserva materiales PBR prohibidos`);
    if (ruta !== 'src/goldsrc.js') {
      assert.equal(patronPropiedadPBR.test(contenido), false, `${ruta} conserva mapas o parametros PBR prohibidos`);
    }
  }

  const THREE = await import('three');
  const escMod = await import('../src/escenario.js');
  const vehMod = await import('../src/vehiculo.js');

  const escenaAuditoria = new THREE.Scene();
  const escenario = escMod.crearEscenario(escenaAuditoria);
  const vehiculo = vehMod.crearVehiculo(escenaAuditoria, { registrarComoPrincipal: false });

  let mallasAuditadas = 0;
  escenaAuditoria.traverse((nodo) => {
    if (!nodo || !nodo.material) {
      return;
    }
    const lista = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
    for (const mat of lista) {
      if (!mat || !mat.isMaterial) {
        continue;
      }
      if (nodo.isMesh || nodo.isSkinnedMesh || nodo.isInstancedMesh) {
        mallasAuditadas += 1;
        assert.equal(
          Boolean(mat.isMeshLambertMaterial || mat.isMeshBasicMaterial),
          true,
          `Material no GoldSrc detectado en ${nodo.name || 'malla'}: ${mat.type}`
        );
        if (mat.isMeshLambertMaterial) {
          assert.equal(mat.flatShading, true, 'MeshLambertMaterial debe tener flatShading=true');
        }
        assert.equal(mat.normalMap ?? null, null, 'normalMap prohibido en estandar GoldSrc');
        assert.equal(mat.roughnessMap, undefined, 'roughnessMap prohibido en estandar GoldSrc');
      }
      if (mat.map && mat.map.isTexture) {
        assert.equal(mat.map.minFilter, THREE.NearestFilter);
        assert.equal(mat.map.magFilter, THREE.NearestFilter);
        assert.equal(mat.map.generateMipmaps, false);
      }
    }
  });
  assert.ok(mallasAuditadas >= 50, `Se esperaban al menos 50 mallas GoldSrc, halladas ${mallasAuditadas}`);
  vehiculo.destruir();
  escenario.destruir();

  const camTrailer = crearControladorCamaraTrailer();
  assert.equal(camTrailer.estaActivo(), false);
  assert.equal(camTrailer.activar({ x: 4, y: 0, z: -15, yaw: 0.25 }), true);
  const camMock = {
    position: { x: 0, y: 5, z: 10 },
    up: { set() {} },
    lookAtCalls: 0,
    lookAt() {
      this.lookAtCalls += 1;
    }
  };
  assert.equal(camTrailer.actualizar(camMock, { x: 4, y: 0, z: -15, yaw: 0.25 }, 0.05), true);
  const posOrbita = { ...camMock.position };
  assert.equal(camTrailer.procesarTecla('i', true), true);
  assert.equal(camTrailer.procesarTecla('e', true), true);
  camTrailer.procesarMovimientoRaton(30, -10);
  camTrailer.procesarRueda(-120);
  assert.equal(camTrailer.actualizar(camMock, { x: 4, y: 0, z: -15, yaw: 0.25 }, 0.08), true);
  assert.ok(camMock.lookAtCalls >= 2);
  assert.notDeepEqual(camMock.position, posOrbita);
  assert.equal(camTrailer.procesarTecla('i', false), true);
  assert.equal(camTrailer.desactivar(), false);

  assert.equal(existsSync('docs/rescate_greenfield/trailer_assembler.py'), true);
  assert.equal(existsSync('docs/GUIA_TRAILER_F9.md'), true);
  const trailerCodigo = readFileSync('docs/rescate_greenfield/trailer_assembler.py', 'utf8');
  assert.ok(trailerCodigo.includes('Path(__file__).resolve().parent.parent.parent'));
  assert.ok(trailerCodigo.includes('trailer_steam_16x9.mp4'));
  assert.ok(trailerCodigo.includes('trailer_redes_9x16.mp4'));
  assert.ok(trailerCodigo.includes('--dry-run'));
  assert.ok(trailerCodigo.includes('--check'));
});

test('bloque 8: integracion de los 14 modelos GLB Lote 3 con GoldSrc, sockets, ruedas independientes y fallbacks procedurales', async () => {
  const THREE = await import('three');
  const {
    MODELOS_LOTE_3,
    RUTAS_ASSETS_UI,
    CatalogoAssetsRutaAndina
  } = await import('../src/catalogo_assets.js');
  const { GoldSrcMaterialFactory } = await import('../src/goldsrc.js');
  const { EstadoMenuInicial, EstadoIntroCinematica } = await import('../src/estados_juego.js');
  const { CargadorMapasModulares } = await import('../src/mapas_modulares.js');
  const escMod = await import('../src/escenario.js');
  const vehMod = await import('../src/vehiculo.js');

  assert.equal(MODELOS_LOTE_3.length, 14);
  for (const clave of MODELOS_LOTE_3) {
    const rutaRel = RUTAS_ASSETS_UI.modelos3D[clave];
    assert.ok(rutaRel && rutaRel.endsWith('.glb'), `Falta ruta GLB para ${clave}`);
    assert.equal(existsSync(rutaRel.replace(/^\.\//, '')), true, `No existe en disco ${rutaRel}`);
  }

  function crearMatPBRMock(nombre, color = 0xcc7744) {
    const tex = new THREE.CanvasTexture();
    const mat = new THREE.MeshStandardMaterial({
      color,
      map: tex,
      normalMap: new THREE.CanvasTexture(),
      roughnessMap: new THREE.CanvasTexture()
    });
    mat.name = nombre;
    return mat;
  }

  function crearEscenaVehiculoMock(id) {
    const raiz = new THREE.Group();
    raiz.name = id;
    const chasis = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 3.8), crearMatPBRMock('carroceria', 0xc4362a));
    chasis.name = 'chasis';
    raiz.add(chasis);
    const acento = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.2, 3.6), crearMatPBRMock('acento', 0xe8a82c));
    acento.name = 'acento_franja';
    raiz.add(acento);
    const coordsRuedas = [
      ['rueda_fl', -0.94, 0.4, 1.24],
      ['rueda_fr', 0.94, 0.4, 1.24],
      ['rueda_rl', -0.94, 0.4, -1.2],
      ['rueda_rr', 0.94, 0.4, -1.2]
    ];
    for (const [nombre, x, y, z] of coordsRuedas) {
      const rueda = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 10), crearMatPBRMock('neumatico', 0x222222));
      rueda.name = nombre;
      rueda.position.set(x, y, z);
      raiz.add(rueda);
    }
    const sTolva = new THREE.Group();
    sTolva.name = 'socket_carga_tolva';
    sTolva.position.set(0, 0.8, -1.1);
    const sSombrero = new THREE.Group();
    sSombrero.name = 'socket_sombrero_cabina';
    sSombrero.position.set(0, 1.95, 0.42);
    const sParachoques = new THREE.Group();
    sParachoques.name = 'socket_parachoques';
    sParachoques.position.set(0, 0.52, 2.15);
    raiz.add(sTolva, sSombrero, sParachoques);
    return { scene: raiz, animations: [] };
  }

  function crearEscenaRepartidorMock() {
    const raiz = new THREE.Group();
    raiz.name = 'repartidor_root';
    const root = new THREE.Bone();
    root.name = 'root';
    const pelvis = new THREE.Bone();
    pelvis.name = 'pelvis';
    pelvis.position.set(0, 0.82, 0);
    const torso = new THREE.Bone();
    torso.name = 'torso';
    torso.position.set(0, 0.23, 0);
    const head = new THREE.Bone();
    head.name = 'head';
    head.position.set(0, 0.43, 0);
    const socketSombrero = new THREE.Group();
    socketSombrero.name = 'socket_sombrero';
    socketSombrero.position.set(0, 0.31, 0);
    head.add(socketSombrero);
    torso.add(head);
    pelvis.add(torso);
    root.add(pelvis);
    const skinned = new THREE.SkinnedMesh(new THREE.CylinderGeometry(0.25, 0.3, 1.1), crearMatPBRMock('poncho_aguayo', 0xb91c1c));
    skinned.name = 'repartidor_skinned';
    skinned.add(root);
    skinned.bind(new THREE.Skeleton([root, pelvis, torso, head]));
    raiz.add(skinned);
    return {
      scene: raiz,
      animations: [
        { name: 'Idle', duration: 1.4 },
        { name: 'Walk', duration: 0.9 }
      ]
    };
  }

  function crearEscenaLlamaMock() {
    const raiz = new THREE.Group();
    raiz.name = 'llama_root';
    const root = new THREE.Bone();
    root.name = 'root';
    const body = new THREE.Bone();
    body.name = 'body';
    const neck = new THREE.Bone();
    neck.name = 'neck';
    const head = new THREE.Bone();
    head.name = 'head';
    neck.add(head);
    body.add(neck);
    root.add(body);
    const skinned = new THREE.SkinnedMesh(new THREE.BoxGeometry(0.6, 1.4, 1.2), crearMatPBRMock('lana_crema', 0xfef3c7));
    skinned.name = 'llama_skinned';
    skinned.add(root);
    skinned.bind(new THREE.Skeleton([root, body, neck, head]));
    raiz.add(skinned);
    return {
      scene: raiz,
      animations: [
        { name: 'Idle', duration: 1.5 },
        { name: 'Walk', duration: 1.0 }
      ]
    };
  }

  function crearEscenaObstaculosPackMock() {
    const raiz = new THREE.Group();
    raiz.name = 'obstaculos_pack';
    const barril = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.04), crearMatPBRMock('barril_peligro', 0xdc2626));
    barril.name = 'barril_explosivo';
    barril.position.set(-2, 0, 0);
    const caja = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.84), crearMatPBRMock('caja_carga', 0xd39e5d));
    caja.name = 'caja_carga';
    caja.position.set(0, 0, 0);
    const roca = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8), crearMatPBRMock('roca_andina', 0x78716c));
    roca.name = 'roca_andina';
    roca.position.set(2, 0, 0);
    raiz.add(barril, caja, roca);
    return { scene: raiz, animations: [] };
  }

  const rutasSolicitadas = new Set();
  const gltfLoaderMock = {
    load(ruta, onLoad, _onProgress, onError) {
      rutasSolicitadas.add(ruta);
      if (ruta.includes('repartidor.glb')) {
        onLoad(crearEscenaRepartidorMock());
        return;
      }
      if (ruta.includes('llama_andina.glb')) {
        onLoad(crearEscenaLlamaMock());
        return;
      }
      if (ruta.includes('obstaculos_pack.glb')) {
        onLoad(crearEscenaObstaculosPackMock());
        return;
      }
      for (const vid of ['la-chatita', 'el-toro', 'el-condor', 'el-titan']) {
        if (ruta.includes(`${vid}.glb`)) {
          onLoad(crearEscenaVehiculoMock(vid));
          return;
        }
      }
      if (ruta.includes('sombrero_andino.glb') || ruta.includes('cartel_se_busca.glb') || ruta.includes('animita_andina.glb') || /casa_nivel_[1-4]\.glb/.test(ruta)) {
        const g = new THREE.Group();
        g.name = ruta.split('/').pop().replace('.glb', '');
        const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), crearMatPBRMock('mat_glb', 0x9c6b43));
        g.add(m);
        onLoad({ scene: g, animations: [] });
        return;
      }
      if (typeof onError === 'function') {
        onError(new Error(`Mock GLB no encontrado: ${ruta}`));
      }
    }
  };

  const catalogoMock = new CatalogoAssetsRutaAndina({
    gltfLoader: gltfLoaderMock,
    GoldSrcMaterialFactory
  });

  const subBarril = await catalogoMock.obtenerSubmodeloPackGLB('obstaculosPack', 'barril_explosivo');
  const subCaja = await catalogoMock.obtenerSubmodeloPackGLB('obstaculosPack', 'caja_carga');
  const subRoca = await catalogoMock.obtenerSubmodeloPackGLB('obstaculosPack', 'roca_andina');
  assert.equal(subBarril.escena.position.x, 0);
  assert.equal(subCaja.escena.position.x, 0);
  assert.equal(subRoca.escena.position.x, 0);
  assert.equal(subBarril.escena.material.isMeshLambertMaterial, true);
  assert.equal(subBarril.escena.material.flatShading, true);
  assert.equal(subBarril.escena.material.normalMap, null);
  assert.equal(subBarril.escena.material.roughnessMap, undefined);
  assert.equal(subBarril.escena.material.map.minFilter, THREE.NearestFilter);
  assert.equal(subBarril.escena.material.map.magFilter, THREE.NearestFilter);
  assert.equal(subBarril.escena.material.map.generateMipmaps, false);

  const escenaMenu = new THREE.Scene();
  const camMenu = { position: new THREE.Vector3(), up: new THREE.Vector3(), lookAt() {} };
  const estadoMenu = new EstadoMenuInicial({ catalogoAssets: catalogoMock });
  await estadoMenu.alEntrar({ scene: escenaMenu, camera: camMenu });
  await estadoMenu._promesaCargaGLB;
  assert.ok(estadoMenu._modelosGLB.casa);
  assert.ok(estadoMenu._modelosGLB.llama);
  assert.ok(estadoMenu._modelosGLB.animita);
  assert.equal(estadoMenu._llamaMenu.rig.clipActivoNombre, 'Walk');
  estadoMenu.actualizar(0.05, { scene: escenaMenu, camera: camMenu });
  await estadoMenu.alSalir({ scene: escenaMenu });

  const escenaIntro = new THREE.Scene();
  const estadoIntro = new EstadoIntroCinematica({ catalogoAssets: catalogoMock });
  await estadoIntro.alEntrar({ scene: escenaIntro, camera: camMenu, datosCompartidos: {} });
  await estadoIntro._promesaCargaGLB;
  assert.ok(estadoIntro._modelosGLB.casa);
  assert.ok(estadoIntro._modelosGLB.cartel);
  assert.ok(estadoIntro._modelosGLB.repartidor);
  assert.ok(estadoIntro._modelosGLB.sombrero);
  assert.ok(estadoIntro._modelosGLB.llama);
  assert.ok(estadoIntro._modelosGLB.animita);
  assert.ok(estadoIntro._modelosGLB.camioneta);
  assert.equal(estadoIntro._socketsRepartidorGLB.tieneSocket('socket_sombrero'), true);
  assert.equal(estadoIntro._rigRepartidorGLB.clipActivoNombre, 'Idle');
  for (let i = 0; i < 160; i += 1) {
    estadoIntro.actualizar(0.1, { scene: escenaIntro, camera: camMenu });
  }
  assert.equal(estadoIntro._rigRepartidorGLB.clipActivoNombre, 'Walk');
  assert.equal(estadoIntro._sombreroGLB.visible, true);
  await estadoIntro.alSalir({ scene: escenaIntro });

  const escenaHub = new THREE.Scene();
  const esc = escMod.crearEscenario(escenaHub, 'valle-del-condor', { catalogoAssets: catalogoMock });
  await esc.esperarModelosGLB();
  assert.ok(esc.obtenerEstadoModelosGLB().obstaculos > 0);
  assert.ok(esc.obtenerEstadoModelosGLB().llamas > 0);

  for (const nivel of [1, 2, 3, 4]) {
    esc.cargarHubCasa(nivel, { esCinematica: nivel === 1 });
    await esc.esperarModelosGLB();
    const estGlbHub = esc.obtenerEstadoModelosGLB();
    assert.equal(estGlbHub.hub.casa, `casaNivel${nivel}`);
    assert.equal(estGlbHub.hub.animita, 'animitaAndina');
    assert.equal(estGlbHub.hub.llama, 'llamaAndina');
    if (nivel === 1) {
      assert.equal(estGlbHub.hub.cartel, 'cartelSeBusca');
      assert.equal(estGlbHub.hub.repartidor, 'repartidor');
      assert.equal(estGlbHub.hub.sombrero, 'sombreroAndino');
    }
  }
  esc.iniciarCinematicaIntro();
  await esc.esperarModelosGLB();
  for (let i = 0; i < 175; i += 1) {
    esc.actualizarCinematicaIntro(camMenu, 0.1);
  }
  const rigsIntroEsc = esc.obtenerRigsActivos();
  assert.equal(rigsIntroEsc.length, 1);
  assert.equal(rigsIntroEsc[0].sockets.tieneSocket('socket_sombrero'), true);
  assert.equal(rigsIntroEsc[0].sockets.validarAntiClipping().sinClipping, true);
  esc.destruir();

  const escenaVeh = new THREE.Scene();
  const veh = vehMod.crearVehiculo(escenaVeh, {
    registrarComoPrincipal: false,
    catalogoAssets: catalogoMock
  });
  for (const vehId of ['la-chatita', 'el-toro', 'el-condor', 'el-titan']) {
    veh.cambiarVehiculo(vehId);
    const resVeh = await veh.esperarModeloVehiculoGLB();
    assert.equal(resVeh.ok, true, `Fallo GLB vehiculo ${vehId}`);
    assert.equal(resVeh.usandoFallbackProcedural, false);
    assert.deepEqual(resVeh.ruedas, ['rueda_fl', 'rueda_fr', 'rueda_rl', 'rueda_rr']);
    assert.equal(veh.obtenerPivotSockets().tieneSocket('socket_carga_tolva'), true);
    assert.equal(veh.obtenerPivotSockets().tieneSocket('socket_sombrero_cabina'), true);
    assert.equal(veh.obtenerPivotSockets().tieneSocket('socket_parachoques'), true);
    veh.establecerMejoras({ 'parachoques-reforzado': 2 });
    const estAntes = veh.obtenerEstadoModeloVehiculoGLB();
    veh.actualizar(0.08, { acelerar: 1, girar: 0.8 });
    const estDespues = veh.obtenerEstadoModeloVehiculoGLB();
    assert.ok(estDespues.ruedas[0].rotX > estAntes.ruedas[0].rotX);
    assert.ok(estDespues.ruedas[3].rotX > estAntes.ruedas[3].rotX);
    assert.ok(Math.abs(estDespues.ruedas[0].steerY) > 0.05);
    assert.equal(estDespues.ruedas[2].steerY, 0);
  }
  veh.destruir();

  const catalogoFallo = new CatalogoAssetsRutaAndina({
    gltfLoader: { load(_r, _ok, _p, onError) { onError(new Error('offline')); } },
    GoldSrcMaterialFactory
  });
  const vehFallback = vehMod.crearVehiculo(escenaVeh, {
    registrarComoPrincipal: false,
    catalogoAssets: catalogoFallo
  });
  const resVehFallback = await vehFallback.esperarModeloVehiculoGLB();
  assert.equal(resVehFallback.usandoFallbackProcedural, true);
  assert.equal(vehFallback.obtenerEstadoModeloVehiculoGLB().activo, false);
  vehFallback.destruir();

  const escenaMod = new THREE.Scene();
  const cargadorMod = new CargadorMapasModulares({
    escena: escenaMod,
    catalogoAssets: catalogoMock
  });
  const resumenMod = await cargadorMod.cargarMapaAsincrono('paso_andino');
  assert.ok(resumenMod.obstaculosPackGLB.barril_explosivo >= 3);
  assert.ok(resumenMod.obstaculosPackGLB.caja_carga >= 4);
  assert.ok(resumenMod.obstaculosPackGLB.roca_andina >= 2);
  cargadorMod.destruir();

  for (const clave of MODELOS_LOTE_3) {
    assert.equal(
      rutasSolicitadas.has(RUTAS_ASSETS_UI.modelos3D[clave]),
      true,
      `El modelo Lote 3 ${clave} no fue cargado en el flujo de pruebas`
    );
  }
});

test('bloque 11: eventos 3D reales (sismo 2s alerta, huaico 0.35 + empuje, paro + desvio), climas reales y sincronizacion 100% Walkie/HUD', async () => {
  const THREE = await import('three');
  const escMod = await import('../src/escenario.js');
  const vehMod = await import('../src/vehiculo.js');
  const { TIPOS_EVENTO_ANDINO } = await import('../src/quimica_eventos.js');
  const { configurarPartida } = await import('../src/partida.js');

  const storage = crearStorageMemoria();
  reiniciarProgresoCarrera(storage);
  reiniciarPartida('valle-del-condor', { enMenu: false });

  const escenaB11 = new THREE.Scene();
  const esc = escMod.crearEscenario(escenaB11, 'valle-del-condor');
  const veh = vehMod.crearVehiculo(escenaB11, {
    registrarComoPrincipal: false,
    estaEnPuente: esc.estaEnPuente,
    obtenerInfoTerreno: (x, z) => esc.obtenerInfoTerreno(x, z),
    largoCarretera: esc.LARGO_CARRETERA
  });
  const ui = crearInterfaz({ storage });
  configurarPartida({ escenario: esc, vehiculo: veh, interfaz: ui });

  const resSismo = dispararEventoAndino(TIPOS_EVENTO_ANDINO.SISMO, {
    intensity: 0.9,
    durationSec: 12,
    posicion: { x: 0, y: 0, z: -20 }
  });
  assert.equal(resSismo.ok, true);
  esc.actualizar(0.5, 0.5, { x: 0, y: 0, z: -20 }, obtenerEstadoEventosAndinos());
  const estSismoWarn = esc.obtenerEstadoEvento3D();
  assert.equal(estSismoWarn.activo, true);
  assert.equal(estSismoWarn.tipo, 'sismo');
  assert.ok(estSismoWarn.rocasSismo.length >= 4);
  assert.ok(estSismoWarn.polvoSismo >= 20);
  assert.equal(estSismoWarn.rocasSismo[0].tiempoAdvertencia, 2.0);
  assert.equal(estSismoWarn.rocasSismo[0].estado, 'advertencia');
  assert.equal(estSismoWarn.rocasSismo[0].alertaVisible, true);

  for (let i = 0; i < 20; i++) {
    esc.actualizar(0.15, 0.5 + (i + 1) * 0.15, { x: 0, y: 0, z: -20 }, obtenerEstadoEventosAndinos());
  }
  const estSismoCaida = esc.obtenerEstadoEvento3D();
  assert.ok(estSismoCaida.rocasSismo[0].estado === 'cayendo' || estSismoCaida.rocasSismo[0].estado === 'impactada');

  const camMock = {
    position: new THREE.Vector3(),
    up: { set() {} },
    fov: 60,
    updateProjectionMatrix() {},
    lookAt() {}
  };
  veh.aplicarEfectosEventoExterno(obtenerEstadoEventosAndinos().effects, 'sismo');
  const estVehSismo = veh.actualizar(0.05, { acelerar: 0.4, girar: 0 });
  assert.ok(estVehSismo.sacudidaExterna > 0.15);
  veh.actualizarCamara(camMock, 0.05);
  const posConSismo = camMock.position.clone();
  veh.actualizarCamara(camMock, 0.05);
  assert.notEqual(posConSismo.x, camMock.position.x);

  ui.actualizar({
    resumen: obtenerResumenPartida(),
    vehiculo: estVehSismo,
    eventosAndinos: obtenerEstadoEventosAndinos(),
    clima: esc.obtenerEstadoClima(),
    esPuestoAtendido
  });
  assert.equal(ui.obtenerEstadoUI().telemetriaAndina.eventoDinamico.tipo, 'sismo');
  assert.equal(ui.obtenerEstadoWalkieTalkie().eventoTipo, 'sismo');
  assert.equal(ui.transmitirWalkieTalkie('Alerta de huaico falso en quebrada', { silencioso: true }), false);
  assert.equal(ui.obtenerEstadoWalkieTalkie().eventoTipo, 'sismo');

  const resHuaico = dispararEventoAndino(TIPOS_EVENTO_ANDINO.HUAICO, {
    intensity: 0.85,
    durationSec: 14,
    posicion: { x: 0, y: 0, z: -40 }
  });
  assert.equal(resHuaico.ok, true);
  esc.actualizar(0.1, 4.0, { x: 0, y: 0, z: -40 }, obtenerEstadoEventosAndinos());
  const estHuaico3D = esc.obtenerEstadoEvento3D();
  assert.equal(estHuaico3D.tipo, 'huaico');
  assert.ok(estHuaico3D.zonaHuaico);
  const zH = estHuaico3D.zonaHuaico.zCentro;
  const cxH = estHuaico3D.zonaHuaico.centroX;
  const infoHuaico = esc.obtenerInfoTerreno(cxH, zH);
  assert.equal(infoHuaico.enHuaico, true);
  assert.equal(infoHuaico.friccion, 0.35);
  assert.ok(Math.abs(infoHuaico.empujeLateralHuaico) > 2.5);

  const estVehHuaico = veh.actualizar(0.1, { acelerar: 1, girar: 0 }, infoHuaico);
  assert.equal(estVehHuaico.enHuaico, true);
  assert.equal(estVehHuaico.friccionEfectiva, 0.35);
  assert.ok(Math.abs(estVehHuaico.velocidadLateral) > 0.15);

  ui.actualizar({
    resumen: obtenerResumenPartida(),
    vehiculo: estVehHuaico,
    eventosAndinos: obtenerEstadoEventosAndinos(),
    clima: esc.obtenerEstadoClima(),
    esPuestoAtendido
  });
  assert.equal(ui.obtenerEstadoUI().telemetriaAndina.eventoDinamico.tipo, 'huaico');
  assert.equal(ui.obtenerEstadoWalkieTalkie().eventoTipo, 'huaico');

  const resParo = dispararEventoAndino(TIPOS_EVENTO_ANDINO.PARO_COMUNAL, {
    intensity: 0.8,
    durationSec: 15,
    posicion: { x: 0, y: 0, z: -70 }
  });
  assert.equal(resParo.ok, true);
  esc.actualizar(0.1, 4.5, { x: 0, y: 0, z: -70 }, obtenerEstadoEventosAndinos());
  const estParo3D = esc.obtenerEstadoEvento3D();
  assert.equal(estParo3D.tipo, 'paro_comunal');
  assert.ok(estParo3D.zonaParo);
  assert.ok(estParo3D.obstaculosEvento >= 3);
  assert.ok(esc.obtenerObstaculos().some(o => o.tipo === 'barricada-paro'));
  const xDesvio = estParo3D.zonaParo.centroX + estParo3D.zonaParo.ladoDesvio * estParo3D.zonaParo.desvioMax;
  const infoDesvio = esc.obtenerInfoTerreno(xDesvio, estParo3D.zonaParo.zCentro);
  assert.equal(infoDesvio.enDesvioParo, true);
  assert.equal(infoDesvio.enCarretera, true);
  assert.equal(esc.estaFueraDeLimites({ x: xDesvio, y: 0, z: estParo3D.zonaParo.zCentro }), false);

  ui.actualizar({
    resumen: obtenerResumenPartida(),
    vehiculo: estVehHuaico,
    eventosAndinos: obtenerEstadoEventosAndinos(),
    clima: esc.obtenerEstadoClima(),
    esPuestoAtendido
  });
  assert.equal(ui.obtenerEstadoUI().telemetriaAndina.eventoDinamico.tipo, 'paro_comunal');
  assert.equal(ui.obtenerEstadoWalkieTalkie().eventoTipo, 'paro_comunal');

  escenaB11.traverse((nodo) => {
    if (!nodo || !nodo.material || !(nodo.isMesh || nodo.isSkinnedMesh)) return;
    const lista = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
    for (const mat of lista) {
      if (!mat || !mat.isMaterial) continue;
      assert.equal(Boolean(mat.isMeshLambertMaterial || mat.isMeshBasicMaterial), true);
    }
  });

  reiniciarPartida('puente-del-abismo', { enMenu: false });
  ui.actualizar({
    resumen: obtenerResumenPartida(),
    vehiculo: veh.obtenerEstado(),
    eventosAndinos: obtenerEstadoEventosAndinos(),
    clima: esc.obtenerEstadoClima(),
    esPuestoAtendido
  });
  assert.equal(ui.obtenerEstadoUI().telemetriaAndina.eventoDinamico.activo, false);
  assert.equal(ui.obtenerEstadoWalkieTalkie().eventoTipo, 'ninguno');
  assert.equal(ui.transmitirWalkieTalkie('Alerta de sismo falso', { silencioso: true }), false);

  esc.cargarMapa('puente-del-abismo');
  esc.actualizar(0.1, 1.5, { x: 0, y: 0, z: -340 });
  const climaPuente = esc.obtenerEstadoClima();
  assert.ok(climaPuente.rafagasPuenteActivas >= 14);
  assert.equal(climaPuente.tipoNiebla, 'FogExp2');

  const climaNeblina = esc.establecerClimaDinamico('neblina');
  assert.equal(climaNeblina.clima, 'neblina');
  assert.ok(climaNeblina.nieblaDensidad >= 0.012);
  esc.establecerClimaDinamico(null);

  esc.cargarMapa('ceja-de-selva');
  esc.actualizar(0.1, 2.0, { x: 0, y: 0, z: -45 });
  assert.ok(esc.obtenerEstadoClima().ondasCharcosActivas >= 4);
  const infoCharco = esc.obtenerInfoTerreno(0, -45);
  assert.equal(infoCharco.enAquaplaning, true);
  assert.ok(infoCharco.friccion < 0.4);
  for (let i = 0; i < 12; i++) {
    veh.actualizar(0.08, { acelerar: 1, girar: 0 }, infoCharco);
  }
  const estVehAgua = veh.actualizar(0.08, { acelerar: 1, girar: 0.4 }, infoCharco);
  assert.equal(estVehAgua.enAquaplaning, true);

  configurarPartida({ escenario: null, vehiculo: null, interfaz: null });
  ui.destruir();
  veh.destruir();
  esc.destruir();
});

test('bloque 12: modo primera persona cabina (GLB + fallback GoldSrc, volante, colgante, palanca, suspension y lluvia/polvo parabrisas)', async () => {
  const THREE = await import('three');
  const vehMod = await import('../src/vehiculo.js');
  const { CatalogoAssetsRutaAndina, RUTAS_ASSETS_UI } = await import('../src/catalogo_assets.js');

  assert.equal(vehMod.MODOS_CAMARA.includes('cabina'), true);
  assert.equal(RUTAS_ASSETS_UI.modelos3D.cabinaPrimeraPersona, './assets/models/cabina_primera_persona.glb');
  assert.equal(existsSync('assets/models/cabina_primera_persona.glb'), true);

  const glbBuf = readFileSync('assets/models/cabina_primera_persona.glb');
  const jsonLen = glbBuf.readUInt32LE(12);
  const glbMeta = JSON.parse(glbBuf.subarray(20, 20 + jsonLen).toString('utf8'));
  const nombresNodosGlb = (glbMeta.nodes || []).map(n => n.name);
  assert.equal(nombresNodosGlb.includes('volante_pivote'), true);
  assert.equal(nombresNodosGlb.includes('palanca_pivote'), true);
  assert.equal(nombresNodosGlb.includes('colgante_pivote'), true);

  const escenaFallback = new THREE.Scene();
  const vehFallback = vehMod.crearVehiculo(escenaFallback, {
    registrarComoPrincipal: false,
    cargarGLBAutomatico: false
  });

  const nodoCabinaEnChasis = vehFallback.carroceriaGrupo.getObjectByName('cabina_primera_persona_grupo');
  assert.ok(nodoCabinaEnChasis);
  assert.equal(nodoCabinaEnChasis.visible, false);
  assert.equal(vehFallback.obtenerEstado().modoCamara, 'dinamica');
  assert.equal(vehFallback.obtenerEstado().enCabina, false);

  assert.equal(vehFallback.cambiarModoCamara(), 'carga');
  assert.equal(nodoCabinaEnChasis.visible, false);
  assert.equal(vehFallback.cambiarModoCamara(), 'panoramica');
  assert.equal(nodoCabinaEnChasis.visible, false);
  assert.equal(vehFallback.cambiarModoCamara(), 'cabina');
  assert.equal(nodoCabinaEnChasis.visible, true);
  assert.equal(vehFallback.obtenerEstado().enCabina, true);
  assert.equal(vehFallback.obtenerEstadoCabinaPrimeraPersona().usandoFallback, true);
  assert.equal(vehFallback.obtenerEstadoCabinaPrimeraPersona().tieneVolantePivote, true);
  assert.equal(vehFallback.obtenerEstadoCabinaPrimeraPersona().tienePalancaPivote, true);
  assert.equal(vehFallback.obtenerEstadoCabinaPrimeraPersona().tieneColgantePivote, true);

  nodoCabinaEnChasis.traverse((nodo) => {
    if (!nodo || !nodo.material || !(nodo.isMesh || nodo.isSkinnedMesh)) return;
    const mats = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
    for (const mat of mats) {
      assert.equal(Boolean(mat.isMeshLambertMaterial || mat.isMeshBasicMaterial), true);
      assert.equal(mat.flatShading, true);
      assert.equal(mat.normalMap || null, null);
      assert.equal(mat.roughnessMap || null, null);
    }
  });

  const crearEscenaCabinaGLBMock = () => {
    const raiz = new THREE.Group();
    raiz.name = 'cabina_primera_persona';
    const tablero = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.4, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    tablero.name = 'cabina_tablero';
    const volante = new THREE.Group();
    volante.name = 'volante_pivote';
    volante.rotation.x = -0.35;
    volante.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 6, 12), new THREE.MeshStandardMaterial({ color: 0x111827 })));
    const palanca = new THREE.Group();
    palanca.name = 'palanca_pivote';
    palanca.add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.25, 6), new THREE.MeshStandardMaterial({ color: 0x1f2937 })));
    const colgante = new THREE.Group();
    colgante.name = 'colgante_pivote';
    colgante.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), new THREE.MeshStandardMaterial({ color: 0xd9463e })));
    raiz.add(tablero, volante, palanca, colgante);
    return raiz;
  };

  const catalogoMock = new CatalogoAssetsRutaAndina({
    THREE,
    gltfLoader: {
      load(ruta, onLoad, _onProg, onError) {
        if (ruta.includes('cabina_primera_persona.glb')) {
          onLoad({ scene: crearEscenaCabinaGLBMock(), animations: [] });
        } else if (onError) {
          onError(new Error('no-mock'));
        }
      }
    }
  });

  const escenaGlb = new THREE.Scene();
  const veh = vehMod.crearVehiculo(escenaGlb, {
    registrarComoPrincipal: false,
    catalogoAssets: catalogoMock,
    cargarGLBAutomatico: false
  });
  const resCabina = await veh.cargarModeloCabinaPrimeraPersonaGLB();
  assert.equal(resCabina.ok, true);
  assert.equal(resCabina.usandoFallbackProcedural, false);
  assert.deepEqual(resCabina.pivotes, { volante: true, palanca: true, colgante: true });
  assert.equal(veh.obtenerEstadoCabinaPrimeraPersona().usandoGLB, true);
  assert.equal(veh.obtenerEstadoCabinaPrimeraPersona().visible, false);

  veh.cambiarModoCamara('cabina');
  assert.equal(veh.obtenerEstadoCabinaPrimeraPersona().visible, true);

  for (let i = 0; i < 18; i++) {
    veh.actualizar(0.05, { acelerar: 1, girar: 1 }, { enCarretera: true, enLluvia: false, clima: 'soleado', friccion: 1 });
  }
  const estIzq = veh.obtenerEstadoCabinaPrimeraPersona();
  assert.ok(estIzq.volanteRotZ > 0.6);
  assert.ok(Math.abs(estIzq.colganteRotZ) > 0.05);

  for (let i = 0; i < 16; i++) {
    veh.actualizar(0.05, { acelerar: -1, girar: -1, frenoMano: true }, { enCarretera: true, enLluvia: true, clima: 'lluvia', friccion: 0.85, vientoLateral: 2.2 });
  }
  const estFrenoLluvia = veh.obtenerEstadoCabinaPrimeraPersona();
  assert.ok(estFrenoLluvia.volanteRotZ < -0.5);
  assert.ok(Math.abs(estFrenoLluvia.colganteRotX) > 0.05);
  assert.equal(estFrenoLluvia.tipoEfectoParabrisas, 'lluvia');
  assert.ok(estFrenoLluvia.particulasParabrisasActivas >= 10);

  for (let i = 0; i < 8; i++) {
    veh.actualizar(0.05, { acelerar: 1, girar: 0 }, { enCarretera: false, enLluvia: false, clima: 'dorado', friccion: 0.74 });
  }
  const estPolvo = veh.obtenerEstadoCabinaPrimeraPersona();
  assert.equal(estPolvo.tipoEfectoParabrisas, 'polvo');
  assert.ok(estPolvo.particulasParabrisasActivas >= 8);

  const upRegistrado = { x: 0, y: 1, z: 0 };
  const miraRegistrada = { x: 0, y: 0, z: 0 };
  const camMock = {
    position: new THREE.Vector3(),
    up: {
      set(x, y, z) {
        upRegistrado.x = x;
        upRegistrado.y = y;
        upRegistrado.z = z;
      }
    },
    fov: 60,
    updateProjectionMatrix() {},
    lookAt(x, y, z) {
      miraRegistrada.x = x;
      miraRegistrada.y = y;
      miraRegistrada.z = z;
    }
  };
  veh.aplicarSacudidaImpacto(0.6);
  veh.actualizar(0.05, { acelerar: 1, girar: 1 }, { enCarretera: true, enLluvia: false, clima: 'soleado', friccion: 1 });
  veh.actualizarCamara(camMock, 0.05);
  const posCabina = camMock.position.clone();
  const posVeh = veh.obtenerPosicion();
  assert.ok(Math.hypot(posCabina.x - posVeh.x, posCabina.z - posVeh.z) < 1.2);
  assert.ok(posCabina.y > posVeh.y + 1.1 && posCabina.y < posVeh.y + 2.4);
  const miraY1 = miraRegistrada.y;
  const upX1 = upRegistrado.x;

  veh.actualizar(0.08, { acelerar: -1, girar: -1, frenoMano: true }, { enCarretera: true, enLluvia: false, clima: 'soleado', friccion: 1 });
  veh.actualizarCamara(camMock, 0.08);
  assert.notEqual(miraRegistrada.y, miraY1);
  assert.notEqual(upRegistrado.x, upX1);

  assert.equal(veh.cambiarModoCamara(), 'dinamica');
  assert.equal(veh.obtenerEstadoCabinaPrimeraPersona().visible, false);

  vehFallback.destruir();
  veh.destruir();
});
