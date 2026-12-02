import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
  reproducirRogerBeepWalkie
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
  for (const ruta of [...MODULOS, 'server.js', 'tests/verificar.test.js']) {
    const contenido = readFileSync(ruta, 'utf8');
    assert.equal(contieneComentariosJS(contenido), false, `${ruta} contiene comentarios`);
  }
  const html = readFileSync('index.html', 'utf8');
  const scriptModulo = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(scriptModulo, 'index.html no contiene script de tipo module');
  assert.equal(contieneComentariosJS(scriptModulo[1]), false, 'index.html contiene comentarios JS');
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
    'class Vec3 { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;} set(x,y,z){this.x=x;this.y=y;this.z=z;return this;} setScalar(s){this.x=s;this.y=s;this.z=s;return this;} copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;} lerp(v,a){this.x+=(v.x-this.x)*a;this.y+=(v.y-this.y)*a;this.z+=(v.z-this.z)*a;return this;} add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;} }',
    'class Obj3D { constructor(){this.children=[];this.position=new Vec3();this.rotation=new Vec3();this.scale=new Vec3(1,1,1);this.visible=true;this.name="";} add(c){this.children.push(c);} remove(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);} getObjectByName(n){if(this.name===n)return this;for(const c of this.children){if(c&&c.getObjectByName){const r=c.getObjectByName(n);if(r)return r;}}return null;} }',
    'class BaseGeom { setAttribute(){} setIndex(){} computeVertexNormals(){} rotateX(){} rotateY(){} rotateZ(){} dispose(){} }',
    'class BaseMat { constructor(o={}){Object.assign(this,o);this.color={setHex(){}};this.emissive={setHex(){}};} dispose(){} }',
    'export const SRGBColorSpace = "srgb";',
    'export const RepeatWrapping = 1000;',
    'export const DoubleSide = 2;',
    'export const BackSide = 1;',
    'export class Vector3 extends Vec3 {}',
    'export class Object3D extends Obj3D {}',
    'export class Color { constructor(c){this.c=c;} }',
    'export class FogExp2 { constructor(c,d){this.c=c;this.d=d;} }',
    'export class Group extends Obj3D {}',
    'export class Scene extends Obj3D {}',
    'export class Mesh extends Obj3D { constructor(g,m){super();this.geometry=g;this.material=m;} }',
    'export class Sprite extends Obj3D { constructor(m){super();this.material=m;} }',
    'export class HemisphereLight extends Obj3D {}',
    'export class PointLight extends Obj3D {}',
    'export class SpotLight extends Obj3D {}',
    'export class DirectionalLight extends Obj3D { constructor(){super();this.shadow={mapSize:{set(){}},camera:{}}; } }',
    'export class CanvasTexture { constructor(){this.repeat={set(){}};this.offset={x:0,y:0};} dispose(){} }',
    'export class CatmullRomCurve3 { constructor(p){this.points=p;} }',
    'export class BufferGeometry extends BaseGeom {}',
    'export class Float32BufferAttribute { constructor(a,s){this.array=a;this.itemSize=s;} }',
    'export class BoxGeometry extends BaseGeom {}',
    'export class PlaneGeometry extends BaseGeom {}',
    'export class SphereGeometry extends BaseGeom {}',
    'export class CylinderGeometry extends BaseGeom {}',
    'export class ConeGeometry extends BaseGeom {}',
    'export class CapsuleGeometry extends BaseGeom {}',
    'export class CircleGeometry extends BaseGeom {}',
    'export class RingGeometry extends BaseGeom {}',
    'export class TubeGeometry extends BaseGeom {}',
    'export class TorusGeometry extends BaseGeom {}',
    'export class IcosahedronGeometry extends BaseGeom {}',
    'export class DodecahedronGeometry extends BaseGeom {}',
    'export class OctahedronGeometry extends BaseGeom {}',
    'export class MeshStandardMaterial extends BaseMat {}',
    'export class MeshBasicMaterial extends BaseMat {}',
    'export class SpriteMaterial extends BaseMat {}'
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
