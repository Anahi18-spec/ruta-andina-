import * as THREE from 'three';
import { crearCajaAABB, ESCALA_HITBOX_OBB } from './colisiones.js';
import { GoldSrcMaterialFactory } from './goldsrc.js';
import {
  GltfModelNormalizer,
  SkeletonRigController,
  PivotSocketRegistry,
  PERFILES_RIG_VEHICULO,
  crearRigRepartidorProcedural
} from './animacion_rig.js';
import {
  calcularDerrapeSlipAngle,
  ThermalBrakeSystem,
  AltitudeHypoxia,
  calcularAltitudBioma,
  estimarMarchaPorVelocidad,
  ETAPAS_FRENO_MOTOR
} from './fisica_andina.js';
import { TuneoChichaVisuals } from './radio_chicha.js';
import { catalogoAssets } from './catalogo_assets.js';

export const MODOS_CAMARA = ['dinamica', 'carga', 'panoramica', 'cabina'];

export const ESCALA_SLOW_MO_VEHICULO = 0.35;
export const DURACION_SLOW_MO_VEHICULO = 0.45;

export const FLOTA_VEHICULOS = Object.freeze({
  'la-chatita': Object.freeze({
    id: 'la-chatita',
    nombre: 'La Chatita',
    tipo: 'Pickup Oxidada',
    velMax: 20,
    velTurbo: 31,
    aceleracion: 14.8,
    aceleracionTurbo: 25.5,
    giro: 2.05,
    agarreHielo: 1.0,
    agarreLluvia: 1.0,
    retencionCajas: 1.0,
    resistenciaPeso: 1.0,
    recorridoSuspension: 1.0,
    inerciaLateral: 1.0,
    tolvaCerrada: false,
    radioRueda: 0.4,
    ruedas: Object.freeze([
      { x: -1.02, z: -1.16, delantera: true },
      { x: 1.02, z: -1.16, delantera: true },
      { x: -1.02, z: 1.18, delantera: false },
      { x: 1.02, z: 1.18, delantera: false }
    ])
  }),
  'el-toro': Object.freeze({
    id: 'el-toro',
    nombre: 'El Toro',
    tipo: 'Furgoneta Cerrada',
    velMax: 19.2,
    velTurbo: 29.5,
    aceleracion: 13.4,
    aceleracionTurbo: 23.2,
    giro: 1.82,
    agarreHielo: 1.06,
    agarreLluvia: 1.1,
    retencionCajas: 1.75,
    resistenciaPeso: 1.28,
    recorridoSuspension: 0.92,
    inerciaLateral: 1.24,
    tolvaCerrada: true,
    radioRueda: 0.42,
    ruedas: Object.freeze([
      { x: -1.06, z: -1.24, delantera: true },
      { x: 1.06, z: -1.24, delantera: true },
      { x: -1.06, z: 1.26, delantera: false },
      { x: 1.06, z: 1.26, delantera: false }
    ])
  }),
  'el-condor': Object.freeze({
    id: 'el-condor',
    nombre: 'El Cóndor',
    tipo: 'Buggy Todo-Terreno',
    velMax: 23.6,
    velTurbo: 35.8,
    aceleracion: 17.8,
    aceleracionTurbo: 29.5,
    giro: 2.34,
    agarreHielo: 1.14,
    agarreLluvia: 1.16,
    retencionCajas: 0.96,
    resistenciaPeso: 0.92,
    recorridoSuspension: 1.48,
    inerciaLateral: 0.84,
    tolvaCerrada: false,
    radioRueda: 0.48,
    ruedas: Object.freeze([
      { x: -1.14, z: -1.28, delantera: true },
      { x: 1.14, z: -1.28, delantera: true },
      { x: -1.14, z: 1.24, delantera: false },
      { x: 1.14, z: 1.24, delantera: false }
    ])
  }),
  'el-titan': Object.freeze({
    id: 'el-titan',
    nombre: 'El Titán',
    tipo: 'Camión 6x6',
    velMax: 18.8,
    velTurbo: 29.2,
    aceleracion: 14.4,
    aceleracionTurbo: 24.5,
    giro: 1.74,
    agarreHielo: 1.68,
    agarreLluvia: 1.62,
    retencionCajas: 1.38,
    resistenciaPeso: 1.92,
    recorridoSuspension: 1.24,
    inerciaLateral: 1.16,
    tolvaCerrada: false,
    radioRueda: 0.46,
    ruedas: Object.freeze([
      { x: -1.12, z: -1.38, delantera: true },
      { x: 1.12, z: -1.38, delantera: true },
      { x: -1.12, z: 0.62, delantera: false },
      { x: 1.12, z: 0.62, delantera: false },
      { x: -1.12, z: 1.62, delantera: false },
      { x: 1.12, z: 1.62, delantera: false }
    ])
  })
});

export const PALETAS_PINTURA_VEHICULO = Object.freeze({
  'naranja-andino': Object.freeze({ primario: 0xf27f24, secundario: 0xfff3d9, franja: 0xd9383a }),
  'azul-titicaca': Object.freeze({ primario: 0x0284c7, secundario: 0xe0f2fe, franja: 0xfbbf24 }),
  'verde-selva': Object.freeze({ primario: 0x16a34a, secundario: 0xecfdf5, franja: 0xf59e0b }),
  'rojo-rocoto': Object.freeze({ primario: 0xdc2626, secundario: 0xfef2f2, franja: 0xfacc15 }),
  'morado-nazca': Object.freeze({ primario: 0x7c3aed, secundario: 0xf5f3ff, franja: 0x38bdf8 }),
  'oro-inca': Object.freeze({ primario: 0xeab308, secundario: 0x1e293b, franja: 0xfef08a })
});

export const TIPOS_CARGA_VEHICULO = Object.freeze({
  estandar: Object.freeze({
    id: 'estandar',
    masa: 1.0,
    tiempoDetonacion: null,
    umbralGolpe: null,
    hundimientoTrasero: 0,
    penalizacionAceleracion: 1.0,
    sensibilidadVibracion: 0
  }),
  explosivo: Object.freeze({
    id: 'explosivo',
    masa: 1.15,
    tiempoDetonacion: 28,
    umbralGolpe: 0.72,
    hundimientoTrasero: 0.02,
    penalizacionAceleracion: 0.96,
    sensibilidadVibracion: 0.35
  }),
  'ultra-pesada': Object.freeze({
    id: 'ultra-pesada',
    masa: 2.35,
    tiempoDetonacion: null,
    umbralGolpe: null,
    hundimientoTrasero: 0.14,
    penalizacionAceleracion: 0.72,
    sensibilidadVibracion: 0
  }),
  delicada: Object.freeze({
    id: 'delicada',
    masa: 0.85,
    tiempoDetonacion: null,
    umbralGolpe: null,
    hundimientoTrasero: 0,
    penalizacionAceleracion: 1.0,
    sensibilidadVibracion: 1.0
  })
});

export const SOMBREROS_CONDUCTOR = Object.freeze([
  'gorra-clasica',
  'chullo-andino',
  'casco-rally',
  'sombrero-copa',
  'corona-dorada'
]);

export const ESQUEMAS_TECLADO = Object.freeze({
  TODOS: 'todos',
  JUGADOR_1: 'j1',
  JUGADOR_2: 'j2',
  NINGUNO: 'ninguno'
});

export const PERFILES_IA_CARRERA = Object.freeze([
  Object.freeze({
    id: 'ia-el-toro',
    nombre: 'Mateo "El Toro"',
    vehiculoId: 'el-toro',
    pinturaId: 'azul-titicaca',
    sombreroId: 'chullo-andino',
    carrilX: -2.4,
    velocidadObjetivoFactor: 0.84,
    agresividadEsquive: 1.05,
    posicionInicial: Object.freeze({ x: -2.4, y: 0, z: 4.5, yaw: 0 })
  }),
  Object.freeze({
    id: 'ia-el-condor',
    nombre: 'Camila "Cóndor"',
    vehiculoId: 'el-condor',
    pinturaId: 'rojo-rocoto',
    sombreroId: 'casco-rally',
    carrilX: 0,
    velocidadObjetivoFactor: 0.91,
    agresividadEsquive: 1.25,
    posicionInicial: Object.freeze({ x: 2.4, y: 0, z: 4.5, yaw: 0 })
  }),
  Object.freeze({
    id: 'ia-el-titan',
    nombre: 'Don Tito "Titán"',
    vehiculoId: 'el-titan',
    pinturaId: 'verde-selva',
    sombreroId: 'sombrero-copa',
    carrilX: 2.4,
    velocidadObjetivoFactor: 0.8,
    agresividadEsquive: 0.92,
    posicionInicial: Object.freeze({ x: 0, y: 0, z: 7.2, yaw: 0 })
  })
]);

const POSICION_INICIAL = { x: 0, y: 0, z: 2, yaw: 0 };
const SEMIMEDIDA_X = 1.05;
const SEMIMEDIDA_Z = 2.02;
const ALTURA_VEHICULO = 2.05;
const VELOCIDAD_MAX_AVANCE = 20;
const VELOCIDAD_MAX_TURBO = 31;
const VELOCIDAD_MAX_REVERSA = -7.5;
const ACELERACION = 14.8;
const ACELERACION_TURBO = 25.5;
const FRENO_MOTOR = 5.4;
const FRENO_SERVICIO = 21;
const FRENO_MANO = 24;
const VELOCIDAD_GIRO = 2.05;
const UMBRAL_DETENIDO = 0.35;
const GRAVEDAD = 26;
const RADIO_RUEDA = 0.4;
const MAX_PARTICULAS = 96;

const RANURAS_CAJAS = [
  { x: -0.4, y: 1.18, z: 0.62 },
  { x: 0.4, y: 1.18, z: 0.62 },
  { x: -0.4, y: 1.18, z: 1.14 },
  { x: 0.4, y: 1.18, z: 1.14 },
  { x: 0.0, y: 1.56, z: 0.88 }
];

let instanciaActiva = null;

function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

function crearCanvas(ancho, alto) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  return canvas;
}

function registrarRecurso(lista, recurso) {
  if (recurso) {
    lista.push(recurso);
  }
  return recurso;
}

function crearTexturaMaderaTolva(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9f6838';
  ctx.fillRect(0, 0, 256, 256);
  const tonos = ['#ab7240', '#966134', '#b47a46', '#8d592f'];
  const filas = 6;
  const alto = 256 / filas;
  for (let i = 0; i < filas; i++) {
    const y = i * alto;
    ctx.fillStyle = tonos[i % tonos.length];
    ctx.fillRect(0, y + 2, 256, alto - 4);
    ctx.fillStyle = '#5d3719';
    ctx.fillRect(0, y, 256, 3);
    ctx.fillStyle = '#3e2723';
    ctx.beginPath();
    ctx.arc(16, y + alto * 0.5, 3, 0, Math.PI * 2);
    ctx.arc(240, y + alto * 0.5, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  const textura = new THREE.CanvasTexture(canvas);
  GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true, repetir: true });
  return registrar(textura);
}

function crearTexturaCajaFragil(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d39e5d';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#9a6832';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 242);

  ctx.fillStyle = '#e7c68d';
  ctx.fillRect(108, 0, 40, 256);

  ctx.fillStyle = '#c83e37';
  ctx.fillRect(36, 98, 184, 58);

  ctx.fillStyle = '#fff8eb';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FRAGILE', 128, 128);

  ctx.fillStyle = '#5c3c1e';
  ctx.beginPath();
  ctx.moveTo(58, 44);
  ctx.lineTo(72, 66);
  ctx.lineTo(44, 66);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(198, 44);
  ctx.lineTo(212, 66);
  ctx.lineTo(184, 66);
  ctx.closePath();
  ctx.fill();

  const textura = new THREE.CanvasTexture(canvas);
  GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true });
  return registrar(textura);
}

function crearTexturaBandaNeumatico(registrar) {
  const canvas = crearCanvas(128, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#23282d';
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = '#14171a';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(10, y + 6, 44, 14);
    ctx.fillRect(74, y + 18, 44, 14);
  }
  const textura = new THREE.CanvasTexture(canvas);
  GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true, repetir: true });
  textura.repeat.set(1, 3);
  textura.needsUpdate = true;
  return registrar(textura);
}

function reproducirBocinaSintetica() {
  if (typeof window === 'undefined') {
    return;
  }
  const ContextoAudio = window.AudioContext || window.webkitAudioContext;
  if (!ContextoAudio) {
    return;
  }
  try {
    if (!reproducirBocinaSintetica.ctx) {
      reproducirBocinaSintetica.ctx = new ContextoAudio();
    }
    const ctx = reproducirBocinaSintetica.ctx;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {});
    }
    const ahora = ctx.currentTime;
    const pulsos = [
      { inicio: 0, duracion: 0.13 },
      { inicio: 0.17, duracion: 0.22 }
    ];
    for (const pulso of pulsos) {
      for (const freq of [392, 493.88]) {
        const osc = ctx.createOscillator();
        const ganancia = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ahora + pulso.inicio);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.03, ahora + pulso.inicio + pulso.duracion);
        ganancia.gain.setValueAtTime(0.001, ahora + pulso.inicio);
        ganancia.gain.linearRampToValueAtTime(0.06, ahora + pulso.inicio + 0.02);
        ganancia.gain.exponentialRampToValueAtTime(0.001, ahora + pulso.inicio + pulso.duracion);
        osc.connect(ganancia);
        ganancia.connect(ctx.destination);
        osc.start(ahora + pulso.inicio);
        osc.stop(ahora + pulso.inicio + pulso.duracion + 0.02);
      }
    }
  } catch {
  }
}

export function calcularCajaVehiculo(x, z, yaw, margen = 0, yBase = 0) {
  const c = Math.abs(Math.cos(yaw));
  const s = Math.abs(Math.sin(yaw));
  const ancho = (c * SEMIMEDIDA_X + s * SEMIMEDIDA_Z + margen) * 2;
  const largo = (s * SEMIMEDIDA_X + c * SEMIMEDIDA_Z + margen) * 2;
  return crearCajaAABB(x, z, ancho, largo, ALTURA_VEHICULO, yBase);
}

export function calcularHitboxVehiculo(x, y, z, yaw, margen = 0) {
  const halfX = SEMIMEDIDA_X * ESCALA_HITBOX_OBB + margen;
  const halfY = ALTURA_VEHICULO * 0.5 * ESCALA_HITBOX_OBB;
  const halfZ = SEMIMEDIDA_Z * ESCALA_HITBOX_OBB + margen;
  return {
    tipo: 'obb',
    escala: ESCALA_HITBOX_OBB,
    escalaAplicada: true,
    posicion: { x, y, z },
    centro: { x, y: y + ALTURA_VEHICULO * 0.5, z },
    halfExtents: { x: halfX, y: halfY, z: halfZ },
    rotacionY: yaw,
    radio: Math.hypot(halfX, halfZ),
    caja: calcularCajaVehiculo(x, z, yaw, margen, y)
  };
}

export function crearVehiculo(scene, opciones = {}) {
  const estaEnPuente = opciones.estaEnPuente || (() => false);
  const obtenerInfoTerrenoOpcional =
    typeof opciones.obtenerInfoTerreno === 'function' ? opciones.obtenerInfoTerreno : null;
  const alTocarBocina = typeof opciones.alTocarBocina === 'function' ? opciones.alTocarBocina : null;
  const alDetonarCarga = typeof opciones.alDetonarCarga === 'function' ? opciones.alDetonarCarga : null;
  const alRomperCargaDelicada =
    typeof opciones.alRomperCargaDelicada === 'function' ? opciones.alRomperCargaDelicada : null;
  const alEntregarTecla = typeof opciones.alEntregarTecla === 'function' ? opciones.alEntregarTecla : null;
  const registrarComoPrincipal = opciones.registrarComoPrincipal !== false;
  const catalogoVehiculo = opciones.catalogoAssets || catalogoAssets;
  const cargarGLBAutomatico = opciones.cargarGLBAutomatico !== false;
  const posicionBase =
    opciones.posicionInicial && typeof opciones.posicionInicial === 'object'
      ? {
          x: typeof opciones.posicionInicial.x === 'number' ? opciones.posicionInicial.x : POSICION_INICIAL.x,
          y: typeof opciones.posicionInicial.y === 'number' ? opciones.posicionInicial.y : POSICION_INICIAL.y,
          z: typeof opciones.posicionInicial.z === 'number' ? opciones.posicionInicial.z : POSICION_INICIAL.z,
          yaw: typeof opciones.posicionInicial.yaw === 'number' ? opciones.posicionInicial.yaw : POSICION_INICIAL.yaw
        }
      : { ...POSICION_INICIAL };
  let esquemaTeclado =
    typeof opciones.esquemaTeclado === 'string' ? opciones.esquemaTeclado : ESQUEMAS_TECLADO.TODOS;
  const largoCarretera = opciones.largoCarretera || 320;
  const zMin = -largoCarretera + 5;
  const zMax = 12;

  const recursosDesechables = [];
  const registrar = recurso => registrarRecurso(recursosDesechables, recurso);

  const estado = {
    x: posicionBase.x,
    y: posicionBase.y,
    z: posicionBase.z,
    yaw: posicionBase.yaw,
    velocidad: 0,
    velocidadAnterior: 0,
    velocidadLateral: 0,
    velY: 0,
    enSuelo: true,
    anguloDireccion: 0,
    pitchSuspension: 0,
    pitchTerreno: 0,
    pitchVel: 0,
    rollSuspension: 0,
    rollVel: 0,
    heaveSuspension: 0,
    heaveVel: 0,
    reboteFase: 0,
    sacudidaImpacto: 0,
    esperarSoltarTeclas: false,
    frenando: false,
    frenoMano: false,
    derrapando: false,
    turboActivo: false,
    turboEnergia: 1,
    turboEsperaRecarga: 0,
    turboBloqueado: false,
    bocinaTiempo: 0,
    invulnerableTiempo: 0,
    modoCamaraIndice: 0,
    cajasVisibles: RANURAS_CAJAS.length,
    vehiculoId: 'la-chatita',
    pinturaId: 'naranja-andino',
    sombreroId: 'gorra-clasica',
    tipoCarga: 'estandar',
    mejoras: {
      'red-sujecion': 0,
      'parachoques-reforzado': 0,
      'neumaticos-todo-clima': 0,
      'tanque-nitro': 0,
      'bocina-sonica': 0
    },
    escudoParachoquesRestante: 0,
    radioOndaBocina: 10,
    integridadDelicada: 100,
    vibracionCarga: 0,
    tiempoExplosivo: null,
    detonacionCooldown: 0,
    slowMoTiempo: 0,
    slowMoEscala: 1,
    hitStopTiempo: 0,
    alturaAnterior: 0,
    slipAngleRad: 0,
    slipAngleDeg: 0,
    intensidadDerrape: 0,
    frenoMotorEtapa: ETAPAS_FRENO_MOTOR.OFF,
    frenoMotorActivo: false,
    temperaturaFrenosC: 45,
    fadeFrenos: 0,
    frenosFallados: false,
    brilloFrenos: 0,
    humoFrenos: 0,
    marchaActual: 1,
    marchaRecomendada: 4,
    altitudMsnm: 3350,
    sorocheActivo: false,
    factorPotenciaAltitud: 1,
    bandaAltitud: 'Quechua',
    sacudidaExterna: 0,
    fuerzaLateralEvento: 0,
    factorFriccionEvento: 1,
    factorVelocidadEvento: 1,
    tipoEventoExterno: null,
    enHuaico: false,
    enAquaplaning: false,
    friccionEfectiva: 1,
    tickFisica: 0
  };

  const sistemaFrenos = new ThermalBrakeSystem();
  let estadoFrenos = sistemaFrenos.createState({ classId: 'la-chatita', engineBrakeStage: ETAPAS_FRENO_MOTOR.OFF });
  const sistemaSoroche = new AltitudeHypoxia();
  let estadoSoroche = sistemaSoroche.createState({ nitroInstalled: true, nitroTank: 100 });
  const tuneoChicha = new TuneoChichaVisuals({ vehicleClass: 'la-chatita' });
  let tiempoHumoFrenos = 0;

  let specVehiculo = FLOTA_VEHICULOS['la-chatita'];
  let specCarga = TIPOS_CARGA_VEHICULO.estandar;
  let puntoSeguro = { ...posicionBase };
  let camaraInicializada = false;
  let anticipacionCurva = 0;
  let nitroCamaraFactor = 0;
  let inclinacionCamara = 0;
  let slowMoCamaraFactor = 0;
  let tiempoHumo = 0;
  let tiempoPolvo = 0;
  let tiempoTurboFx = 0;
  let ultimoPasoRig = 1 / 60;
  let bocinaPresionadaInput = false;
  let camaraPresionadaInput = false;

  const teclas = new Set();
  const codigosTeclas = new Set();
  const objetivoCamara = new THREE.Vector3();
  const miraCamara = new THREE.Vector3();
  const vectorTmp = new THREE.Vector3();

  const grupo = new THREE.Group();
  const carroceriaGrupo = new THREE.Group();
  const modeloVehiculoGrupo = new THREE.Group();
  const modeloVehiculoGLBGrupo = new THREE.Group();
  modeloVehiculoGLBGrupo.name = 'modelo_vehiculo_glb';
  const cabinaPrimeraPersonaGrupo = new THREE.Group();
  cabinaPrimeraPersonaGrupo.name = 'cabina_primera_persona_grupo';
  cabinaPrimeraPersonaGrupo.position.set(0, 1.72, -0.25);
  cabinaPrimeraPersonaGrupo.visible = false;
  const cabinaPrimeraPersonaGLBGrupo = new THREE.Group();
  cabinaPrimeraPersonaGLBGrupo.name = 'cabina_primera_persona_glb';
  const cabinaPrimeraPersonaFallbackGrupo = new THREE.Group();
  cabinaPrimeraPersonaFallbackGrupo.name = 'cabina_primera_persona_fallback';
  const cabinaParabrisasFxGrupo = new THREE.Group();
  cabinaParabrisasFxGrupo.name = 'cabina_parabrisas_fx';
  cabinaPrimeraPersonaGrupo.add(cabinaPrimeraPersonaGLBGrupo);
  cabinaPrimeraPersonaGrupo.add(cabinaPrimeraPersonaFallbackGrupo);
  cabinaPrimeraPersonaGrupo.add(cabinaParabrisasFxGrupo);
  const mejorasGrupo = new THREE.Group();
  const ruedasContenedorGrupo = new THREE.Group();
  const ruedasProceduralesGrupo = new THREE.Group();
  ruedasProceduralesGrupo.name = 'ruedas_vehiculo_procedural';
  const ruedasGLBGrupo = new THREE.Group();
  ruedasGLBGrupo.name = 'ruedas_vehiculo_glb';
  ruedasContenedorGrupo.add(ruedasProceduralesGrupo);
  ruedasContenedorGrupo.add(ruedasGLBGrupo);
  carroceriaGrupo.add(modeloVehiculoGrupo);
  carroceriaGrupo.add(modeloVehiculoGLBGrupo);
  carroceriaGrupo.add(cabinaPrimeraPersonaGrupo);
  carroceriaGrupo.add(mejorasGrupo);
  tuneoChicha.applyToMesh(carroceriaGrupo, THREE);
  grupo.add(carroceriaGrupo);
  grupo.add(ruedasContenedorGrupo);

  let tokenModeloVehiculoGLB = 0;
  let modeloVehiculoGLBActivo = null;
  let vehiculoGLBIdActual = null;
  let ruedasGLB = [];
  let pivotesRuedasGLB = [];
  let pivotesDelanterosGLB = [];
  let socketsVehiculoGLB = {};
  let materialesCarroceriaGLB = [];
  let materialesAcentoGLB = [];
  let cargaTolvaGLBContenedor = null;
  let sombreroCabinaGLBContenedor = null;
  let sombreroCabinaGLBActivo = null;
  let sombreroCabinaGLBId = null;
  let tokenSombreroCabinaGLB = 0;
  let promesaSombreroCabinaGLB = null;
  let parachoquesGLBContenedor = null;
  let promesaVehiculoGLB = null;
  let tokenCabinaPrimeraPersonaGLB = 0;
  let cabinaPrimeraPersonaGLBActivo = null;
  let promesaCabinaPrimeraPersonaGLB = null;
  let cabinaPivotesGLB = { volante: null, palanca: null, colgante: null, baseVolante: null, basePalanca: null, baseColgante: null };
  let cabinaPivotesFallback = { volante: null, palanca: null, colgante: null, baseVolante: null, basePalanca: null, baseColgante: null };
  const cabinaParticulasParabrisas = [];
  const ALTURA_CABINA_POR_VEHICULO = Object.freeze({
    'la-chatita': 1.72,
    'el-toro': 1.78,
    'el-condor': 1.64,
    'el-titan': 1.94
  });
  const cabinaEstado = {
    anguloVolanteRad: 0,
    palancaAngX: 0,
    palancaAngZ: 0,
    colganteAngX: 0,
    colganteVelX: 0,
    colganteAngZ: 0,
    colganteVelZ: 0,
    camPitch: 0,
    camRoll: 0,
    camHeave: 0,
    camSwayX: 0,
    camLagZ: 0,
    tipoEfectoParabrisas: 'ninguno',
    intensidadEfectoParabrisas: 0,
    particulasParabrisasActivas: 0
  };

  const OFFSET_Y_SOMBRERO_GLB = Object.freeze({
    'gorra-clasica': 0.03,
    'chullo-andino': 0.16,
    'casco-rally': 0.03,
    'sombrero-copa': 0.03,
    'corona-dorada': 0.03
  });

  const efectosGrupo = new THREE.Group();
  if (scene && typeof scene.add === 'function') {
    scene.add(grupo);
    scene.add(efectosGrupo);
  }

  const texturaMadera = crearTexturaMaderaTolva(registrar);
  const texturaCaja = crearTexturaCajaFragil(registrar);
  const texturaNeumatico = crearTexturaBandaNeumatico(registrar);

  const materialChasis = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x263849 }));
  const materialCarroceriaPrimaria = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf27f24 }));
  const materialCarroceriaCrema = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfff3d9 }));
  const materialFranja = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xd9383a }));
  const materialCromo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe2e8f0 }));
  const materialVidrio = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: 0x8be2ff,
      transparent: true,
      opacity: 0.42
    })
  );
  const materialMadera = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: texturaMadera ? 0xffffff : 0xa46c3a,
      map: texturaMadera || null
    })
  );
  const materialFaro = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: 0xfff8cc,
      emissive: 0xffe58f,
      emissiveIntensity: 1.6
    })
  );
  const materialLuzFreno = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: 0x881313,
      emissive: 0xff2222,
      emissiveIntensity: 0.35
    })
  );
  const materialLuzReversa = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: 0xcbd5e1,
      emissive: 0xf8fafc,
      emissiveIntensity: 0.12
    })
  );
  const materialNeumatico = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: texturaNeumatico ? 0xffffff : 0x20252a,
      map: texturaNeumatico || null
    })
  );
  const materialAro = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf8fafc }));
  const materialTuerca = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf59e0b }));
  const materialCaja = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: texturaCaja ? 0xffffff : 0xd39e5d,
      map: texturaCaja || null
    })
  );
  const materialTapaCaja = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe6bf82 }));
  const materialCintaCaja = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xef4444 }));
  const materialPiel = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xffcfa3 }));
  const materialChaleco = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x0ea5a4 }));
  const materialGorra = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe11d48 }));
  const materialOjo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x111827 }));
  const materialVolante = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1f2937 }));
  const materialOndaBocina = registrar(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  const materialBarrilRojo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xdc2626 }));
  const materialBarrilAmarillo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfacc15 }));
  const materialLedExplosivo = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xff2222, emissive: 0xff0000, emissiveIntensity: 2.2 })
  );
  const materialOroInca = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xd4a017 }));
  const materialAceroPesado = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x334155 }));
  const materialCristalVip = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: 0xbaf2ff,
      transparent: true,
      opacity: 0.62
    })
  );
  const materialLazoVip = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xec4899 }));
  const materialGrieta = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x0f172a }));
  const materialRedSujecion = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf97316 }));
  const materialNitroAzul = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x0284c7 }));
  const materialEscudoBrillo = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.85
    })
  );
  const materialChullo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb91c1c }));
  const materialChulloBanda = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfacc15 }));
  const materialCasco = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf8fafc }));
  const materialVisor = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x0f172a }));
  const materialCopa = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x18181b }));
  const materialCorona = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.35 })
  );
  const materialAmortiguador = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfacc15 }));
  const materialNeumaticoClima = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x38bdf8 }));

  function limpiarGrupo(objetivo) {
    while (objetivo.children.length > 0) {
      const hijo = objetivo.children[objetivo.children.length - 1];
      objetivo.remove(hijo);
    }
  }

  function crearMesh(geometria, material, padre = modeloVehiculoGrupo, conSombra = true) {
    registrar(geometria);
    const mesh = new THREE.Mesh(geometria, material);
    mesh.castShadow = conSombra;
    mesh.receiveShadow = conSombra;
    padre.add(mesh);
    return mesh;
  }

  const conductorGrupo = new THREE.Group();
  conductorGrupo.position.set(-0.34, 1.18, -0.32);
  carroceriaGrupo.add(conductorGrupo);

  const normalizadorGltf = new GltfModelNormalizer();
  let rigRepartidor = crearRigRepartidorProcedural({
    modo: 'conduccion',
    colorChaleco: 0x0ea5e9,
    colorPiel: 0xffd2ad,
    colorOjo: 0x1e293b,
    registrar
  });
  let rigControladorActivo = rigRepartidor.controlador;
  let pivotSockets = rigRepartidor.sockets;
  let modeloGltfRepartidor = null;
  conductorGrupo.add(rigRepartidor.raiz);

  const cabezaGrupo = new THREE.Group();
  const huesoCabezaBase = rigRepartidor.huesoCabeza;
  if (huesoCabezaBase) {
    cabezaGrupo.position.set(0, 0, 0);
    huesoCabezaBase.add(cabezaGrupo);
  } else {
    const torso = crearMesh(new THREE.CapsuleGeometry(0.19, 0.22, 6, 10), materialChaleco, conductorGrupo);
    torso.position.set(0, 0.24, 0);
    cabezaGrupo.position.set(0, 0.52, 0);
    conductorGrupo.add(cabezaGrupo);
    crearMesh(new THREE.SphereGeometry(0.18, 12, 12), materialPiel, cabezaGrupo);
    for (const x of [-0.06, 0.06]) {
      const ojo = crearMesh(new THREE.SphereGeometry(0.026, 8, 8), materialOjo, cabezaGrupo, false);
      ojo.position.set(x, 0.03, -0.16);
    }
  }

  const socketSombreroInicial = pivotSockets.obtenerSocket('sombrero');
  const sombreroGrupo = socketSombreroInicial ? socketSombreroInicial.pivote : new THREE.Group();
  if (!socketSombreroInicial) {
    sombreroGrupo.position.set(0, 0.12, 0);
    cabezaGrupo.add(sombreroGrupo);
    pivotSockets.registrarSocket('sombrero', {
      categoria: 'sombrero',
      padre: cabezaGrupo,
      pivote: sombreroGrupo,
      offsetLocal: { x: 0, y: 0.12, z: 0 }
    });
  }

  const perfilRigInicial = PERFILES_RIG_VEHICULO['la-chatita'];
  for (let i = 0; i < RANURAS_CAJAS.length; i++) {
    const ranura = RANURAS_CAJAS[i];
    pivotSockets.registrarSocket(`carga_${i}`, {
      categoria: 'carga',
      padre: carroceriaGrupo,
      offsetLocal: { x: ranura.x, y: ranura.y, z: ranura.z },
      limitesAntiClipping: perfilRigInicial.limitesCarga
    });
  }

  function construirSombrero3D(sombreroId = 'gorra-clasica') {
    limpiarGrupo(sombreroGrupo);
    estado.sombreroId = SOMBREROS_CONDUCTOR.includes(sombreroId) ? sombreroId : 'gorra-clasica';
    if (estado.sombreroId === 'chullo-andino') {
      const gorro = crearMesh(new THREE.ConeGeometry(0.2, 0.28, 12), materialChullo, sombreroGrupo);
      gorro.position.set(0, 0.11, 0);
      const banda = crearMesh(new THREE.CylinderGeometry(0.185, 0.195, 0.06, 12), materialChulloBanda, sombreroGrupo);
      banda.position.set(0, 0.01, 0);
      const pompon = crearMesh(new THREE.SphereGeometry(0.055, 8, 8), materialChulloBanda, sombreroGrupo);
      pompon.position.set(0, 0.26, 0);
      for (const sx of [-0.16, 0.16]) {
        const orejera = crearMesh(new THREE.BoxGeometry(0.05, 0.16, 0.09), materialChullo, sombreroGrupo);
        orejera.position.set(sx, -0.07, 0.01);
      }
      pivotSockets.validarYCorregirSocket('sombrero');
      return;
    }
    if (estado.sombreroId === 'casco-rally') {
      const domo = crearMesh(new THREE.SphereGeometry(0.22, 12, 12), materialCasco, sombreroGrupo);
      domo.position.set(0, 0.02, 0.01);
      const visor = crearMesh(new THREE.BoxGeometry(0.28, 0.1, 0.14), materialVisor, sombreroGrupo);
      visor.position.set(0, 0.01, -0.15);
      const franjaCasco = crearMesh(new THREE.BoxGeometry(0.06, 0.22, 0.34), materialFranja, sombreroGrupo);
      franjaCasco.position.set(0, 0.11, 0.01);
      pivotSockets.validarYCorregirSocket('sombrero');
      return;
    }
    if (estado.sombreroId === 'sombrero-copa') {
      const ala = crearMesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 14), materialCopa, sombreroGrupo);
      ala.position.set(0, 0.01, 0);
      const cilindro = crearMesh(new THREE.CylinderGeometry(0.17, 0.15, 0.3, 14), materialCopa, sombreroGrupo);
      cilindro.position.set(0, 0.17, 0);
      const cinta = crearMesh(new THREE.CylinderGeometry(0.162, 0.162, 0.05, 14), materialCorona, sombreroGrupo);
      cinta.position.set(0, 0.06, 0);
      pivotSockets.validarYCorregirSocket('sombrero');
      return;
    }
    if (estado.sombreroId === 'corona-dorada') {
      const aro = crearMesh(new THREE.CylinderGeometry(0.18, 0.17, 0.09, 14), materialCorona, sombreroGrupo);
      aro.position.set(0, 0.05, 0);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const punta = crearMesh(new THREE.ConeGeometry(0.045, 0.13, 6), materialCorona, sombreroGrupo);
        punta.position.set(Math.cos(ang) * 0.14, 0.14, Math.sin(ang) * 0.14);
      }
      const gema = crearMesh(new THREE.OctahedronGeometry(0.045, 0), materialLazoVip, sombreroGrupo);
      gema.position.set(0, 0.06, -0.18);
      pivotSockets.validarYCorregirSocket('sombrero');
      return;
    }
    const copaGorra = crearMesh(new THREE.CylinderGeometry(0.15, 0.18, 0.12, 12), materialGorra, sombreroGrupo);
    copaGorra.position.set(0, 0.05, 0);
    const viseraGorra = crearMesh(new THREE.BoxGeometry(0.24, 0.04, 0.18), materialGorra, sombreroGrupo);
    viseraGorra.position.set(0, 0.0, -0.14);
    pivotSockets.validarYCorregirSocket('sombrero');
  }

  const volanteGrupo = new THREE.Group();
  volanteGrupo.position.set(-0.34, 1.38, -0.68);
  volanteGrupo.rotation.x = 0.52;
  carroceriaGrupo.add(volanteGrupo);
  crearMesh(new THREE.TorusGeometry(0.16, 0.032, 8, 14), materialVolante, volanteGrupo, false);

  const bocaEscapeLocal = new THREE.Vector3(-0.68, 0.44, 2.38);
  const lucesDelanteras = [];
  for (const x of [-0.66, 0.66]) {
    const foco = new THREE.SpotLight(0xfff1c9, 3.2, 42, Math.PI * 0.24, 0.48, 1.2);
    foco.position.set(x, 0.9, -2.05);
    const objetivoFoco = new THREE.Object3D();
    objetivoFoco.position.set(x * 0.85, 0.0, -18);
    carroceriaGrupo.add(objetivoFoco);
    foco.target = objetivoFoco;
    carroceriaGrupo.add(foco);
    lucesDelanteras.push(foco);
  }

  const ondaBocina = crearMesh(new THREE.TorusGeometry(0.5, 0.06, 8, 22), materialOndaBocina, carroceriaGrupo, false);
  ondaBocina.rotation.x = Math.PI * 0.5;
  ondaBocina.position.set(0, 2.35, -0.35);
  ondaBocina.visible = false;

  const ruedas = [];
  const pivotesRuedas = [];
  const pivotesDelanteros = [];

  function reconstruirRuedas(cfgVehiculo) {
    limpiarGrupo(ruedasProceduralesGrupo);
    ruedas.length = 0;
    pivotesRuedas.length = 0;
    pivotesDelanteros.length = 0;

    const radio = cfgVehiculo.radioRueda || RADIO_RUEDA;
    const anchoRueda = cfgVehiculo.id === 'el-condor' ? 0.44 : cfgVehiculo.id === 'el-titan' ? 0.42 : 0.36;
    const geoNeumatico = registrar(new THREE.CylinderGeometry(radio, radio, anchoRueda, 18));
    geoNeumatico.rotateZ(Math.PI * 0.5);
    const geoAro = registrar(new THREE.CylinderGeometry(radio * 0.56, radio * 0.56, anchoRueda + 0.03, 14));
    geoAro.rotateZ(Math.PI * 0.5);
    const geoTuerca = registrar(new THREE.CylinderGeometry(radio * 0.2, radio * 0.2, anchoRueda + 0.06, 8));
    geoTuerca.rotateZ(Math.PI * 0.5);
    const nivelClima = estado.mejoras['neumaticos-todo-clima'] || 0;
    const geoBandaClima = nivelClima > 0 ? registrar(new THREE.TorusGeometry(radio * 0.99, 0.035, 6, 18)) : null;
    if (geoBandaClima) {
      geoBandaClima.rotateY(Math.PI * 0.5);
    }

    for (const cfg of cfgVehiculo.ruedas) {
      const pivote = new THREE.Group();
      pivote.position.set(cfg.x, radio, cfg.z);
      const rueda = new THREE.Group();

      const neumatico = new THREE.Mesh(geoNeumatico, materialNeumatico);
      neumatico.castShadow = true;
      neumatico.receiveShadow = true;
      rueda.add(neumatico);

      const aro = new THREE.Mesh(geoAro, materialAro);
      rueda.add(aro);

      const tuerca = new THREE.Mesh(geoTuerca, materialTuerca);
      rueda.add(tuerca);

      if (geoBandaClima) {
        const banda = new THREE.Mesh(geoBandaClima, materialNeumaticoClima);
        rueda.add(banda);
      }

      pivote.add(rueda);
      ruedasProceduralesGrupo.add(pivote);

      ruedas.push(rueda);
      pivotesRuedas.push({ pivote, cfg, radio });
      if (cfg.delantera) {
        pivotesDelanteros.push(pivote);
      }
    }
    ruedasProceduralesGrupo.visible = !modeloVehiculoGLBActivo;
  }

  function construirModeloLaChatita() {
    const chasisBase = crearMesh(new THREE.BoxGeometry(1.88, 0.26, 3.74), materialChasis);
    chasisBase.position.set(0, 0.46, 0.02);

    for (const x of [-0.94, 0.94]) {
      const estribo = crearMesh(new THREE.CapsuleGeometry(0.08, 1.35, 6, 10), materialCromo);
      estribo.rotation.x = Math.PI * 0.5;
      estribo.position.set(x, 0.42, -0.35);
    }

    const cuerpoInferior = crearMesh(new THREE.BoxGeometry(1.98, 0.56, 2.38), materialCarroceriaPrimaria);
    cuerpoInferior.position.set(0, 0.82, -0.62);

    const narizRedonda = crearMesh(new THREE.CylinderGeometry(0.28, 0.28, 1.98, 14), materialCarroceriaPrimaria);
    narizRedonda.rotation.z = Math.PI * 0.5;
    narizRedonda.position.set(0, 0.82, -1.76);

    const capoSuperior = crearMesh(new THREE.BoxGeometry(1.84, 0.22, 1.15), materialCarroceriaCrema);
    capoSuperior.position.set(0, 1.12, -1.26);

    const bordeCapo = crearMesh(new THREE.CylinderGeometry(0.11, 0.11, 1.84, 12), materialCarroceriaCrema);
    bordeCapo.rotation.z = Math.PI * 0.5;
    bordeCapo.position.set(0, 1.12, -1.82);

    const franjaCentral = crearMesh(new THREE.BoxGeometry(0.38, 0.04, 1.12), materialFranja);
    franjaCentral.position.set(0, 1.24, -1.25);

    for (const x of [-1.0, 1.0]) {
      const franjaLateral = crearMesh(new THREE.BoxGeometry(0.04, 0.12, 2.26), materialFranja);
      franjaLateral.position.set(x, 0.86, -0.62);

      const guardafangoDel = crearMesh(new THREE.TorusGeometry(0.46, 0.09, 8, 16, Math.PI), materialCarroceriaCrema);
      guardafangoDel.rotation.y = Math.PI * 0.5;
      guardafangoDel.position.set(x * 0.98, 0.46, -1.16);

      const guardafangoTras = crearMesh(new THREE.TorusGeometry(0.46, 0.09, 8, 16, Math.PI), materialCarroceriaCrema);
      guardafangoTras.rotation.y = Math.PI * 0.5;
      guardafangoTras.position.set(x * 0.98, 0.46, 1.18);

      const espejo = crearMesh(new THREE.BoxGeometry(0.18, 0.16, 0.12), materialCromo);
      espejo.position.set(x * 1.06, 1.38, -0.96);
    }

    const parrilla = crearMesh(new THREE.BoxGeometry(1.16, 0.34, 0.12), materialChasis);
    parrilla.position.set(0, 0.82, -1.96);
    for (let i = -1; i <= 1; i++) {
      const barraParrilla = crearMesh(new THREE.BoxGeometry(1.06, 0.045, 0.05), materialCromo);
      barraParrilla.position.set(0, 0.82 + i * 0.09, -2.01);
    }

    const parachoquesDel = crearMesh(new THREE.CapsuleGeometry(0.13, 1.88, 8, 12), materialCromo);
    parachoquesDel.rotation.z = Math.PI * 0.5;
    parachoquesDel.position.set(0, 0.5, -2.02);

    const parachoquesTras = crearMesh(new THREE.CapsuleGeometry(0.12, 1.88, 8, 12), materialCromo);
    parachoquesTras.rotation.z = Math.PI * 0.5;
    parachoquesTras.position.set(0, 0.5, 1.98);

    const baseCabina = crearMesh(new THREE.BoxGeometry(1.82, 0.18, 1.34), materialCarroceriaCrema);
    baseCabina.position.set(0, 1.16, -0.34);

    const pilares = [
      [-0.84, -0.94],
      [0.84, -0.94],
      [-0.84, 0.24],
      [0.84, 0.24]
    ];
    for (const [px, pz] of pilares) {
      const pilar = crearMesh(new THREE.CylinderGeometry(0.065, 0.075, 0.72, 10), materialCarroceriaCrema);
      pilar.position.set(px, 1.54, pz);
    }

    const parabrisas = crearMesh(new THREE.BoxGeometry(1.58, 0.58, 0.05), materialVidrio, modeloVehiculoGrupo, false);
    parabrisas.position.set(0, 1.53, -0.96);
    parabrisas.rotation.x = 0.14;

    const ventanaTrasera = crearMesh(new THREE.BoxGeometry(1.56, 0.52, 0.05), materialVidrio, modeloVehiculoGrupo, false);
    ventanaTrasera.position.set(0, 1.54, 0.26);

    for (const x of [-0.88, 0.88]) {
      const ventanaLat = crearMesh(new THREE.BoxGeometry(0.04, 0.5, 1.04), materialVidrio, modeloVehiculoGrupo, false);
      ventanaLat.position.set(x, 1.54, -0.35);
    }

    const techo = crearMesh(new THREE.BoxGeometry(1.84, 0.16, 1.36), materialCarroceriaCrema);
    techo.position.set(0, 1.92, -0.34);

    const gorroTecho = crearMesh(new THREE.CapsuleGeometry(0.14, 1.44, 6, 10), materialCarroceriaPrimaria);
    gorroTecho.rotation.z = Math.PI * 0.5;
    gorroTecho.position.set(0, 2.0, -0.34);

    const barraLuzTecho = crearMesh(new THREE.BoxGeometry(0.86, 0.11, 0.18), materialCromo);
    barraLuzTecho.position.set(0, 2.08, -0.68);
    for (const x of [-0.28, 0, 0.28]) {
      const miniFaro = crearMesh(new THREE.SphereGeometry(0.075, 10, 10), materialFaro, modeloVehiculoGrupo, false);
      miniFaro.position.set(x, 2.1, -0.77);
    }

    const pisoTolva = crearMesh(new THREE.BoxGeometry(1.92, 0.18, 1.66), materialMadera);
    pisoTolva.position.set(0, 0.82, 1.05);

    const paredFrontalTolva = crearMesh(new THREE.BoxGeometry(1.9, 0.52, 0.12), materialCarroceriaPrimaria);
    paredFrontalTolva.position.set(0, 1.06, 0.26);

    for (const x of [-0.92, 0.92]) {
      const faldilla = crearMesh(new THREE.BoxGeometry(0.14, 0.34, 1.66), materialCarroceriaPrimaria);
      faldilla.position.set(x, 0.94, 1.05);

      for (const yBaranda of [1.22, 1.42]) {
        const liston = crearMesh(new THREE.BoxGeometry(0.08, 0.11, 1.62), materialMadera);
        liston.position.set(x, yBaranda, 1.05);
      }

      for (const zPoste of [0.36, 1.05, 1.76]) {
        const poste = crearMesh(new THREE.BoxGeometry(0.09, 0.46, 0.09), materialChasis);
        poste.position.set(x, 1.26, zPoste);
      }
    }

    const compuerta = crearMesh(new THREE.BoxGeometry(1.92, 0.44, 0.12), materialMadera);
    compuerta.position.set(0, 1.06, 1.88);
    const marcoCompuerta = crearMesh(new THREE.BoxGeometry(1.96, 0.08, 0.15), materialCarroceriaPrimaria);
    marcoCompuerta.position.set(0, 1.29, 1.88);

    const tuboEscape = crearMesh(new THREE.CylinderGeometry(0.075, 0.085, 0.65, 10), materialCromo);
    tuboEscape.rotation.x = Math.PI * 0.5;
    tuboEscape.position.set(-0.68, 0.44, 2.02);

    for (const x of [-0.66, 0.66]) {
      const bisel = crearMesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 14), materialCromo);
      bisel.rotation.x = Math.PI * 0.5;
      bisel.position.set(x, 0.86, -1.96);

      const lente = crearMesh(new THREE.SphereGeometry(0.17, 12, 12), materialFaro, modeloVehiculoGrupo, false);
      lente.position.set(x, 0.86, -2.01);
      lente.scale.set(1, 1, 0.45);

      const luzFreno = crearMesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), materialLuzFreno, modeloVehiculoGrupo, false);
      luzFreno.position.set(x, 0.82, 1.96);

      const luzReversa = crearMesh(new THREE.BoxGeometry(0.18, 0.1, 0.08), materialLuzReversa, modeloVehiculoGrupo, false);
      luzReversa.position.set(x * 0.58, 0.68, 1.96);
    }

    conductorGrupo.position.set(-0.34, 1.18, -0.32);
    volanteGrupo.position.set(-0.34, 1.38, -0.68);
    bocaEscapeLocal.set(-0.68, 0.44, 2.38);
  }

  function construirModeloElToro() {
    const chasis = crearMesh(new THREE.BoxGeometry(2.04, 0.28, 3.96), materialChasis);
    chasis.position.set(0, 0.48, 0.02);

    const carroceriaBaja = crearMesh(new THREE.BoxGeometry(2.08, 0.68, 3.84), materialCarroceriaPrimaria);
    carroceriaBaja.position.set(0, 0.92, 0.0);

    const frenteRedondo = crearMesh(new THREE.CylinderGeometry(0.34, 0.34, 2.06, 14), materialCarroceriaPrimaria);
    frenteRedondo.rotation.z = Math.PI * 0.5;
    frenteRedondo.position.set(0, 0.92, -1.86);

    const cabinaSup = crearMesh(new THREE.BoxGeometry(2.02, 0.82, 1.62), materialCarroceriaCrema);
    cabinaSup.position.set(0, 1.64, -1.04);

    const parabrisas = crearMesh(new THREE.BoxGeometry(1.74, 0.62, 0.06), materialVidrio, modeloVehiculoGrupo, false);
    parabrisas.position.set(0, 1.62, -1.86);
    parabrisas.rotation.x = 0.12;

    const techoVan = crearMesh(new THREE.BoxGeometry(2.06, 0.16, 3.74), materialCarroceriaCrema);
    techoVan.position.set(0, 2.1, 0.02);

    const portaequipajes = crearMesh(new THREE.BoxGeometry(1.62, 0.08, 2.65), materialCromo);
    portaequipajes.position.set(0, 2.24, 0.25);

    for (const x of [-1.02, 1.02]) {
      const paredCaja = crearMesh(new THREE.BoxGeometry(0.12, 0.86, 2.12), materialCarroceriaCrema);
      paredCaja.position.set(x, 1.66, 0.84);

      const ventanaCaja = crearMesh(new THREE.BoxGeometry(0.05, 0.46, 1.56), materialVidrio, modeloVehiculoGrupo, false);
      ventanaCaja.position.set(x * 1.03, 1.66, 0.84);

      const franja = crearMesh(new THREE.BoxGeometry(0.05, 0.16, 3.72), materialFranja);
      franja.position.set(x * 1.03, 1.12, 0.02);

      const espejo = crearMesh(new THREE.BoxGeometry(0.22, 0.22, 0.12), materialCromo);
      espejo.position.set(x * 1.1, 1.54, -1.58);
    }

    const marcoTrasero = crearMesh(new THREE.BoxGeometry(2.06, 0.14, 0.14), materialCarroceriaPrimaria);
    marcoTrasero.position.set(0, 2.02, 1.88);
    const puertaTras = crearMesh(new THREE.BoxGeometry(1.88, 0.72, 0.08), materialVidrio, modeloVehiculoGrupo, false);
    puertaTras.position.set(0, 1.58, 1.9);

    const parachoquesDel = crearMesh(new THREE.BoxGeometry(2.14, 0.22, 0.24), materialCromo);
    parachoquesDel.position.set(0, 0.52, -2.08);
    const parachoquesTras = crearMesh(new THREE.BoxGeometry(2.14, 0.22, 0.22), materialCromo);
    parachoquesTras.position.set(0, 0.52, 2.02);

    const parrilla = crearMesh(new THREE.BoxGeometry(1.26, 0.36, 0.12), materialChasis);
    parrilla.position.set(0, 0.86, -2.02);

    for (const x of [-0.72, 0.72]) {
      const faro = crearMesh(new THREE.SphereGeometry(0.18, 12, 12), materialFaro, modeloVehiculoGrupo, false);
      faro.position.set(x, 0.92, -2.06);
      faro.scale.set(1, 1, 0.45);
      const luzFreno = crearMesh(new THREE.BoxGeometry(0.3, 0.28, 0.08), materialLuzFreno, modeloVehiculoGrupo, false);
      luzFreno.position.set(x, 0.98, 1.96);
      const luzReversa = crearMesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), materialLuzReversa, modeloVehiculoGrupo, false);
      luzReversa.position.set(x, 0.72, 1.96);
    }

    conductorGrupo.position.set(-0.42, 1.24, -1.12);
    volanteGrupo.position.set(-0.42, 1.44, -1.48);
    bocaEscapeLocal.set(-0.76, 0.42, 2.34);
  }

  function construirModeloElCondor() {
    const chasis = crearMesh(new THREE.BoxGeometry(1.76, 0.24, 3.68), materialChasis);
    chasis.position.set(0, 0.62, 0.02);

    const capo = crearMesh(new THREE.BoxGeometry(1.56, 0.38, 1.45), materialCarroceriaPrimaria);
    capo.position.set(0, 0.94, -1.16);
    capo.rotation.x = 0.12;

    const tomaAire = crearMesh(new THREE.BoxGeometry(0.54, 0.14, 0.52), materialChasis);
    tomaAire.position.set(0, 1.16, -1.04);

    const franja = crearMesh(new THREE.BoxGeometry(0.32, 0.05, 1.38), materialFranja);
    franja.position.set(0, 1.15, -1.16);

    const baseTolva = crearMesh(new THREE.BoxGeometry(1.86, 0.16, 1.62), materialAceroPesado);
    baseTolva.position.set(0, 0.88, 1.02);

    for (const x of [-0.94, 0.94]) {
      const barraJaulaLat = crearMesh(new THREE.CylinderGeometry(0.055, 0.055, 1.56, 8), materialCarroceriaCrema);
      barraJaulaLat.rotation.x = Math.PI * 0.5;
      barraJaulaLat.position.set(x * 0.84, 1.88, -0.15);

      const pilarDel = crearMesh(new THREE.CylinderGeometry(0.055, 0.055, 1.06, 8), materialCarroceriaCrema);
      pilarDel.rotation.x = -0.34;
      pilarDel.position.set(x * 0.84, 1.44, -0.82);

      const pilarTras = crearMesh(new THREE.CylinderGeometry(0.055, 0.055, 1.02, 8), materialCarroceriaCrema);
      pilarTras.rotation.x = 0.24;
      pilarTras.position.set(x * 0.84, 1.42, 0.56);

      const amortDel = crearMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.62, 10), materialAmortiguador);
      amortDel.position.set(x * 0.98, 0.72, -1.24);

      const amortTras = crearMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.64, 10), materialAmortiguador);
      amortTras.position.set(x * 0.98, 0.74, 1.2);

      const baranda = crearMesh(new THREE.CylinderGeometry(0.045, 0.045, 1.56, 8), materialCarroceriaPrimaria);
      baranda.rotation.x = Math.PI * 0.5;
      baranda.position.set(x * 0.92, 1.18, 1.02);
    }

    const techoBarra = crearMesh(new THREE.BoxGeometry(1.68, 0.09, 1.15), materialCarroceriaPrimaria);
    techoBarra.position.set(0, 1.94, -0.18);

    const aleron = crearMesh(new THREE.BoxGeometry(1.94, 0.08, 0.34), materialFranja);
    aleron.position.set(0, 1.72, 1.78);
    aleron.rotation.x = 0.2;
    for (const sx of [-0.74, 0.74]) {
      const soporte = crearMesh(new THREE.BoxGeometry(0.08, 0.62, 0.14), materialChasis);
      soporte.position.set(sx, 1.38, 1.74);
    }

    for (const x of [-0.52, -0.18, 0.18, 0.52]) {
      const faroRally = crearMesh(new THREE.SphereGeometry(0.095, 10, 10), materialFaro, modeloVehiculoGrupo, false);
      faroRally.position.set(x, 2.02, -0.78);
    }

    for (const x of [-0.58, 0.58]) {
      const faroDel = crearMesh(new THREE.SphereGeometry(0.15, 12, 12), materialFaro, modeloVehiculoGrupo, false);
      faroDel.position.set(x, 0.94, -1.9);
      const luzFreno = crearMesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), materialLuzFreno, modeloVehiculoGrupo, false);
      luzFreno.position.set(x, 0.92, 1.88);
    }

    const parachoquesDel = crearMesh(new THREE.CapsuleGeometry(0.11, 1.66, 8, 10), materialCromo);
    parachoquesDel.rotation.z = Math.PI * 0.5;
    parachoquesDel.position.set(0, 0.64, -1.96);

    conductorGrupo.position.set(-0.28, 1.06, -0.22);
    volanteGrupo.position.set(-0.28, 1.28, -0.58);
    bocaEscapeLocal.set(0.0, 0.62, 2.06);
  }

  function construirModeloElTitan() {
    const chasis = crearMesh(new THREE.BoxGeometry(2.12, 0.34, 4.42), materialChasis);
    chasis.position.set(0, 0.56, 0.12);

    const cabinaBase = crearMesh(new THREE.BoxGeometry(2.14, 0.96, 1.66), materialCarroceriaPrimaria);
    cabinaBase.position.set(0, 1.2, -1.16);

    const cabinaSup = crearMesh(new THREE.BoxGeometry(2.06, 0.72, 1.52), materialCarroceriaCrema);
    cabinaSup.position.set(0, 1.98, -1.12);

    const visera = crearMesh(new THREE.BoxGeometry(2.16, 0.12, 0.34), materialFranja);
    visera.position.set(0, 2.26, -1.94);
    visera.rotation.x = 0.25;

    const parabrisas = crearMesh(new THREE.BoxGeometry(1.86, 0.58, 0.06), materialVidrio, modeloVehiculoGrupo, false);
    parabrisas.position.set(0, 1.94, -1.88);

    const parrillaPesada = crearMesh(new THREE.BoxGeometry(1.48, 0.58, 0.14), materialChasis);
    parrillaPesada.position.set(0, 1.12, -2.02);
    for (let i = -2; i <= 2; i++) {
      const barra = crearMesh(new THREE.BoxGeometry(1.38, 0.05, 0.06), materialCromo);
      barra.position.set(0, 1.12 + i * 0.1, -2.08);
    }

    const defensaDel = crearMesh(new THREE.BoxGeometry(2.26, 0.28, 0.32), materialAceroPesado);
    defensaDel.position.set(0, 0.64, -2.14);

    for (const x of [-0.98, 0.98]) {
      const escapeVertical = crearMesh(new THREE.CylinderGeometry(0.08, 0.09, 1.85, 10), materialCromo);
      escapeVertical.position.set(x, 1.72, -0.24);

      const espejoCamion = crearMesh(new THREE.BoxGeometry(0.18, 0.36, 0.1), materialCromo);
      espejoCamion.position.set(x * 1.18, 1.88, -1.68);
    }

    const plataforma = crearMesh(new THREE.BoxGeometry(2.14, 0.22, 2.42), materialMadera);
    plataforma.position.set(0, 0.88, 1.06);

    for (const x of [-1.02, 1.02]) {
      const barandaAcero = crearMesh(new THREE.BoxGeometry(0.12, 0.52, 2.38), materialAceroPesado);
      barandaAcero.position.set(x, 1.22, 1.06);
      const franjaCamion = crearMesh(new THREE.BoxGeometry(0.05, 0.14, 2.34), materialFranja);
      franjaCamion.position.set(x * 1.05, 1.22, 1.06);
    }

    const compuerta = crearMesh(new THREE.BoxGeometry(2.14, 0.52, 0.14), materialAceroPesado);
    compuerta.position.set(0, 1.22, 2.24);

    for (const x of [-0.82, 0.82]) {
      const faro = crearMesh(new THREE.BoxGeometry(0.28, 0.22, 0.1), materialFaro, modeloVehiculoGrupo, false);
      faro.position.set(x, 0.96, -2.04);
      const luzFreno = crearMesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), materialLuzFreno, modeloVehiculoGrupo, false);
      luzFreno.position.set(x, 0.78, 2.32);
      const luzReversa = crearMesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), materialLuzReversa, modeloVehiculoGrupo, false);
      luzReversa.position.set(x * 0.55, 0.78, 2.32);
    }

    conductorGrupo.position.set(-0.46, 1.56, -1.16);
    volanteGrupo.position.set(-0.46, 1.76, -1.56);
    bocaEscapeLocal.set(-0.98, 2.66, -0.24);
  }

  function construirMejoras3D() {
    limpiarGrupo(mejorasGrupo);
    const mejoras = estado.mejoras;
    const nivelRed = mejoras['red-sujecion'] || 0;
    const nivelParachoques = mejoras['parachoques-reforzado'] || 0;
    const nivelNitro = mejoras['tanque-nitro'] || 0;
    const nivelBocina = mejoras['bocina-sonica'] || 0;

    if (nivelRed > 0 && !specVehiculo.tolvaCerrada) {
      const yRed = 1.62;
      const barrasLong = 2 + nivelRed;
      for (let i = 0; i < barrasLong; i++) {
        const frac = barrasLong === 1 ? 0 : i / (barrasLong - 1) - 0.5;
        const cuerda = crearMesh(new THREE.BoxGeometry(0.045, 0.045, 1.64), materialRedSujecion, mejorasGrupo, false);
        cuerda.position.set(frac * 1.55, yRed, 1.05);
      }
      for (let j = 0; j < 2 + nivelRed; j++) {
        const frac = j / (1 + nivelRed) - 0.5;
        const cuerdaTrans = crearMesh(new THREE.BoxGeometry(1.86, 0.045, 0.045), materialRedSujecion, mejorasGrupo, false);
        cuerdaTrans.position.set(0, yRed, 1.05 + frac * 1.48);
      }
    }

    if (nivelParachoques > 0) {
      const matDefensa = estado.escudoParachoquesRestante > 0 ? materialEscudoBrillo : materialCromo;
      const zFrente = specVehiculo.id === 'el-titan' ? -2.32 : -2.18;
      const barraInf = crearMesh(new THREE.CapsuleGeometry(0.09, 1.92, 6, 10), matDefensa, mejorasGrupo);
      barraInf.rotation.z = Math.PI * 0.5;
      barraInf.position.set(0, 0.62, zFrente);
      const barraSup = crearMesh(new THREE.CapsuleGeometry(0.075, 1.52, 6, 10), matDefensa, mejorasGrupo);
      barraSup.rotation.z = Math.PI * 0.5;
      barraSup.position.set(0, 1.04, zFrente);
      for (const sx of [-0.62, 0.62]) {
        const poste = crearMesh(new THREE.CylinderGeometry(0.055, 0.065, 0.56, 8), matDefensa, mejorasGrupo);
        poste.position.set(sx, 0.82, zFrente);
      }
    }

    if (nivelNitro > 0) {
      const cantidad = Math.min(2, nivelNitro);
      const posicionesX = cantidad === 1 ? [0.76] : [-0.76, 0.76];
      for (const nx of posicionesX) {
        const botella = crearMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 10), materialNitroAzul, mejorasGrupo);
        botella.rotation.x = Math.PI * 0.5;
        botella.position.set(nx, 0.62, 1.72);
        const valvula = crearMesh(new THREE.CylinderGeometry(0.05, 0.07, 0.12, 8), materialCromo, mejorasGrupo);
        valvula.rotation.x = Math.PI * 0.5;
        valvula.position.set(nx, 0.62, 1.38);
      }
    }

    if (nivelBocina > 0) {
      const yCorneta = specVehiculo.id === 'el-titan' ? 2.42 : 2.18;
      for (const cx of [-0.52, 0.52]) {
        const corneta = crearMesh(new THREE.ConeGeometry(0.11, 0.42, 10), materialCromo, mejorasGrupo);
        corneta.rotation.x = Math.PI * 0.5;
        corneta.position.set(cx, yCorneta, -0.58);
      }
    }

    const factorBocina = nivelBocina === 0 ? 1 : 1.5 + nivelBocina * 0.5;
    estado.radioOndaBocina = Number((10 * factorBocina).toFixed(1));
    sincronizarParachoquesSocketGLB();
  }

  function aplicarPinturaAModeloGLB(pinturaId = estado.pinturaId) {
    const paleta = PALETAS_PINTURA_VEHICULO[pinturaId] || PALETAS_PINTURA_VEHICULO['naranja-andino'];
    for (const mat of materialesCarroceriaGLB) {
      if (mat && mat.color && typeof mat.color.setHex === 'function') {
        mat.color.setHex(paleta.primario);
        mat.needsUpdate = true;
      }
    }
    for (const mat of materialesAcentoGLB) {
      if (mat && mat.color && typeof mat.color.setHex === 'function') {
        mat.color.setHex(paleta.franja);
        mat.needsUpdate = true;
      }
    }
  }

  function sincronizarSombreroCabinaGLB() {
    if (!sombreroCabinaGLBContenedor) {
      sombreroCabinaGLBActivo = null;
      sombreroCabinaGLBId = null;
      promesaSombreroCabinaGLB = Promise.resolve(null);
      return promesaSombreroCabinaGLB;
    }
    const sombreroObjetivo = SOMBREROS_CONDUCTOR.includes(estado.sombreroId) ? estado.sombreroId : 'gorra-clasica';
    const token = ++tokenSombreroCabinaGLB;
    limpiarGrupo(sombreroCabinaGLBContenedor);
    sombreroCabinaGLBActivo = null;
    sombreroCabinaGLBId = null;

    let fallbackClon = null;
    if (sombreroGrupo && sombreroGrupo.children.length > 0) {
      fallbackClon = sombreroGrupo.clone(true);
      fallbackClon.name = `sombrero_${sombreroObjetivo}_fallback`;
      fallbackClon.position.set(0, 0.04, 0);
      fallbackClon.rotation.set(0, 0, 0);
      fallbackClon.scale.setScalar(1.35);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(fallbackClon);
      sombreroCabinaGLBContenedor.add(fallbackClon);
    }

    if (pivotSockets.tieneSocket('socket_sombrero_cabina')) {
      pivotSockets.validarYCorregirSocket('socket_sombrero_cabina');
    }

    if (!catalogoVehiculo || typeof catalogoVehiculo.obtenerSubmodeloPackGLB !== 'function') {
      promesaSombreroCabinaGLB = Promise.resolve({ ok: false, usandoFallbackProcedural: true, sombreroId: sombreroObjetivo });
      return promesaSombreroCabinaGLB;
    }

    promesaSombreroCabinaGLB = catalogoVehiculo
      .obtenerSubmodeloPackGLB('sombrerosPack', sombreroObjetivo, {
        centrarOrigen: true,
        reiniciarRotacion: true
      })
      .then((res) => {
        if (token !== tokenSombreroCabinaGLB || !sombreroCabinaGLBContenedor || estado.sombreroId !== sombreroObjetivo) {
          return { ok: false, usandoFallbackProcedural: true, sombreroId: sombreroObjetivo, motivo: 'carga-obsoleta' };
        }
        if (!res || !res.escena) {
          return { ok: false, usandoFallbackProcedural: true, sombreroId: sombreroObjetivo, motivo: 'submodelo-vacio' };
        }
        const glbSombrero = res.escena;
        glbSombrero.name = `sombrero_${sombreroObjetivo}_glb`;
        const escalaSombrero = 1.25;
        const offsetY = (OFFSET_Y_SOMBRERO_GLB[sombreroObjetivo] ?? 0.03) * escalaSombrero;
        glbSombrero.position.set(0, offsetY, 0);
        glbSombrero.rotation.set(0, 0, 0);
        glbSombrero.scale.setScalar(escalaSombrero);
        GltfModelNormalizer.normalizarMatricesLocales(glbSombrero);
        GoldSrcMaterialFactory.aplicarPoliticaEscena(glbSombrero);
        if (fallbackClon) {
          fallbackClon.visible = false;
        }
        sombreroCabinaGLBContenedor.add(glbSombrero);
        sombreroCabinaGLBActivo = glbSombrero;
        sombreroCabinaGLBId = sombreroObjetivo;
        if (pivotSockets.tieneSocket('socket_sombrero_cabina')) {
          pivotSockets.validarYCorregirSocket('socket_sombrero_cabina');
        }
        return {
          ok: true,
          usandoFallbackProcedural: false,
          sombreroId: sombreroObjetivo,
          offsetY
        };
      })
      .catch(() => ({
        ok: false,
        usandoFallbackProcedural: true,
        sombreroId: sombreroObjetivo,
        motivo: 'error-carga-sombrero'
      }));

    return promesaSombreroCabinaGLB;
  }

  function sincronizarParachoquesSocketGLB() {
    if (!parachoquesGLBContenedor) {
      return;
    }
    limpiarGrupo(parachoquesGLBContenedor);
    const nivelParachoques = estado.mejoras['parachoques-reforzado'] || 0;
    if (nivelParachoques <= 0) {
      return;
    }
    const matDefensa = estado.escudoParachoquesRestante > 0 ? materialEscudoBrillo : materialCromo;
    const barraInf = crearMesh(new THREE.CapsuleGeometry(0.085, 1.85, 6, 10), matDefensa, parachoquesGLBContenedor);
    barraInf.rotation.z = Math.PI * 0.5;
    barraInf.position.set(0, 0.08, 0.06);
    const barraSup = crearMesh(new THREE.CapsuleGeometry(0.07, 1.48, 6, 10), matDefensa, parachoquesGLBContenedor);
    barraSup.rotation.z = Math.PI * 0.5;
    barraSup.position.set(0, 0.46, 0.06);
    for (const sx of [-0.58, 0.58]) {
      const poste = crearMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.48, 8), matDefensa, parachoquesGLBContenedor);
      poste.position.set(sx, 0.27, 0.06);
    }
  }

  function desactivarModeloVehiculoGLB() {
    limpiarGrupo(modeloVehiculoGLBGrupo);
    limpiarGrupo(ruedasGLBGrupo);
    modeloVehiculoGLBActivo = null;
    vehiculoGLBIdActual = null;
    ruedasGLB = [];
    pivotesRuedasGLB = [];
    pivotesDelanterosGLB = [];
    socketsVehiculoGLB = {};
    materialesCarroceriaGLB = [];
    materialesAcentoGLB = [];
    cargaTolvaGLBContenedor = null;
    sombreroCabinaGLBContenedor = null;
    sombreroCabinaGLBActivo = null;
    sombreroCabinaGLBId = null;
    tokenSombreroCabinaGLB += 1;
    promesaSombreroCabinaGLB = null;
    parachoquesGLBContenedor = null;
    modeloVehiculoGrupo.visible = true;
    ruedasProceduralesGrupo.visible = true;
    conductorGrupo.visible = true;
    sincronizarVisibilidadCamara();
  }

  function capturarBaseRotacionNodo(nodo) {
    if (!nodo || !nodo.rotation) {
      return { x: 0, y: 0, z: 0 };
    }
    return {
      x: Number(nodo.rotation.x) || 0,
      y: Number(nodo.rotation.y) || 0,
      z: Number(nodo.rotation.z) || 0
    };
  }

  function sincronizarVisibilidadCamara() {
    const enCabina = MODOS_CAMARA[estado.modoCamaraIndice] === 'cabina';
    const tieneGlbVehiculo = Boolean(modeloVehiculoGLBActivo);
    const tieneGlbCabina = Boolean(cabinaPrimeraPersonaGLBActivo);
    cabinaPrimeraPersonaGrupo.visible = enCabina;
    cabinaPrimeraPersonaGLBGrupo.visible = enCabina && tieneGlbCabina;
    cabinaPrimeraPersonaFallbackGrupo.visible = enCabina && !tieneGlbCabina;
    cabinaParabrisasFxGrupo.visible = enCabina;
    modeloVehiculoGrupo.visible = !enCabina && !tieneGlbVehiculo;
    modeloVehiculoGLBGrupo.visible = !enCabina && tieneGlbVehiculo;
    conductorGrupo.visible = !enCabina && !tieneGlbVehiculo;
    volanteGrupo.visible = !enCabina && !tieneGlbVehiculo;
    mejorasGrupo.visible = !enCabina;
    ruedasProceduralesGrupo.visible = !tieneGlbVehiculo;
    ruedasGLBGrupo.visible = tieneGlbVehiculo;
  }

  function construirCabinaPrimeraPersonaFallback() {
    limpiarGrupo(cabinaPrimeraPersonaFallbackGrupo);
    const matTablero = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x262c33 }));
    const matMarco = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1b2026 }));
    const matPanel = registrar(
      GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: 0x3b4d40 })
    );
    const matAguayo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xd9463e }));
    const matAcentoAmbar = registrar(
      GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: 0xfbbf24 })
    );
    const matVolanteCabina = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x16191e }));
    const matEspejo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x7da4bd }));

    const tableroGrupo = new THREE.Group();
    tableroGrupo.name = 'cabina_tablero';
    cabinaPrimeraPersonaFallbackGrupo.add(tableroGrupo);

    const cuerpoTablero = crearMesh(new THREE.BoxGeometry(1.76, 0.38, 0.56), matTablero, tableroGrupo, false);
    cuerpoTablero.position.set(0, -0.44, -0.78);

    const visorInstrumentos = crearMesh(new THREE.BoxGeometry(0.68, 0.2, 0.08), matPanel, tableroGrupo, false);
    visorInstrumentos.position.set(-0.26, -0.34, -0.57);

    const agujaVel = crearMesh(new THREE.BoxGeometry(0.18, 0.03, 0.02), matAcentoAmbar, tableroGrupo, false);
    agujaVel.position.set(-0.26, -0.34, -0.52);

    const mantaAguayo = crearMesh(new THREE.BoxGeometry(0.54, 0.03, 0.34), matAguayo, tableroGrupo, false);
    mantaAguayo.position.set(0.46, -0.25, -0.78);

    const barraSuperior = crearMesh(new THREE.BoxGeometry(1.82, 0.1, 0.14), matMarco, tableroGrupo, false);
    barraSuperior.position.set(0, 0.48, -0.66);

    for (const sx of [-0.88, 0.88]) {
      const pilar = crearMesh(new THREE.BoxGeometry(0.09, 1.06, 0.14), matMarco, tableroGrupo, false);
      pilar.position.set(sx, -0.02, -0.66);
      pilar.rotation.z = sx < 0 ? -0.06 : 0.06;
    }

    const retrovisor = crearMesh(new THREE.BoxGeometry(0.28, 0.07, 0.03), matEspejo, tableroGrupo, false);
    retrovisor.position.set(0, 0.34, -0.63);

    const volantePivote = new THREE.Group();
    volantePivote.name = 'volante_pivote';
    volantePivote.position.set(-0.28, -0.3, -0.5);
    volantePivote.rotation.x = -0.35;
    cabinaPrimeraPersonaFallbackGrupo.add(volantePivote);

    crearMesh(new THREE.TorusGeometry(0.22, 0.024, 6, 14), matVolanteCabina, volantePivote, false);
    crearMesh(new THREE.BoxGeometry(0.4, 0.035, 0.025), matVolanteCabina, volantePivote, false);
    const radioInf = crearMesh(new THREE.BoxGeometry(0.038, 0.2, 0.025), matVolanteCabina, volantePivote, false);
    radioInf.position.set(0, -0.1, 0);
    const centroBocina = crearMesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 8), matAcentoAmbar, volantePivote, false);
    centroBocina.rotation.x = Math.PI * 0.5;

    const palancaPivote = new THREE.Group();
    palancaPivote.name = 'palanca_pivote';
    palancaPivote.position.set(0.2, -0.55, -0.48);
    cabinaPrimeraPersonaFallbackGrupo.add(palancaPivote);

    const astaPalanca = crearMesh(new THREE.CylinderGeometry(0.012, 0.014, 0.28, 6), matMarco, palancaPivote, false);
    astaPalanca.position.set(0, 0.14, 0);
    const pomoPalanca = crearMesh(new THREE.OctahedronGeometry(0.034, 0), matAcentoAmbar, palancaPivote, false);
    pomoPalanca.position.set(0, 0.29, 0);

    const colgantePivote = new THREE.Group();
    colgantePivote.name = 'colgante_pivote';
    colgantePivote.position.set(0, 0.29, -0.64);
    cabinaPrimeraPersonaFallbackGrupo.add(colgantePivote);

    const cordel = crearMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 5), matAcentoAmbar, colgantePivote, false);
    cordel.position.set(0, -0.05, 0);
    const amuleto = crearMesh(new THREE.OctahedronGeometry(0.036, 0), matAguayo, colgantePivote, false);
    amuleto.position.set(0, -0.13, 0);

    cabinaPivotesFallback = {
      volante: volantePivote,
      palanca: palancaPivote,
      colgante: colgantePivote,
      baseVolante: capturarBaseRotacionNodo(volantePivote),
      basePalanca: capturarBaseRotacionNodo(palancaPivote),
      baseColgante: capturarBaseRotacionNodo(colgantePivote)
    };
  }

  function construirEfectoParabrisasCabina() {
    limpiarGrupo(cabinaParabrisasFxGrupo);
    cabinaParticulasParabrisas.length = 0;
    const geoGota = registrar(new THREE.PlaneGeometry(0.016, 0.068));
    const geoPolvo = registrar(new THREE.PlaneGeometry(0.034, 0.034));
    const total = 24;
    for (let i = 0; i < total; i++) {
      const esGota = i < 14;
      const mat = registrar(
        GoldSrcMaterialFactory.crearMaterialAutoiluminado({
          color: esGota ? 0xbae6fd : 0xd6b588,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      const mesh = new THREE.Mesh(esGota ? geoGota : geoPolvo, mat);
      mesh.visible = false;
      mesh.name = esGota ? `cabina_gota_${i}` : `cabina_polvo_${i}`;
      cabinaParabrisasFxGrupo.add(mesh);
      const lado = i % 2 === 0 ? -1 : 1;
      const bandaX = lado * (0.46 + ((i * 37) % 34) * 0.01);
      const baseY = -0.2 + ((i * 53) % 62) * 0.01;
      cabinaParticulasParabrisas.push({
        mesh,
        material: mat,
        esGota,
        lado,
        x: esGota ? ((i * 19) % 156) * 0.01 - 0.78 : bandaX,
        y: baseY,
        fase: (i / total) * Math.PI * 2,
        velocidad: 0.42 + (i % 5) * 0.14
      });
    }
  }

  function actualizarEfectoParabrisasCabina(paso, infoTerreno) {
    const enCabina = MODOS_CAMARA[estado.modoCamaraIndice] === 'cabina';
    const clima = infoTerreno && typeof infoTerreno.clima === 'string' ? infoTerreno.clima : '';
    const velocidadAbs = Math.abs(estado.velocidad);
    const hayLluvia = Boolean(
      infoTerreno && (infoTerreno.enLluvia || infoTerreno.enCharco || clima === 'lluvia')
    ) || estado.enAquaplaning;
    const hayNieve = Boolean(infoTerreno && (infoTerreno.enHielo || clima === 'helado'));
    const hayLodo = estado.enHuaico || Boolean(infoTerreno && infoTerreno.enBarro);
    const hayCeniza = clima === 'volcanico' || clima === 'caverna';
    const hayPolvo =
      Boolean(infoTerreno && !infoTerreno.enCarretera && velocidadAbs > 1.5) ||
      estado.derrapando ||
      estado.sacudidaExterna > 0.08 ||
      clima === 'dorado' ||
      clima === 'ventoso' ||
      velocidadAbs > 3.0;

    let tipo = 'ninguno';
    let intensidad = 0;
    if (hayLluvia) {
      tipo = 'lluvia';
      intensidad = limitar(0.55 + velocidadAbs * 0.02 + (estado.enAquaplaning ? 0.25 : 0), 0.45, 1);
    } else if (hayLodo) {
      tipo = 'lodo';
      intensidad = limitar(0.52 + velocidadAbs * 0.025, 0.45, 1);
    } else if (hayNieve) {
      tipo = 'nieve';
      intensidad = limitar(0.45 + velocidadAbs * 0.018, 0.38, 0.9);
    } else if (hayCeniza) {
      tipo = 'ceniza';
      intensidad = limitar(0.38 + velocidadAbs * 0.016 + estado.sacudidaExterna * 0.35, 0.32, 0.88);
    } else if (hayPolvo) {
      tipo = 'polvo';
      const basePolvo = clima === 'dorado' || clima === 'ventoso' || estado.sacudidaExterna > 0.08 ? 0.38 : 0.16;
      intensidad = limitar(
        basePolvo + velocidadAbs * 0.016 + (estado.derrapando ? 0.26 : 0) + estado.sacudidaExterna * 0.4,
        0.15,
        0.85
      );
    }

    cabinaEstado.tipoEfectoParabrisas = tipo;
    cabinaEstado.intensidadEfectoParabrisas = Number(intensidad.toFixed(3));

    if (!enCabina || tipo === 'ninguno' || intensidad <= 0.02) {
      cabinaEstado.particulasParabrisasActivas = 0;
      for (const p of cabinaParticulasParabrisas) {
        p.mesh.visible = false;
      }
      return;
    }

    const vientoX =
      (infoTerreno && typeof infoTerreno.vientoLateral === 'number' ? infoTerreno.vientoLateral * 0.08 : 0) -
      estado.anguloDireccion * 0.28;
    let activas = 0;
    const zMarco = -0.655;

    for (const p of cabinaParticulasParabrisas) {
      const usarParticula =
        tipo === 'lluvia'
          ? p.esGota || intensidad > 0.72
          : !p.esGota || tipo === 'nieve';
      if (!usarParticula) {
        p.mesh.visible = false;
        continue;
      }
      activas += 1;
      p.mesh.visible = true;
      p.fase += paso * (1.8 + velocidadAbs * 0.14);

      if (tipo === 'lluvia') {
        p.y -= paso * (p.velocidad * (1.25 + velocidadAbs * 0.06));
        p.x += vientoX * paso;
        if (p.y < -0.24) {
          p.y = 0.44;
          p.x = Math.abs(p.x) < 0.34 ? p.lado * (0.42 + (p.fase % 0.36)) : p.x;
        }
        if (p.x < -0.82) p.x = 0.8;
        if (p.x > 0.82) p.x = -0.8;
        p.material.color.setHex(estado.enAquaplaning ? 0x7dd3fc : 0xbae6fd);
        p.material.opacity = limitar(0.28 + intensidad * 0.36, 0.2, 0.68);
        p.mesh.rotation.z = limitar(-vientoX * 0.65, -0.45, 0.45);
        p.mesh.scale.set(1, 0.85 + Math.min(0.8, velocidadAbs * 0.03), 1);
      } else {
        const dirY = tipo === 'nieve' ? -0.42 : 0.22;
        p.y += paso * p.velocidad * dirY + Math.sin(p.fase) * 0.03 * paso;
        p.x += (vientoX * 0.7 + Math.cos(p.fase * 0.8) * 0.08) * paso;
        if (p.y > 0.44) p.y = -0.22;
        if (p.y < -0.24) p.y = 0.42;
        if (Math.abs(p.x) < 0.38) {
          p.x = p.lado * (0.44 + Math.abs(Math.sin(p.fase)) * 0.34);
        }
        if (p.x < -0.82) p.x = -0.48;
        if (p.x > 0.82) p.x = 0.48;
        const colorParticula =
          tipo === 'nieve' ? 0xe0f2fe : tipo === 'lodo' ? 0x78502e : tipo === 'ceniza' ? 0xa8a29e : 0xd6b588;
        p.material.color.setHex(colorParticula);
        p.material.opacity = limitar(0.16 + intensidad * 0.32, 0.14, 0.56);
        p.mesh.rotation.z = p.fase * 0.35;
        p.mesh.scale.setScalar(0.8 + Math.abs(Math.sin(p.fase)) * 0.45);
      }
      p.mesh.position.set(p.x, p.y, zMarco);
    }
    cabinaEstado.particulasParabrisasActivas = activas;
  }

  function desactivarCabinaPrimeraPersonaGLB() {
    limpiarGrupo(cabinaPrimeraPersonaGLBGrupo);
    cabinaPrimeraPersonaGLBActivo = null;
    cabinaPivotesGLB = { volante: null, palanca: null, colgante: null, baseVolante: null, basePalanca: null, baseColgante: null };
    sincronizarVisibilidadCamara();
  }

  async function cargarModeloCabinaPrimeraPersonaGLB(opcionesGltf = {}) {
    if (!catalogoVehiculo || typeof catalogoVehiculo.cargarModeloGLBGoldSrc !== 'function') {
      return { ok: false, usandoFallbackProcedural: true, motivo: 'catalogo-no-disponible' };
    }
    const token = ++tokenCabinaPrimeraPersonaGLB;
    try {
      const res = await catalogoVehiculo.cargarModeloGLBGoldSrc('cabinaPrimeraPersona', opcionesGltf);
      if (token !== tokenCabinaPrimeraPersonaGLB) {
        return { ok: false, usandoFallbackProcedural: true, motivo: 'carga-obsoleta' };
      }
      if (!res || !res.escena) {
        return { ok: false, usandoFallbackProcedural: true, motivo: 'escena-vacia' };
      }
      desactivarCabinaPrimeraPersonaGLB();
      const escenaGlb = res.escena;
      escenaGlb.name = 'cabina_primera_persona_glb_raiz';
      GltfModelNormalizer.normalizarMatricesLocales(escenaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(escenaGlb);
      escenaGlb.traverse((nodo) => {
        if (nodo && (nodo.isMesh || nodo.isSkinnedMesh)) {
          nodo.castShadow = false;
        }
      });
      cabinaPrimeraPersonaGLBGrupo.add(escenaGlb);

      const volante = typeof escenaGlb.getObjectByName === 'function' ? escenaGlb.getObjectByName('volante_pivote') : null;
      const palanca = typeof escenaGlb.getObjectByName === 'function' ? escenaGlb.getObjectByName('palanca_pivote') : null;
      const colgante = typeof escenaGlb.getObjectByName === 'function' ? escenaGlb.getObjectByName('colgante_pivote') : null;
      cabinaPivotesGLB = {
        volante,
        palanca,
        colgante,
        baseVolante: capturarBaseRotacionNodo(volante),
        basePalanca: capturarBaseRotacionNodo(palanca),
        baseColgante: capturarBaseRotacionNodo(colgante)
      };
      cabinaPrimeraPersonaGLBActivo = escenaGlb;
      sincronizarVisibilidadCamara();
      sincronizarTransformacion();
      return {
        ok: true,
        usandoFallbackProcedural: false,
        pivotes: {
          volante: Boolean(volante),
          palanca: Boolean(palanca),
          colgante: Boolean(colgante)
        }
      };
    } catch (error) {
      sincronizarVisibilidadCamara();
      return {
        ok: false,
        usandoFallbackProcedural: true,
        motivo: error && error.message ? error.message : 'error-carga-glb-cabina'
      };
    }
  }

  function obtenerPivotesCabinaActivos() {
    return cabinaPrimeraPersonaGLBActivo ? cabinaPivotesGLB : cabinaPivotesFallback;
  }

  function obtenerEstadoCabinaPrimeraPersona() {
    const pivotes = obtenerPivotesCabinaActivos();
    return {
      activa: MODOS_CAMARA[estado.modoCamaraIndice] === 'cabina',
      visible: cabinaPrimeraPersonaGrupo.visible,
      usandoGLB: Boolean(cabinaPrimeraPersonaGLBActivo),
      usandoFallback: !cabinaPrimeraPersonaGLBActivo,
      tieneVolantePivote: Boolean(pivotes.volante),
      tienePalancaPivote: Boolean(pivotes.palanca),
      tieneColgantePivote: Boolean(pivotes.colgante),
      volanteRotZ: pivotes.volante ? Number(pivotes.volante.rotation.z.toFixed(4)) : 0,
      palancaRotX: pivotes.palanca ? Number(pivotes.palanca.rotation.x.toFixed(4)) : 0,
      palancaRotZ: pivotes.palanca ? Number(pivotes.palanca.rotation.z.toFixed(4)) : 0,
      colganteRotX: pivotes.colgante ? Number(pivotes.colgante.rotation.x.toFixed(4)) : 0,
      colganteRotZ: pivotes.colgante ? Number(pivotes.colgante.rotation.z.toFixed(4)) : 0,
      camPitch: Number(cabinaEstado.camPitch.toFixed(4)),
      camRoll: Number(cabinaEstado.camRoll.toFixed(4)),
      tipoEfectoParabrisas: cabinaEstado.tipoEfectoParabrisas,
      intensidadEfectoParabrisas: cabinaEstado.intensidadEfectoParabrisas,
      particulasParabrisasActivas: cabinaEstado.particulasParabrisasActivas
    };
  }

  async function cargarModeloVehiculoGLB(vehiculoId = estado.vehiculoId, opcionesGltf = {}) {
    const cfg = FLOTA_VEHICULOS[vehiculoId] || FLOTA_VEHICULOS['la-chatita'];
    if (!catalogoVehiculo || typeof catalogoVehiculo.cargarModeloGLBGoldSrc !== 'function') {
      return { ok: false, usandoFallbackProcedural: true, vehiculoId: cfg.id, motivo: 'catalogo-no-disponible' };
    }
    const token = ++tokenModeloVehiculoGLB;
    try {
      const res = await catalogoVehiculo.cargarModeloGLBGoldSrc(cfg.id, opcionesGltf);
      if (token !== tokenModeloVehiculoGLB || cfg.id !== estado.vehiculoId) {
        return { ok: false, usandoFallbackProcedural: true, vehiculoId: cfg.id, motivo: 'carga-obsoleta' };
      }
      if (!res || !res.escena) {
        return { ok: false, usandoFallbackProcedural: true, vehiculoId: cfg.id, motivo: 'escena-vacia' };
      }

      desactivarModeloVehiculoGLB();

      const escenaGlb = res.escena;
      escenaGlb.name = `${cfg.id}_glb`;
      escenaGlb.rotation.y = Math.PI;
      GltfModelNormalizer.normalizarMatricesLocales(escenaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(escenaGlb);
      modeloVehiculoGLBGrupo.add(escenaGlb);

      const marcoRuedasGLB = new THREE.Group();
      marcoRuedasGLB.name = 'marco_ruedas_glb';
      marcoRuedasGLB.rotation.y = Math.PI;
      ruedasGLBGrupo.add(marcoRuedasGLB);

      const nombresRuedas = ['rueda_fl', 'rueda_fr', 'rueda_rl', 'rueda_rr'];
      for (const nombreRueda of nombresRuedas) {
        const nodoRueda = typeof escenaGlb.getObjectByName === 'function' ? escenaGlb.getObjectByName(nombreRueda) : null;
        if (!nodoRueda) {
          continue;
        }
        const px = nodoRueda.position ? nodoRueda.position.x : 0;
        const py = nodoRueda.position ? nodoRueda.position.y : (cfg.radioRueda || RADIO_RUEDA);
        const pz = nodoRueda.position ? nodoRueda.position.z : 0;
        if (nodoRueda.parent && typeof nodoRueda.parent.remove === 'function') {
          nodoRueda.parent.remove(nodoRueda);
        }
        nodoRueda.position.set(0, 0, 0);
        const pivote = new THREE.Group();
        pivote.name = `pivote_${nombreRueda}`;
        pivote.position.set(px, py, pz);
        pivote.add(nodoRueda);
        marcoRuedasGLB.add(pivote);

        const delantera = nombreRueda === 'rueda_fl' || nombreRueda === 'rueda_fr';
        const entradaRueda = {
          nombre: nombreRueda,
          nodo: nodoRueda,
          pivote,
          baseY: py,
          cfg: { x: -px, z: -pz, delantera },
          radio: cfg.radioRueda || RADIO_RUEDA
        };
        ruedasGLB.push(entradaRueda);
        pivotesRuedasGLB.push(entradaRueda);
        if (delantera) {
          pivotesDelanterosGLB.push(pivote);
        }
      }

      escenaGlb.traverse((nodo) => {
        if (!nodo || !nodo.material) {
          return;
        }
        const mats = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
        for (const mat of mats) {
          if (!mat || !mat.isMaterial) {
            continue;
          }
          if (mat.name === 'carroceria') {
            materialesCarroceriaGLB.push(mat);
          } else if (mat.name === 'acento') {
            materialesAcentoGLB.push(mat);
          }
        }
      });

      socketsVehiculoGLB = pivotSockets.registrarSocketsDesdeEscena(escenaGlb, {
        categorias: {
          socket_carga_tolva: 'carga',
          socket_sombrero_cabina: 'sombrero',
          socket_parachoques: 'accesorio'
        },
        limites: {
          socket_sombrero_cabina: {
            minY: 1.85,
            maxY: 3.2,
            maxAbsX: 0.45
          }
        }
      });

      if (pivotSockets.tieneSocket('socket_carga_tolva')) {
        cargaTolvaGLBContenedor = new THREE.Group();
        cargaTolvaGLBContenedor.name = 'contenedor_socket_carga_tolva';
        pivotSockets.acoplarObjeto('socket_carga_tolva', cargaTolvaGLBContenedor, { aplicarGoldSrc: false });
      }

      if (pivotSockets.tieneSocket('socket_sombrero_cabina')) {
        sombreroCabinaGLBContenedor = new THREE.Group();
        sombreroCabinaGLBContenedor.name = 'contenedor_socket_sombrero_cabina';
        pivotSockets.acoplarObjeto('socket_sombrero_cabina', sombreroCabinaGLBContenedor, { aplicarGoldSrc: false });
        sincronizarSombreroCabinaGLB();
      }

      if (pivotSockets.tieneSocket('socket_parachoques')) {
        parachoquesGLBContenedor = new THREE.Group();
        parachoquesGLBContenedor.name = 'contenedor_socket_parachoques';
        pivotSockets.acoplarObjeto('socket_parachoques', parachoquesGLBContenedor, { aplicarGoldSrc: false });
        sincronizarParachoquesSocketGLB();
      }

      modeloVehiculoGLBActivo = escenaGlb;
      vehiculoGLBIdActual = cfg.id;
      sincronizarVisibilidadCamara();

      aplicarPinturaAModeloGLB(estado.pinturaId);
      reconstruirCajasTolva(estado.tipoCarga);
      sincronizarTransformacion();

      return {
        ok: true,
        usandoFallbackProcedural: false,
        vehiculoId: cfg.id,
        ruedas: ruedasGLB.map((r) => r.nombre),
        sockets: Object.keys(socketsVehiculoGLB)
      };
    } catch (error) {
      return {
        ok: false,
        usandoFallbackProcedural: true,
        vehiculoId: cfg.id,
        motivo: error && error.message ? error.message : 'error-carga-glb-vehiculo'
      };
    }
  }

  function construirModeloVehiculo(vehiculoId = 'la-chatita') {
    const cfg = FLOTA_VEHICULOS[vehiculoId] || FLOTA_VEHICULOS['la-chatita'];
    specVehiculo = cfg;
    estado.vehiculoId = cfg.id;
    desactivarModeloVehiculoGLB();
    limpiarGrupo(modeloVehiculoGrupo);

    if (cfg.id === 'el-toro') {
      construirModeloElToro();
    } else if (cfg.id === 'el-condor') {
      construirModeloElCondor();
    } else if (cfg.id === 'el-titan') {
      construirModeloElTitan();
    } else {
      construirModeloLaChatita();
    }

    reconstruirRuedas(cfg);
    construirMejoras3D();
    const perfilRig = PERFILES_RIG_VEHICULO[cfg.id] || PERFILES_RIG_VEHICULO['la-chatita'];
    pivotSockets.actualizarLimites('sombrero', {
      minY: perfilRig.sombreroMinY,
      maxY: perfilRig.sombreroMaxY
    });
    for (let i = 0; i < RANURAS_CAJAS.length; i++) {
      pivotSockets.actualizarLimites(`carga_${i}`, perfilRig.limitesCarga);
    }
    pivotSockets.sincronizar();
    cabinaPrimeraPersonaGrupo.position.set(0, ALTURA_CABINA_POR_VEHICULO[cfg.id] || 1.72, -0.25);
    sincronizarVisibilidadCamara();
    if (cargarGLBAutomatico) {
      promesaVehiculoGLB = cargarModeloVehiculoGLB(cfg.id);
    }
    return cfg.id;
  }

  const geometriaCajaCuerpo = registrar(new THREE.BoxGeometry(0.62, 0.46, 0.44));
  const geometriaCajaTapa = registrar(new THREE.BoxGeometry(0.65, 0.06, 0.47));
  const geometriaCajaCinta = registrar(new THREE.BoxGeometry(0.14, 0.48, 0.46));
  const geometriaBarril = registrar(new THREE.CylinderGeometry(0.24, 0.24, 0.58, 14));
  const geometriaBandaBarril = registrar(new THREE.CylinderGeometry(0.255, 0.255, 0.12, 14));
  const geometriaLed = registrar(new THREE.SphereGeometry(0.075, 10, 10));
  const geometriaPesadaBase = registrar(new THREE.BoxGeometry(0.6, 0.5, 0.46));
  const geometriaEstatuaInca = registrar(new THREE.CylinderGeometry(0.14, 0.2, 0.34, 8));
  const geometriaCristalDomo = registrar(new THREE.SphereGeometry(0.24, 12, 12));
  const geometriaGrieta = registrar(new THREE.BoxGeometry(0.03, 0.34, 0.46));

  function construirMeshCaja(tipo = estado.tipoCarga) {
    const cajaGrupo = new THREE.Group();
    if (tipo === 'explosivo') {
      const barril = new THREE.Mesh(geometriaBarril, materialBarrilRojo);
      barril.castShadow = true;
      barril.receiveShadow = true;
      const banda = new THREE.Mesh(geometriaBandaBarril, materialBarrilAmarillo);
      const led = new THREE.Mesh(geometriaLed, materialLedExplosivo);
      led.position.y = 0.34;
      cajaGrupo.add(barril, banda, led);
      return cajaGrupo;
    }
    if (tipo === 'ultra-pesada') {
      const cajaFuerte = new THREE.Mesh(geometriaPesadaBase, materialAceroPesado);
      cajaFuerte.castShadow = true;
      cajaFuerte.receiveShadow = true;
      const estatua = new THREE.Mesh(geometriaEstatuaInca, materialOroInca);
      estatua.position.y = 0.34;
      estatua.castShadow = true;
      cajaGrupo.add(cajaFuerte, estatua);
      return cajaGrupo;
    }
    if (tipo === 'delicada') {
      const base = new THREE.Mesh(geometriaCajaTapa, materialLazoVip);
      base.position.y = -0.18;
      const cristal = new THREE.Mesh(geometriaCajaCuerpo, materialCristalVip);
      const domo = new THREE.Mesh(geometriaCristalDomo, materialCristalVip);
      domo.position.y = 0.2;
      const grieta = new THREE.Mesh(geometriaGrieta, materialGrieta);
      grieta.name = 'grieta-delicada';
      grieta.visible = false;
      cajaGrupo.add(base, cristal, domo, grieta);
      return cajaGrupo;
    }
    const cuerpo = new THREE.Mesh(geometriaCajaCuerpo, materialCaja);
    cuerpo.castShadow = true;
    cuerpo.receiveShadow = true;
    const tapa = new THREE.Mesh(geometriaCajaTapa, materialTapaCaja);
    tapa.position.y = 0.24;
    tapa.castShadow = true;
    const cinta = new THREE.Mesh(geometriaCajaCinta, materialCintaCaja);
    cajaGrupo.add(cuerpo);
    cajaGrupo.add(tapa);
    cajaGrupo.add(cinta);
    return cajaGrupo;
  }

  const RANURAS_CAJAS_SOCKET_GLB = [
    { x: -0.38, y: 0.26, z: -0.26 },
    { x: 0.38, y: 0.26, z: -0.26 },
    { x: -0.38, y: 0.26, z: 0.26 },
    { x: 0.38, y: 0.26, z: 0.26 },
    { x: 0.0, y: 0.64, z: 0.0 }
  ];

  const cajasTolva = [];
  function reconstruirCajasTolva(tipo = estado.tipoCarga) {
    for (const item of cajasTolva) {
      if (item.mesh && item.mesh.parent && typeof item.mesh.parent.remove === 'function') {
        item.mesh.parent.remove(item.mesh);
      }
    }
    cajasTolva.length = 0;
    const usarSocketTolva = Boolean(cargaTolvaGLBContenedor);
    const padreCarga = usarSocketTolva ? cargaTolvaGLBContenedor : carroceriaGrupo;
    const ranurasBase = usarSocketTolva ? RANURAS_CAJAS_SOCKET_GLB : RANURAS_CAJAS;
    for (let i = 0; i < ranurasBase.length; i++) {
      const ranura = ranurasBase[i];
      const mesh = construirMeshCaja(tipo);
      mesh.position.set(ranura.x, ranura.y, ranura.z);
      mesh.visible = i < estado.cajasVisibles;
      padreCarga.add(mesh);
      cajasTolva.push({
        mesh,
        baseX: ranura.x,
        baseY: ranura.y,
        baseZ: ranura.z,
        ox: 0,
        oy: 0,
        oz: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        rz: 0,
        vrx: 0,
        vrz: 0,
        fase: i * 1.37
      });
    }
  }

  construirSombrero3D(typeof opciones.sombreroInicial === 'string' ? opciones.sombreroInicial : 'gorra-clasica');
  construirCabinaPrimeraPersonaFallback();
  construirEfectoParabrisasCabina();
  construirModeloVehiculo(typeof opciones.vehiculoInicial === 'string' ? opciones.vehiculoInicial : 'la-chatita');
  if (cargarGLBAutomatico && esquemaTeclado !== ESQUEMAS_TECLADO.NINGUNO) {
    promesaCabinaPrimeraPersonaGLB = cargarModeloCabinaPrimeraPersonaGLB();
  }
  if (typeof opciones.pinturaInicial === 'string') {
    const palIni = PALETAS_PINTURA_VEHICULO[opciones.pinturaInicial];
    if (palIni) {
      estado.pinturaId = opciones.pinturaInicial;
      materialCarroceriaPrimaria.color.setHex(palIni.primario);
      materialCarroceriaCrema.color.setHex(palIni.secundario);
      materialFranja.color.setHex(palIni.franja);
    }
  }
  reconstruirCajasTolva('estandar');

  const cajasVolando = [];
  const geometriaParticula = registrar(new THREE.IcosahedronGeometry(0.18, 0));
  const particulas = [];

  for (let i = 0; i < MAX_PARTICULAS; i++) {
    const mat = registrar(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    const mesh = new THREE.Mesh(geometriaParticula, mat);
    mesh.visible = false;
    efectosGrupo.add(mesh);
    particulas.push({
      mesh,
      material: mat,
      activa: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      edad: 0,
      vida: 0.6,
      escalaInicial: 0.5,
      escalaFinal: 1.5,
      gravedad: 0
    });
  }

  function emitirParticula(config) {
    let elegida = particulas.find(p => !p.activa);
    if (!elegida) {
      elegida = particulas.reduce((masVieja, actual) => (actual.edad > masVieja.edad ? actual : masVieja), particulas[0]);
    }
    elegida.activa = true;
    elegida.x = config.x;
    elegida.y = config.y;
    elegida.z = config.z;
    elegida.vx = config.vx || 0;
    elegida.vy = config.vy || 0;
    elegida.vz = config.vz || 0;
    elegida.edad = 0;
    elegida.vida = config.vida || 0.65;
    elegida.escalaInicial = config.escalaInicial || 0.45;
    elegida.escalaFinal = config.escalaFinal || 1.45;
    elegida.gravedad = config.gravedad || 0;
    elegida.material.color.setHex(config.color || 0xe2e8f0);
    elegida.material.opacity = config.opacidad || 0.78;
    elegida.mesh.visible = true;
    elegida.mesh.position.set(elegida.x, elegida.y, elegida.z);
    elegida.mesh.scale.setScalar(elegida.escalaInicial);
  }

  function emitirEstallidoParticulas(x, y, z, color, cantidad = 10, intensidad = 4.2) {
    for (let i = 0; i < cantidad; i++) {
      const ang = (i / cantidad) * Math.PI * 2 + Math.random() * 0.5;
      const vel = (0.4 + Math.random() * 0.7) * intensidad;
      emitirParticula({
        x: x + (Math.random() - 0.5) * 0.35,
        y: y + Math.random() * 0.25,
        z: z + (Math.random() - 0.5) * 0.35,
        vx: Math.cos(ang) * vel,
        vy: 1.8 + Math.random() * 3.6,
        vz: Math.sin(ang) * vel,
        vida: 0.45 + Math.random() * 0.35,
        escalaInicial: 0.45,
        escalaFinal: 1.35,
        gravedad: 9.5,
        color,
        opacidad: 0.9
      });
    }
  }

  function localAMundo(lx, ly, lz) {
    const sinY = Math.sin(estado.yaw);
    const cosY = Math.cos(estado.yaw);
    return {
      x: estado.x + lx * cosY + lz * sinY,
      y: estado.y + ly + estado.heaveSuspension,
      z: estado.z - lx * sinY + lz * cosY
    };
  }

  function activarBocina() {
    estado.bocinaTiempo = 0.45;
    estado.heaveVel += 2.2;
    estado.pitchVel += 0.35;
    if (alTocarBocina) {
      alTocarBocina();
    } else {
      reproducirBocinaSintetica();
    }
    const origen = localAMundo(0, 2.2, -0.35);
    emitirParticula({
      x: origen.x,
      y: origen.y,
      z: origen.z,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 2.2,
      vz: (Math.random() - 0.5) * 1.4,
      vida: 0.38,
      escalaInicial: 0.35,
      escalaFinal: 1.15,
      color: 0xfef08a,
      opacidad: 0.85
    });
  }

  function cambiarModoCamara(modo) {
    const modoAnterior = MODOS_CAMARA[estado.modoCamaraIndice];
    if (typeof modo === 'string') {
      const idx = MODOS_CAMARA.indexOf(modo);
      if (idx >= 0) {
        estado.modoCamaraIndice = idx;
      } else {
        estado.modoCamaraIndice = (estado.modoCamaraIndice + 1) % MODOS_CAMARA.length;
      }
    } else {
      estado.modoCamaraIndice = (estado.modoCamaraIndice + 1) % MODOS_CAMARA.length;
    }
    const modoNuevo = MODOS_CAMARA[estado.modoCamaraIndice];
    if (modoAnterior === 'cabina' || modoNuevo === 'cabina') {
      camaraInicializada = false;
    }
    if (modoNuevo === 'cabina' && !cabinaPrimeraPersonaGLBActivo && !promesaCabinaPrimeraPersonaGLB && cargarGLBAutomatico) {
      promesaCabinaPrimeraPersonaGLB = cargarModeloCabinaPrimeraPersonaGLB();
    }
    sincronizarVisibilidadCamara();
    return modoNuevo;
  }

  function expulsarCajaVisual(direccion) {
    const ranura = RANURAS_CAJAS[Math.max(0, Math.min(RANURAS_CAJAS.length - 1, estado.cajasVisibles))];
    const origen = localAMundo(ranura.x, ranura.y + 0.25, ranura.z);
    const mesh = construirMeshCaja();
    mesh.position.set(origen.x, origen.y, origen.z);
    efectosGrupo.add(mesh);

    const lado = direccion && typeof direccion.x === 'number' ? Math.sign(direccion.x) || 1 : Math.random() > 0.5 ? 1 : -1;
    const sinY = Math.sin(estado.yaw);
    const cosY = Math.cos(estado.yaw);
    const vxBase = -sinY * estado.velocidad * 0.45 + cosY * lado * (3.2 + Math.random() * 2.2);
    const vzBase = -cosY * estado.velocidad * 0.45 - sinY * lado * (3.2 + Math.random() * 2.2);

    cajasVolando.push({
      tipo: 'expulsion',
      mesh,
      x: origen.x,
      y: origen.y,
      z: origen.z,
      vx: direccion && typeof direccion.x === 'number' ? direccion.x : vxBase,
      vy: 6.4 + Math.random() * 2.2,
      vz: direccion && typeof direccion.z === 'number' ? direccion.z : vzBase,
      vrx: (Math.random() - 0.5) * 9,
      vry: (Math.random() - 0.5) * 8,
      vrz: (Math.random() - 0.5) * 9,
      sueloY: Math.max(0.24, estado.y + 0.24),
      edad: 0,
      vida: 2.6,
      rebotes: 0
    });

    emitirEstallidoParticulas(origen.x, origen.y, origen.z, 0xfbbf24, 9, 3.8);
    return true;
  }

  function entregarCajaVisual(destinoPos) {
    const origen = localAMundo(0, 1.45, 0.9);
    const destino = destinoPos
      ? { x: destinoPos.x, y: (destinoPos.y || 0) + 0.32, z: destinoPos.z }
      : localAMundo(2.5, 0.32, 0.4);
    const mesh = construirMeshCaja();
    mesh.position.set(origen.x, origen.y, origen.z);
    efectosGrupo.add(mesh);

    cajasVolando.push({
      tipo: 'entrega',
      mesh,
      inicioX: origen.x,
      inicioY: origen.y,
      inicioZ: origen.z,
      destinoX: destino.x,
      destinoY: destino.y,
      destinoZ: destino.z,
      alturaArco: Math.max(origen.y, destino.y) + 3.2,
      edad: 0,
      duracion: 0.72,
      vida: 1.75,
      aterrizada: false
    });

    estado.heaveVel += 1.4;
    emitirEstallidoParticulas(origen.x, origen.y, origen.z, 0x34d399, 8, 3.0);
    return true;
  }

  function actualizarCajasVolando(dt) {
    for (let i = cajasVolando.length - 1; i >= 0; i--) {
      const item = cajasVolando[i];
      item.edad += dt;
      if (item.tipo === 'entrega') {
        const u = limitar(item.edad / item.duracion, 0, 1);
        const arco = 4 * u * (1 - u) * (item.alturaArco - Math.max(item.inicioY, item.destinoY));
        item.mesh.position.set(
          item.inicioX + (item.destinoX - item.inicioX) * u,
          item.inicioY + (item.destinoY - item.inicioY) * u + arco,
          item.inicioZ + (item.destinoZ - item.inicioZ) * u
        );
        if (u < 1) {
          item.mesh.rotation.x += 5.5 * dt;
          item.mesh.rotation.y += 4.2 * dt;
        } else if (!item.aterrizada) {
          item.aterrizada = true;
          item.mesh.rotation.set(0, estado.yaw, 0);
          emitirEstallidoParticulas(item.destinoX, item.destinoY + 0.2, item.destinoZ, 0x34d399, 12, 4.0);
        }
      } else {
        item.vy -= GRAVEDAD * 0.78 * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.z += item.vz * dt;
        if (item.y < item.sueloY) {
          item.y = item.sueloY;
          if (Math.abs(item.vy) > 1.8 && item.rebotes < 2) {
            item.vy = -item.vy * 0.42;
            item.vx *= 0.65;
            item.vz *= 0.65;
            item.vrx *= 0.6;
            item.vrz *= 0.6;
            item.rebotes += 1;
            emitirEstallidoParticulas(item.x, item.y, item.z, 0xd97706, 5, 2.2);
          } else {
            item.vy = 0;
            item.vx *= Math.exp(-6 * dt);
            item.vz *= Math.exp(-6 * dt);
            item.vrx *= Math.exp(-6 * dt);
            item.vry *= Math.exp(-6 * dt);
            item.vrz *= Math.exp(-6 * dt);
          }
        }
        item.mesh.position.set(item.x, item.y, item.z);
        item.mesh.rotation.x += item.vrx * dt;
        item.mesh.rotation.y += item.vry * dt;
        item.mesh.rotation.z += item.vrz * dt;
      }

      if (item.edad > item.vida - 0.35) {
        const escala = limitar((item.vida - item.edad) / 0.35, 0.01, 1);
        item.mesh.scale.setScalar(escala);
      }
      if (item.edad >= item.vida) {
        efectosGrupo.remove(item.mesh);
        cajasVolando.splice(i, 1);
      }
    }
  }

  function actualizarParticulas(dt) {
    for (const p of particulas) {
      if (!p.activa) {
        continue;
      }
      p.edad += dt;
      if (p.edad >= p.vida) {
        p.activa = false;
        p.mesh.visible = false;
        continue;
      }
      const u = p.edad / p.vida;
      p.vy -= p.gravedad * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);
      const escala = p.escalaInicial + (p.escalaFinal - p.escalaInicial) * u;
      p.mesh.scale.setScalar(escala);
      p.mesh.rotation.x += 2.4 * dt;
      p.mesh.rotation.y += 1.9 * dt;
      p.material.opacity = (1 - u) * 0.78;
    }
  }

  function limpiarEfectosDinamicos() {
    for (const item of cajasVolando) {
      efectosGrupo.remove(item.mesh);
    }
    cajasVolando.length = 0;
    for (const p of particulas) {
      p.activa = false;
      p.mesh.visible = false;
    }
  }

  const teclasMovimiento = new Set([
    'w',
    'a',
    's',
    'd',
    ' ',
    'shift',
    'h',
    'b',
    'c',
    'k',
    'enter',
    'control',
    '/',
    'arrowup',
    'arrowdown',
    'arrowleft',
    'arrowright'
  ]);

  function teclaPermitidaPorEsquema(clave, codigo) {
    if (esquemaTeclado === ESQUEMAS_TECLADO.NINGUNO) {
      return false;
    }
    if (esquemaTeclado === ESQUEMAS_TECLADO.JUGADOR_1) {
      return (
        clave === 'w' ||
        clave === 'a' ||
        clave === 's' ||
        clave === 'd' ||
        clave === ' ' ||
        clave === 'h' ||
        clave === 'b' ||
        clave === 'c' ||
        codigo === 'ShiftLeft' ||
        (clave === 'shift' && codigo !== 'ShiftRight')
      );
    }
    if (esquemaTeclado === ESQUEMAS_TECLADO.JUGADOR_2) {
      return (
        clave === 'arrowup' ||
        clave === 'arrowdown' ||
        clave === 'arrowleft' ||
        clave === 'arrowright' ||
        clave === 'k' ||
        clave === 'enter' ||
        codigo === 'ControlRight' ||
        codigo === 'ShiftRight' ||
        codigo === 'Numpad0' ||
        clave === '/'
      );
    }
    return teclasMovimiento.has(clave);
  }

  function alPresionar(evento) {
    if (esquemaTeclado === ESQUEMAS_TECLADO.NINGUNO) {
      return;
    }
    const objetivo = evento.target;
    if (
      objetivo &&
      typeof objetivo.closest === 'function' &&
      (objetivo.closest('dialog[open], input, textarea, select') ||
        (evento.key === ' ' && objetivo.closest('button')))
    ) {
      return;
    }
    const clave = typeof evento.key === 'string' ? evento.key.toLowerCase() : '';
    const codigo = typeof evento.code === 'string' ? evento.code : '';
    if (!teclaPermitidaPorEsquema(clave, codigo)) {
      return;
    }
    if (clave !== 'h' && clave !== 'b' && clave !== 'c' && clave !== 'k' && clave !== 'shift' && clave !== 'control' && clave !== 'enter') {
      evento.preventDefault();
    }
    if (!evento.repeat) {
      if ((esquemaTeclado !== ESQUEMAS_TECLADO.JUGADOR_2 && clave === 'h') || (esquemaTeclado === ESQUEMAS_TECLADO.JUGADOR_2 && clave === 'k')) {
        activarBocina();
      } else if (esquemaTeclado !== ESQUEMAS_TECLADO.JUGADOR_2 && clave === 'b') {
        ciclarFrenoMotor();
      } else if (esquemaTeclado !== ESQUEMAS_TECLADO.JUGADOR_2 && clave === 'c') {
        cambiarModoCamara();
      } else if (esquemaTeclado === ESQUEMAS_TECLADO.JUGADOR_2 && clave === 'enter' && alEntregarTecla) {
        alEntregarTecla();
      }
    }
    teclas.add(clave);
    if (codigo) {
      codigosTeclas.add(codigo);
    }
  }

  function alSoltar(evento) {
    if (typeof evento.key === 'string') {
      teclas.delete(evento.key.toLowerCase());
    }
    if (typeof evento.code === 'string') {
      codigosTeclas.delete(evento.code);
    }
  }

  function alPerderFoco() {
    teclas.clear();
    codigosTeclas.clear();
  }

  if (typeof window !== 'undefined' && esquemaTeclado !== ESQUEMAS_TECLADO.NINGUNO) {
    window.addEventListener('keydown', alPresionar);
    window.addEventListener('keyup', alSoltar);
    window.addEventListener('blur', alPerderFoco);
  }

  function algunaTecla(...lista) {
    return lista.some(clave => teclas.has(clave));
  }

  function establecerEsquemaTeclado(nuevoEsquema) {
    const validos = Object.values(ESQUEMAS_TECLADO);
    esquemaTeclado = validos.includes(nuevoEsquema) ? nuevoEsquema : ESQUEMAS_TECLADO.TODOS;
    teclas.clear();
    codigosTeclas.clear();
    return esquemaTeclado;
  }

  function leerEntrada(inputExterno) {
    let acelerarTeclado = 0;
    let girarTeclado = 0;
    let frenoManoTeclado = false;
    let turboTeclado = false;

    if (esquemaTeclado === ESQUEMAS_TECLADO.JUGADOR_1) {
      acelerarTeclado = Number(teclas.has('w')) - Number(teclas.has('s'));
      girarTeclado = Number(teclas.has('a')) - Number(teclas.has('d'));
      frenoManoTeclado = teclas.has(' ');
      turboTeclado = codigosTeclas.has('ShiftLeft') || (teclas.has('shift') && !codigosTeclas.has('ShiftRight'));
    } else if (esquemaTeclado === ESQUEMAS_TECLADO.JUGADOR_2) {
      acelerarTeclado = Number(teclas.has('arrowup')) - Number(teclas.has('arrowdown'));
      girarTeclado = Number(teclas.has('arrowleft')) - Number(teclas.has('arrowright'));
      frenoManoTeclado = codigosTeclas.has('ShiftRight') || codigosTeclas.has('Numpad0') || teclas.has('/');
      turboTeclado = codigosTeclas.has('ControlRight');
    } else if (esquemaTeclado !== ESQUEMAS_TECLADO.NINGUNO) {
      acelerarTeclado = Number(algunaTecla('w', 'arrowup')) - Number(algunaTecla('s', 'arrowdown'));
      girarTeclado = Number(algunaTecla('a', 'arrowleft')) - Number(algunaTecla('d', 'arrowright'));
      frenoManoTeclado = teclas.has(' ');
      turboTeclado = teclas.has('shift');
    }

    if (!inputExterno || typeof inputExterno !== 'object') {
      return {
        acelerar: acelerarTeclado,
        girar: girarTeclado,
        frenoMano: frenoManoTeclado,
        turbo: turboTeclado
      };
    }

    const acelerarInput =
      typeof inputExterno.acelerar === 'number'
        ? inputExterno.acelerar
        : Number(Boolean(inputExterno.adelante || inputExterno.acelerar)) -
          Number(Boolean(inputExterno.reversa || inputExterno.frenar));
    const girarInput =
      typeof inputExterno.girar === 'number'
        ? inputExterno.girar
        : Number(Boolean(inputExterno.izquierda)) - Number(Boolean(inputExterno.derecha));

    const bocinaAhora = Boolean(inputExterno.bocina);
    if (bocinaAhora && !bocinaPresionadaInput) {
      activarBocina();
    }
    bocinaPresionadaInput = bocinaAhora;

    const camaraAhora = Boolean(inputExterno.cambiarCamara);
    if (camaraAhora && !camaraPresionadaInput) {
      cambiarModoCamara();
    }
    camaraPresionadaInput = camaraAhora;

    return {
      acelerar: limitar(acelerarInput || acelerarTeclado, -1, 1),
      girar: limitar(girarInput || girarTeclado, -1, 1),
      frenoMano: Boolean(inputExterno.frenoMano || inputExterno.espacio || frenoManoTeclado),
      turbo: Boolean(inputExterno.turbo || inputExterno.shift || turboTeclado),
      frenoMotorEtapa:
        typeof inputExterno.etapaFrenoMotor === 'number'
          ? limitar(Math.trunc(inputExterno.etapaFrenoMotor), 0, 3)
          : inputExterno.frenoMotor
            ? ETAPAS_FRENO_MOTOR.HIGH
            : null,
      marcha: typeof inputExterno.marcha === 'number' ? Math.max(1, Math.trunc(inputExterno.marcha)) : null
    };
  }

  function establecerEtapaFrenoMotor(etapa = ETAPAS_FRENO_MOTOR.OFF) {
    estado.frenoMotorEtapa = limitar(Math.trunc(Number(etapa) || 0), 0, 3);
    estadoFrenos.engineBrakeStage = estado.frenoMotorEtapa;
    return estado.frenoMotorEtapa;
  }

  function ciclarFrenoMotor() {
    return establecerEtapaFrenoMotor((estado.frenoMotorEtapa + 1) % 4);
  }

  function enfriarFrenos(tempObjetivo = null) {
    sistemaFrenos.coolDownAndBleed(estadoFrenos, tempObjetivo);
    estado.temperaturaFrenosC = estadoFrenos.temperatureC;
    estado.fadeFrenos = estadoFrenos.fadeFactor;
    estado.frenosFallados = estadoFrenos.failed;
    estado.brilloFrenos = estadoFrenos.glowIntensity;
    estado.humoFrenos = estadoFrenos.smokeIntensity;
    return { ...estadoFrenos };
  }

  function aplicarSacudidaSismica(intensidad = 0) {
    estado.sacudidaExterna = Math.max(estado.sacudidaExterna, limitar(Number(intensidad) || 0, 0, 1.5));
    return estado.sacudidaExterna;
  }

  function aplicarEfectosEventoExterno(efectos = null, tipoEvento = null) {
    if (!efectos || typeof efectos !== 'object') {
      estado.fuerzaLateralEvento = 0;
      estado.factorFriccionEvento = 1;
      estado.factorVelocidadEvento = 1;
      estado.tipoEventoExterno = null;
      return;
    }
    estado.tipoEventoExterno = tipoEvento || efectos.type || estado.tipoEventoExterno;
    estado.fuerzaLateralEvento = Number.isFinite(efectos.lateralForce) ? efectos.lateralForce : 0;
    estado.factorFriccionEvento = Number.isFinite(efectos.frictionMultiplier) ? limitar(efectos.frictionMultiplier, 0.35, 1.2) : 1;
    estado.factorVelocidadEvento = Number.isFinite(efectos.speedCapFactor) ? limitar(efectos.speedCapFactor, 0.25, 1.2) : 1;
    if (Number.isFinite(efectos.cameraShake) && efectos.cameraShake > 0) {
      const sacudidaObjetivo =
        estado.tipoEventoExterno === 'sismo'
          ? Math.max(efectos.cameraShake * 2.2, 0.32)
          : efectos.cameraShake;
      aplicarSacudidaSismica(sacudidaObjetivo);
      estado.heaveVel += (Math.sin(estado.reboteFase * 3.1) * 0.65) * sacudidaObjetivo;
      estado.rollVel += (Math.cos(estado.reboteFase * 2.7) * 0.55) * sacudidaObjetivo;
    }
  }

  function aplicarImpulsoQuimicaCarga(impulso = {}) {
    if (!impulso || typeof impulso !== 'object') return;
    const fx = Number(impulso.fx || 0);
    const fz = Number(impulso.fz || 0);
    estado.velocidadLateral = limitar(estado.velocidadLateral + fx * 0.0012, -8.2, 8.2);
    estado.velocidad = limitar(estado.velocidad + fz * 0.00045, VELOCIDAD_MAX_REVERSA, specVehiculo.velTurbo);
    aplicarSacudidaImpacto(0.65);
  }

  function configurarTuneoChicha(config = {}) {
    const snap = tuneoChicha.applyChichaPreset(config);
    tuneoChicha.applyToMesh(carroceriaGrupo, THREE);
    return snap;
  }

  function instalarModFrankenstein(modId) {
    const ok = tuneoChicha.installFrankensteinMod(modId);
    tuneoChicha.applyToMesh(carroceriaGrupo, THREE);
    return { ok, tuneo: tuneoChicha.getSnapshot() };
  }

  function obtenerTuneoChicha() {
    return tuneoChicha.getSnapshot();
  }

  function obtenerTelemetriaAndina() {
    return {
      slipAngleRad: estado.slipAngleRad,
      slipAngleDeg: estado.slipAngleDeg,
      intensidadDerrape: estado.intensidadDerrape,
      derrapando: estado.derrapando,
      frenos: {
        temperaturaC: Number(estado.temperaturaFrenosC.toFixed(1)),
        fadeFactor: Number(estado.fadeFrenos.toFixed(3)),
        failed: estado.frenosFallados,
        glowIntensity: Number(estado.brilloFrenos.toFixed(3)),
        smokeIntensity: Number(estado.humoFrenos.toFixed(3)),
        engineBrakeActive: estado.frenoMotorActivo,
        engineBrakeStage: estado.frenoMotorEtapa,
        marchaActual: estado.marchaActual,
        marchaRecomendada: estado.marchaRecomendada
      },
      soroche: {
        altitudMsnm: estado.altitudMsnm,
        bandaAltitud: estado.bandaAltitud,
        sorocheActivo: estado.sorocheActivo,
        powerMultiplier: Number(estado.factorPotenciaAltitud.toFixed(3)),
        chokeFactor: Number(estadoSoroche.chokeFactor.toFixed(3)),
        misfireActive: Boolean(estadoSoroche.misfireActive)
      },
      tuneoChicha: tuneoChicha.getSnapshot()
    };
  }

  function actualizarCarga(cantidad, opcionesCarga = {}) {
    if (typeof cantidad !== 'number' || Number.isNaN(cantidad)) {
      return;
    }
    const visibles = limitar(Math.round(cantidad), 0, cajasTolva.length);
    const perdidas = estado.cajasVisibles - visibles;
    estado.cajasVisibles = visibles;
    for (let i = 0; i < cajasTolva.length; i++) {
      cajasTolva[i].mesh.visible = i < visibles;
    }
    if (perdidas > 0 && !opcionesCarga.silencioso) {
      const cantidadExpulsar = Math.min(2, perdidas);
      for (let j = 0; j < cantidadExpulsar; j++) {
        expulsarCajaVisual();
      }
    }
  }

  function sincronizarTransformacion() {
    grupo.position.set(estado.x, estado.y, estado.z);
    grupo.rotation.y = estado.yaw;

    const oscilacionImpacto =
      estado.sacudidaImpacto > 0.001
        ? Math.sin(estado.reboteFase * 4.2) * estado.sacudidaImpacto
        : 0;
    const reboteMarcha = Math.sin(estado.reboteFase) * Math.min(1, Math.abs(estado.velocidad) / 14) * 0.028;

    carroceriaGrupo.position.y = estado.heaveSuspension + reboteMarcha + Math.abs(oscilacionImpacto) * 0.07;
    carroceriaGrupo.rotation.x = (estado.pitchTerreno || 0) + estado.pitchSuspension + oscilacionImpacto * 0.14;
    carroceriaGrupo.rotation.z = estado.rollSuspension + oscilacionImpacto * 0.22;

    const enModoCabina = MODOS_CAMARA[estado.modoCamaraIndice] === 'cabina';
    if (estado.invulnerableTiempo > 0 && !enModoCabina) {
      carroceriaGrupo.visible = Math.floor(estado.invulnerableTiempo * 14) % 2 === 0;
    } else {
      carroceriaGrupo.visible = true;
    }

    for (const item of pivotesRuedas) {
      const compresionX = (item.cfg.x > 0 ? -1 : 1) * estado.rollSuspension * 0.24;
      const compresionZ = (item.cfg.z < 0 ? -1 : 1) * estado.pitchSuspension * 0.2;
      const maxRecorrido = 0.09 * specVehiculo.recorridoSuspension;
      item.pivote.position.y = (item.radio || RADIO_RUEDA) + limitar(compresionX + compresionZ, -maxRecorrido, maxRecorrido);
    }

    for (const item of pivotesRuedasGLB) {
      const compresionX = (item.cfg.x > 0 ? -1 : 1) * estado.rollSuspension * 0.24;
      const compresionZ = (item.cfg.z < 0 ? -1 : 1) * estado.pitchSuspension * 0.2;
      const maxRecorrido = 0.09 * specVehiculo.recorridoSuspension;
      item.pivote.position.y = item.baseY + limitar(compresionX + compresionZ, -maxRecorrido, maxRecorrido);
    }

    volanteGrupo.rotation.y = estado.anguloDireccion * 2.1;
    const rotVolanteCabina = estado.anguloDireccion * 3.4;
    cabinaEstado.anguloVolanteRad = rotVolanteCabina;
    const microVibraCabina = Math.sin(estado.reboteFase * 1.9) * (0.006 + Math.min(1, Math.abs(estado.velocidad) / 18) * 0.01);
    for (const conjuntoPivotes of [cabinaPivotesFallback, cabinaPivotesGLB]) {
      if (conjuntoPivotes.volante && conjuntoPivotes.baseVolante) {
        conjuntoPivotes.volante.rotation.set(
          conjuntoPivotes.baseVolante.x,
          conjuntoPivotes.baseVolante.y,
          conjuntoPivotes.baseVolante.z + rotVolanteCabina
        );
      }
      if (conjuntoPivotes.palanca && conjuntoPivotes.basePalanca) {
        conjuntoPivotes.palanca.rotation.set(
          conjuntoPivotes.basePalanca.x + cabinaEstado.palancaAngX + microVibraCabina * 0.6,
          conjuntoPivotes.basePalanca.y,
          conjuntoPivotes.basePalanca.z + cabinaEstado.palancaAngZ + microVibraCabina * 0.4
        );
      }
      if (conjuntoPivotes.colgante && conjuntoPivotes.baseColgante) {
        conjuntoPivotes.colgante.rotation.set(
          conjuntoPivotes.baseColgante.x + cabinaEstado.colganteAngX + microVibraCabina,
          conjuntoPivotes.baseColgante.y,
          conjuntoPivotes.baseColgante.z + cabinaEstado.colganteAngZ + microVibraCabina * 0.8
        );
      }
    }
    if (rigControladorActivo) {
      rigControladorActivo.actualizarConduccion(ultimoPasoRig, {
        anguloDireccion: estado.anguloDireccion,
        pitchSuspension: estado.pitchSuspension,
        rollSuspension: estado.rollSuspension,
        heaveVel: estado.heaveVel,
        velocidad: estado.velocidad,
        frenando: estado.frenando || estado.frenoMano,
        bocinaActiva: estado.bocinaTiempo > 0
      });
    } else {
      cabezaGrupo.rotation.z = limitar(estado.rollSuspension * 2.2, -0.35, 0.35);
      cabezaGrupo.rotation.x = limitar(-estado.pitchSuspension * 1.8, -0.25, 0.25);
    }
    sombreroGrupo.position.y = 0.12 + Math.max(0, -estado.heaveVel * 0.015);
    sombreroGrupo.rotation.z = limitar(estado.rollSuspension * 1.4, -0.28, 0.28);
    pivotSockets.sincronizar();

    materialLuzFreno.emissiveIntensity = estado.frenando || estado.frenoMano ? 2.5 : 0.35;
    materialLuzReversa.emissiveIntensity = estado.velocidad < -0.35 ? 1.8 : 0.12;

    if (estado.tipoCarga === 'explosivo' && typeof estado.tiempoExplosivo === 'number') {
      const urgencia = 1 - limitar(estado.tiempoExplosivo / 28, 0, 1);
      const pulsoLed = Math.sin(estado.reboteFase * (1.2 + urgencia * 4.5));
      materialLedExplosivo.emissiveIntensity = pulsoLed > 0 ? 3.2 : 0.25;
    }

    if (estado.tipoCarga === 'delicada') {
      const mostrarGrieta = estado.integridadDelicada < 70;
      for (const caja of cajasTolva) {
        const grieta = caja.mesh.getObjectByName('grieta-delicada');
        if (grieta) {
          grieta.visible = mostrarGrieta;
        }
      }
    }

    const intensidadFaro = estado.bocinaTiempo > 0 ? 3.2 : 1.6;
    materialFaro.emissiveIntensity = intensidadFaro;
    for (const foco of lucesDelanteras) {
      foco.intensity = estado.bocinaTiempo > 0 ? 5.2 : 3.2;
    }

    if (estado.bocinaTiempo > 0) {
      const progreso = 1 - estado.bocinaTiempo / 0.45;
      const escalaSonica = estado.radioOndaBocina / 10;
      ondaBocina.visible = true;
      ondaBocina.scale.setScalar((0.8 + progreso * 2.4) * escalaSonica);
      ondaBocina.position.y = 2.25 + progreso * 0.65;
      materialOndaBocina.opacity = (1 - progreso) * 0.85;
    } else {
      ondaBocina.visible = false;
    }
  }

  function actualizarCajasEnTolvaFisica(dt, aceleracionLongitudinal, aceleracionLateral, sacudidaTerreno) {
    const nivelRed = estado.mejoras['red-sujecion'] || 0;
    const factorAmortiguacionRed = limitar(1 - nivelRed * 0.25, 0.25, 1);
    const factorTolva = specVehiculo.tolvaCerrada ? 0.48 : 1.0;
    const factorMasa = 1 / Math.max(0.75, specCarga.masa);
    const escalaMovLateral = factorAmortiguacionRed * factorTolva * factorMasa;
    const escalaMovVertical = factorAmortiguacionRed * factorMasa;
    const limX = specVehiculo.tolvaCerrada ? 0.065 : 0.14 * factorAmortiguacionRed;
    const limY = 0.24 * factorAmortiguacionRed;

    for (let i = 0; i < cajasTolva.length; i++) {
      const caja = cajasTolva[i];
      if (!caja.mesh.visible) {
        continue;
      }
      const fuerzaX = -caja.ox * (54 + nivelRed * 18) - caja.vx * (8.5 + nivelRed * 2.5) + aceleracionLateral * 0.16 * escalaMovLateral;
      const fuerzaZ = -caja.oz * (58 + nivelRed * 18) - caja.vz * (8.5 + nivelRed * 2.5) + aceleracionLongitudinal * 0.018 * escalaMovLateral;
      const fuerzaY = -caja.oy * (82 + nivelRed * 26) - caja.vy * (9.5 + nivelRed * 3) + sacudidaTerreno * escalaMovVertical * Math.sin(estado.reboteFase * 1.4 + caja.fase);

      caja.vx += fuerzaX * dt;
      caja.vy += fuerzaY * dt;
      caja.vz += fuerzaZ * dt;

      caja.ox = limitar(caja.ox + caja.vx * dt, -limX, limX);
      caja.oy = limitar(caja.oy + caja.vy * dt, -0.02, limY);
      caja.oz = limitar(caja.oz + caja.vz * dt, -0.16 * factorAmortiguacionRed, 0.16 * factorAmortiguacionRed);

      if (caja.oy <= 0) {
        caja.oy = 0;
        if (caja.vy < -0.6) {
          caja.vy = -caja.vy * (0.35 * factorAmortiguacionRed);
        }
      }

      const rxObj = limitar((-aceleracionLongitudinal * 0.008 + caja.vz * 0.06) * factorAmortiguacionRed, -0.18, 0.18);
      const rzObj = limitar((-aceleracionLateral * 0.032 - caja.vx * 0.09) * escalaMovLateral, -0.22, 0.22);
      caja.vrx += ((rxObj - caja.rx) * 48 - caja.vrx * 8) * dt;
      caja.vrz += ((rzObj - caja.rz) * 48 - caja.vrz * 8) * dt;
      caja.rx = limitar(caja.rx + caja.vrx * dt, -0.24, 0.24);
      caja.rz = limitar(caja.rz + caja.vrz * dt, -0.26, 0.26);

      caja.mesh.position.set(caja.baseX + caja.ox, caja.baseY + caja.oy, caja.baseZ + caja.oz);
      caja.mesh.rotation.set(caja.rx, 0, caja.rz);
    }
  }

  function emitirParticulasConduccion(dt, acelerando, infoTerreno) {
    tiempoHumo += dt;
    const intervaloHumo = estado.turboActivo ? 0.045 : Math.abs(estado.velocidad) > 1 ? 0.11 : 0.24;
    if (tiempoHumo >= intervaloHumo) {
      tiempoHumo = 0;
      const escape = localAMundo(bocaEscapeLocal.x, bocaEscapeLocal.y, bocaEscapeLocal.z);
      const sinY = Math.sin(estado.yaw);
      const cosY = Math.cos(estado.yaw);
      emitirParticula({
        x: escape.x,
        y: escape.y,
        z: escape.z,
        vx: sinY * 1.4 + (Math.random() - 0.5) * 0.5,
        vy: 1.15 + Math.random() * 0.55,
        vz: cosY * 1.4 + (Math.random() - 0.5) * 0.5,
        vida: 0.65,
        escalaInicial: 0.32,
        escalaFinal: 1.25,
        color: estado.turboActivo ? 0xfb923c : 0xdbeafe,
        opacidad: estado.turboActivo ? 0.85 : 0.45
      });
    }

    if (estado.turboActivo) {
      tiempoTurboFx += dt;
      if (tiempoTurboFx >= 0.025) {
        tiempoTurboFx = 0;
        const escape = localAMundo(bocaEscapeLocal.x, bocaEscapeLocal.y, bocaEscapeLocal.z);
        const sinY = Math.sin(estado.yaw);
        const cosY = Math.cos(estado.yaw);
        const colorFuego = Math.random() > 0.35 ? 0xf97316 : 0xfde047;
        emitirParticula({
          x: escape.x + (Math.random() - 0.5) * 0.15,
          y: escape.y + (Math.random() - 0.5) * 0.1,
          z: escape.z + (Math.random() - 0.5) * 0.15,
          vx: sinY * (4.5 + Math.random() * 2.5) + (Math.random() - 0.5) * 0.9,
          vy: 0.45 + Math.random() * 0.7,
          vz: cosY * (4.5 + Math.random() * 2.5) + (Math.random() - 0.5) * 0.9,
          vida: 0.28,
          escalaInicial: 0.52,
          escalaFinal: 0.12,
          color: colorFuego,
          opacidad: 0.95
        });
      }
    }

    const necesitaPolvo =
      estado.enSuelo &&
      (estado.derrapando ||
        estado.turboActivo ||
        estado.enHuaico ||
        estado.enAquaplaning ||
        estado.sacudidaExterna > 0.22 ||
        (acelerando && Math.abs(estado.velocidad) > 2.2) ||
        (infoTerreno && !infoTerreno.enCarretera && Math.abs(estado.velocidad) > 3.5));

    if (necesitaPolvo) {
      tiempoPolvo += dt;
      const intervaloPolvo =
        estado.derrapando || estado.turboActivo || estado.enHuaico || estado.enAquaplaning ? 0.035 : 0.085;
      if (tiempoPolvo >= intervaloPolvo) {
        tiempoPolvo = 0;
        const colorPolvo =
          estado.enHuaico
            ? 0x5c3a21
            : estado.enAquaplaning
              ? 0xbae6fd
              : infoTerreno && infoTerreno.enHielo
                ? 0xe0f2fe
                : infoTerreno && !infoTerreno.enCarretera
                  ? 0xc2956e
                  : 0xd6cfc2;
        for (const xRueda of [-0.96, 0.96]) {
          const posRueda = localAMundo(xRueda, 0.12, 1.24);
          emitirParticula({
            x: posRueda.x + (Math.random() - 0.5) * 0.18,
            y: posRueda.y,
            z: posRueda.z + (Math.random() - 0.5) * 0.18,
            vx: (Math.random() - 0.5) * 1.4 + (estado.enHuaico ? Math.sign(estado.fuerzaLateralEvento || 1) * 1.8 : 0),
            vy: (estado.enAquaplaning ? 1.65 : 0.9) + Math.random() * 0.9,
            vz: (Math.random() - 0.5) * 1.4,
            vida: 0.48 + Math.random() * 0.22,
            escalaInicial: estado.derrapando || estado.enHuaico ? 0.55 : 0.38,
            escalaFinal: estado.derrapando || estado.sacudidaExterna > 0.22 ? 1.65 : 1.15,
            color: colorPolvo,
            opacidad: estado.derrapando || estado.enHuaico || estado.enAquaplaning ? 0.78 : 0.52
          });
        }
      }
    }
  }

  function activarHitStop(duracion = 0.075) {
    estado.hitStopTiempo = Math.max(estado.hitStopTiempo, typeof duracion === 'number' && duracion > 0 ? duracion : 0.075);
  }

  function activarSlowMo(opcionesSlowMo = {}) {
    const opts = opcionesSlowMo && typeof opcionesSlowMo === 'object' ? opcionesSlowMo : {};
    const duracion = typeof opts.duracion === 'number' && opts.duracion > 0 ? opts.duracion : DURACION_SLOW_MO_VEHICULO;
    const escala = typeof opts.escala === 'number' ? limitar(opts.escala, 0.1, 0.95) : ESCALA_SLOW_MO_VEHICULO;
    const hitStop = typeof opts.hitStop === 'number' && opts.hitStop >= 0 ? opts.hitStop : 0;
    estado.slowMoTiempo = Math.max(estado.slowMoTiempo, duracion);
    estado.slowMoEscala = escala;
    if (hitStop > 0) {
      activarHitStop(hitStop);
    }
  }

  function aplicarImpulsoExplosivo(fuerza = 1.15) {
    const intensidad = limitar(typeof fuerza === 'number' ? fuerza : 1.15, 0.5, 2.0);
    estado.velY = Math.max(estado.velY, 11.4 * intensidad);
    estado.enSuelo = false;
    estado.velocidadLateral += (Math.random() > 0.5 ? 1 : -1) * 4.2 * intensidad;
    estado.pitchVel += (Math.random() > 0.5 ? 1 : -1) * 2.8 * intensidad;
    estado.rollVel += (Math.random() > 0.5 ? 1 : -1) * 3.4 * intensidad;
    estado.heaveVel += 4.6 * intensidad;
    estado.sacudidaImpacto = Math.max(estado.sacudidaImpacto, 1.35);
    const origen = localAMundo(0, 1.5, 1.05);
    emitirEstallidoParticulas(origen.x, origen.y, origen.z, 0xf97316, 16, 6.2 * intensidad);
    emitirEstallidoParticulas(origen.x, origen.y + 0.3, origen.z, 0xfde047, 12, 5.2 * intensidad);
    emitirEstallidoParticulas(origen.x, origen.y + 0.5, origen.z, 0x334155, 10, 4.0 * intensidad);
  }

  function detonarCargaExplosiva(motivo = 'impacto') {
    if (estado.detonacionCooldown > 0 || estado.tipoCarga !== 'explosivo') {
      return false;
    }
    estado.detonacionCooldown = 1.6;
    estado.tiempoExplosivo = TIPOS_CARGA_VEHICULO.explosivo.tiempoDetonacion;
    aplicarImpulsoExplosivo(1.18);
    if (alDetonarCarga) {
      alDetonarCarga({ motivo, posicion: obtenerPosicion(), velocidad: estado.velocidad });
    } else {
      activarSlowMo({ escala: ESCALA_SLOW_MO_VEHICULO, duracion: DURACION_SLOW_MO_VEHICULO, hitStop: 0.085 });
    }
    return true;
  }

  function establecerPintura(pinturaId = 'naranja-andino') {
    const paleta = PALETAS_PINTURA_VEHICULO[pinturaId] || PALETAS_PINTURA_VEHICULO['naranja-andino'];
    estado.pinturaId = PALETAS_PINTURA_VEHICULO[pinturaId] ? pinturaId : 'naranja-andino';
    materialCarroceriaPrimaria.color.setHex(paleta.primario);
    materialCarroceriaCrema.color.setHex(paleta.secundario);
    materialFranja.color.setHex(paleta.franja);
    aplicarPinturaAModeloGLB(estado.pinturaId);
    return estado.pinturaId;
  }

  function establecerSombrero(sombreroId = 'gorra-clasica') {
    construirSombrero3D(sombreroId);
    sincronizarSombreroCabinaGLB();
    return estado.sombreroId;
  }

  function establecerMejoras(mejorasNuevas = {}, escudoRestante = null) {
    if (mejorasNuevas && typeof mejorasNuevas === 'object') {
      for (const clave of Object.keys(estado.mejoras)) {
        const valor = Number(mejorasNuevas[clave]);
        if (Number.isFinite(valor)) {
          estado.mejoras[clave] = limitar(Math.round(valor), 0, 3);
        }
      }
    }
    if (typeof escudoRestante === 'number' && Number.isFinite(escudoRestante)) {
      estado.escudoParachoquesRestante = Math.max(0, Math.round(escudoRestante));
    } else {
      estado.escudoParachoquesRestante = estado.mejoras['parachoques-reforzado'] || 0;
    }
    reconstruirRuedas(specVehiculo);
    construirMejoras3D();
    return { ...estado.mejoras };
  }

  function cambiarVehiculo(vehiculoId = 'la-chatita') {
    construirModeloVehiculo(vehiculoId);
    sincronizarTransformacion();
    return estado.vehiculoId;
  }

  function establecerTipoCarga(tipoCarga = 'estandar', opcionesTipo = {}) {
    const elegido = TIPOS_CARGA_VEHICULO[tipoCarga] || TIPOS_CARGA_VEHICULO.estandar;
    specCarga = elegido;
    estado.tipoCarga = elegido.id;
    estado.integridadDelicada = 100;
    estado.vibracionCarga = 0;
    estado.tiempoExplosivo = elegido.tiempoDetonacion;
    estado.detonacionCooldown = 0;
    reconstruirCajasTolva(elegido.id);
    if (opcionesTipo && typeof opcionesTipo.cajas === 'number') {
      actualizarCarga(opcionesTipo.cajas, { silencioso: true });
    }
    return estado.tipoCarga;
  }

  function establecerConfiguracionGaraje(garaje = {}) {
    if (!garaje || typeof garaje !== 'object') {
      return obtenerEstado();
    }
    if (typeof garaje.vehiculoActual === 'string' && garaje.vehiculoActual !== estado.vehiculoId) {
      construirModeloVehiculo(garaje.vehiculoActual);
    }
    if (typeof garaje.pinturaActual === 'string') {
      establecerPintura(garaje.pinturaActual);
    }
    if (typeof garaje.sombreroActual === 'string') {
      construirSombrero3D(garaje.sombreroActual);
      sincronizarSombreroCabinaGLB();
    }
    if (garaje.mejoras && typeof garaje.mejoras === 'object') {
      establecerMejoras(garaje.mejoras, garaje.escudoParachoquesRestante);
    }
    if (typeof garaje.tipoCargaSeleccionado === 'string' && garaje.tipoCargaSeleccionado !== estado.tipoCarga) {
      establecerTipoCarga(garaje.tipoCargaSeleccionado);
    }
    sincronizarTransformacion();
    return obtenerEstado();
  }

  function obtenerEstadoCargaVehiculo() {
    return {
      tipoCarga: estado.tipoCarga,
      integridadDelicada: Math.round(estado.integridadDelicada * 10) / 10,
      vibracionCarga: Number(estado.vibracionCarga.toFixed(3)),
      tiempoExplosivo: typeof estado.tiempoExplosivo === 'number' ? Math.round(estado.tiempoExplosivo * 100) / 100 : null,
      cajasVisibles: estado.cajasVisibles
    };
  }

  function actualizar(dt, inputExterno = null, infoTerrenoExterno = null, cajasRestantes = null) {
    const pasoBruto = limitar(typeof dt === 'number' ? dt : 0, 0, 0.1);
    if (estado.hitStopTiempo > 0) {
      estado.hitStopTiempo = Math.max(0, estado.hitStopTiempo - pasoBruto);
      sincronizarTransformacion();
      return obtenerEstado();
    }
    let paso = pasoBruto;
    if (estado.slowMoTiempo > 0) {
      estado.slowMoTiempo = Math.max(0, estado.slowMoTiempo - pasoBruto);
      paso = pasoBruto * estado.slowMoEscala;
      if (estado.slowMoTiempo <= 0) {
        estado.slowMoEscala = 1;
      }
    }
    if (typeof cajasRestantes === 'number') {
      actualizarCarga(cajasRestantes);
    }
    ultimoPasoRig = paso;

    estado.reboteFase += paso * (8.5 + Math.abs(estado.velocidad) * 0.65);
    estado.sacudidaImpacto = Math.max(0, estado.sacudidaImpacto - paso * 2.3);
    estado.sacudidaExterna = Math.max(0, estado.sacudidaExterna - paso * 1.9);
    estado.bocinaTiempo = Math.max(0, estado.bocinaTiempo - paso);
    estado.invulnerableTiempo = Math.max(0, estado.invulnerableTiempo - paso);
    estado.detonacionCooldown = Math.max(0, estado.detonacionCooldown - paso);
    estado.tickFisica += 1;

    const entrada = leerEntrada(inputExterno);

    if (estado.esperarSoltarTeclas) {
      if (entrada.acelerar === 0 && entrada.girar === 0 && !entrada.frenoMano) {
        estado.esperarSoltarTeclas = false;
      } else {
        estado.pitchSuspension *= Math.exp(-8 * paso);
        estado.rollSuspension *= Math.exp(-8 * paso);
        estado.heaveSuspension *= Math.exp(-8 * paso);
        actualizarCajasVolando(paso);
        actualizarParticulas(paso);
        sincronizarTransformacion();
        return obtenerEstado();
      }
    }

    const infoTerreno =
      infoTerrenoExterno ||
      (obtenerInfoTerrenoOpcional ? obtenerInfoTerrenoOpcional(estado.x, estado.z) : null);
    if (infoTerreno && infoTerreno.efectosEvento) {
      aplicarEfectosEventoExterno(infoTerreno.efectosEvento);
    }
    const perksChicha = tuneoChicha.getActivePerks();
    estado.enHuaico = Boolean(infoTerreno && infoTerreno.enHuaico);
    estado.enAquaplaning = Boolean(
      infoTerreno && (infoTerreno.enAquaplaning || infoTerreno.enCharco) && Math.abs(estado.velocidad) > 4.5
    );
    let friccionBase = infoTerreno && typeof infoTerreno.friccion === 'number' ? limitar(infoTerreno.friccion, 0.25, 1.2) : 1.0;
    const nivelNeumaticos = estado.mejoras['neumaticos-todo-clima'] || 0;
    if (estado.enHuaico) {
      friccionBase = 0.35;
    } else if (infoTerreno && infoTerreno.enHielo) {
      friccionBase = limitar(friccionBase * (specVehiculo.agarreHielo + nivelNeumaticos * 0.24), 0.35, 1.15);
    } else if (infoTerreno && (infoTerreno.enLluvia || infoTerreno.enBarro || !infoTerreno.enCarretera)) {
      friccionBase = limitar(friccionBase * (specVehiculo.agarreLluvia + nivelNeumaticos * 0.18 + perksChicha.mudGripBonus * 0.45), 0.4, 1.25);
    }
    const friccion = estado.enHuaico
      ? 0.35
      : limitar(friccionBase * estado.factorFriccionEvento, 0.25, 1.25);
    estado.friccionEfectiva = Number(friccion.toFixed(3));

    const nivelNitro = estado.mejoras['tanque-nitro'] || 0;
    const tasaConsumoNitro = 0.42 * limitar(1 - nivelNitro * 0.2, 0.4, 1);
    const tasaRecargaNitro = 0.22 * (1 + nivelNitro * 0.35);
    const esperaRecargaNitro = Math.max(0.15, 0.45 - nivelNitro * 0.1);

    const quiereTurbo = entrada.turbo && entrada.acelerar > 0 && !entrada.frenoMano;
    if (estado.turboBloqueado && estado.turboEnergia >= 0.22) {
      estado.turboBloqueado = false;
    }
    if (quiereTurbo && !estado.turboBloqueado && estado.turboEnergia > 0.02) {
      estado.turboActivo = true;
      estado.turboEnergia = Math.max(0, estado.turboEnergia - tasaConsumoNitro * paso);
      estado.turboEsperaRecarga = esperaRecargaNitro;
      if (estado.turboEnergia <= 0.01) {
        estado.turboBloqueado = true;
        estado.turboActivo = false;
      }
    } else {
      estado.turboActivo = false;
      if (estado.turboEsperaRecarga > 0) {
        estado.turboEsperaRecarga = Math.max(0, estado.turboEsperaRecarga - paso);
      } else {
        estado.turboEnergia = Math.min(1, estado.turboEnergia + tasaRecargaNitro * paso);
      }
    }

    estado.velocidadAnterior = estado.velocidad;
    estado.frenoMano = entrada.frenoMano;
    estado.frenando =
      entrada.frenoMano ||
      (entrada.acelerar < 0 && estado.velocidad > 0.5) ||
      (entrada.acelerar > 0 && estado.velocidad < -0.5);

    const alturaActualTerreno = infoTerreno && typeof infoTerreno.alturaY === 'number' ? infoTerreno.alturaY : estado.y;
    const pendiente =
      infoTerreno && typeof infoTerreno.pendienteRad === 'number'
        ? limitar(infoTerreno.pendienteRad, -0.4, 0.4)
        : paso > 0
          ? limitar((alturaActualTerreno - estado.alturaAnterior) / Math.max(paso * Math.max(1, Math.abs(estado.velocidad)), 0.1), -0.4, 0.4)
          : 0;
    estado.alturaAnterior = alturaActualTerreno;

    const altitudMsnm =
      infoTerreno && typeof infoTerreno.altitudMsnm === 'number'
        ? infoTerreno.altitudMsnm
        : calcularAltitudBioma(infoTerreno && infoTerreno.biomaId ? infoTerreno.biomaId : 'valle-del-condor', alturaActualTerreno, estado.z);
    estado.altitudMsnm = altitudMsnm;
    estadoSoroche.nitroTank = estado.turboEnergia * 100;
    const resSoroche = sistemaSoroche.step(
      estadoSoroche,
      { throttle: Math.max(0, entrada.acelerar), nitro: estado.turboActivo },
      {
        classId: estado.vehiculoId,
        altitudeMeters: altitudMsnm,
        rpm: 900 + Math.min(1, Math.abs(estado.velocidad) / Math.max(1, specVehiculo.velMax)) * 4200,
        tick: estado.tickFisica
      },
      paso
    );
    estado.sorocheActivo = Boolean(resSoroche.sorocheActive);
    estado.factorPotenciaAltitud = resSoroche.powerMultiplier;
    estado.bandaAltitud = resSoroche.band ? resSoroche.band.label : 'Quechua';
    const factorSorocheEfectivo = altitudMsnm > 4000 ? limitar(resSoroche.powerMultiplier, 0.42, 1.35) : 1.0;

    const etapaFrenoMotorActiva =
      entrada.frenoMotorEtapa !== null && entrada.frenoMotorEtapa !== undefined
        ? entrada.frenoMotorEtapa
        : estado.frenoMotorEtapa;
    estado.frenoMotorEtapa = etapaFrenoMotorActiva;
    const marchaActual = entrada.marcha || estimarMarchaPorVelocidad(estado.velocidad, specVehiculo.velMax, estado.vehiculoId === 'el-titan' ? 6 : 5);
    estado.marchaActual = marchaActual;
    const masaTotalKg = (estado.vehiculoId === 'el-titan' ? 5400 : estado.vehiculoId === 'el-toro' ? 2650 : estado.vehiculoId === 'el-condor' ? 1380 : 1750) * specCarga.masa + perksChicha.extraMassKg;
    const pedalFreno = estado.frenando && !entrada.frenoMano ? Math.min(1, Math.abs(entrada.acelerar)) : 0;
    const resFrenos = sistemaFrenos.step(
      estadoFrenos,
      {
        brake: pedalFreno,
        handbrake: entrada.frenoMano,
        throttle: Math.max(0, entrada.acelerar),
        engineBrakeStage: etapaFrenoMotorActiva,
        gear: marchaActual
      },
      {
        classId: estado.vehiculoId,
        speedMs: Math.abs(estado.velocidad),
        massKg: masaTotalKg,
        altitudeMeters: altitudMsnm,
        slopeRad: pendiente,
        wetness: infoTerreno && (infoTerreno.enLluvia || infoTerreno.enCharco) ? 0.75 : 0,
        waterImmersion: infoTerreno && infoTerreno.enCharco ? 0.55 : 0,
        tick: estado.tickFisica
      },
      paso
    );
    estado.temperaturaFrenosC = resFrenos.temperatureC;
    estado.fadeFrenos = resFrenos.fadeFactor;
    estado.frenosFallados = resFrenos.failed;
    estado.brilloFrenos = resFrenos.glowIntensity;
    estado.humoFrenos = resFrenos.smokeIntensity;
    estado.frenoMotorActivo = resFrenos.engineBrakeActive;
    estado.marchaRecomendada = resFrenos.recommendedGear;

    const factorPesoEfectivo =
      estado.tipoCarga === 'ultra-pesada'
        ? limitar(specCarga.penalizacionAceleracion + (specVehiculo.resistenciaPeso - 1) * 0.28, 0.65, 1.0)
        : specCarga.penalizacionAceleracion;
    const penalizacionCuesta = estado.tipoCarga === 'ultra-pesada' && pendiente > 0.02 ? limitar(1 - pendiente * (1.2 / specVehiculo.resistenciaPeso), 0.55, 1) : 1;

    const velMaxBase =
      specVehiculo.velMax *
      (estado.tipoCarga === 'ultra-pesada' ? limitar(0.88 + (specVehiculo.resistenciaPeso - 1) * 0.12, 0.85, 1) : 1) *
      (altitudMsnm > 4000 ? limitar(0.74 + factorSorocheEfectivo * 0.26, 0.72, 1.12) : 1) *
      estado.factorVelocidadEvento;
    const velMaxActual = (estado.turboActivo ? specVehiculo.velTurbo * estado.factorVelocidadEvento : velMaxBase);
    const accelActual =
      (estado.turboActivo ? specVehiculo.aceleracionTurbo : specVehiculo.aceleracion) *
      factorPesoEfectivo *
      penalizacionCuesta *
      factorSorocheEfectivo *
      limitar(perksChicha.powerFactor, 1, 1.45);
    const factorAgarre = 0.48 + friccion * 0.52;
    const eficaciaFrenoTermico = limitar(1 - estado.fadeFrenos * 0.85, 0.12, 1);

    if (entrada.frenoMano) {
      const signo = Math.sign(estado.velocidad);
      const magnitud = Math.max(0, Math.abs(estado.velocidad) - FRENO_MANO * factorAgarre * eficaciaFrenoTermico * paso);
      estado.velocidad = signo * magnitud;
    } else if (entrada.acelerar !== 0) {
      const fuerza = estado.frenando ? FRENO_SERVICIO * factorAgarre * eficaciaFrenoTermico : accelActual * factorAgarre;
      const objetivo = estado.velocidad + entrada.acelerar * fuerza * paso;
      estado.velocidad = limitar(objetivo, VELOCIDAD_MAX_REVERSA, velMaxActual);
    } else {
      const decelFrenoMotor = resFrenos.engineBrakeActive ? resFrenos.engineBrakeForceN / Math.max(500, masaTotalKg) : 0;
      const arrastre = FRENO_MOTOR * (0.55 + friccion * 0.45);
      const signo = Math.sign(estado.velocidad);
      let nuevaMag = Math.abs(estado.velocidad) * Math.exp(-arrastre * paso);
      if (decelFrenoMotor > 0 && etapaFrenoMotorActiva > 0) {
        nuevaMag = Math.max(0, nuevaMag - decelFrenoMotor * paso);
      }
      estado.velocidad = nuevaMag < 0.08 ? 0 : signo * nuevaMag;
    }

    if (!estado.turboActivo && estado.velocidad > velMaxBase) {
      estado.velocidad = Math.max(velMaxBase, estado.velocidad - 11 * paso);
    }

    const factorGiro = Math.min(1, Math.abs(estado.velocidad) / 2.0);
    const bonusDerrape = entrada.frenoMano && Math.abs(estado.velocidad) > 4 ? 1.28 : 1.0;
    const factorGiroSuperficie = (0.62 + friccion * 0.38) * (estado.enAquaplaning ? 0.62 : 1.0);
    const velocidadAngular =
      Math.abs(estado.velocidad) > 0.1
        ? entrada.girar * specVehiculo.giro * bonusDerrape * factorGiroSuperficie * factorGiro * Math.sign(estado.velocidad)
        : 0;
    estado.yaw += velocidadAngular * paso;

    if (estado.enAquaplaning) {
      estado.velocidad *= Math.exp(-0.55 * paso);
    }

    const empujeHuaicoZona =
      infoTerreno && typeof infoTerreno.empujeLateralHuaico === 'number' ? infoTerreno.empujeLateralHuaico : 0;
    const empujeAquaplaning = estado.enAquaplaning
      ? Math.sin(estado.reboteFase * 1.9 + estado.z * 0.35) * 1.85
      : 0;
    const fuerzaLateralTotal = estado.fuerzaLateralEvento + empujeHuaicoZona + empujeAquaplaning;

    const resDerrape = calcularDerrapeSlipAngle({
      dt: paso,
      velocidad: estado.velocidad,
      velocidadLateral: estado.velocidadLateral,
      velocidadAngular,
      girar: entrada.girar,
      friccion,
      frenoMano: entrada.frenoMano,
      inerciaLateral: specVehiculo.inerciaLateral,
      vientoLateral: infoTerreno && typeof infoTerreno.vientoLateral === 'number' ? infoTerreno.vientoLateral : 0,
      resistenciaViento: Math.max(0.8, specVehiculo.resistenciaPeso || 1),
      fuerzaLateralExterna: fuerzaLateralTotal
    });
    estado.velocidadLateral = resDerrape.velocidadLateral;
    estado.slipAngleRad = resDerrape.slipAngleRad;
    estado.slipAngleDeg = resDerrape.slipAngleDeg;
    estado.intensidadDerrape = resDerrape.intensidadDerrape;
    estado.derrapando = resDerrape.derrapando;

    if (estado.humoFrenos > 0.25 && Math.abs(estado.velocidad) > 1.5) {
      tiempoHumoFrenos += paso;
      if (tiempoHumoFrenos >= 0.09) {
        tiempoHumoFrenos = 0;
        const posFreno = localAMundo(0, 0.36, 1.25);
        emitirParticula({
          x: posFreno.x,
          y: posFreno.y,
          z: posFreno.z,
          vx: (Math.random() - 0.5) * 0.9,
          vy: 0.95 + Math.random() * 0.65,
          vz: (Math.random() - 0.5) * 0.9,
          color: estado.brilloFrenos > 0.4 ? 0xf97316 : 0xcbd5e1,
          escalaInicial: 0.22,
          escalaFinal: 0.72,
          vidaMax: 0.45
        });
      }
    }
    tuneoChicha.update(paso, estado.velocidad, estado.anguloDireccion);
    tuneoChicha.applyToMesh(carroceriaGrupo, THREE);

    const sinY = Math.sin(estado.yaw);
    const cosY = Math.cos(estado.yaw);
    estado.x += (-sinY * estado.velocidad + cosY * estado.velocidadLateral) * paso;
    estado.z += (-cosY * estado.velocidad - sinY * estado.velocidadLateral) * paso;

    const terrenoPost = obtenerInfoTerrenoOpcional ? obtenerInfoTerrenoOpcional(estado.x, estado.z) : infoTerreno;
    const terrenoFirme = terrenoPost || infoTerreno;
    if (terrenoFirme) {
      const alturaSuelo = typeof terrenoFirme.alturaY === 'number' ? terrenoFirme.alturaY : 0;
      const pendObj = typeof terrenoFirme.pendienteRad === 'number' ? limitar(terrenoFirme.pendienteRad, -0.32, 0.32) : 0;
      estado.pitchTerreno += (pendObj - (estado.pitchTerreno || 0)) * (1 - Math.exp(-10 * paso));
      if (terrenoFirme.enBache && Math.abs(estado.velocidad) > 4) {
        estado.heaveVel -= 0.18;
        aplicarSacudidaImpacto(0.16);
      }
      const estabaEnAire = !estado.enSuelo;
      if (estado.y > alturaSuelo + 0.06 || estado.velY > 0.2) {
        estado.velY -= GRAVEDAD * paso;
        estado.y += estado.velY * paso;
        if (estado.y <= alturaSuelo) {
          const velocidadCaida = Math.abs(estado.velY);
          estado.y = alturaSuelo;
          estado.velY = 0;
          estado.enSuelo = true;
          if (estabaEnAire && velocidadCaida > 2.6) {
            estado.heaveVel -= Math.min(4.2, velocidadCaida * 0.35);
            aplicarSacudidaImpacto(Math.min(0.55, velocidadCaida * 0.06));
            emitirEstallidoParticulas(estado.x, estado.y + 0.15, estado.z, 0xd6cfc2, 8, 2.8);
          }
        } else {
          estado.enSuelo = false;
        }
      } else {
        const deltaAltura = alturaSuelo - estado.y;
        estado.y = alturaSuelo;
        estado.enSuelo = true;
        if (infoTerreno.enRampa && deltaAltura > 0.02 && Math.abs(estado.velocidad) > 8) {
          const bonusSalto = specVehiculo.recorridoSuspension * (estado.tipoCarga === 'ultra-pesada' ? 0.88 : 1.0);
          estado.velY = Math.min(11.5, (deltaAltura / Math.max(paso, 0.008)) * 0.85 * bonusSalto);
        } else {
          estado.velY = 0;
        }
      }

      const cxLim = infoTerreno && typeof infoTerreno.centroCarreteraX === 'number' ? infoTerreno.centroCarreteraX : 0;
      if (estado.x < cxLim - 58) {
        estado.x = cxLim - 58;
        estado.velocidad *= 0.5;
      } else if (estado.x > cxLim + 58) {
        estado.x = cxLim + 58;
        estado.velocidad *= 0.5;
      }
    } else {
      estado.y = 0;
      estado.velY = 0;
      estado.enSuelo = true;
      const limiteX = estaEnPuente(estado.z) ? 4.2 : 14;
      if (estado.x < -limiteX) {
        estado.x = -limiteX;
        estado.velocidad *= 0.6;
      } else if (estado.x > limiteX) {
        estado.x = limiteX;
        estado.velocidad *= 0.6;
      }
    }

    const zMinEfectivo =
      infoTerreno && infoTerreno.modoInfinito
        ? -Infinity
        : infoTerreno && typeof infoTerreno.limiteZMin === 'number'
          ? infoTerreno.limiteZMin
          : zMin;
    if (estado.z < zMinEfectivo) {
      estado.z = zMinEfectivo;
      estado.velocidad = 0;
      estado.velocidadLateral = 0;
    } else if (estado.z > zMax) {
      estado.z = zMax;
      estado.velocidad = 0;
      estado.velocidadLateral = 0;
    }

    const suavizadoDir = 1 - Math.exp(-13 * Math.max(paso, 0.001));
    estado.anguloDireccion += (entrada.girar * 0.46 - estado.anguloDireccion) * suavizadoDir;
    for (const pivote of pivotesDelanteros) {
      pivote.rotation.y = estado.anguloDireccion;
    }
    for (const pivote of pivotesDelanterosGLB) {
      pivote.rotation.y = estado.anguloDireccion;
    }
    const radioActual = specVehiculo.radioRueda || RADIO_RUEDA;
    const avanceRueda = (estado.velocidad * paso) / radioActual;
    for (const rueda of ruedas) {
      rueda.rotation.x -= avanceRueda;
    }
    for (const itemRueda of ruedasGLB) {
      itemRueda.nodo.rotation.x += avanceRueda;
    }

    const aceleracionLongitudinal = paso > 0 ? (estado.velocidad - estado.velocidadAnterior) / paso : 0;
    const aceleracionLateral = velocidadAngular * estado.velocidad * 0.45 + estado.velocidadLateral * 1.4;
    const bacheSuperficie =
      infoTerreno && !infoTerreno.enCarretera && !infoTerreno.enPuente
        ? 0.05
        : infoTerreno && infoTerreno.enPuente
          ? 0.028
          : 0.012;
    const sacudidaTerreno =
      Math.min(1, Math.abs(estado.velocidad) / 14) * bacheSuperficie * 12 + estado.sacudidaExterna * 1.4;

    const hundimientoPeso =
      estado.tipoCarga === 'ultra-pesada' && estado.cajasVisibles > 0
        ? specCarga.hundimientoTrasero / specVehiculo.resistenciaPeso
        : 0;
    const pitchObjetivo = limitar(
      aceleracionLongitudinal * 0.0062 + (estado.turboActivo ? 0.055 : 0) + hundimientoPeso,
      -0.16,
      0.22
    );
    const rollObjetivo = limitar(
      -entrada.girar * (estado.velocidad / Math.max(1, specVehiculo.velMax)) * (estado.derrapando ? 0.2 : 0.145) * specVehiculo.inerciaLateral -
        estado.velocidadLateral * 0.016,
      -0.24,
      0.24
    );
    const heaveObjetivo =
      Math.sin(estado.reboteFase * 1.15) * bacheSuperficie * Math.min(1, Math.abs(estado.velocidad) / 10) * specVehiculo.recorridoSuspension -
      hundimientoPeso * 0.72;

    estado.pitchVel += ((pitchObjetivo - estado.pitchSuspension) * 68 - estado.pitchVel * 10.5) * paso;
    estado.pitchSuspension = limitar(estado.pitchSuspension + estado.pitchVel * paso, -0.24, 0.26);

    estado.rollVel += ((rollObjetivo - estado.rollSuspension) * 62 - estado.rollVel * 9.5) * paso;
    estado.rollSuspension = limitar(estado.rollSuspension + estado.rollVel * paso, -0.28, 0.28);

    estado.heaveVel += ((heaveObjetivo - estado.heaveSuspension) * 95 - estado.heaveVel * 11.5) * paso;
    estado.heaveSuspension = limitar(estado.heaveSuspension + estado.heaveVel * paso, -0.22, 0.24);

    const objColganteZ = limitar(
      aceleracionLateral * 0.048 +
        estado.anguloDireccion * Math.min(1, Math.abs(estado.velocidad) / 10) * 0.34 -
        estado.rollSuspension * 0.85,
      -0.64,
      0.64
    );
    const objColganteX = limitar(
      -aceleracionLongitudinal * 0.024 +
        (estado.frenando || estado.frenoMano ? 0.24 : 0) -
        (estado.turboActivo ? 0.16 : 0) -
        estado.pitchSuspension * 0.78,
      -0.58,
      0.62
    );
    cabinaEstado.colganteVelZ += ((objColganteZ - cabinaEstado.colganteAngZ) * 42 - cabinaEstado.colganteVelZ * 5.2) * paso;
    cabinaEstado.colganteAngZ = limitar(cabinaEstado.colganteAngZ + cabinaEstado.colganteVelZ * paso, -0.74, 0.74);
    cabinaEstado.colganteVelX += ((objColganteX - cabinaEstado.colganteAngX) * 46 - cabinaEstado.colganteVelX * 5.6) * paso;
    cabinaEstado.colganteAngX = limitar(cabinaEstado.colganteAngX + cabinaEstado.colganteVelX * paso, -0.68, 0.7);

    const enReversa = estado.velocidad < -0.35;
    const marchaIdx = enReversa ? 0 : limitar(estado.marchaActual || 1, 1, 6);
    const palancaObjX = enReversa ? 0.18 : marchaIdx % 2 === 1 ? -0.15 : 0.15;
    const palancaObjZ = enReversa ? 0.15 : ((Math.ceil(marchaIdx / 2) - 2) * 0.11);
    const suavizadoPalanca = 1 - Math.exp(-12 * paso);
    cabinaEstado.palancaAngX += (palancaObjX - cabinaEstado.palancaAngX) * suavizadoPalanca;
    cabinaEstado.palancaAngZ += (palancaObjZ - cabinaEstado.palancaAngZ) * suavizadoPalanca;
    actualizarEfectoParabrisasCabina(paso, infoTerreno);

    if (estado.tipoCarga === 'explosivo' && estado.cajasVisibles > 0 && typeof estado.tiempoExplosivo === 'number') {
      estado.tiempoExplosivo = Math.max(0, estado.tiempoExplosivo - paso);
      if (estado.tiempoExplosivo <= 0) {
        detonarCargaExplosiva('cuenta-regresiva');
      }
    }

    if (estado.tipoCarga === 'delicada' && estado.cajasVisibles > 0) {
      const fueraAsfalto = Boolean(infoTerreno && !infoTerreno.enCarretera && !infoTerreno.enPuente);
      const nivelRed = estado.mejoras['red-sujecion'] || 0;
      const mitigacion = limitar(1 - nivelRed * 0.18, 0.45, 1) * (specVehiculo.tolvaCerrada ? 0.78 : 1);
      const vibracionInst =
        (Math.abs(aceleracionLateral) * 0.09 +
          Math.abs(aceleracionLongitudinal) * 0.025 +
          sacudidaTerreno * 1.45 +
          (fueraAsfalto && Math.abs(estado.velocidad) > 2.5 ? 1.85 : 0)) *
        mitigacion;
      estado.vibracionCarga = limitar(vibracionInst / 4.2, 0, 1);
      if (vibracionInst > 1.35) {
        estado.integridadDelicada = Math.max(0, estado.integridadDelicada - (vibracionInst - 1.2) * 9.5 * paso);
        if (estado.integridadDelicada <= 0) {
          const origenVidrio = localAMundo(0, 1.35, 1.05);
          emitirEstallidoParticulas(origenVidrio.x, origenVidrio.y, origenVidrio.z, 0xbae6fd, 14, 4.4);
          estado.integridadDelicada = 100;
          if (alRomperCargaDelicada) {
            alRomperCargaDelicada({ posicion: obtenerPosicion() });
          }
        }
      }
    } else {
      estado.vibracionCarga = 0;
    }

    actualizarCajasEnTolvaFisica(paso, aceleracionLongitudinal, aceleracionLateral, sacudidaTerreno);
    emitirParticulasConduccion(paso, entrada.acelerar !== 0, infoTerreno);
    actualizarCajasVolando(paso);
    actualizarParticulas(paso);
    sincronizarTransformacion();

    return obtenerEstado();
  }

  function actualizarCamara(camera, dt) {
    if (!camera || !camera.position) {
      return;
    }
    const paso = Math.max(dt || 0, 0.001);
    const sinY = Math.sin(estado.yaw);
    const cosY = Math.cos(estado.yaw);
    const modo = MODOS_CAMARA[estado.modoCamaraIndice];
    const proporcionVel = Math.min(1, Math.abs(estado.velocidad) / Math.max(1, specVehiculo.velMax));
    const objetivoNitro = estado.turboActivo ? 1 : 0;
    const objetivoSlowMo = estado.slowMoTiempo > 0 || estado.hitStopTiempo > 0 ? 1 : 0;
    const suavizadoCurva = 1 - Math.exp(-5.4 * paso);
    const suavizadoNitro = 1 - Math.exp(-6.2 * paso);

    anticipacionCurva += (estado.anguloDireccion * (0.45 + proporcionVel * 0.85) - anticipacionCurva) * suavizadoCurva;
    nitroCamaraFactor += (objetivoNitro - nitroCamaraFactor) * suavizadoNitro;
    slowMoCamaraFactor += (objetivoSlowMo - slowMoCamaraFactor) * (1 - Math.exp(-8.5 * paso));

    if (modo === 'cabina') {
      const suavizadoSuspCabina = 1 - Math.exp(-9.5 * paso);
      const alturaCabina = ALTURA_CABINA_POR_VEHICULO[estado.vehiculoId] || 1.72;
      cabinaEstado.camPitch += (estado.pitchSuspension * 0.72 - cabinaEstado.camPitch) * suavizadoSuspCabina;
      cabinaEstado.camRoll += (estado.rollSuspension * 0.78 - cabinaEstado.camRoll) * suavizadoSuspCabina;
      cabinaEstado.camHeave += (estado.heaveSuspension * 0.75 - cabinaEstado.camHeave) * suavizadoSuspCabina;
      const swayXObj = limitar(-estado.velocidadLateral * 0.008 - estado.rollSuspension * 0.12, -0.06, 0.06);
      const lagZObj = limitar((estado.frenando || estado.frenoMano ? -0.032 : estado.turboActivo ? 0.036 : 0), -0.04, 0.045);
      cabinaEstado.camSwayX += (swayXObj - cabinaEstado.camSwayX) * suavizadoSuspCabina;
      cabinaEstado.camLagZ += (lagZObj - cabinaEstado.camLagZ) * suavizadoSuspCabina;

      const reboteCabina = Math.sin(estado.reboteFase) * Math.min(1, Math.abs(estado.velocidad) / 14) * 0.018;
      const ox = -0.18 + cabinaEstado.camSwayX;
      const oy = alturaCabina + 0.04 + cabinaEstado.camHeave * 0.6 + reboteCabina;
      const oz = -0.18 + cabinaEstado.camLagZ;
      const cosR = Math.cos(cabinaEstado.camRoll * 0.45);
      const sinR = Math.sin(cabinaEstado.camRoll * 0.45);
      const cosP = Math.cos(cabinaEstado.camPitch * 0.45);
      const sinP = Math.sin(cabinaEstado.camPitch * 0.45);
      const rx1 = ox * cosR - oy * sinR;
      const ry1 = ox * sinR + oy * cosR;
      const ry2 = ry1 * cosP - oz * sinP;
      const rz2 = ry1 * sinP + oz * cosP;

      const mundoX = estado.x + rx1 * cosY + rz2 * sinY;
      const mundoY = estado.y + ry2;
      const mundoZ = estado.z - rx1 * sinY + rz2 * cosY;
      camera.position.set(mundoX, mundoY, mundoZ);
      camaraInicializada = true;

      const temblorCabina = estado.sacudidaImpacto * 0.12 + estado.sacudidaExterna * 0.18 + nitroCamaraFactor * 0.016;
      if (temblorCabina > 0.001) {
        vectorTmp.set(
          Math.sin(estado.reboteFase * 7.3) * temblorCabina,
          Math.cos(estado.reboteFase * 9.1) * temblorCabina * 0.72,
          Math.sin(estado.reboteFase * 5.7) * temblorCabina * 0.48
        );
        camera.position.add(vectorTmp);
      }

      const fovCabinaObj = 70 + proporcionVel * 4 + nitroCamaraFactor * 6 - slowMoCamaraFactor * 5;
      if (typeof camera.fov === 'number' && typeof camera.updateProjectionMatrix === 'function') {
        const nuevoFovCabina = camera.fov + (fovCabinaObj - camera.fov) * (1 - Math.exp(-6.5 * paso));
        if (Math.abs(nuevoFovCabina - camera.fov) > 0.02) {
          camera.fov = nuevoFovCabina;
          camera.updateProjectionMatrix();
        }
      }

      const rollCabinaFinal = limitar(
        cabinaEstado.camRoll * 0.78 -
          anticipacionCurva * 0.028 +
          Math.sin(estado.reboteFase * 6.4) * estado.sacudidaExterna * 0.045,
        -0.24,
        0.24
      );
      inclinacionCamara += (rollCabinaFinal - inclinacionCamara) * (1 - Math.exp(-9.5 * paso));
      if (camera.up && typeof camera.up.set === 'function') {
        camera.up.set(
          -Math.sin(inclinacionCamara) * cosY,
          Math.cos(inclinacionCamara),
          Math.sin(inclinacionCamara) * sinY
        );
      }

      const distMiraCabina = 24;
      const mirarLateralCabina = -anticipacionCurva * 2.9;
      const mirarYCabina = mundoY - 1.05 + Math.sin(cabinaEstado.camPitch) * 14.5;
      miraCamara.set(
        mundoX - sinY * distMiraCabina + cosY * mirarLateralCabina,
        mirarYCabina,
        mundoZ - cosY * distMiraCabina - sinY * mirarLateralCabina
      );
      if (typeof camera.lookAt === 'function') {
        camera.lookAt(miraCamara.x, miraCamara.y, miraCamara.z);
      }
      return;
    }

    let distancia = 10.6 + proporcionVel * 1.45 + nitroCamaraFactor * 1.35 - slowMoCamaraFactor * 1.1;
    let altura = 5.85 + proporcionVel * 0.35 - nitroCamaraFactor * 0.52 - slowMoCamaraFactor * 0.45;
    let desplazamientoLateral = -anticipacionCurva * 1.95;
    let mirarAdelante = 8.4 + proporcionVel * 2.2 + nitroCamaraFactor * 2.6;
    let mirarLateral = -anticipacionCurva * (2.8 + proporcionVel * 2.1);
    let mirarAltura = 1.45 - nitroCamaraFactor * 0.16;
    let fovObjetivo = 60 + proporcionVel * 7 + nitroCamaraFactor * 9 - slowMoCamaraFactor * 8;

    if (modo === 'carga') {
      distancia = 5.6 + proporcionVel * 0.65 + nitroCamaraFactor * 0.5;
      altura = 3.25 - nitroCamaraFactor * 0.2;
      desplazamientoLateral = 0.85 - anticipacionCurva * 0.65;
      mirarAdelante = 3.8 + nitroCamaraFactor * 1.2;
      mirarLateral = -anticipacionCurva * 1.1;
      mirarAltura = 1.45;
      fovObjetivo = 66 + nitroCamaraFactor * 6;
    } else if (modo === 'panoramica') {
      distancia = 16.2 + proporcionVel * 1.8 + nitroCamaraFactor * 1.1;
      altura = 11.2 - nitroCamaraFactor * 0.35;
      desplazamientoLateral = -anticipacionCurva * 1.1;
      mirarAdelante = 11.5 + proporcionVel * 1.8;
      mirarLateral = -anticipacionCurva * 1.8;
      mirarAltura = 1.1;
      fovObjetivo = 56 + proporcionVel * 4 + nitroCamaraFactor * 4;
    }

    objetivoCamara.set(
      estado.x + sinY * distancia + cosY * desplazamientoLateral,
      estado.y + altura,
      estado.z + cosY * distancia - sinY * desplazamientoLateral
    );

    if (!camaraInicializada) {
      camera.position.copy(objetivoCamara);
      camaraInicializada = true;
    } else {
      const suavizado = 1 - Math.exp(-(7.8 + nitroCamaraFactor * 2.2) * paso);
      camera.position.lerp(objetivoCamara, suavizado);
    }

    const temblor = estado.sacudidaImpacto * 0.34 + estado.sacudidaExterna * 0.58 + nitroCamaraFactor * 0.04;
    if (temblor > 0.002) {
      vectorTmp.set(
        Math.sin(estado.reboteFase * 7.3) * temblor,
        Math.cos(estado.reboteFase * 9.1) * temblor * 0.78,
        Math.sin(estado.reboteFase * 5.7) * temblor * 0.56
      );
      camera.position.add(vectorTmp);
    }

    if (typeof camera.fov === 'number' && typeof camera.updateProjectionMatrix === 'function') {
      const nuevoFov = camera.fov + (fovObjetivo - camera.fov) * (1 - Math.exp(-5.8 * paso));
      if (Math.abs(nuevoFov - camera.fov) > 0.02) {
        camera.fov = nuevoFov;
        camera.updateProjectionMatrix();
      }
    }

    const objetivoInclinacion = limitar(
      -anticipacionCurva * (0.048 + nitroCamaraFactor * 0.052) -
        estado.rollSuspension * 0.09 +
        Math.sin(estado.reboteFase * 2.2) * nitroCamaraFactor * 0.012 +
        Math.sin(estado.reboteFase * 6.4) * estado.sacudidaExterna * 0.055,
      -0.14,
      0.14
    );
    inclinacionCamara += (objetivoInclinacion - inclinacionCamara) * (1 - Math.exp(-7.2 * paso));
    if (camera.up && typeof camera.up.set === 'function') {
      camera.up.set(Math.sin(inclinacionCamara), Math.cos(inclinacionCamara), 0);
    }

    miraCamara.set(
      estado.x - sinY * mirarAdelante + cosY * mirarLateral,
      estado.y + mirarAltura,
      estado.z - cosY * mirarAdelante - sinY * mirarLateral
    );
    if (typeof camera.lookAt === 'function') {
      camera.lookAt(miraCamara.x, miraCamara.y, miraCamara.z);
    }
  }

  function emitirChispasRoce(punto, normal) {
    const origen = punto || localAMundo(0, 0.85, -1.2);
    const nx = normal && typeof normal.x === 'number' ? normal.x : 0;
    const nz = normal && typeof normal.z === 'number' ? normal.z : 1;
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const vel = 2.6 + Math.random() * 3.4;
      emitirParticula({
        x: origen.x,
        y: origen.y + 0.1,
        z: origen.z,
        vx: Math.cos(ang) * vel + nx * 2.2,
        vy: 2.2 + Math.random() * 2.6,
        vz: Math.sin(ang) * vel + nz * 2.2,
        vida: 0.34 + Math.random() * 0.2,
        escalaInicial: 0.32,
        escalaFinal: 0.08,
        gravedad: 12.5,
        color: i % 2 === 0 ? 0xfde047 : 0xf97316,
        opacidad: 0.96
      });
    }
  }

  function aplicarSacudidaImpacto(intensidad = 0.9, opcionesImpacto = {}) {
    estado.sacudidaImpacto = Math.max(estado.sacudidaImpacto, intensidad);
    estado.heaveVel -= intensidad * 1.9;
    estado.rollVel += (Math.random() > 0.5 ? 1 : -1) * intensidad * 1.4;
    const nivelRed = estado.mejoras['red-sujecion'] || 0;
    const factorRed = limitar(1 - nivelRed * 0.25, 0.25, 1);
    for (const caja of cajasTolva) {
      if (caja.mesh.visible) {
        caja.vy += 2.6 * intensidad * factorRed;
        caja.vx += (Math.random() - 0.5) * 1.8 * intensidad * factorRed;
      }
    }
    if (
      estado.tipoCarga === 'explosivo' &&
      estado.cajasVisibles > 0 &&
      !opcionesImpacto.ignorarDetonacion &&
      intensidad >= (specCarga.umbralGolpe || 0.72)
    ) {
      detonarCargaExplosiva('impacto-fuerte');
    } else if (estado.tipoCarga === 'delicada' && estado.cajasVisibles > 0 && !opcionesImpacto.ignorarDetonacion) {
      estado.integridadDelicada = Math.max(0, estado.integridadDelicada - intensidad * 28 * factorRed);
      if (estado.integridadDelicada <= 0) {
        const origenVidrio = localAMundo(0, 1.35, 1.05);
        emitirEstallidoParticulas(origenVidrio.x, origenVidrio.y, origenVidrio.z, 0xbae6fd, 14, 4.4);
        estado.integridadDelicada = 100;
        if (alRomperCargaDelicada) {
          alRomperCargaDelicada({ posicion: obtenerPosicion(), motivo: 'impacto' });
        }
      }
    }
  }

  function activarParpadeoInvulnerabilidad(duracion = 1.6) {
    estado.invulnerableTiempo = Math.max(estado.invulnerableTiempo, duracion);
  }

  function guardarPuntoSeguro() {
    puntoSeguro = { x: estado.x, y: Math.max(0, estado.y), z: estado.z, yaw: estado.yaw };
  }

  function volverPuntoSeguro() {
    estado.x = puntoSeguro.x;
    estado.y = typeof puntoSeguro.y === 'number' ? puntoSeguro.y : 0;
    estado.z = puntoSeguro.z;
    estado.yaw = puntoSeguro.yaw;
    estado.velocidad = 0;
    estado.velocidadAnterior = 0;
    estado.velocidadLateral = 0;
    estado.velY = 0;
    estado.enSuelo = true;
    estado.pitchSuspension = 0;
    estado.pitchVel = 0;
    estado.rollSuspension = 0;
    estado.rollVel = 0;
    estado.heaveSuspension = 0;
    estado.heaveVel = 0;
    estado.turboActivo = false;
    estado.derrapando = false;
    estado.esperarSoltarTeclas = algunaTecla('w', 'a', 's', 'd', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright');
    aplicarSacudidaImpacto(0.95, { ignorarDetonacion: true });
    activarParpadeoInvulnerabilidad(1.3);
    emitirEstallidoParticulas(estado.x, estado.y + 0.8, estado.z, 0xf97316, 10, 3.4);
    sincronizarTransformacion();
  }

  function resetToSafePoint(pos, rotY) {
    if (pos && typeof pos.x === 'number' && typeof pos.z === 'number') {
      const yawDestino =
        typeof rotY === 'number'
          ? rotY
          : typeof pos.yaw === 'number'
            ? pos.yaw
            : 0;
      puntoSeguro = {
        x: pos.x,
        y: typeof pos.y === 'number' ? pos.y : 0,
        z: pos.z,
        yaw: yawDestino
      };
    }
    volverPuntoSeguro();
  }

  function reiniciar(posicionPersonalizada = null) {
    const origen =
      posicionPersonalizada && typeof posicionPersonalizada === 'object'
        ? {
            x: typeof posicionPersonalizada.x === 'number' ? posicionPersonalizada.x : posicionBase.x,
            y: typeof posicionPersonalizada.y === 'number' ? posicionPersonalizada.y : posicionBase.y,
            z: typeof posicionPersonalizada.z === 'number' ? posicionPersonalizada.z : posicionBase.z,
            yaw: typeof posicionPersonalizada.yaw === 'number' ? posicionPersonalizada.yaw : posicionBase.yaw
          }
        : posicionBase;
    estado.x = origen.x;
    estado.y = origen.y;
    estado.z = origen.z;
    estado.yaw = origen.yaw;
    estado.velocidad = 0;
    estado.velocidadAnterior = 0;
    estado.velocidadLateral = 0;
    estado.velY = 0;
    estado.enSuelo = true;
    estado.anguloDireccion = 0;
    estado.pitchSuspension = 0;
    estado.pitchVel = 0;
    estado.rollSuspension = 0;
    estado.rollVel = 0;
    estado.heaveSuspension = 0;
    estado.heaveVel = 0;
    estado.reboteFase = 0;
    estado.sacudidaImpacto = 0;
    estado.esperarSoltarTeclas = false;
    estado.frenando = false;
    estado.frenoMano = false;
    estado.derrapando = false;
    estado.turboActivo = false;
    estado.turboEnergia = 1;
    estado.turboEsperaRecarga = 0;
    estado.turboBloqueado = false;
    estado.bocinaTiempo = 0;
    estado.invulnerableTiempo = 0;
    estado.cajasVisibles = RANURAS_CAJAS.length;
    estado.integridadDelicada = 100;
    estado.vibracionCarga = 0;
    estado.tiempoExplosivo = specCarga.tiempoDetonacion;
    estado.detonacionCooldown = 0;
    estado.slowMoTiempo = 0;
    estado.slowMoEscala = 1;
    estado.hitStopTiempo = 0;
    estado.alturaAnterior = 0;
    estado.slipAngleRad = 0;
    estado.slipAngleDeg = 0;
    estado.intensidadDerrape = 0;
    estado.frenoMotorEtapa = ETAPAS_FRENO_MOTOR.OFF;
    estado.frenoMotorActivo = false;
    estado.sacudidaExterna = 0;
    estado.fuerzaLateralEvento = 0;
    estado.factorFriccionEvento = 1;
    estado.factorVelocidadEvento = 1;
    estado.tipoEventoExterno = null;
    estado.enHuaico = false;
    estado.enAquaplaning = false;
    estado.friccionEfectiva = 1;
    estadoFrenos = sistemaFrenos.createState({ classId: estado.vehiculoId, engineBrakeStage: ETAPAS_FRENO_MOTOR.OFF });
    estadoSoroche = sistemaSoroche.createState({ nitroInstalled: true, nitroTank: 100 });
    estado.temperaturaFrenosC = estadoFrenos.temperatureC;
    estado.fadeFrenos = 0;
    estado.frenosFallados = false;
    estado.brilloFrenos = 0;
    estado.humoFrenos = 0;
    estado.sorocheActivo = false;
    estado.factorPotenciaAltitud = 1;
    tiempoHumoFrenos = 0;
    camaraInicializada = false;
    anticipacionCurva = 0;
    nitroCamaraFactor = 0;
    inclinacionCamara = 0;
    slowMoCamaraFactor = 0;
    cabinaEstado.anguloVolanteRad = 0;
    cabinaEstado.palancaAngX = 0;
    cabinaEstado.palancaAngZ = 0;
    cabinaEstado.colganteAngX = 0;
    cabinaEstado.colganteVelX = 0;
    cabinaEstado.colganteAngZ = 0;
    cabinaEstado.colganteVelZ = 0;
    cabinaEstado.camPitch = 0;
    cabinaEstado.camRoll = 0;
    cabinaEstado.camHeave = 0;
    cabinaEstado.camSwayX = 0;
    cabinaEstado.camLagZ = 0;
    cabinaEstado.tipoEfectoParabrisas = 'ninguno';
    cabinaEstado.intensidadEfectoParabrisas = 0;
    cabinaEstado.particulasParabrisasActivas = 0;
    for (const p of cabinaParticulasParabrisas) {
      p.mesh.visible = false;
    }
    sincronizarVisibilidadCamara();
    puntoSeguro = { ...origen };
    teclas.clear();
    codigosTeclas.clear();
    limpiarEfectosDinamicos();
    for (const pivote of pivotesDelanteros) {
      pivote.rotation.y = 0;
    }
    for (const pivote of pivotesDelanterosGLB) {
      pivote.rotation.y = 0;
    }
    for (const caja of cajasTolva) {
      caja.ox = 0;
      caja.oy = 0;
      caja.oz = 0;
      caja.vx = 0;
      caja.vy = 0;
      caja.vz = 0;
      caja.rx = 0;
      caja.rz = 0;
      caja.vrx = 0;
      caja.vrz = 0;
      caja.mesh.visible = true;
      caja.mesh.position.set(caja.baseX, caja.baseY, caja.baseZ);
      caja.mesh.rotation.set(0, 0, 0);
    }
    sincronizarTransformacion();
  }

  function obtenerCaja(margen = 0) {
    return calcularCajaVehiculo(estado.x, estado.z, estado.yaw, margen, estado.y);
  }

  function obtenerHitbox(margen = 0) {
    return calcularHitboxVehiculo(estado.x, estado.y, estado.z, estado.yaw, margen);
  }

  function obtenerPosicion() {
    return { x: estado.x, y: estado.y, z: estado.z };
  }

  function obtenerVelocidad() {
    return estado.velocidad;
  }

  function estaDetenido() {
    return Math.abs(estado.velocidad) < UMBRAL_DETENIDO && Math.abs(estado.velocidadLateral) < UMBRAL_DETENIDO;
  }

  function obtenerEstado() {
    return {
      x: estado.x,
      y: estado.y,
      z: estado.z,
      yaw: estado.yaw,
      velocidad: estado.velocidad,
      velocidadKmh: Math.round(Math.abs(estado.velocidad) * 3.6),
      velocidadLateral: estado.velocidadLateral,
      enSuelo: estado.enSuelo,
      detenido: estaDetenido(),
      frenando: estado.frenando,
      frenoMano: estado.frenoMano,
      derrapando: estado.derrapando,
      slipAngleRad: estado.slipAngleRad,
      slipAngleDeg: estado.slipAngleDeg,
      intensidadDerrape: estado.intensidadDerrape,
      temperaturaFrenosC: Number(estado.temperaturaFrenosC.toFixed(1)),
      fadeFrenos: Number(estado.fadeFrenos.toFixed(3)),
      frenosFallados: estado.frenosFallados,
      brilloFrenos: Number(estado.brilloFrenos.toFixed(3)),
      humoFrenos: Number(estado.humoFrenos.toFixed(3)),
      frenoMotorActivo: estado.frenoMotorActivo,
      frenoMotorEtapa: estado.frenoMotorEtapa,
      marchaActual: estado.marchaActual,
      marchaRecomendada: estado.marchaRecomendada,
      altitudMsnm: estado.altitudMsnm,
      sorocheActivo: estado.sorocheActivo,
      factorPotenciaAltitud: Number(estado.factorPotenciaAltitud.toFixed(3)),
      bandaAltitud: estado.bandaAltitud,
      sacudidaExterna: Number(estado.sacudidaExterna.toFixed(3)),
      tipoEventoExterno: estado.tipoEventoExterno,
      enHuaico: estado.enHuaico,
      enAquaplaning: estado.enAquaplaning,
      friccionEfectiva: estado.friccionEfectiva,
      fraseChicha: tuneoChicha.state.phrase,
      santitoId: tuneoChicha.state.santitoId,
      tuneoChicha: tuneoChicha.getSnapshot(),
      turboActivo: estado.turboActivo,
      turboEnergia: Number(estado.turboEnergia.toFixed(3)),
      turboPorcentaje: Math.round(estado.turboEnergia * 100),
      bocinaActiva: estado.bocinaTiempo > 0,
      modoCamara: MODOS_CAMARA[estado.modoCamaraIndice],
      enCabina: MODOS_CAMARA[estado.modoCamaraIndice] === 'cabina',
      cabinaPrimeraPersona: obtenerEstadoCabinaPrimeraPersona(),
      pitchSuspension: estado.pitchSuspension,
      rollSuspension: estado.rollSuspension,
      anguloDireccion: estado.anguloDireccion,
      cajasVisibles: estado.cajasVisibles,
      invulnerable: estado.invulnerableTiempo > 0,
      vehiculoId: estado.vehiculoId,
      vehiculoNombre: specVehiculo.nombre,
      pinturaId: estado.pinturaId,
      sombreroId: estado.sombreroId,
      tipoCarga: estado.tipoCarga,
      integridadDelicada: Math.round(estado.integridadDelicada * 10) / 10,
      vibracionCarga: Number(estado.vibracionCarga.toFixed(3)),
      tiempoExplosivo: typeof estado.tiempoExplosivo === 'number' ? Math.round(estado.tiempoExplosivo * 100) / 100 : null,
      radioOndaBocina: estado.radioOndaBocina,
      escudoParachoquesRestante: estado.escudoParachoquesRestante,
      slowMoActivo: estado.slowMoTiempo > 0,
      enHitStop: estado.hitStopTiempo > 0,
      mejoras: { ...estado.mejoras },
      puntoSeguro: { ...puntoSeguro }
    };
  }

  function establecerPoseExterna(pose = {}) {
    if (!pose || typeof pose !== 'object') {
      return obtenerEstado();
    }
    if (typeof pose.x === 'number' && Number.isFinite(pose.x)) {
      estado.x = pose.x;
    }
    if (typeof pose.y === 'number' && Number.isFinite(pose.y)) {
      estado.y = pose.y;
    }
    if (typeof pose.z === 'number' && Number.isFinite(pose.z)) {
      estado.z = pose.z;
    }
    if (typeof pose.yaw === 'number' && Number.isFinite(pose.yaw)) {
      estado.yaw = pose.yaw;
    }
    if (typeof pose.velocidad === 'number' && Number.isFinite(pose.velocidad)) {
      estado.velocidad = pose.velocidad;
    }
    if (typeof pose.cajasVisibles === 'number' && Number.isFinite(pose.cajasVisibles)) {
      actualizarCarga(pose.cajasVisibles, { silencioso: true });
    }
    if (typeof pose.vehiculoId === 'string' && pose.vehiculoId !== estado.vehiculoId && FLOTA_VEHICULOS[pose.vehiculoId]) {
      construirModeloVehiculo(pose.vehiculoId);
    }
    if (typeof pose.pinturaId === 'string' && pose.pinturaId !== estado.pinturaId && PALETAS_PINTURA_VEHICULO[pose.pinturaId]) {
      establecerPintura(pose.pinturaId);
    }
    estado.reboteFase += 0.14 * (1 + Math.abs(estado.velocidad) * 0.12);
    for (const rueda of ruedas) {
      rueda.rotation.x -= estado.velocidad * 0.04;
    }
    for (const itemRueda of ruedasGLB) {
      itemRueda.nodo.rotation.x += estado.velocidad * 0.04;
    }
    sincronizarTransformacion();
    return obtenerEstado();
  }

  async function cargarModeloRepartidorGLTF(url, opcionesGltf = {}) {
    const res = await normalizadorGltf.cargarModelo(url, {
      alturaObjetivo: 0.72,
      aplicarGoldSrc: true,
      ...opcionesGltf
    });
    if (!res.ok || res.esFallback || !res.raiz) {
      return {
        ok: false,
        usandoFallbackProcedural: true,
        motivo: res.motivoFallback || 'fallback-procedural'
      };
    }
    if (modeloGltfRepartidor && modeloGltfRepartidor.parent === conductorGrupo) {
      conductorGrupo.remove(modeloGltfRepartidor);
    }
    rigRepartidor.raiz.visible = false;
    modeloGltfRepartidor = res.raiz;
    conductorGrupo.add(modeloGltfRepartidor);
    const nuevoControlador = new SkeletonRigController({
      raiz: modeloGltfRepartidor,
      modo: 'conduccion',
      huesos: res.huesos,
      skinnedMeshes: res.skinnedMeshes,
      esqueletos: res.esqueletos,
      animaciones: res.animaciones,
      sockets: pivotSockets
    });
    rigControladorActivo = nuevoControlador;
    const huesoCabezaGltf = nuevoControlador.obtenerHueso('Cabeza') || modeloGltfRepartidor;
    if (sombreroGrupo.parent && typeof sombreroGrupo.parent.remove === 'function') {
      sombreroGrupo.parent.remove(sombreroGrupo);
    }
    huesoCabezaGltf.add(sombreroGrupo);
    pivotSockets.registrarSocket('sombrero', {
      categoria: 'sombrero',
      hueso: 'Cabeza',
      padre: huesoCabezaGltf,
      pivote: sombreroGrupo,
      offsetLocal: { x: 0, y: 0.12, z: 0 }
    });
    const perfilActual = PERFILES_RIG_VEHICULO[estado.vehiculoId] || PERFILES_RIG_VEHICULO['la-chatita'];
    pivotSockets.actualizarLimites('sombrero', {
      minY: perfilActual.sombreroMinY,
      maxY: perfilActual.sombreroMaxY
    });
    pivotSockets.validarYCorregirSocket('sombrero');
    return {
      ok: true,
      usandoFallbackProcedural: false,
      reporteGoldSrc: res.reporteGoldSrc,
      metricasNormalizacion: res.metricasNormalizacion,
      huesos: nuevoControlador.listarHuesos()
    };
  }

  function destruir() {
    tokenModeloVehiculoGLB += 1;
    tokenCabinaPrimeraPersonaGLB += 1;
    desactivarModeloVehiculoGLB();
    desactivarCabinaPrimeraPersonaGLB();
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', alPresionar);
      window.removeEventListener('keyup', alSoltar);
      window.removeEventListener('blur', alPerderFoco);
    }
    if (rigControladorActivo && rigControladorActivo !== rigRepartidor.controlador) {
      rigControladorActivo.destruir();
    }
    if (rigRepartidor && typeof rigRepartidor.destruir === 'function') {
      rigRepartidor.destruir();
    }
    normalizadorGltf.limpiarCache();
    limpiarEfectosDinamicos();
    if (scene && typeof scene.remove === 'function') {
      scene.remove(grupo);
      scene.remove(efectosGrupo);
    }
    for (const recurso of recursosDesechables) {
      if (recurso && typeof recurso.dispose === 'function') {
        recurso.dispose();
      }
    }
    recursosDesechables.length = 0;
    if (instanciaActiva === api) {
      instanciaActiva = null;
    }
  }

  sincronizarTransformacion();

  const api = {
    grupo,
    chassisGroup: carroceriaGrupo,
    carroceriaGrupo,
    actualizar,
    actualizarVehiculo: actualizar,
    actualizarCamara,
    actualizarCarga,
    actualizarCajasEnTolva: actualizarCarga,
    expulsarCajaVisual,
    entregarCajaVisual,
    aplicarSacudidaImpacto,
    emitirChispasRoce,
    activarParpadeoInvulnerabilidad,
    activarBocina,
    cambiarModoCamara,
    cambiarVehiculo,
    establecerPintura,
    establecerSombrero,
    establecerMejoras,
    establecerTipoCarga,
    establecerConfiguracionGaraje,
    establecerEsquemaTeclado,
    obtenerEsquemaTeclado: () => esquemaTeclado,
    establecerPoseExterna,
    aplicarImpulsoExplosivo,
    activarSlowMo,
    activarHitStop,
    obtenerEstadoCargaVehiculo,
    guardarPuntoSeguro,
    volverPuntoSeguro,
    resetToSafePoint,
    reiniciar,
    obtenerCaja,
    obtenerCajaColision: obtenerCaja,
    obtenerHitbox,
    obtenerPosicion,
    obtenerVelocidad,
    estaDetenido,
    obtenerEstado,
    obtenerRigRepartidor: () => rigControladorActivo,
    obtenerPivotSockets: () => pivotSockets,
    cargarModeloRepartidorGLTF,
    cargarModeloVehiculoGLB,
    cargarModeloCabinaPrimeraPersonaGLB,
    esperarModeloVehiculoGLB: () => promesaVehiculoGLB || Promise.resolve(null),
    esperarCabinaPrimeraPersonaGLB: () => promesaCabinaPrimeraPersonaGLB || Promise.resolve(null),
    obtenerEstadoCabinaPrimeraPersona,
    esperarSombreroCabinaGLB: () => promesaSombreroCabinaGLB || Promise.resolve(null),
    obtenerEstadoModeloVehiculoGLB: () => ({
      activo: Boolean(modeloVehiculoGLBActivo),
      vehiculoId: vehiculoGLBIdActual,
      sombreroGLBActivo: Boolean(sombreroCabinaGLBActivo),
      sombreroGLBId: sombreroCabinaGLBId,
      ruedas: ruedasGLB.map((r) => ({
        nombre: r.nombre,
        rotX: r.nodo.rotation.x,
        steerY: r.pivote.rotation.y,
        posY: r.pivote.position.y
      })),
      sockets: Object.keys(socketsVehiculoGLB)
    }),
    acoplarAccesorioConductor: (socketId, objeto3D, opts) => pivotSockets.acoplarObjeto(socketId, objeto3D, opts),
    establecerEtapaFrenoMotor,
    ciclarFrenoMotor,
    enfriarFrenos,
    aplicarSacudidaSismica,
    aplicarEfectosEventoExterno,
    aplicarImpulsoQuimicaCarga,
    configurarTuneoChicha,
    instalarModFrankenstein,
    obtenerTuneoChicha,
    obtenerTelemetriaAndina,
    destruir
  };

  if (registrarComoPrincipal) {
    instanciaActiva = api;
  }
  return api;
}

export function actualizarVehiculo(dt, input = null, infoTerreno = null, cajasRestantes = null) {
  return instanciaActiva ? instanciaActiva.actualizar(dt, input, infoTerreno, cajasRestantes) : null;
}

export function actualizarCamaraVehiculo(camera, dt) {
  if (instanciaActiva) {
    instanciaActiva.actualizarCamara(camera, dt);
  }
}

export function obtenerPosicion() {
  return instanciaActiva ? instanciaActiva.obtenerPosicion() : { x: POSICION_INICIAL.x, y: POSICION_INICIAL.y, z: POSICION_INICIAL.z };
}

export function obtenerVelocidad() {
  return instanciaActiva ? instanciaActiva.obtenerVelocidad() : 0;
}

export function obtenerHitbox(margen = 0) {
  return instanciaActiva
    ? instanciaActiva.obtenerHitbox(margen)
    : calcularHitboxVehiculo(POSICION_INICIAL.x, POSICION_INICIAL.y, POSICION_INICIAL.z, POSICION_INICIAL.yaw, margen);
}

export function resetToSafePoint(pos, rotY) {
  if (instanciaActiva) {
    instanciaActiva.resetToSafePoint(pos, rotY);
  }
}

export function expulsarCajaVisual(direccion) {
  return instanciaActiva ? instanciaActiva.expulsarCajaVisual(direccion) : false;
}

export function entregarCajaVisual(destinoPos) {
  return instanciaActiva ? instanciaActiva.entregarCajaVisual(destinoPos) : false;
}

export function activarParpadeoInvulnerabilidad(duracion = 1.6) {
  if (instanciaActiva) {
    instanciaActiva.activarParpadeoInvulnerabilidad(duracion);
  }
}

export function obtenerEstadoVehiculo() {
  return instanciaActiva ? instanciaActiva.obtenerEstado() : null;
}

export function cambiarModoCamara(modo) {
  return instanciaActiva ? instanciaActiva.cambiarModoCamara(modo) : MODOS_CAMARA[0];
}

export function activarBocina() {
  if (instanciaActiva) {
    instanciaActiva.activarBocina();
  }
}

export function establecerConfiguracionGaraje(garaje) {
  return instanciaActiva ? instanciaActiva.establecerConfiguracionGaraje(garaje) : null;
}

export function cambiarVehiculo(vehiculoId) {
  return instanciaActiva ? instanciaActiva.cambiarVehiculo(vehiculoId) : null;
}

export function establecerTipoCarga(tipoCarga, opciones = {}) {
  return instanciaActiva ? instanciaActiva.establecerTipoCarga(tipoCarga, opciones) : null;
}

export function aplicarImpulsoExplosivo(fuerza = 1.15) {
  if (instanciaActiva) {
    instanciaActiva.aplicarImpulsoExplosivo(fuerza);
  }
}

export function crearRepartidoresIA(scene, opciones = {}) {
  const perfiles = Array.isArray(opciones.perfiles) && opciones.perfiles.length > 0
    ? opciones.perfiles
    : PERFILES_IA_CARRERA;
  const obtenerInfoTerreno = typeof opciones.obtenerInfoTerreno === 'function' ? opciones.obtenerInfoTerreno : null;
  const obtenerObstaculos = typeof opciones.obtenerObstaculos === 'function' ? opciones.obtenerObstaculos : () => [];
  const obtenerPuestos = typeof opciones.obtenerPuestos === 'function' ? opciones.obtenerPuestos : () => [];
  const estaEnPuente = typeof opciones.estaEnPuente === 'function' ? opciones.estaEnPuente : () => false;
  const largoCarretera = opciones.largoCarretera || 320;
  const alEntregarIA = typeof opciones.alEntregarIA === 'function' ? opciones.alEntregarIA : null;

  const competidores = perfiles.map((perfil, indice) => {
    const veh = crearVehiculo(scene, {
      estaEnPuente,
      obtenerInfoTerreno,
      largoCarretera,
      esquemaTeclado: ESQUEMAS_TECLADO.NINGUNO,
      registrarComoPrincipal: false,
      vehiculoInicial: perfil.vehiculoId,
      pinturaInicial: perfil.pinturaId,
      sombreroInicial: perfil.sombreroId,
      posicionInicial: perfil.posicionInicial || { x: (indice - 1) * 2.4, y: 0, z: 4.5 + indice * 1.6, yaw: 0 }
    });
    return {
      id: perfil.id || `ia-${indice + 1}`,
      nombre: perfil.nombre || `Repartidor IA ${indice + 1}`,
      vehiculoId: perfil.vehiculoId || 'el-toro',
      pinturaId: perfil.pinturaId || 'azul-titicaca',
      carrilX: typeof perfil.carrilX === 'number' ? perfil.carrilX : (indice - 1) * 2.4,
      velocidadObjetivoFactor: typeof perfil.velocidadObjetivoFactor === 'number' ? perfil.velocidadObjetivoFactor : 0.85,
      agresividadEsquive: typeof perfil.agresividadEsquive === 'number' ? perfil.agresividadEsquive : 1.0,
      vehiculo: veh,
      puestosEntregados: new Set(),
      cajas: RANURAS_CAJAS.length,
      multas: 0,
      tiempoTranscurrido: 0,
      tiempoLlegada: null,
      sumaVelocidadKmh: 0,
      muestrasVelocidad: 0,
      cooldownChoque: 0,
      cooldownMulta: 0,
      pausaEntrega: 0,
      terminado: false,
      evasionActual: 0
    };
  });

  function calcularDireccionIA(comp, dt, obstaculos, puestos) {
    const est = comp.vehiculo.obtenerEstado();
    const infoTerreno = obtenerInfoTerreno ? obtenerInfoTerreno(est.x, est.z) : null;
    const centroCarretera = infoTerreno && typeof infoTerreno.centroX === 'number' ? infoTerreno.centroX : 0;

    let objetivoPuesto = null;
    let mejorDistancia = Infinity;
    for (const p of puestos) {
      if (!p || comp.puestosEntregados.has(p.id)) {
        continue;
      }
      const px = p.posicion ? p.posicion.x : p.x;
      const pz = p.posicion ? p.posicion.z : p.z;
      if (typeof px !== 'number' || typeof pz !== 'number') {
        continue;
      }
      const d = Math.hypot(px - est.x, pz - est.z);
      if (d < mejorDistancia) {
        mejorDistancia = d;
        objetivoPuesto = { id: p.id, x: px, z: pz, radio: p.radio || 4.8 };
      }
    }

    let evasionObjetivo = 0;
    for (const obs of obstaculos) {
      if (!obs) {
        continue;
      }
      const ox = obs.posicion ? obs.posicion.x : obs.x ?? (obs.caja ? (obs.caja.minX + obs.caja.maxX) * 0.5 : null);
      const oz = obs.posicion ? obs.posicion.z : obs.z ?? (obs.caja ? (obs.caja.minZ + obs.caja.maxZ) * 0.5 : null);
      if (typeof ox !== 'number' || typeof oz !== 'number') {
        continue;
      }
      const dz = oz - est.z;
      const dx = ox - est.x;
      if (dz < 1.5 && dz > -22 && Math.abs(dx) < 3.2) {
        const peso = limitar((22 + dz) / 22, 0.25, 1.2);
        const dirEsquive = dx >= 0 ? -1 : 1;
        evasionObjetivo += dirEsquive * 3.1 * peso * comp.agresividadEsquive;
      }
    }
    evasionObjetivo = limitar(evasionObjetivo, -3.6, 3.6);
    comp.evasionActual += (evasionObjetivo - comp.evasionActual) * Math.min(1, dt * 6);

    let xObjetivo = centroCarretera + comp.carrilX + comp.evasionActual;
    let zObjetivo = est.z - 18;
    let frenoEntrega = false;

    if (objetivoPuesto && est.z - objetivoPuesto.z < 26 && est.z - objetivoPuesto.z > -6) {
      xObjetivo = objetivoPuesto.x;
      zObjetivo = objetivoPuesto.z;
      if (mejorDistancia <= objetivoPuesto.radio + 2.4) {
        frenoEntrega = true;
      }
      if (mejorDistancia <= objetivoPuesto.radio + 1.2 && Math.abs(est.velocidad) < 5.5) {
        comp.puestosEntregados.add(objetivoPuesto.id);
        comp.pausaEntrega = 0.22;
        if (alEntregarIA) {
          alEntregarIA({ id: comp.id, nombre: comp.nombre, puestoId: objetivoPuesto.id, entregas: comp.puestosEntregados.size });
        }
        if (comp.puestosEntregados.size >= Math.max(1, Math.min(3, puestos.length || 3))) {
          comp.terminado = true;
          comp.tiempoLlegada = comp.tiempoTranscurrido;
        }
      }
    } else if (est.z <= -largoCarretera + 22) {
      comp.terminado = true;
      comp.tiempoLlegada = comp.tiempoTranscurrido;
    }

    xObjetivo = limitar(xObjetivo, centroCarretera - 5.5, centroCarretera + 5.5);
    const dxObj = xObjetivo - est.x;
    const dzObj = zObjetivo - est.z;
    const yawDeseado = Math.atan2(-dxObj, -dzObj);
    let diffYaw = yawDeseado - est.yaw;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;

    const girar = limitar(diffYaw * 2.15, -1, 1);
    const spec = FLOTA_VEHICULOS[comp.vehiculoId] || FLOTA_VEHICULOS['la-chatita'];
    const velMeta = spec.velMax * comp.velocidadObjetivoFactor * (Math.abs(girar) > 0.45 ? 0.78 : 1);
    let acelerar = 1;
    if (comp.terminado || comp.pausaEntrega > 0 || frenoEntrega) {
      acelerar = est.velocidad > 1.2 ? -0.6 : 0;
    } else if (est.velocidad > velMeta) {
      acelerar = 0.2;
    }
    const turbo = !frenoEntrega && !comp.terminado && Math.abs(girar) < 0.16 && Math.abs(evasionObjetivo) < 0.4 && est.z < -25 && est.turboEnergia > 0.55;

    return {
      acelerar,
      girar,
      frenoMano: frenoEntrega && est.velocidad > 4,
      turbo
    };
  }

  function actualizar(dt, contexto = {}) {
    const paso = limitar(typeof dt === 'number' ? dt : 0, 0, 0.1);
    const obstaculos = Array.isArray(contexto.obstaculos) ? contexto.obstaculos : obtenerObstaculos();
    const puestos = Array.isArray(contexto.puestos) ? contexto.puestos : obtenerPuestos();

    for (const comp of competidores) {
      if (comp.cooldownChoque > 0) {
        comp.cooldownChoque = Math.max(0, comp.cooldownChoque - paso);
      }
      if (comp.cooldownMulta > 0) {
        comp.cooldownMulta = Math.max(0, comp.cooldownMulta - paso);
      }
      if (comp.pausaEntrega > 0) {
        comp.pausaEntrega = Math.max(0, comp.pausaEntrega - paso);
      }
      if (!comp.terminado) {
        comp.tiempoTranscurrido += paso;
      }

      const input = calcularDireccionIA(comp, paso, obstaculos, puestos);
      const est = comp.vehiculo.actualizar(paso, input, null, comp.cajas);
      comp.sumaVelocidadKmh += est.velocidadKmh;
      comp.muestrasVelocidad += 1;

      if (!comp.terminado && comp.cooldownChoque <= 0) {
        for (const obs of obstaculos) {
          if (!obs) {
            continue;
          }
          const ox = obs.posicion ? obs.posicion.x : obs.x ?? (obs.caja ? (obs.caja.minX + obs.caja.maxX) * 0.5 : null);
          const oz = obs.posicion ? obs.posicion.z : obs.z ?? (obs.caja ? (obs.caja.minZ + obs.caja.maxZ) * 0.5 : null);
          if (typeof ox !== 'number' || typeof oz !== 'number') {
            continue;
          }
          const radioObs = typeof obs.radio === 'number' ? obs.radio : 1.05;
          if (Math.hypot(est.x - ox, est.z - oz) < radioObs + 0.95) {
            comp.cooldownChoque = 1.6;
            comp.cajas = Math.max(1, comp.cajas - 1);
            comp.vehiculo.actualizarCarga(comp.cajas);
            comp.vehiculo.aplicarSacudidaImpacto(0.65, { ignorarDetonacion: true });
            break;
          }
        }
      }

      const info = obtenerInfoTerreno ? obtenerInfoTerreno(est.x, est.z) : null;
      if (info && !info.enCarretera && !info.enPuente && comp.cooldownMulta <= 0) {
        comp.multas += 25;
        comp.cooldownMulta = 3.5;
      }
    }

    return obtenerEstados();
  }

  function reiniciar() {
    for (let i = 0; i < competidores.length; i++) {
      const comp = competidores[i];
      comp.vehiculo.reiniciar();
      comp.puestosEntregados.clear();
      comp.cajas = RANURAS_CAJAS.length;
      comp.vehiculo.actualizarCarga(comp.cajas, { silencioso: true });
      comp.multas = 0;
      comp.tiempoTranscurrido = 0;
      comp.tiempoLlegada = null;
      comp.sumaVelocidadKmh = 0;
      comp.muestrasVelocidad = 0;
      comp.cooldownChoque = 0;
      comp.cooldownMulta = 0;
      comp.pausaEntrega = 0;
      comp.terminado = false;
      comp.evasionActual = 0;
    }
  }

  function establecerVisibilidad(visible) {
    for (const comp of competidores) {
      comp.vehiculo.grupo.visible = Boolean(visible);
    }
  }

  function obtenerEstados() {
    return competidores.map(comp => {
      const est = comp.vehiculo.obtenerEstado();
      const velocidadPromedioKmh =
        comp.muestrasVelocidad > 0 ? Math.round(comp.sumaVelocidadKmh / comp.muestrasVelocidad) : 0;
      return {
        id: comp.id,
        nombre: comp.nombre,
        esIA: true,
        vehiculoId: comp.vehiculoId,
        pinturaId: comp.pinturaId,
        x: est.x,
        y: est.y,
        z: est.z,
        yaw: est.yaw,
        velocidad: est.velocidad,
        velocidadKmh: est.velocidadKmh,
        velocidadPromedioKmh,
        cajas: comp.cajas,
        entregas: comp.puestosEntregados.size,
        multas: comp.multas,
        tiempoSegundos: Math.round((comp.tiempoLlegada ?? comp.tiempoTranscurrido) * 100) / 100,
        terminado: comp.terminado
      };
    });
  }

  function destruir() {
    for (const comp of competidores) {
      comp.vehiculo.destruir();
    }
  }

  return {
    competidores,
    actualizar,
    reiniciar,
    establecerVisibilidad,
    obtenerEstados,
    destruir
  };
}

export function crearVehiculoJugador2(scene, opciones = {}) {
  return crearVehiculo(scene, {
    ...opciones,
    esquemaTeclado: ESQUEMAS_TECLADO.JUGADOR_2,
    registrarComoPrincipal: false,
    vehiculoInicial: opciones.vehiculoInicial || 'el-toro',
    pinturaInicial: opciones.pinturaInicial || 'azul-titicaca',
    sombreroInicial: opciones.sombreroInicial || 'chullo-andino',
    posicionInicial: opciones.posicionInicial || { x: 2.6, y: 0, z: 2, yaw: 0 }
  });
}

export function crearVehiculoRemotoP2P(scene, opciones = {}) {
  const veh = crearVehiculo(scene, {
    ...opciones,
    esquemaTeclado: ESQUEMAS_TECLADO.NINGUNO,
    registrarComoPrincipal: false,
    vehiculoInicial: opciones.vehiculoInicial || 'el-condor',
    pinturaInicial: opciones.pinturaInicial || 'morado-nazca',
    sombreroInicial: opciones.sombreroInicial || 'casco-rally',
    posicionInicial: opciones.posicionInicial || { x: -2.6, y: 0, z: 3, yaw: 0 }
  });
  const objetivo = {
    x: veh.obtenerEstado().x,
    y: veh.obtenerEstado().y,
    z: veh.obtenerEstado().z,
    yaw: veh.obtenerEstado().yaw,
    velocidad: 0,
    cajasVisibles: RANURAS_CAJAS.length,
    vehiculoId: veh.obtenerEstado().vehiculoId,
    pinturaId: veh.obtenerEstado().pinturaId
  };

  function aplicarEstadoRemoto(estadoRed = {}) {
    if (!estadoRed || typeof estadoRed !== 'object') {
      return veh.obtenerEstado();
    }
    if (typeof estadoRed.x === 'number') objetivo.x = estadoRed.x;
    if (typeof estadoRed.y === 'number') objetivo.y = estadoRed.y;
    if (typeof estadoRed.z === 'number') objetivo.z = estadoRed.z;
    if (typeof estadoRed.yaw === 'number') objetivo.yaw = estadoRed.yaw;
    if (typeof estadoRed.velocidad === 'number') objetivo.velocidad = estadoRed.velocidad;
    if (typeof estadoRed.cajas === 'number') objetivo.cajasVisibles = estadoRed.cajas;
    if (typeof estadoRed.cajasVisibles === 'number') objetivo.cajasVisibles = estadoRed.cajasVisibles;
    if (typeof estadoRed.vehiculoId === 'string') objetivo.vehiculoId = estadoRed.vehiculoId;
    if (typeof estadoRed.pinturaId === 'string') objetivo.pinturaId = estadoRed.pinturaId;
    return veh.establecerPoseExterna(objetivo);
  }

  function actualizarInterpolacion(dt = 1 / 60) {
    const paso = limitar(typeof dt === 'number' ? dt : 1 / 60, 0, 0.1);
    const actual = veh.obtenerEstado();
    const factor = 1 - Math.exp(-12 * paso);
    let diffYaw = objetivo.yaw - actual.yaw;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    return veh.establecerPoseExterna({
      x: actual.x + (objetivo.x - actual.x) * factor,
      y: actual.y + (objetivo.y - actual.y) * factor,
      z: actual.z + (objetivo.z - actual.z) * factor,
      yaw: actual.yaw + diffYaw * factor,
      velocidad: objetivo.velocidad,
      cajasVisibles: objetivo.cajasVisibles,
      vehiculoId: objetivo.vehiculoId,
      pinturaId: objetivo.pinturaId
    });
  }

  return {
    ...veh,
    aplicarEstadoRemoto,
    actualizarInterpolacion
  };
}

export function renderizarPantallaDividida(renderizador, escena, camaraJ1, camaraJ2, ancho, alto) {
  if (!renderizador || !escena || !camaraJ1 || !camaraJ2) {
    return false;
  }
  const w = Math.max(2, Math.floor(ancho || 1280));
  const h = Math.max(2, Math.floor(alto || 720));
  const mitad = Math.floor(w * 0.5);
  const aspectoMitad = mitad / h;

  if (typeof camaraJ1.aspect === 'number') {
    camaraJ1.aspect = aspectoMitad;
    if (typeof camaraJ1.updateProjectionMatrix === 'function') {
      camaraJ1.updateProjectionMatrix();
    }
  }
  if (typeof camaraJ2.aspect === 'number') {
    camaraJ2.aspect = (w - mitad) / h;
    if (typeof camaraJ2.updateProjectionMatrix === 'function') {
      camaraJ2.updateProjectionMatrix();
    }
  }

  if (typeof renderizador.setScissorTest === 'function') {
    renderizador.setScissorTest(true);
  }
  if (typeof renderizador.setViewport === 'function') {
    renderizador.setViewport(0, 0, mitad, h);
  }
  if (typeof renderizador.setScissor === 'function') {
    renderizador.setScissor(0, 0, mitad, h);
  }
  renderizador.render(escena, camaraJ1);

  if (typeof renderizador.setViewport === 'function') {
    renderizador.setViewport(mitad, 0, w - mitad, h);
  }
  if (typeof renderizador.setScissor === 'function') {
    renderizador.setScissor(mitad, 0, w - mitad, h);
  }
  renderizador.render(escena, camaraJ2);

  if (typeof renderizador.setScissorTest === 'function') {
    renderizador.setScissorTest(false);
  }
  if (typeof renderizador.setViewport === 'function') {
    renderizador.setViewport(0, 0, w, h);
  }
  return true;
}
