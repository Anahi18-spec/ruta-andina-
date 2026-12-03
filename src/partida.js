import { calcularAltitudBioma } from './fisica_andina.js';
import { catalogoAssets } from './catalogo_assets.js';
import {
  crearBusEventosAndinos,
  CargoChemistry,
  crearBahiaCargaDesdeTipo,
  DynamicEventsEngine,
  TIPOS_EVENTO_ANDINO
} from './quimica_eventos.js';
import {
  RadioCumbreAM,
  ParanormalRadio,
  TuneoChichaVisuals,
  RADIO_STATIONS,
  RADIO_AUDIO_TRACKS,
  RADIO_DIAL_MUSICAL,
  RADIO_DUCKING_ROGELIO,
  CHICHA_BUMPER_PHRASES,
  SANTITOS_RPG_CATALOG,
  FRANKENSTEIN_MODS
} from './radio_chicha.js';

export const CAJAS_INICIALES = 5;
export const ENTREGAS_NECESARIAS = 3;
export const VELOCIDAD_MAXIMA_ENTREGA = 2.2;
export const PUESTOS_VALIDOS = Object.freeze([1, 2, 3]);
export const DINERO_INICIAL = 50;
export const TIEMPO_GRACIA_FUERA_CARRETERA = 2.5;
export const MULTA_MINIMA = 25;
export const MULTA_MAXIMA = 60;
export const MULTA_FUERA_CARRETERA = 25;
export const MULTA_FAUNA_PEATON = 60;
export const ADELANTO_DON_ROGELIO = 50;
export const MULTIPLICADOR_EXPRES_DORADO = 3;
export const ESCALA_SLOW_MO = 0.35;
export const DURACION_SLOW_MO = 0.45;
export const DURACION_HIT_STOP_DEFECTO = 0.075;
export const UMBRAL_ENTREGA_SLOW_MO = 3;
export const UMBRAL_ESQUIVE_CERCANO = 0.65;
export const BONO_TIEMPO_TURNO_INFINITO = 18;
export const PASO_MULTIPLICADOR_TURNO_INFINITO = 0.5;
export const UMBRAL_URGENCIA_MUSICA = 10;
export const FACTOR_TEMPO_URGENCIA = 1.15;
export const MODOS_CARRERA = Object.freeze({
  INDIVIDUAL: 'individual',
  CARRERA_IA: 'carrera-ia',
  PANTALLA_DIVIDIDA: 'pantalla-dividida',
  SALA_P2P: 'sala-p2p'
});
export const PESOS_PODIO_CARRERA = Object.freeze({
  VELOCIDAD: 12,
  PAQUETE_INTACTO: 140,
  ENTREGA: 250,
  PENALIZACION_MULTA: 2
});
export const MAPAS_RUTA = Object.freeze([
  'valle-del-condor',
  'puente-del-abismo',
  'nevado-huascaran',
  'canon-de-los-faroles',
  'ceja-de-selva',
  'dunas-costeras',
  'mina-subterranea',
  'pueblo-en-fiesta',
  'ruta-del-tren',
  'cumbre-volcanica',
  'abra-de-ticlio',
  'espejo-del-titicaca'
]);
export const ESTADOS_PARTIDA = Object.freeze({
  MENU: 'menu',
  JUGANDO: 'jugando',
  VICTORIA: 'victoria',
  DERROTA: 'derrota'
});

export const NIVELES_CASA = Object.freeze([
  Object.freeze({
    nivel: 1,
    nombre: 'Choza de Adobe',
    costo: 0,
    descripcion: 'Choza de adobe con techo de calamina oxidada, fogata humeante y camioneta destartalada.'
  }),
  Object.freeze({
    nivel: 2,
    nombre: 'Casa de Ladrillo',
    costo: 900,
    descripcion: 'Casa de ladrillo tarrajeada, garaje techado de madera y jardín con flores andinas.'
  }),
  Object.freeze({
    nivel: 3,
    nombre: 'Casa Andina 2 Pisos',
    costo: 1900,
    descripcion: 'Casa andina de dos pisos con balcón de madera, taller mecánico iluminado y mascota animada en el patio.'
  }),
  Object.freeze({
    nivel: 4,
    nombre: 'Mansión Andina',
    costo: 3200,
    descripcion: 'Mansión Andina en la cima con mirador panorámico, vitrina de trofeos 3D y tu flota completa estacionada.'
  })
]);

export const CATALOGO_LOGROS = Object.freeze([
  Object.freeze({
    id: 'primer-sueldo',
    titulo: 'Primer Sueldo',
    descripcion: 'Completa tu primera entrega pagada en la cordillera.',
    icono: 'coin'
  }),
  Object.freeze({
    id: 'intocable',
    titulo: 'Intocable',
    descripcion: 'Termina una ruta con 0 choques y las 5 cajas intactas.',
    icono: 'shield'
  }),
  Object.freeze({
    id: 'rey-de-la-bocina',
    titulo: 'Rey de la Bocina',
    descripcion: 'Usa la bocina 20 veces para despejar la vía.',
    icono: 'horn'
  }),
  Object.freeze({
    id: 'bomba-desactivada',
    titulo: 'Bomba Desactivada',
    descripcion: 'Completa una entrega con menos de 5 segundos en el reloj.',
    icono: 'timer'
  }),
  Object.freeze({
    id: 'de-choza-a-mansion',
    titulo: 'De Choza a Mansión',
    descripcion: 'Mejora tu hogar en el Hub 3D hasta el Nivel 4.',
    icono: 'mansion'
  }),
  Object.freeze({
    id: 'as-del-volante',
    titulo: 'As del Volante',
    descripcion: 'Consigue 3 estrellas en 5 recorridos o rutas distintas.',
    icono: 'star'
  }),
  Object.freeze({
    id: 'sobreviviente-infinito',
    titulo: 'Sobreviviente Infinito',
    descripcion: 'Completa 10 entregas seguidas sin perder un turno.',
    icono: 'flame'
  }),
  Object.freeze({
    id: 'campeon-andino',
    titulo: 'Campeón Andino',
    descripcion: 'Completa todas las rutas principales de la cordillera.',
    icono: 'trophy'
  }),
  Object.freeze({
    id: 'paquete-expres',
    titulo: 'Relámpago Dorado',
    descripcion: 'Entrega un Paquete Exprés Dorado (x3) antes de que venza el tiempo.',
    icono: 'bolt'
  }),
  Object.freeze({
    id: 'conductor-ejemplar',
    titulo: 'Conductor Ejemplar',
    descripcion: 'Completa una ruta entera sin recibir ninguna multa de tránsito.',
    icono: 'badge'
  }),
  Object.freeze({
    id: 'inversionista-andino',
    titulo: 'Ladrillo a Ladrillo',
    descripcion: 'Compra tu primera mejora de casa en el Hub 3D.',
    icono: 'home'
  }),
  Object.freeze({
    id: 'magnate-cordillera',
    titulo: 'Magnate de la Cordillera',
    descripcion: 'Acumula S/ 2,000 en ganancias totales durante tu carrera.',
    icono: 'crown'
  })
]);

export const CATALOGO_VEHICULOS = Object.freeze([
  Object.freeze({
    id: 'la-chatita',
    nombre: 'La Chatita',
    tipo: 'Pickup Oxidada',
    costo: 0,
    descripcion: 'Ágil, equilibrada y fiel en cualquier curva de la cordillera.',
    stats: Object.freeze({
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
      ejes: 2
    })
  }),
  Object.freeze({
    id: 'el-toro',
    nombre: 'El Toro',
    tipo: 'Furgoneta Cerrada',
    costo: 1200,
    descripcion: 'Tolva cerrada que reduce caídas laterales de cajas, mayor peso e inercia en curvas.',
    stats: Object.freeze({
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
      ejes: 2
    })
  }),
  Object.freeze({
    id: 'el-condor',
    nombre: 'El Cóndor',
    tipo: 'Buggy Todo-Terreno',
    costo: 2300,
    descripcion: 'Suspensión de recorrido largo, alta velocidad punta y gran respuesta en saltos y atajos.',
    stats: Object.freeze({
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
      ejes: 2
    })
  }),
  Object.freeze({
    id: 'el-titan',
    nombre: 'El Titán',
    tipo: 'Camión 6x6',
    costo: 3900,
    descripcion: 'Tracción total imparable en hielo, barro y cargas ultra-pesadas.',
    stats: Object.freeze({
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
      ejes: 3
    })
  })
]);

export const CATALOGO_MEJORAS = Object.freeze([
  Object.freeze({
    id: 'red-sujecion',
    nombre: 'Red de Sujeción',
    nivelMaximo: 3,
    costos: Object.freeze([180, 420, 820]),
    descripcion: 'Reduce drásticamente el rebote y expulsión de cajas en baches.'
  }),
  Object.freeze({
    id: 'parachoques-reforzado',
    nombre: 'Parachoques Reforzado',
    nivelMaximo: 3,
    costos: Object.freeze([220, 500, 950]),
    descripcion: 'Absorbe impactos por recorrido sin descontar caja ni activar multa de daño.'
  }),
  Object.freeze({
    id: 'neumaticos-todo-clima',
    nombre: 'Neumáticos Todo-Clima',
    nivelMaximo: 3,
    costos: Object.freeze([200, 460, 880]),
    descripcion: 'Mejora el agarre en hielo (Nevado) y lluvia o lodo (Selva).'
  }),
  Object.freeze({
    id: 'tanque-nitro',
    nombre: 'Tanque de Nitro',
    nivelMaximo: 3,
    costos: Object.freeze([210, 480, 900]),
    descripcion: 'Mayor duración y recarga más rápida del turbo con Shift.'
  }),
  Object.freeze({
    id: 'bocina-sonica',
    nombre: 'Bocina Sónica',
    nivelMaximo: 3,
    costos: Object.freeze([160, 380, 740]),
    descripcion: 'Duplica el radio de la onda expansiva (H) para apartar tráfico y animales.'
  })
]);

export const PALETAS_PINTURA = Object.freeze([
  Object.freeze({ id: 'naranja-andino', nombre: 'Naranja Andino', costo: 0, primario: 0xf27f24, secundario: 0xfff3d9, franja: 0xd9383a, hex: '#f27f24' }),
  Object.freeze({ id: 'azul-titicaca', nombre: 'Azul Titicaca', costo: 120, primario: 0x0284c7, secundario: 0xe0f2fe, franja: 0xfbbf24, hex: '#0284c7' }),
  Object.freeze({ id: 'verde-selva', nombre: 'Verde Selva', costo: 150, primario: 0x16a34a, secundario: 0xecfdf5, franja: 0xf59e0b, hex: '#16a34a' }),
  Object.freeze({ id: 'rojo-rocoto', nombre: 'Rojo Rocoto', costo: 180, primario: 0xdc2626, secundario: 0xfef2f2, franja: 0xfacc15, hex: '#dc2626' }),
  Object.freeze({ id: 'morado-nazca', nombre: 'Morado Nazca', costo: 220, primario: 0x7c3aed, secundario: 0xf5f3ff, franja: 0x38bdf8, hex: '#7c3aed' }),
  Object.freeze({ id: 'oro-inca', nombre: 'Oro Inca', costo: 320, primario: 0xeab308, secundario: 0x1e293b, franja: 0xfef08a, hex: '#eab308' })
]);

export const CATALOGO_SOMBREROS = Object.freeze([
  Object.freeze({ id: 'gorra-clasica', nombre: 'Gorra Clásica', costo: 0, descripcion: 'Gorra roja oficial de repartidor andino.' }),
  Object.freeze({ id: 'chullo-andino', nombre: 'Chullo Andino', costo: 140, descripcion: 'Tejido tradicional con orejeras y pompón.' }),
  Object.freeze({ id: 'casco-rally', nombre: 'Casco de Rally', costo: 260, descripcion: 'Casco integral con visor polarizado.' }),
  Object.freeze({ id: 'sombrero-copa', nombre: 'Sombrero de Copa', costo: 420, descripcion: 'Elegancia extrema a 100 km/h.' }),
  Object.freeze({ id: 'corona-dorada', nombre: 'Corona Dorada', costo: 750, descripcion: 'Corona del rey de las entregas en la cordillera.' })
]);

export const TIPOS_CARGA = Object.freeze([
  Object.freeze({
    id: 'estandar',
    nombre: 'Caja Estándar (FRAGILE)',
    etiqueta: 'FRAGILE',
    descripcion: 'Peso equilibrado, rebota con baches y sale volando en choques sin red.',
    masa: 1.0,
    factorPropina: 1.0,
    tiempoDetonacion: null,
    umbralGolpe: null,
    hundimientoTrasero: 0,
    penalizacionAceleracion: 1.0,
    sensibilidadVibracion: 0
  }),
  Object.freeze({
    id: 'explosivo',
    nombre: 'Barril Químico / Explosivo',
    etiqueta: 'EXPLOSIVO',
    descripcion: 'Luz parpadeante y cuenta regresiva; un golpe fuerte o llegar a 0s detona y lanza la camioneta.',
    masa: 1.15,
    factorPropina: 1.55,
    tiempoDetonacion: 28,
    umbralGolpe: 0.72,
    hundimientoTrasero: 0.02,
    penalizacionAceleracion: 0.96,
    sensibilidadVibracion: 0.35
  }),
  Object.freeze({
    id: 'ultra-pesada',
    nombre: 'Carga Ultra-Pesada (Estatua Inca)',
    etiqueta: 'ULTRA-PESADA',
    descripcion: 'Hunde la suspensión trasera, reduce la aceleración cuesta arriba y exige impulso en rampas.',
    masa: 2.35,
    factorPropina: 1.45,
    tiempoDetonacion: null,
    umbralGolpe: null,
    hundimientoTrasero: 0.14,
    penalizacionAceleracion: 0.72,
    sensibilidadVibracion: 0
  }),
  Object.freeze({
    id: 'delicada',
    nombre: 'Carga Delicada (Cristalería VIP)',
    etiqueta: 'DELICADA',
    descripcion: 'Medidor de estabilidad: sacudidas bruscas o salir del asfalto la agrietan reduciendo la propina.',
    masa: 0.85,
    factorPropina: 1.75,
    tiempoDetonacion: null,
    umbralGolpe: null,
    hundimientoTrasero: 0,
    penalizacionAceleracion: 1.0,
    sensibilidadVibracion: 1.0
  })
]);

const CLAVE_RECORDS_STORAGE = 'ruta-andina-records-v1';
const CLAVE_PROGRESO_STORAGE = 'ruta-andina-progreso-v2';
const RADIO_PUESTO_DEFECTO = 4.6;
const PUNTOS_BASE_ENTREGA = 300;
const PUNTOS_POR_CAJA_ENTREGA = 60;
const PUNTOS_VICTORIA_BASE = 500;
const PUNTOS_POR_CAJA_VICTORIA = 150;
const PUNTOS_POR_ESTRELLA = 250;
const PENALIZACION_CHOQUE = 75;
const PAGO_BASE_ENTREGA = 65;
const PROPINA_POR_SEGUNDO = 0.7;
const BONO_SOLES_POR_CAJA = 12;
const BONO_CARGA_PERFECTA = 50;
const COOLDOWN_MULTA_REPETIDA = 2.5;

const TIEMPOS_LIMITE_PUESTOS = Object.freeze({
  'valle-del-condor': Object.freeze({ 1: 42, 2: 52, 3: 58 }),
  'puente-del-abismo': Object.freeze({ 1: 40, 2: 50, 3: 54 }),
  'nevado-huascaran': Object.freeze({ 1: 40, 2: 32, 3: 54 }),
  'canon-de-los-faroles': Object.freeze({ 1: 38, 2: 46, 3: 30 }),
  'ceja-de-selva': Object.freeze({ 1: 42, 2: 50, 3: 54 }),
  'dunas-costeras': Object.freeze({ 1: 40, 2: 48, 3: 52 }),
  'mina-subterranea': Object.freeze({ 1: 38, 2: 46, 3: 50 }),
  'pueblo-en-fiesta': Object.freeze({ 1: 42, 2: 48, 3: 52 }),
  'ruta-del-tren': Object.freeze({ 1: 44, 2: 52, 3: 56 }),
  'cumbre-volcanica': Object.freeze({ 1: 36, 2: 44, 3: 48 }),
  'abra-de-ticlio': Object.freeze({ 1: 42, 2: 50, 3: 56 }),
  'espejo-del-titicaca': Object.freeze({ 1: 44, 2: 52, 3: 58 })
});

const METAS_TIEMPO_MAPA = Object.freeze({
  'valle-del-condor': Object.freeze({ oro: 65, plata: 105 }),
  'puente-del-abismo': Object.freeze({ oro: 72, plata: 112 }),
  'nevado-huascaran': Object.freeze({ oro: 75, plata: 115 }),
  'canon-de-los-faroles': Object.freeze({ oro: 80, plata: 125 }),
  'ceja-de-selva': Object.freeze({ oro: 74, plata: 115 }),
  'dunas-costeras': Object.freeze({ oro: 68, plata: 108 }),
  'mina-subterranea': Object.freeze({ oro: 78, plata: 120 }),
  'pueblo-en-fiesta': Object.freeze({ oro: 70, plata: 110 }),
  'ruta-del-tren': Object.freeze({ oro: 82, plata: 128 }),
  'cumbre-volcanica': Object.freeze({ oro: 85, plata: 132 }),
  'abra-de-ticlio': Object.freeze({ oro: 105, plata: 160 }),
  'espejo-del-titicaca': Object.freeze({ oro: 108, plata: 165 })
});

const MELODIA_ANDINA = Object.freeze([
  440.0, 523.25, 587.33, 659.25,
  587.33, 523.25, 440.0, 392.0,
  440.0, 523.25, 659.25, 783.99,
  659.25, 587.33, 523.25, 440.0
]);

const BAJO_ANDINO = Object.freeze([
  220.0, 0, 261.63, 0,
  196.0, 0, 220.0, 0,
  220.0, 0, 261.63, 0,
  293.66, 0, 220.0, 0
]);

export const TEMAS_MUSICALES_BIOMA = Object.freeze({
  'valle-del-condor': Object.freeze({
    id: 'valle-del-condor',
    nombre: 'Quena y Charango del Valle',
    bpmBase: 118,
    ondaMelodia: 'sine',
    ondaBajo: 'triangle',
    corteHz: 1850,
    melodia: MELODIA_ANDINA,
    bajo: BAJO_ANDINO,
    percusion: Object.freeze([1, 0, 2, 0, 1, 2, 2, 0, 1, 0, 2, 0, 1, 0, 2, 2])
  }),
  'puente-del-abismo': Object.freeze({
    id: 'puente-del-abismo',
    nombre: 'Viento en el Abismo',
    bpmBase: 124,
    ondaMelodia: 'triangle',
    ondaBajo: 'sawtooth',
    corteHz: 1550,
    melodia: Object.freeze([392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 349.23, 392.0, 440.0, 587.33, 659.25, 587.33, 523.25, 440.0, 392.0, 329.63]),
    bajo: Object.freeze([196.0, 0, 196.0, 220.0, 174.61, 0, 196.0, 0, 220.0, 0, 261.63, 0, 196.0, 0, 164.81, 0]),
    percusion: Object.freeze([1, 2, 0, 2, 1, 0, 2, 2, 1, 2, 0, 2, 1, 2, 2, 0])
  }),
  'nevado-huascaran': Object.freeze({
    id: 'nevado-huascaran',
    nombre: 'Cristales del Huascarán',
    bpmBase: 112,
    ondaMelodia: 'sine',
    ondaBajo: 'sine',
    corteHz: 2600,
    melodia: Object.freeze([523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 523.25, 659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33, 523.25]),
    bajo: Object.freeze([261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0, 261.63, 0, 293.66, 0, 246.94, 0, 261.63, 0]),
    percusion: Object.freeze([1, 0, 0, 2, 0, 0, 2, 0, 1, 0, 2, 0, 0, 2, 0, 2])
  }),
  'canon-de-los-faroles': Object.freeze({
    id: 'canon-de-los-faroles',
    nombre: 'Sintetizador Nocturno',
    bpmBase: 128,
    ondaMelodia: 'sawtooth',
    ondaBajo: 'sawtooth',
    corteHz: 1200,
    melodia: Object.freeze([293.66, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66, 261.63, 293.66, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63, 293.66]),
    bajo: Object.freeze([146.83, 146.83, 0, 174.61, 146.83, 0, 130.81, 0, 146.83, 146.83, 0, 196.0, 174.61, 0, 164.81, 0]),
    percusion: Object.freeze([1, 2, 2, 2, 1, 2, 2, 0, 1, 2, 2, 2, 1, 2, 1, 2])
  }),
  'ceja-de-selva': Object.freeze({
    id: 'ceja-de-selva',
    nombre: 'Percusión Amazónica',
    bpmBase: 122,
    ondaMelodia: 'triangle',
    ondaBajo: 'triangle',
    corteHz: 2100,
    melodia: Object.freeze([329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 329.63, 293.66]),
    bajo: Object.freeze([164.81, 0, 196.0, 164.81, 220.0, 0, 196.0, 0, 164.81, 0, 220.0, 196.0, 174.61, 0, 164.81, 0]),
    percusion: Object.freeze([1, 2, 1, 2, 2, 1, 2, 0, 1, 2, 1, 2, 2, 1, 2, 2])
  }),
  'dunas-costeras': Object.freeze({
    id: 'dunas-costeras',
    nombre: 'Brisa Dorada del Pacífico',
    bpmBase: 126,
    ondaMelodia: 'sine',
    ondaBajo: 'triangle',
    corteHz: 2300,
    melodia: Object.freeze([392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.0, 392.0]),
    bajo: Object.freeze([196.0, 0, 246.94, 0, 220.0, 0, 196.0, 0, 246.94, 0, 293.66, 0, 220.0, 0, 196.0, 0]),
    percusion: Object.freeze([1, 0, 2, 2, 1, 0, 2, 0, 1, 0, 2, 2, 1, 2, 2, 0])
  }),
  'mina-subterranea': Object.freeze({
    id: 'mina-subterranea',
    nombre: 'Eco de la Mina',
    bpmBase: 116,
    ondaMelodia: 'triangle',
    ondaBajo: 'sawtooth',
    corteHz: 1100,
    melodia: Object.freeze([261.63, 311.13, 392.0, 349.23, 311.13, 261.63, 233.08, 261.63, 311.13, 392.0, 466.16, 392.0, 349.23, 311.13, 261.63, 233.08]),
    bajo: Object.freeze([130.81, 0, 130.81, 0, 155.56, 0, 116.54, 0, 130.81, 0, 174.61, 0, 155.56, 0, 130.81, 0]),
    percusion: Object.freeze([1, 0, 0, 2, 1, 0, 2, 0, 1, 0, 0, 2, 1, 2, 0, 2])
  }),
  'pueblo-en-fiesta': Object.freeze({
    id: 'pueblo-en-fiesta',
    nombre: 'Huayno Festivo de Comparsa',
    bpmBase: 132,
    ondaMelodia: 'triangle',
    ondaBajo: 'triangle',
    corteHz: 2500,
    melodia: Object.freeze([523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25]),
    bajo: Object.freeze([261.63, 196.0, 261.63, 196.0, 220.0, 164.81, 220.0, 196.0, 261.63, 196.0, 293.66, 220.0, 261.63, 196.0, 261.63, 0]),
    percusion: Object.freeze([1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 1, 2, 2])
  }),
  'ruta-del-tren': Object.freeze({
    id: 'ruta-del-tren',
    nombre: 'Pulso Ferroviario',
    bpmBase: 130,
    ondaMelodia: 'sawtooth',
    ondaBajo: 'triangle',
    corteHz: 1700,
    melodia: Object.freeze([349.23, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63, 349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 349.23]),
    bajo: Object.freeze([174.61, 174.61, 220.0, 174.61, 196.0, 196.0, 174.61, 164.81, 174.61, 174.61, 220.0, 261.63, 196.0, 196.0, 174.61, 0]),
    percusion: Object.freeze([1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 1, 2])
  }),
  'cumbre-volcanica': Object.freeze({
    id: 'cumbre-volcanica',
    nombre: 'Furia Épica del Volcán',
    bpmBase: 140,
    ondaMelodia: 'sawtooth',
    ondaBajo: 'sawtooth',
    corteHz: 1950,
    melodia: Object.freeze([329.63, 349.23, 440.0, 493.88, 523.25, 493.88, 440.0, 392.0, 329.63, 440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0]),
    bajo: Object.freeze([164.81, 164.81, 0, 164.81, 196.0, 0, 174.61, 164.81, 164.81, 164.81, 220.0, 0, 196.0, 174.61, 164.81, 146.83]),
    percusion: Object.freeze([1, 2, 1, 2, 1, 1, 2, 2, 1, 2, 1, 2, 1, 1, 1, 2])
  }),
  'abra-de-ticlio': Object.freeze({
    id: 'abra-de-ticlio',
    nombre: 'Viento Cortante de Ticlio',
    bpmBase: 134,
    ondaMelodia: 'triangle',
    ondaBajo: 'sawtooth',
    corteHz: 1700,
    melodia: Object.freeze([440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0]),
    bajo: Object.freeze([110.0, 110.0, 130.81, 146.83, 164.81, 146.83, 130.81, 98.0, 110.0, 110.0, 130.81, 164.81, 146.83, 130.81, 110.0, 98.0]),
    percusion: Object.freeze([1, 0, 2, 1, 1, 2, 0, 2, 1, 0, 2, 1, 1, 2, 1, 2])
  }),
  'espejo-del-titicaca': Object.freeze({
    id: 'espejo-del-titicaca',
    nombre: 'Tormenta sobre el Titicaca',
    bpmBase: 128,
    ondaMelodia: 'triangle',
    ondaBajo: 'triangle',
    corteHz: 1850,
    melodia: Object.freeze([392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 392.0, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25]),
    bajo: Object.freeze([130.81, 130.81, 146.83, 164.81, 196.0, 164.81, 146.83, 130.81, 130.81, 146.83, 164.81, 196.0, 174.61, 164.81, 146.83, 130.81]),
    percusion: Object.freeze([1, 2, 0, 2, 1, 2, 1, 2, 1, 2, 0, 2, 1, 2, 1, 0])
  })
});

function esNumeroValido(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

function obtenerMetaTiempoMapa(idMapa) {
  return METAS_TIEMPO_MAPA[idMapa] || METAS_TIEMPO_MAPA[MAPAS_RUTA[0]];
}

function normalizarMapaId(idMapa) {
  if (typeof idMapa === 'string' && idMapa.trim().length > 0) {
    return idMapa.trim();
  }
  return MAPAS_RUTA[0];
}

function obtenerStorageSeguro(storageExplicito = null) {
  if (storageExplicito && typeof storageExplicito.getItem === 'function' && typeof storageExplicito.setItem === 'function') {
    return storageExplicito;
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function crearMejorasPorDefecto() {
  const salida = {};
  for (const mejora of CATALOGO_MEJORAS) {
    salida[mejora.id] = 0;
  }
  return salida;
}

function normalizarMejoras(entrada) {
  const base = crearMejorasPorDefecto();
  if (!entrada || typeof entrada !== 'object') {
    return base;
  }
  for (const mejora of CATALOGO_MEJORAS) {
    const nivel = Number(entrada[mejora.id]);
    if (Number.isFinite(nivel)) {
      base[mejora.id] = limitar(Math.round(nivel), 0, mejora.nivelMaximo);
    }
  }
  return base;
}

function crearProgresoPorDefecto() {
  return {
    dinero: DINERO_INICIAL,
    gananciasTotales: 0,
    multasTotales: 0,
    nivelCasa: 1,
    cinematicaVista: false,
    logrosDesbloqueados: {},
    estadisticas: {
      entregasTotales: 0,
      rachaEntregasSinPerder: 0,
      bocinazos: 0,
      victorias3Estrellas: 0,
      entregasExpresDorado: 0,
      entregasLimiteCritico: 0,
      multasPagadas: 0,
      adelantosRecibidos: 0
    },
    garaje: {
      vehiculoActual: 'la-chatita',
      vehiculosDesbloqueados: ['la-chatita'],
      mejoras: crearMejorasPorDefecto(),
      pinturaActual: 'naranja-andino',
      pinturasDesbloqueadas: ['naranja-andino'],
      sombreroActual: 'gorra-clasica',
      sombrerosDesbloqueados: ['gorra-clasica'],
      tipoCargaSeleccionado: 'estandar'
    }
  };
}

function normalizarProgreso(datos) {
  const base = crearProgresoPorDefecto();
  if (!datos || typeof datos !== 'object') {
    return base;
  }
  const est = datos.estadisticas && typeof datos.estadisticas === 'object' ? datos.estadisticas : {};
  const logrosLimpios = {};
  if (datos.logrosDesbloqueados && typeof datos.logrosDesbloqueados === 'object') {
    for (const logro of CATALOGO_LOGROS) {
      const entrada = datos.logrosDesbloqueados[logro.id];
      if (entrada) {
        logrosLimpios[logro.id] = {
          id: logro.id,
          titulo: logro.titulo,
          fecha: typeof entrada.fecha === 'string' ? entrada.fecha : new Date().toISOString()
        };
      }
    }
  }
  const g = datos.garaje && typeof datos.garaje === 'object' ? datos.garaje : {};
  const vehiculosValidos = new Set(CATALOGO_VEHICULOS.map(v => v.id));
  const pinturasValidas = new Set(PALETAS_PINTURA.map(p => p.id));
  const sombrerosValidos = new Set(CATALOGO_SOMBREROS.map(s => s.id));
  const cargasValidas = new Set(TIPOS_CARGA.map(c => c.id));

  const vehiculosDesbloqueados = Array.from(
    new Set(['la-chatita', ...(Array.isArray(g.vehiculosDesbloqueados) ? g.vehiculosDesbloqueados.filter(id => vehiculosValidos.has(id)) : [])])
  );
  const vehiculoActual = vehiculosDesbloqueados.includes(g.vehiculoActual) ? g.vehiculoActual : 'la-chatita';

  const pinturasDesbloqueadas = Array.from(
    new Set(['naranja-andino', ...(Array.isArray(g.pinturasDesbloqueadas) ? g.pinturasDesbloqueadas.filter(id => pinturasValidas.has(id)) : [])])
  );
  const pinturaActual = pinturasDesbloqueadas.includes(g.pinturaActual) ? g.pinturaActual : 'naranja-andino';

  const sombrerosDesbloqueados = Array.from(
    new Set(['gorra-clasica', ...(Array.isArray(g.sombrerosDesbloqueados) ? g.sombrerosDesbloqueados.filter(id => sombrerosValidos.has(id)) : [])])
  );
  const sombreroActual = sombrerosDesbloqueados.includes(g.sombreroActual) ? g.sombreroActual : 'gorra-clasica';

  const tipoCargaSeleccionado = cargasValidas.has(g.tipoCargaSeleccionado) ? g.tipoCargaSeleccionado : 'estandar';

  return {
    dinero: esNumeroValido(datos.dinero) ? Math.max(0, Math.round(datos.dinero)) : base.dinero,
    gananciasTotales: esNumeroValido(datos.gananciasTotales) ? Math.max(0, Math.round(datos.gananciasTotales)) : 0,
    multasTotales: esNumeroValido(datos.multasTotales) ? Math.max(0, Math.round(datos.multasTotales)) : 0,
    nivelCasa: esNumeroValido(datos.nivelCasa) ? limitar(Math.round(datos.nivelCasa), 1, NIVELES_CASA.length) : 1,
    cinematicaVista: Boolean(datos.cinematicaVista),
    logrosDesbloqueados: logrosLimpios,
    estadisticas: {
      entregasTotales: Math.max(0, Math.round(Number(est.entregasTotales) || 0)),
      rachaEntregasSinPerder: Math.max(0, Math.round(Number(est.rachaEntregasSinPerder) || 0)),
      bocinazos: Math.max(0, Math.round(Number(est.bocinazos) || 0)),
      victorias3Estrellas: Math.max(0, Math.round(Number(est.victorias3Estrellas) || 0)),
      entregasExpresDorado: Math.max(0, Math.round(Number(est.entregasExpresDorado) || 0)),
      entregasLimiteCritico: Math.max(0, Math.round(Number(est.entregasLimiteCritico) || 0)),
      multasPagadas: Math.max(0, Math.round(Number(est.multasPagadas) || 0)),
      adelantosRecibidos: Math.max(0, Math.round(Number(est.adelantosRecibidos) || 0))
    },
    garaje: {
      vehiculoActual,
      vehiculosDesbloqueados,
      mejoras: normalizarMejoras(g.mejoras),
      pinturaActual,
      pinturasDesbloqueadas,
      sombreroActual,
      sombrerosDesbloqueados,
      tipoCargaSeleccionado
    }
  };
}

function leerProgresoStorage(storageExplicito = null) {
  const storage = obtenerStorageSeguro(storageExplicito);
  if (!storage) {
    return crearProgresoPorDefecto();
  }
  try {
    const crudo = storage.getItem(CLAVE_PROGRESO_STORAGE);
    if (!crudo) {
      return crearProgresoPorDefecto();
    }
    return normalizarProgreso(JSON.parse(crudo));
  } catch {
    return crearProgresoPorDefecto();
  }
}

function escribirProgresoStorage(progreso, storageExplicito = null) {
  const storage = obtenerStorageSeguro(storageExplicito);
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(CLAVE_PROGRESO_STORAGE, JSON.stringify(progreso));
    return true;
  } catch {
    return false;
  }
}

function cargarRecordsPersistidos() {
  const storage = obtenerStorageSeguro();
  if (!storage) {
    return {};
  }
  try {
    const crudo = storage.getItem(CLAVE_RECORDS_STORAGE);
    if (!crudo) {
      return {};
    }
    const parsed = JSON.parse(crudo);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function guardarRecordsPersistidos(records) {
  const storage = obtenerStorageSeguro();
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(CLAVE_RECORDS_STORAGE, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

function extraerPosicionPuesto(puesto) {
  if (!puesto || typeof puesto !== 'object') {
    return null;
  }
  if (puesto.posicion && esNumeroValido(puesto.posicion.x) && esNumeroValido(puesto.posicion.z)) {
    return {
      x: puesto.posicion.x,
      y: esNumeroValido(puesto.posicion.y) ? puesto.posicion.y : 0,
      z: puesto.posicion.z
    };
  }
  if (esNumeroValido(puesto.x) && esNumeroValido(puesto.z)) {
    return {
      x: puesto.x,
      y: esNumeroValido(puesto.y) ? puesto.y : 0,
      z: puesto.z
    };
  }
  return null;
}

function obtenerRadioPuesto(puesto) {
  return puesto && esNumeroValido(puesto.radio) && puesto.radio > 0
    ? puesto.radio
    : RADIO_PUESTO_DEFECTO;
}

function obtenerConstructorAudioContext() {
  if (typeof globalThis === 'undefined') {
    return null;
  }
  return globalThis.AudioContext || globalThis.webkitAudioContext || null;
}

function crearSintetizadorAudio() {
  let catalogoAudio = catalogoAssets;
  let ultimoChirridoMs = 0;
  let ctx = null;
  let masterGain = null;
  let engineOscPrincipal = null;
  let engineOscSub = null;
  let engineFiltro = null;
  let engineGain = null;
  let derrapeFuente = null;
  let derrapeFiltro = null;
  let derrapeGain = null;
  let climaFuente = null;
  let climaFiltro = null;
  let climaGain = null;
  let temporizadorMusica = null;
  let pasoMusica = 0;
  let audioActivo = true;
  let musicaActiva = true;
  let musicaSilenciadaPorRadio = false;
  let velocidadMotorActual = 0;
  let intensidadDerrapeActual = 0;
  let vehiculoAudioActual = 'la-chatita';
  let biomaMusicaActual = MAPAS_RUTA[0];
  let musicaUrgente = false;
  let intensidadVientoActual = 0;
  let intensidadLluviaActual = 0;

  function asegurarContexto(crearSiFalta = true) {
    if (!audioActivo && !ctx) {
      return null;
    }
    if (!ctx && crearSiFalta) {
      const AudioCtx = obtenerConstructorAudioContext();
      if (!AudioCtx) {
        return null;
      }
      try {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = audioActivo ? 0.8 : 0;
        masterGain.connect(ctx.destination);
      } catch {
        ctx = null;
        masterGain = null;
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function' && audioActivo) {
      try {
        const promesa = ctx.resume();
        if (promesa && typeof promesa.catch === 'function') {
          promesa.catch(() => {});
        }
      } catch {
      }
    }
    return ctx;
  }

  function crearBufferRuido(contexto, duracionSegundos, decaimiento = 1) {
    const largo = Math.max(1, Math.floor(contexto.sampleRate * duracionSegundos));
    const buffer = contexto.createBuffer(1, largo, contexto.sampleRate);
    const canal = buffer.getChannelData(0);
    for (let i = 0; i < largo; i++) {
      const factor = decaimiento === 0 ? 1 : Math.pow(1 - i / largo, decaimiento);
      canal[i] = (Math.random() * 2 - 1) * factor;
    }
    return buffer;
  }

  function programarParametro(param, valor, tiempo, constanteTiempo = 0.04) {
    if (!param) {
      return;
    }
    if (typeof param.setTargetAtTime === 'function') {
      param.setTargetAtTime(valor, tiempo, constanteTiempo);
    } else if (typeof param.setValueAtTime === 'function') {
      param.setValueAtTime(valor, tiempo);
    } else {
      param.value = valor;
    }
  }

  function asegurarNodosMotor(contexto) {
    if (engineOscPrincipal && engineGain) {
      return true;
    }
    try {
      engineOscPrincipal = contexto.createOscillator();
      engineOscSub = contexto.createOscillator();
      engineFiltro = contexto.createBiquadFilter();
      engineGain = contexto.createGain();

      engineOscPrincipal.type = 'sawtooth';
      engineOscSub.type = 'triangle';
      engineOscPrincipal.frequency.value = 54;
      engineOscSub.frequency.value = 27;

      engineFiltro.type = 'lowpass';
      engineFiltro.frequency.value = 260;
      engineFiltro.Q.value = 2.4;

      engineGain.gain.value = 0.0001;

      engineOscPrincipal.connect(engineFiltro);
      engineOscSub.connect(engineFiltro);
      engineFiltro.connect(engineGain);
      engineGain.connect(masterGain);

      const ahora = contexto.currentTime;
      engineOscPrincipal.start(ahora);
      engineOscSub.start(ahora);
      return true;
    } catch {
      return false;
    }
  }

  function asegurarNodosDerrape(contexto) {
    if (derrapeFuente && derrapeGain) {
      return true;
    }
    try {
      derrapeFuente = contexto.createBufferSource();
      derrapeFuente.buffer = crearBufferRuido(contexto, 1.0, 0);
      derrapeFuente.loop = true;

      derrapeFiltro = contexto.createBiquadFilter();
      derrapeFiltro.type = 'bandpass';
      derrapeFiltro.frequency.value = 1380;
      derrapeFiltro.Q.value = 3.2;

      derrapeGain = contexto.createGain();
      derrapeGain.gain.value = 0.0001;

      derrapeFuente.connect(derrapeFiltro);
      derrapeFiltro.connect(derrapeGain);
      derrapeGain.connect(masterGain);

      derrapeFuente.start(contexto.currentTime);
      return true;
    } catch {
      return false;
    }
  }

  function actualizarMotor(velocidad = 0, opciones = {}) {
    const rapidez = Math.abs(esNumeroValido(velocidad) ? velocidad : 0);
    velocidadMotorActual = rapidez;
    if (!audioActivo || opciones.activo === false) {
      if (ctx && engineGain) {
        programarParametro(engineGain.gain, 0.0001, ctx.currentTime, 0.06);
      }
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !asegurarNodosMotor(contexto)) {
      return false;
    }
    const enTurbo = Boolean(opciones.enTurbo);
    const acelerando = Boolean(opciones.acelerando);
    if (typeof opciones.vehiculoId === 'string' && opciones.vehiculoId) {
      vehiculoAudioActual = opciones.vehiculoId;
    }
    const perfilMotor =
      vehiculoAudioActual === 'el-titan'
        ? { base: 38, rango: 92, onda: 'sawtooth', corte: 195 }
        : vehiculoAudioActual === 'el-condor'
          ? { base: 68, rango: 158, onda: 'triangle', corte: 360 }
          : vehiculoAudioActual === 'el-toro'
            ? { base: 46, rango: 108, onda: 'sawtooth', corte: 230 }
            : { base: 52, rango: 125, onda: 'sawtooth', corte: 260 };
    if (engineOscPrincipal.type !== perfilMotor.onda) {
      engineOscPrincipal.type = perfilMotor.onda;
    }
    const fraccion = limitar(rapidez / 28, 0, 1.15);
    const baseHz = perfilMotor.base + fraccion * perfilMotor.rango + (enTurbo ? 46 : 0) + (acelerando ? 10 : 0);
    const corteHz = perfilMotor.corte + fraccion * 680 + (enTurbo ? 340 : 0);
    const ganancia = limitar(0.032 + fraccion * 0.055 + (enTurbo ? 0.028 : 0), 0.02, 0.12);
    const ahora = contexto.currentTime;

    programarParametro(engineOscPrincipal.frequency, baseHz, ahora, 0.045);
    programarParametro(engineOscSub.frequency, baseHz * 0.5, ahora, 0.045);
    programarParametro(engineFiltro.frequency, corteHz, ahora, 0.05);
    programarParametro(engineGain.gain, ganancia, ahora, 0.06);
    return true;
  }

  function asegurarNodosClima(contexto) {
    if (climaFuente && climaGain) {
      return true;
    }
    try {
      climaFuente = contexto.createBufferSource();
      climaFuente.buffer = crearBufferRuido(contexto, 1.5, 0);
      climaFuente.loop = true;

      climaFiltro = contexto.createBiquadFilter();
      climaFiltro.type = 'bandpass';
      climaFiltro.frequency.value = 620;
      climaFiltro.Q.value = 1.4;

      climaGain = contexto.createGain();
      climaGain.gain.value = 0.0001;

      climaFuente.connect(climaFiltro);
      climaFiltro.connect(climaGain);
      climaGain.connect(masterGain);

      climaFuente.start(contexto.currentTime);
      return true;
    } catch {
      return false;
    }
  }

  function actualizarAmbienteClima(clima = {}) {
    const viento = limitar(esNumeroValido(clima && clima.viento) ? Math.abs(clima.viento) : 0, 0, 1);
    const lluvia = limitar(esNumeroValido(clima && clima.lluvia) ? Math.abs(clima.lluvia) : 0, 0, 1);
    intensidadVientoActual = viento;
    intensidadLluviaActual = lluvia;
    const nivel = Math.max(viento, lluvia);
    if (!audioActivo || nivel <= 0.04) {
      if (ctx && climaGain) {
        programarParametro(climaGain.gain, 0.0001, ctx.currentTime, 0.08);
      }
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !asegurarNodosClima(contexto)) {
      return false;
    }
    const ahora = contexto.currentTime;
    const freq = lluvia >= viento ? 2200 + lluvia * 1100 : 380 + viento * 480;
    const q = lluvia >= viento ? 0.65 : 2.1;
    programarParametro(climaFiltro.frequency, freq, ahora, 0.08);
    if (climaFiltro.Q) {
      programarParametro(climaFiltro.Q, q, ahora, 0.08);
    }
    programarParametro(climaGain.gain, 0.015 + nivel * 0.055, ahora, 0.08);
    return true;
  }

  function actualizarDerrape(intensidad = 0) {
    const nivel = limitar(esNumeroValido(intensidad) ? intensidad : 0, 0, 1);
    intensidadDerrapeActual = nivel;
    if (!audioActivo || nivel <= 0.03) {
      if (ctx && derrapeGain) {
        programarParametro(derrapeGain.gain, 0.0001, ctx.currentTime, 0.04);
      }
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !asegurarNodosDerrape(contexto)) {
      return false;
    }
    const ahora = contexto.currentTime;
    programarParametro(derrapeFiltro.frequency, 1050 + nivel * 750, ahora, 0.04);
    programarParametro(derrapeGain.gain, 0.02 + nivel * 0.095, ahora, 0.035);
    return true;
  }

  function silenciarContinuos() {
    velocidadMotorActual = 0;
    intensidadDerrapeActual = 0;
    if (!ctx) {
      return;
    }
    const ahora = ctx.currentTime;
    if (engineGain) {
      programarParametro(engineGain.gain, 0.0001, ahora, 0.05);
    }
    if (derrapeGain) {
      programarParametro(derrapeGain.gain, 0.0001, ahora, 0.04);
    }
    if (climaGain) {
      programarParametro(climaGain.gain, 0.0001, ahora, 0.06);
    }
  }

  function reproducirNotaSimple(contexto, frecuencia, inicio, duracion, tipo, volumen, corteHz = 2400) {
    const osc = contexto.createOscillator();
    const filtro = contexto.createBiquadFilter();
    const gain = contexto.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, inicio);

    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(corteHz, inicio);

    gain.gain.setValueAtTime(0.0001, inicio);
    gain.gain.linearRampToValueAtTime(volumen, inicio + Math.min(0.025, duracion * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

    osc.connect(filtro);
    filtro.connect(gain);
    gain.connect(masterGain);

    osc.start(inicio);
    osc.stop(inicio + duracion + 0.02);
  }

  const ultimoSfxCatalogoMs = new Map();
  const COOLDOWN_SFX_MS = {
    bocina: 550,
    choqueMetal: 480,
    frenosChirrido: 900,
    multaSirena: 1200,
    rogerBeep: 750,
    nitroBoost: 850
  };

  function intentarSFXCatalogo(clave, volumen = 0.75) {
    if (!audioActivo || !catalogoAudio || typeof catalogoAudio.reproducirSFX !== 'function') {
      return false;
    }
    const ahora = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
    const minMs = COOLDOWN_SFX_MS[clave] || 320;
    const prev = ultimoSfxCatalogoMs.get(clave) || 0;
    if (ahora - prev < minMs) {
      return true;
    }
    ultimoSfxCatalogoMs.set(clave, ahora);
    const volNormalizado = Math.max(0.05, Math.min(0.62, Number(volumen || 0.55) * 0.72));
    return Boolean(catalogoAudio.reproducirSFX(clave, volNormalizado));
  }

  function establecerCatalogoAudio(nuevoCatalogo = catalogoAssets) {
    catalogoAudio = nuevoCatalogo || catalogoAssets;
    return catalogoAudio;
  }

  function reproducirBocina() {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('bocina', 0.82)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const notas = [349.23, 440.0];
      for (const freq of notas) {
        const osc = contexto.createOscillator();
        const filtro = contexto.createBiquadFilter();
        const gain = contexto.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ahora);
        osc.frequency.linearRampToValueAtTime(freq * 1.015, ahora + 0.05);
        osc.frequency.setValueAtTime(freq, ahora + 0.22);

        filtro.type = 'lowpass';
        filtro.frequency.setValueAtTime(1450, ahora);
        filtro.Q.value = 1.6;

        gain.gain.setValueAtTime(0.0001, ahora);
        gain.gain.linearRampToValueAtTime(0.11, ahora + 0.02);
        gain.gain.setValueAtTime(0.1, ahora + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.31);

        osc.connect(filtro);
        filtro.connect(gain);
        gain.connect(masterGain);
        osc.start(ahora);
        osc.stop(ahora + 0.33);
      }
      return true;
    } catch {
      return false;
    }
  }

  function reproducirChoque(intensidad = 1, esCaida = false) {
    if (!audioActivo) {
      return false;
    }
    const fuerzaInicial = limitar(esNumeroValido(intensidad) ? intensidad : 1, 0.35, 1.5);
    if (intentarSFXCatalogo('choqueMetal', limitar(0.52 + fuerzaInicial * 0.3, 0.4, 1))) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const fuerza = limitar(esNumeroValido(intensidad) ? intensidad : 1, 0.35, 1.5);

      const osc = contexto.createOscillator();
      const gainOsc = contexto.createGain();
      osc.type = esCaida ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(esCaida ? 340 : 165, ahora);
      osc.frequency.exponentialRampToValueAtTime(esCaida ? 52 : 34, ahora + (esCaida ? 0.36 : 0.23));

      gainOsc.gain.setValueAtTime(0.0001, ahora);
      gainOsc.gain.linearRampToValueAtTime(0.24 * fuerza, ahora + 0.015);
      gainOsc.gain.exponentialRampToValueAtTime(0.0001, ahora + (esCaida ? 0.38 : 0.25));

      osc.connect(gainOsc);
      gainOsc.connect(masterGain);
      osc.start(ahora);
      osc.stop(ahora + (esCaida ? 0.4 : 0.27));

      const duracionRuido = esCaida ? 0.28 : 0.25;
      const ruido = contexto.createBufferSource();
      ruido.buffer = crearBufferRuido(contexto, duracionRuido, 1.5);
      const filtro = contexto.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.frequency.setValueAtTime(esCaida ? 500 : 880, ahora);
      filtro.Q.value = 1.1;

      const gainRuido = contexto.createGain();
      gainRuido.gain.setValueAtTime(0.18 * fuerza, ahora);
      gainRuido.gain.exponentialRampToValueAtTime(0.0001, ahora + duracionRuido);

      ruido.connect(filtro);
      filtro.connect(gainRuido);
      gainRuido.connect(masterGain);
      ruido.start(ahora);
      ruido.stop(ahora + duracionRuido + 0.02);

      reproducirNotaSimple(contexto, 620, ahora + 0.03, 0.07, 'square', 0.05 * fuerza, 1200);
      reproducirNotaSimple(contexto, 470, ahora + 0.09, 0.08, 'triangle', 0.045 * fuerza, 950);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirEntrega(esVictoria = false, estrellas = 3) {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('entregaExito', esVictoria ? 0.9 : 0.78)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      if (esVictoria) {
        const secuencia = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
        secuencia.forEach((freq, indice) => {
          const inicio = ahora + indice * 0.085;
          const dur = indice === secuencia.length - 1 ? 0.55 : 0.16;
          reproducirNotaSimple(contexto, freq, inicio, dur, 'triangle', 0.14, 3400);
        });
        const acordeInicio = ahora + secuencia.length * 0.085 - 0.05;
        const acorde = estrellas >= 3 ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
        for (const freq of acorde) {
          reproducirNotaSimple(contexto, freq, acordeInicio, 0.65, 'sine', 0.09, 3200);
        }
        return true;
      }

      const arpegio = [523.25, 659.25, 783.99, 1046.5];
      arpegio.forEach((freq, indice) => {
        reproducirNotaSimple(contexto, freq, ahora + indice * 0.075, 0.22, 'triangle', 0.13, 2800);
      });
      return true;
    } catch {
      return false;
    }
  }

  function reproducirDerrota() {
    if (!audioActivo) {
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const notas = [392.0, 369.99, 349.23, 293.66];
      notas.forEach((freq, indice) => {
        const inicio = ahora + indice * 0.16;
        const dur = indice === notas.length - 1 ? 0.5 : 0.2;
        reproducirNotaSimple(contexto, freq, inicio, dur, 'sawtooth', 0.085, 900);
      });
      return true;
    } catch {
      return false;
    }
  }

  function reproducirSirenaMulta() {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('multaSirena', 0.84)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const tonos = [690, 940, 690, 940];
      tonos.forEach((freq, indice) => {
        reproducirNotaSimple(contexto, freq, ahora + indice * 0.14, 0.13, 'sawtooth', 0.095, 2100);
      });
      return true;
    } catch {
      return false;
    }
  }

  function reproducirCajaRegistradora() {
    if (!audioActivo) {
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      reproducirNotaSimple(contexto, 1318.5, ahora, 0.09, 'triangle', 0.11, 4200);
      reproducirNotaSimple(contexto, 1760.0, ahora + 0.075, 0.24, 'sine', 0.13, 4600);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirLogro() {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('logroSteam', 0.85)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const notas = [587.33, 739.99, 880.0, 1174.66];
      notas.forEach((freq, indice) => {
        const dur = indice === notas.length - 1 ? 0.38 : 0.12;
        reproducirNotaSimple(contexto, freq, ahora + indice * 0.075, dur, 'triangle', 0.12, 3600);
      });
      return true;
    } catch {
      return false;
    }
  }

  function reproducirExplosion() {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('explosionBarril', 0.92)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const osc = contexto.createOscillator();
      const gainOsc = contexto.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, ahora);
      osc.frequency.exponentialRampToValueAtTime(24, ahora + 0.58);
      gainOsc.gain.setValueAtTime(0.001, ahora);
      gainOsc.gain.linearRampToValueAtTime(0.32, ahora + 0.02);
      gainOsc.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.62);
      osc.connect(gainOsc);
      gainOsc.connect(masterGain);
      osc.start(ahora);
      osc.stop(ahora + 0.65);

      const ruido = contexto.createBufferSource();
      ruido.buffer = crearBufferRuido(contexto, 0.55, 1.3);
      const filtro = contexto.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(980, ahora);
      filtro.frequency.exponentialRampToValueAtTime(140, ahora + 0.52);
      const gainRuido = contexto.createGain();
      gainRuido.gain.setValueAtTime(0.28, ahora);
      gainRuido.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.55);
      ruido.connect(filtro);
      filtro.connect(gainRuido);
      gainRuido.connect(masterGain);
      ruido.start(ahora);
      ruido.stop(ahora + 0.57);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirRupturaVidrio() {
    if (!audioActivo) {
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const notas = [2480, 3120, 1960, 2790, 3520];
      notas.forEach((freq, idx) => {
        reproducirNotaSimple(contexto, freq, ahora + idx * 0.028, 0.11, 'triangle', 0.075, 5800);
      });
      return true;
    } catch {
      return false;
    }
  }

  function reproducirEscudoImpacto() {
    if (!audioActivo) {
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      reproducirNotaSimple(contexto, 320, ahora, 0.14, 'triangle', 0.14, 1800);
      reproducirNotaSimple(contexto, 640, ahora + 0.03, 0.18, 'sine', 0.11, 2600);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirVozWalkieTalkie(duracionMs = 420) {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('rogerBeep', 0.74)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const durSeg = limitar((esNumeroValido(duracionMs) ? duracionMs : 420) / 1000, 0.2, 1.2);
      const ruido = contexto.createBufferSource();
      ruido.buffer = crearBufferRuido(contexto, 0.06, 0.6);
      const filtroChispa = contexto.createBiquadFilter();
      filtroChispa.type = 'bandpass';
      filtroChispa.frequency.value = 1850;
      filtroChispa.Q.value = 2.2;
      const gainChispa = contexto.createGain();
      gainChispa.gain.setValueAtTime(0.055, ahora);
      gainChispa.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.055);
      ruido.connect(filtroChispa);
      filtroChispa.connect(gainChispa);
      gainChispa.connect(masterGain);
      ruido.start(ahora);
      ruido.stop(ahora + 0.065);

      const silabas = Math.max(3, Math.min(7, Math.round(durSeg / 0.09)));
      for (let i = 0; i < silabas; i++) {
        const t = ahora + 0.055 + i * 0.078;
        const freq = 210 + ((i * 73) % 140);
        reproducirNotaSimple(contexto, freq, t, 0.058, 'triangle', 0.048, 1250);
      }

      const rogerInicio = ahora + 0.075 + silabas * 0.078;
      reproducirNotaSimple(contexto, 1180, rogerInicio, 0.065, 'sine', 0.075, 3200);
      reproducirNotaSimple(contexto, 1520, rogerInicio + 0.065, 0.09, 'sine', 0.085, 3600);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirNitroBoost() {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('nitroBoost', 0.84)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      const osc = contexto.createOscillator();
      const gain = contexto.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, ahora);
      osc.frequency.exponentialRampToValueAtTime(680, ahora + 0.32);
      gain.gain.setValueAtTime(0.001, ahora);
      gain.gain.linearRampToValueAtTime(0.14, ahora + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.36);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(ahora);
      osc.stop(ahora + 0.38);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirFrenosChirrido(intensidad = 0.75, omitirCooldown = false) {
    if (!audioActivo) {
      return false;
    }
    const ahoraMs = Date.now();
    if (!omitirCooldown && ahoraMs - ultimoChirridoMs < 650) {
      return false;
    }
    ultimoChirridoMs = ahoraMs;
    const vol = limitar(esNumeroValido(intensidad) ? intensidad : 0.75, 0.35, 0.9);
    if (intentarSFXCatalogo('frenosChirrido', vol)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      reproducirNotaSimple(contexto, 2150, ahora, 0.22, 'sawtooth', 0.045 * vol, 3200);
      reproducirNotaSimple(contexto, 2480, ahora + 0.04, 0.18, 'triangle', 0.035 * vol, 3400);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirSilbatoTren() {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('trenSilbato', 0.86)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      reproducirNotaSimple(contexto, 311.13, ahora, 0.52, 'sawtooth', 0.11, 1450);
      reproducirNotaSimple(contexto, 392.0, ahora, 0.52, 'sawtooth', 0.095, 1650);
      reproducirNotaSimple(contexto, 466.16, ahora + 0.02, 0.48, 'triangle', 0.075, 1850);
      return true;
    } catch {
      return false;
    }
  }

  function reproducirTrailerWhoosh() {
    if (!audioActivo) {
      return false;
    }
    if (intentarSFXCatalogo('trailerWhoosh', 0.72)) {
      return true;
    }
    const contexto = asegurarContexto(true);
    if (!contexto || !masterGain) {
      return false;
    }
    try {
      const ahora = contexto.currentTime;
      reproducirNotaSimple(contexto, 260, ahora, 0.24, 'sine', 0.08, 1200);
      return true;
    } catch {
      return false;
    }
  }

  function obtenerTemaActual() {
    return TEMAS_MUSICALES_BIOMA[biomaMusicaActual] || TEMAS_MUSICALES_BIOMA[MAPAS_RUTA[0]];
  }

  function calcularBpmActual() {
    const tema = obtenerTemaActual();
    return Math.round(tema.bpmBase * (musicaUrgente ? FACTOR_TEMPO_URGENCIA : 1) * 10) / 10;
  }

  function calcularIntervaloPasoMs() {
    const bpm = Math.max(60, calcularBpmActual());
    return Math.max(140, Math.round((60000 / bpm) * 0.5));
  }

  function reiniciarRelojMusicaSiActiva() {
    if (temporizadorMusica !== null) {
      detenerMusicaAmbiente();
      iniciarMusicaAmbiente();
    }
  }

  function establecerTemaBioma(mapaId = MAPAS_RUTA[0]) {
    const clave = normalizarMapaId(mapaId);
    const nuevo = TEMAS_MUSICALES_BIOMA[clave] ? clave : MAPAS_RUTA[0];
    if (nuevo !== biomaMusicaActual) {
      biomaMusicaActual = nuevo;
      pasoMusica = 0;
      reiniciarRelojMusicaSiActiva();
    }
    return obtenerTemaActual();
  }

  function establecerUrgenciaMusica(urgente) {
    const nuevoEstado = Boolean(urgente);
    if (nuevoEstado !== musicaUrgente) {
      musicaUrgente = nuevoEstado;
      reiniciarRelojMusicaSiActiva();
    }
    return musicaUrgente;
  }

  function tocarPasoAmbiente() {
    if (!audioActivo || !musicaActiva || musicaSilenciadaPorRadio || !ctx || !masterGain || ctx.state !== 'running') {
      return;
    }
    const tema = obtenerTemaActual();
    const ahora = ctx.currentTime + 0.02;
    const idx = pasoMusica % tema.melodia.length;
    const notaMelodia = tema.melodia[idx];
    const notaBajo = tema.bajo[idx % tema.bajo.length];
    const perc = tema.percusion[idx % tema.percusion.length];
    const durFactor = musicaUrgente ? 0.85 : 1;

    if (notaMelodia > 0) {
      reproducirNotaSimple(ctx, notaMelodia, ahora, 0.31 * durFactor, tema.ondaMelodia, 0.034, tema.corteHz);
    }
    if (notaBajo > 0) {
      reproducirNotaSimple(ctx, notaBajo, ahora, 0.38 * durFactor, tema.ondaBajo, 0.025, 920);
    }
    if (perc === 1) {
      reproducirNotaSimple(ctx, 88, ahora, 0.09, 'sine', 0.04, 240);
    } else if (perc === 2) {
      reproducirNotaSimple(ctx, 1680, ahora, 0.04, 'triangle', 0.015, 3200);
    }
    if (musicaUrgente) {
      const freqTension = idx % 2 === 0 ? 110 : 880;
      reproducirNotaSimple(ctx, freqTension, ahora, 0.065, 'square', idx % 2 === 0 ? 0.032 : 0.022, 1800);
    }
    pasoMusica = (pasoMusica + 1) % tema.melodia.length;
  }

  function iniciarMusicaAmbiente() {
    if (!audioActivo || !musicaActiva || musicaSilenciadaPorRadio) {
      return false;
    }
    const contexto = asegurarContexto(true);
    if (!contexto) {
      return false;
    }
    if (temporizadorMusica !== null) {
      return true;
    }
    if (typeof globalThis === 'undefined' || typeof globalThis.setInterval !== 'function') {
      return false;
    }
    temporizadorMusica = globalThis.setInterval(tocarPasoAmbiente, calcularIntervaloPasoMs());
    tocarPasoAmbiente();
    return true;
  }

  function detenerMusicaAmbiente() {
    if (temporizadorMusica !== null && typeof globalThis !== 'undefined' && typeof globalThis.clearInterval === 'function') {
      globalThis.clearInterval(temporizadorMusica);
    }
    temporizadorMusica = null;
  }

  function establecerSilencioMusicaPorRadio(silenciar) {
    musicaSilenciadaPorRadio = Boolean(silenciar);
    if (musicaSilenciadaPorRadio) {
      detenerMusicaAmbiente();
    } else if (audioActivo && musicaActiva && ctx) {
      iniciarMusicaAmbiente();
    }
    return musicaSilenciadaPorRadio;
  }

  function alternarAudio(forzar) {
    audioActivo = typeof forzar === 'boolean' ? forzar : !audioActivo;
    if (ctx && masterGain) {
      programarParametro(masterGain.gain, audioActivo ? 0.8 : 0, ctx.currentTime, 0.04);
    }
    if (!audioActivo) {
      silenciarContinuos();
      detenerMusicaAmbiente();
    } else if (musicaActiva && !musicaSilenciadaPorRadio && ctx) {
      asegurarContexto(false);
      iniciarMusicaAmbiente();
    }
    return audioActivo;
  }

  function alternarMusica(forzar) {
    musicaActiva = typeof forzar === 'boolean' ? forzar : !musicaActiva;
    if (!musicaActiva || !audioActivo || musicaSilenciadaPorRadio) {
      detenerMusicaAmbiente();
    } else if (ctx) {
      iniciarMusicaAmbiente();
    }
    return musicaActiva;
  }

  function obtenerEstadoMusica() {
    const tema = obtenerTemaActual();
    return {
      biomaId: tema.id,
      temaNombre: tema.nombre,
      bpmBase: tema.bpmBase,
      bpmActual: calcularBpmActual(),
      urgente: musicaUrgente,
      factorTempo: musicaUrgente ? FACTOR_TEMPO_URGENCIA : 1,
      pulsoTensionActivo: musicaUrgente,
      intervaloPasoMs: calcularIntervaloPasoMs(),
      musicaEnCurso: temporizadorMusica !== null,
      musicaSilenciadaPorRadio
    };
  }

  function obtenerEstado() {
    return {
      audioActivo,
      musicaActiva,
      musicaSilenciadaPorRadio,
      inicializado: Boolean(ctx),
      estadoContexto: ctx ? ctx.state : 'inactivo',
      velocidadMotor: velocidadMotorActual,
      intensidadDerrape: intensidadDerrapeActual,
      intensidadViento: intensidadVientoActual,
      intensidadLluvia: intensidadLluviaActual,
      vehiculoAudio: vehiculoAudioActual,
      musicaEnCurso: temporizadorMusica !== null,
      musicaAdaptativa: obtenerEstadoMusica()
    };
  }

  function destruir() {
    detenerMusicaAmbiente();
    silenciarContinuos();
    try {
      if (engineOscPrincipal) {
        engineOscPrincipal.stop();
      }
      if (engineOscSub) {
        engineOscSub.stop();
      }
      if (derrapeFuente) {
        derrapeFuente.stop();
      }
      if (climaFuente) {
        climaFuente.stop();
      }
      if (ctx && typeof ctx.close === 'function') {
        const cierre = ctx.close();
        if (cierre && typeof cierre.catch === 'function') {
          cierre.catch(() => {});
        }
      }
    } catch {
    }
    ctx = null;
    masterGain = null;
    engineOscPrincipal = null;
    engineOscSub = null;
    engineFiltro = null;
    engineGain = null;
    derrapeFuente = null;
    derrapeFiltro = null;
    derrapeGain = null;
    climaFuente = null;
    climaFiltro = null;
    climaGain = null;
  }

  return {
    actualizarMotor,
    actualizarDerrape,
    actualizarAmbienteClima,
    silenciarContinuos,
    reproducirBocina,
    reproducirChoque,
    reproducirEntrega,
    reproducirDerrota,
    reproducirSirenaMulta,
    reproducirCajaRegistradora,
    reproducirLogro,
    reproducirExplosion,
    reproducirRupturaVidrio,
    reproducirEscudoImpacto,
    reproducirVozWalkieTalkie,
    reproducirNitroBoost,
    reproducirFrenosChirrido,
    reproducirSilbatoTren,
    reproducirTrailerWhoosh,
    establecerCatalogoAudio,
    establecerTemaBioma,
    establecerUrgenciaMusica,
    obtenerEstadoMusica,
    iniciarMusicaAmbiente,
    detenerMusicaAmbiente,
    establecerSilencioMusicaPorRadio,
    estaMusicaSilenciadaPorRadio: () => musicaSilenciadaPorRadio,
    alternarAudio,
    alternarMusica,
    estaAudioActivo: () => audioActivo,
    estaMusicaActiva: () => musicaActiva,
    obtenerEstado,
    destruir
  };
}

const audio = crearSintetizadorAudio();

let cajasDisponibles = CAJAS_INICIALES;
const puestosAtendidos = new Set();
let mapaActual = MAPAS_RUTA[0];
let tiempoTranscurrido = 0;
let tiempoUltimaEntrega = 0;
let choquesSufridos = 0;
let puntuacion = 0;
let estrellasObtenidas = 0;
let estadoActual = ESTADOS_PARTIDA.JUGANDO;
let historialEntregas = [];
let recordsPorMapa = cargarRecordsPersistidos();
let storageProgresoActivo = null;
let progresoCarrera = leerProgresoStorage();
let gananciasTurno = 0;
let multasTurno = 0;
let cantidadMultasTurno = 0;
let ultimoCobro = null;
let ultimaMulta = null;
let secuenciaMulta = 0;
let secuenciaCobro = 0;
let logrosPendientesCola = [];
let temporizadoresPuestos = {};
let puestoObjetivoActual = 1;
let paqueteExpresPuestoId = null;
let radarMulta = {
  activo: false,
  tiempoFuera: 0,
  graciaRestante: TIEMPO_GRACIA_FUERA_CARRETERA,
  cooldownMulta: 0
};
let escudoParachoquesRestante = 0;
let ultimoEventoChoque = null;
let estadoCargaTurno = {
  tipoCarga: 'estandar',
  nombre: TIPOS_CARGA[0].nombre,
  etiqueta: TIPOS_CARGA[0].etiqueta,
  masa: TIPOS_CARGA[0].masa,
  factorPropina: TIPOS_CARGA[0].factorPropina,
  integridadDelicada: 100,
  grietas: 0,
  tiempoExplosivo: null,
  tiempoExplosivoLimite: null,
  detonaciones: 0,
  rota: false
};
let estadoTiempoEscala = {
  activo: false,
  enHitStop: false,
  escala: 1,
  slowMoRestante: 0,
  duracionTotal: 0,
  hitStopRestante: 0,
  motivo: null,
  cooldownEsquive: 0,
  totalSlowMoDisparados: 0
};
let turnoInfinito = {
  activo: false,
  semilla: 1337,
  tiempoRestante: 45,
  multiplicador: 1.0,
  entregas: 0
};

const busEventosAndinos = crearBusEventosAndinos();
const quimicaCarga = new CargoChemistry({ eventBus: busEventosAndinos });
let estadoQuimicaCarga = quimicaCarga.createState();
let bahiaQuimicaCarga = crearBahiaCargaDesdeTipo('estandar');
let ultimoReporteQuimica = {
  avalancheNoiseDb: 42,
  missileIds: [],
  netImpulseN: { fx: 0, fy: 0, fz: 0 },
  cabinVisionPenalty: 0,
  reactionsTriggered: [],
  totalMassKg: 92.5
};
const motorEventosAndinos = new DynamicEventsEngine({ eventBus: busEventosAndinos });
const radioCumbre = new RadioCumbreAM({ eventBus: busEventosAndinos });
const radioParanormal = new ParanormalRadio({ eventBus: busEventosAndinos });
const tuneoChichaPartida = new TuneoChichaVisuals({ vehicleClass: 'la-chatita' });
let horaDiaAndina = 10;
let tickSimulacionAndina = 0;
let ultimoReporteRadio = radioCumbre.getState();
let ultimoReporteParanormal = radioParanormal.getTelemetry(horaDiaAndina);
let ultimoReporteEventos = motorEventosAndinos.getState();

const dependencias = {
  escenario: null,
  vehiculo: null,
  interfaz: null,
  alCambiarEstado: null,
  alEntregar: null,
  alChocar: null,
  alMulta: null,
  alDesbloquearLogro: null,
  alCambiarEconomia: null,
  alCambiarGaraje: null,
  alSlowMo: null
};

function obtenerConfigTiemposMapa(idMapa) {
  return TIEMPOS_LIMITE_PUESTOS[idMapa] || TIEMPOS_LIMITE_PUESTOS[MAPAS_RUTA[0]];
}

function resolverPuestoExpresMapa(idMapa, opciones = {}) {
  if (opciones.puestoExpresDorado && PUESTOS_VALIDOS.includes(opciones.puestoExpresDorado)) {
    return opciones.puestoExpresDorado;
  }
  if (opciones.forzarExpresDorado === true) {
    return 2;
  }
  if (opciones.forzarExpresDorado === false) {
    return null;
  }
  if (idMapa === 'nevado-huascaran') {
    return 2;
  }
  if (idMapa === 'canon-de-los-faroles') {
    return 3;
  }
  return null;
}

function inicializarTemporizadoresTurno(idMapa = mapaActual, opciones = {}) {
  const tiempos = obtenerConfigTiemposMapa(idMapa);
  paqueteExpresPuestoId = resolverPuestoExpresMapa(idMapa, opciones);
  temporizadoresPuestos = {};
  for (const id of PUESTOS_VALIDOS) {
    const esExpres = paqueteExpresPuestoId === id;
    const limiteBase = tiempos[id] || 45;
    const tiempoLimite = esExpres ? Math.min(limiteBase, 30) : limiteBase;
    temporizadoresPuestos[id] = {
      puestoId: id,
      tiempoLimite,
      tiempoRestante: tiempoLimite,
      esExpresDorado: esExpres,
      multiplicador: esExpres ? MULTIPLICADOR_EXPRES_DORADO : 1,
      expirado: false,
      entregado: false
    };
  }
  puestoObjetivoActual = PUESTOS_VALIDOS[0];
}

function obtenerSiguientePuestoPendiente() {
  for (const id of PUESTOS_VALIDOS) {
    if (!puestosAtendidos.has(id)) {
      return id;
    }
  }
  return null;
}

function persistirProgreso() {
  escribirProgresoStorage(progresoCarrera, storageProgresoActivo);
}

function emitirCambioEconomia(evento, detalle = null) {
  if (typeof dependencias.alCambiarEconomia === 'function') {
    dependencias.alCambiarEconomia(obtenerEconomia(), evento, detalle);
  }
}

export function obtenerInfoNivelCasa(nivel = progresoCarrera.nivelCasa) {
  const idx = limitar(Math.round(Number(nivel) || 1), 1, NIVELES_CASA.length) - 1;
  return { ...NIVELES_CASA[idx] };
}

export function obtenerNivelCasa() {
  return progresoCarrera.nivelCasa;
}

export function obtenerEconomia() {
  const nivelActual = progresoCarrera.nivelCasa;
  const infoActual = obtenerInfoNivelCasa(nivelActual);
  const siguienteNivel = nivelActual < NIVELES_CASA.length ? obtenerInfoNivelCasa(nivelActual + 1) : null;
  return {
    dinero: progresoCarrera.dinero,
    gananciasTotales: progresoCarrera.gananciasTotales,
    multasTotales: progresoCarrera.multasTotales,
    gananciasTurno,
    multasTurno,
    cantidadMultasTurno,
    nivelCasa: nivelActual,
    infoCasa: infoActual,
    siguienteNivelCasa: siguienteNivel,
    puedeMejorarCasa: Boolean(siguienteNivel && progresoCarrera.dinero >= siguienteNivel.costo),
    necesitaAdelanto: progresoCarrera.dinero <= 0 && cajasDisponibles <= 0,
    cinematicaVista: progresoCarrera.cinematicaVista,
    ultimoCobro: ultimoCobro ? { ...ultimoCobro } : null,
    ultimaMulta: ultimaMulta ? { ...ultimaMulta } : null
  };
}

export function obtenerTemporizadorPaquete(puestoId = null) {
  const objetivo = puestoId && temporizadoresPuestos[puestoId]
    ? puestoId
    : obtenerSiguientePuestoPendiente();
  if (!objetivo || !temporizadoresPuestos[objetivo]) {
    return null;
  }
  const actual = temporizadoresPuestos[objetivo];
  return {
    ...actual,
    tiempoRestante: Math.round(actual.tiempoRestante * 100) / 100,
    urgente: !actual.expirado && actual.tiempoRestante <= 10
  };
}

export function obtenerEstadoRadarMulta() {
  return {
    activo: radarMulta.activo,
    tiempoFuera: Math.round(radarMulta.tiempoFuera * 100) / 100,
    graciaRestante: Math.round(radarMulta.graciaRestante * 100) / 100,
    tiempoGraciaTotal: TIEMPO_GRACIA_FUERA_CARRETERA
  };
}

export function activarPaqueteExpresDorado(puestoId = null) {
  const objetivo = puestoId && PUESTOS_VALIDOS.includes(puestoId) && !puestosAtendidos.has(puestoId)
    ? puestoId
    : obtenerSiguientePuestoPendiente();
  if (!objetivo || !temporizadoresPuestos[objetivo]) {
    return null;
  }
  paqueteExpresPuestoId = objetivo;
  const t = temporizadoresPuestos[objetivo];
  t.esExpresDorado = true;
  t.multiplicador = MULTIPLICADOR_EXPRES_DORADO;
  t.tiempoLimite = Math.min(t.tiempoLimite, 30);
  t.tiempoRestante = Math.min(t.tiempoRestante, 30);
  t.expirado = t.tiempoRestante <= 0;
  notificarCambioEstado('paquete-expres', { puestoId: objetivo, multiplicador: MULTIPLICADOR_EXPRES_DORADO });
  return obtenerTemporizadorPaquete(objetivo);
}

export function obtenerLogros() {
  return CATALOGO_LOGROS.map(logro => {
    const registro = progresoCarrera.logrosDesbloqueados[logro.id] || null;
    return {
      ...logro,
      desbloqueado: Boolean(registro),
      fecha: registro ? registro.fecha : null
    };
  });
}

export function consumirLogrosPendientes() {
  if (logrosPendientesCola.length === 0) {
    return [];
  }
  const copia = logrosPendientesCola.map(item => ({ ...item }));
  logrosPendientesCola = [];
  return copia;
}

export function desbloquearLogro(idLogro) {
  const definicion = CATALOGO_LOGROS.find(item => item.id === idLogro);
  if (!definicion) {
    return null;
  }
  if (progresoCarrera.logrosDesbloqueados[definicion.id]) {
    return null;
  }
  const registro = {
    ...definicion,
    desbloqueado: true,
    fecha: new Date().toISOString()
  };
  progresoCarrera.logrosDesbloqueados[definicion.id] = {
    id: definicion.id,
    titulo: definicion.titulo,
    fecha: registro.fecha
  };
  logrosPendientesCola.push(registro);
  persistirProgreso();
  audio.reproducirLogro();
  if (typeof dependencias.alDesbloquearLogro === 'function') {
    dependencias.alDesbloquearLogro(registro);
  }
  notificarCambioEstado('logro', registro);
  return registro;
}

export function evaluarLogros() {
  const recienDesbloqueados = [];
  const intentar = id => {
    const res = desbloquearLogro(id);
    if (res) {
      recienDesbloqueados.push(res);
    }
  };
  const est = progresoCarrera.estadisticas;
  if (est.entregasTotales >= 1) {
    intentar('primer-sueldo');
  }
  if (est.bocinazos >= 20) {
    intentar('rey-de-la-bocina');
  }
  if (est.entregasLimiteCritico >= 1) {
    intentar('bomba-desactivada');
  }
  if (progresoCarrera.nivelCasa >= 2) {
    intentar('inversionista-andino');
  }
  if (progresoCarrera.nivelCasa >= 4) {
    intentar('de-choza-a-mansion');
  }
  if (est.entregasExpresDorado >= 1) {
    intentar('paquete-expres');
  }
  if (est.rachaEntregasSinPerder >= 10) {
    intentar('sobreviviente-infinito');
  }
  if (progresoCarrera.gananciasTotales >= 2000) {
    intentar('magnate-cordillera');
  }
  let mapas3Estrellas = 0;
  let mapasCompletados = 0;
  for (const mapa of MAPAS_RUTA) {
    const rec = recordsPorMapa[mapa];
    if (rec && rec.victorias > 0) {
      mapasCompletados += 1;
    }
    if (rec && rec.estrellas >= 3) {
      mapas3Estrellas += 1;
    }
  }
  if (mapas3Estrellas >= 5 || est.victorias3Estrellas >= 5) {
    intentar('as-del-volante');
  }
  if (mapasCompletados >= MAPAS_RUTA.length) {
    intentar('campeon-andino');
  }
  return recienDesbloqueados;
}

export function registrarUsoBocina(cantidad = 1) {
  const inc = esNumeroValido(cantidad) && cantidad > 0 ? Math.round(cantidad) : 1;
  progresoCarrera.estadisticas.bocinazos += inc;
  motorEventosAndinos.responderConBocina(tickSimulacionAndina);
  ultimoReporteEventos = motorEventosAndinos.getState();
  if (dependencias.escenario && typeof dependencias.escenario.aplicarEventoDinamico === 'function') {
    const posActual = dependencias.vehiculo && typeof dependencias.vehiculo.obtenerPosicion === 'function'
      ? dependencias.vehiculo.obtenerPosicion()
      : null;
    dependencias.escenario.aplicarEventoDinamico(ultimoReporteEventos, posActual);
  }
  persistirProgreso();
  evaluarLogros();
  return progresoCarrera.estadisticas.bocinazos;
}

export function mejorarCasa(storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const nivelActual = progresoCarrera.nivelCasa;
  if (nivelActual >= NIVELES_CASA.length) {
    return {
      ok: false,
      motivo: 'nivel_maximo',
      nivelCasa: nivelActual,
      dinero: progresoCarrera.dinero
    };
  }
  const siguiente = NIVELES_CASA[nivelActual];
  if (progresoCarrera.dinero < siguiente.costo) {
    return {
      ok: false,
      motivo: 'fondos_insuficientes',
      costo: siguiente.costo,
      nivelCasa: nivelActual,
      dinero: progresoCarrera.dinero
    };
  }
  progresoCarrera.dinero -= siguiente.costo;
  progresoCarrera.nivelCasa = siguiente.nivel;
  persistirProgreso();
  audio.reproducirCajaRegistradora();
  const nuevosLogros = evaluarLogros();
  emitirCambioEconomia('mejora-casa', { nivelCasa: siguiente.nivel, costo: siguiente.costo });
  notificarCambioEstado('mejora-casa', { nivelCasa: siguiente.nivel, infoCasa: siguiente });
  return {
    ok: true,
    motivo: 'mejorada',
    nivelCasa: siguiente.nivel,
    infoCasa: { ...siguiente },
    costo: siguiente.costo,
    dinero: progresoCarrera.dinero,
    nuevosLogros
  };
}

export function acreditarDinero(monto, motivo = 'bono') {
  const cantidad = esNumeroValido(monto) && monto > 0 ? Math.round(monto) : 0;
  if (cantidad <= 0) {
    return progresoCarrera.dinero;
  }
  progresoCarrera.dinero += cantidad;
  progresoCarrera.gananciasTotales += cantidad;
  persistirProgreso();
  evaluarLogros();
  emitirCambioEconomia(motivo, { monto: cantidad });
  return progresoCarrera.dinero;
}

export function solicitarAdelantoDonRogelio() {
  if (progresoCarrera.dinero > 0) {
    return {
      ok: false,
      motivo: 'tiene_fondos',
      dinero: progresoCarrera.dinero
    };
  }
  progresoCarrera.dinero += ADELANTO_DON_ROGELIO;
  progresoCarrera.estadisticas.adelantosRecibidos += 1;
  persistirProgreso();
  audio.reproducirCajaRegistradora();
  emitirCambioEconomia('adelanto', { monto: ADELANTO_DON_ROGELIO });
  notificarCambioEstado('adelanto', { monto: ADELANTO_DON_ROGELIO });
  return {
    ok: true,
    motivo: 'adelanto_otorgado',
    monto: ADELANTO_DON_ROGELIO,
    dinero: progresoCarrera.dinero
  };
}

export function registrarMulta(opciones = {}) {
  const opts = opciones && typeof opciones === 'object' ? opciones : {};
  const motivo = typeof opts.motivo === 'string' && opts.motivo ? opts.motivo : 'fuera_de_carretera';
  const montoDefecto = motivo === 'fauna' || motivo === 'peaton' ? MULTA_FAUNA_PEATON : MULTA_FUERA_CARRETERA;
  const monto = limitar(Math.round(esNumeroValido(opts.monto) ? opts.monto : montoDefecto), MULTA_MINIMA, MULTA_MAXIMA);
  const descuentoReal = Math.min(progresoCarrera.dinero, monto);
  progresoCarrera.dinero = Math.max(0, progresoCarrera.dinero - monto);
  progresoCarrera.multasTotales += monto;
  progresoCarrera.estadisticas.multasPagadas += 1;
  multasTurno += monto;
  cantidadMultasTurno += 1;
  secuenciaMulta += 1;

  const titulo = motivo === 'fauna'
    ? 'MULTA POR ATROPELLO DE FAUNA'
    : motivo === 'peaton'
      ? 'MULTA POR IMPRUDENCIA CON PEATÓN'
      : 'MULTA FUERA DE CARRETERA';

  ultimaMulta = {
    id: secuenciaMulta,
    motivo,
    titulo,
    monto,
    descuentoReal,
    dineroRestante: progresoCarrera.dinero,
    tiempo: Math.round(tiempoTranscurrido * 100) / 100
  };

  persistirProgreso();
  if (opts.silencioso !== true) {
    audio.reproducirSirenaMulta();
  }
  if (typeof dependencias.alMulta === 'function') {
    dependencias.alMulta({ ...ultimaMulta });
  }
  emitirCambioEconomia('multa', { ...ultimaMulta });
  notificarCambioEstado('multa', { ...ultimaMulta });
  return { ...ultimaMulta };
}

export function marcarCinematicaVista(vista = true, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  progresoCarrera.cinematicaVista = Boolean(vista);
  persistirProgreso();
  return progresoCarrera.cinematicaVista;
}

export function esCinematicaVista() {
  return Boolean(progresoCarrera.cinematicaVista);
}

export function cargarProgresoPersistido(storageExplicito = null) {
  storageProgresoActivo = storageExplicito || storageProgresoActivo;
  progresoCarrera = leerProgresoStorage(storageProgresoActivo);
  const esBrowserLocal = typeof window !== 'undefined' && (!storageExplicito || storageExplicito === window.localStorage);
  if (esBrowserLocal && progresoCarrera && !progresoCarrera.economiaVersionV4 && Number(progresoCarrera.dinero) > 1200) {
    progresoCarrera.dinero = 350;
    progresoCarrera.economiaVersionV4 = true;
    guardarProgresoStorage(progresoCarrera, storageProgresoActivo);
  }
  return {
    ...progresoCarrera,
    logrosDesbloqueados: { ...progresoCarrera.logrosDesbloqueados },
    estadisticas: { ...progresoCarrera.estadisticas },
    garaje: {
      ...progresoCarrera.garaje,
      vehiculosDesbloqueados: [...progresoCarrera.garaje.vehiculosDesbloqueados],
      mejoras: { ...progresoCarrera.garaje.mejoras },
      pinturasDesbloqueadas: [...progresoCarrera.garaje.pinturasDesbloqueadas],
      sombrerosDesbloqueados: [...progresoCarrera.garaje.sombrerosDesbloqueados]
    }
  };
}

export function guardarProgresoPersistido(storageExplicito = null) {
  storageProgresoActivo = storageExplicito || storageProgresoActivo;
  return escribirProgresoStorage(progresoCarrera, storageProgresoActivo);
}

export function reiniciarProgresoCarrera(storageExplicito = null) {
  storageProgresoActivo = storageExplicito || storageProgresoActivo;
  progresoCarrera = crearProgresoPorDefecto();
  gananciasTurno = 0;
  multasTurno = 0;
  cantidadMultasTurno = 0;
  ultimoCobro = null;
  ultimaMulta = null;
  logrosPendientesCola = [];
  escudoParachoquesRestante = 0;
  ultimoEventoChoque = null;
  inicializarCargaTurno('estandar');
  reiniciarTiempoEscala();
  persistirProgreso();
  emitirCambioEconomia('reinicio-carrera');
  emitirCambioGaraje('reinicio-carrera');
  return obtenerEconomia();
}

function obtenerDefinicionVehiculo(idVehiculo) {
  return CATALOGO_VEHICULOS.find(v => v.id === idVehiculo) || CATALOGO_VEHICULOS[0];
}

function obtenerDefinicionMejora(idMejora) {
  return CATALOGO_MEJORAS.find(m => m.id === idMejora) || null;
}

function obtenerDefinicionPintura(idPintura) {
  return PALETAS_PINTURA.find(p => p.id === idPintura) || PALETAS_PINTURA[0];
}

function obtenerDefinicionSombrero(idSombrero) {
  return CATALOGO_SOMBREROS.find(s => s.id === idSombrero) || CATALOGO_SOMBREROS[0];
}

function obtenerDefinicionCarga(tipoCarga) {
  return TIPOS_CARGA.find(c => c.id === tipoCarga) || TIPOS_CARGA[0];
}

function inicializarCargaTurno(tipoCarga = null) {
  const elegido = obtenerDefinicionCarga(tipoCarga || progresoCarrera.garaje.tipoCargaSeleccionado);
  estadoCargaTurno = {
    tipoCarga: elegido.id,
    nombre: elegido.nombre,
    etiqueta: elegido.etiqueta,
    masa: elegido.masa,
    factorPropina: elegido.factorPropina,
    integridadDelicada: 100,
    grietas: 0,
    tiempoExplosivo: elegido.tiempoDetonacion,
    tiempoExplosivoLimite: elegido.tiempoDetonacion,
    detonaciones: 0,
    rota: false
  };
  estadoQuimicaCarga = quimicaCarga.createState();
  bahiaQuimicaCarga = crearBahiaCargaDesdeTipo(elegido.id);
  return { ...estadoCargaTurno };
}

function reiniciarTiempoEscala() {
  estadoTiempoEscala = {
    activo: false,
    enHitStop: false,
    escala: 1,
    slowMoRestante: 0,
    duracionTotal: 0,
    hitStopRestante: 0,
    motivo: null,
    cooldownEsquive: 0,
    totalSlowMoDisparados: estadoTiempoEscala.totalSlowMoDisparados || 0
  };
}

function emitirCambioGaraje(evento, detalle = null) {
  const garaje = obtenerGaraje();
  if (dependencias.vehiculo && typeof dependencias.vehiculo.establecerConfiguracionGaraje === 'function') {
    dependencias.vehiculo.establecerConfiguracionGaraje(garaje);
  }
  if (typeof dependencias.alCambiarGaraje === 'function') {
    dependencias.alCambiarGaraje(garaje, evento, detalle);
  }
}

export function obtenerEspecificacionesActivas() {
  const garaje = progresoCarrera.garaje;
  const veh = obtenerDefinicionVehiculo(garaje.vehiculoActual);
  const mejoras = normalizarMejoras(garaje.mejoras);
  const pintura = obtenerDefinicionPintura(garaje.pinturaActual);
  const sombrero = obtenerDefinicionSombrero(garaje.sombreroActual);
  const nivelRed = mejoras['red-sujecion'];
  const nivelParachoques = mejoras['parachoques-reforzado'];
  const nivelNeumaticos = mejoras['neumaticos-todo-clima'];
  const nivelNitro = mejoras['tanque-nitro'];
  const nivelBocina = mejoras['bocina-sonica'];

  const multiplicadorRadioBocina = nivelBocina === 0 ? 1 : 1.5 + nivelBocina * 0.5;

  return {
    vehiculoId: veh.id,
    vehiculoNombre: veh.nombre,
    vehiculoTipo: veh.tipo,
    stats: { ...veh.stats },
    mejoras: { ...mejoras },
    pintura: { ...pintura },
    sombrero: { ...sombrero },
    tipoCarga: garaje.tipoCargaSeleccionado,
    retencionCajasFactor: Number((veh.stats.retencionCajas * (1 + nivelRed * 0.55)).toFixed(3)),
    amortiguacionReboteCajas: Number(limitar(1 - nivelRed * 0.25, 0.25, 1).toFixed(3)),
    escudosParachoquesMax: nivelParachoques,
    escudoParachoquesRestante,
    bonoAgarreHielo: Number((veh.stats.agarreHielo + nivelNeumaticos * 0.24).toFixed(3)),
    bonoAgarreLluvia: Number((veh.stats.agarreLluvia + nivelNeumaticos * 0.24).toFixed(3)),
    consumoNitroFactor: Number(limitar(1 - nivelNitro * 0.2, 0.4, 1).toFixed(3)),
    recargaNitroFactor: Number((1 + nivelNitro * 0.35).toFixed(3)),
    radioBocinaFactor: Number(multiplicadorRadioBocina.toFixed(2)),
    radioBocinaMetros: Number((10 * multiplicadorRadioBocina).toFixed(1))
  };
}

export function obtenerGaraje() {
  const garaje = progresoCarrera.garaje;
  const mejoras = normalizarMejoras(garaje.mejoras);
  return {
    dinero: progresoCarrera.dinero,
    vehiculoActual: garaje.vehiculoActual,
    vehiculosDesbloqueados: [...garaje.vehiculosDesbloqueados],
    mejoras: { ...mejoras },
    pinturaActual: garaje.pinturaActual,
    pinturasDesbloqueadas: [...garaje.pinturasDesbloqueadas],
    sombreroActual: garaje.sombreroActual,
    sombrerosDesbloqueados: [...garaje.sombrerosDesbloqueados],
    tipoCargaSeleccionado: garaje.tipoCargaSeleccionado,
    escudoParachoquesRestante,
    especificacionesActivas: obtenerEspecificacionesActivas(),
    catalogoVehiculos: CATALOGO_VEHICULOS.map(v => ({
      ...v,
      stats: { ...v.stats },
      desbloqueado: garaje.vehiculosDesbloqueados.includes(v.id),
      equipado: garaje.vehiculoActual === v.id
    })),
    catalogoMejoras: CATALOGO_MEJORAS.map(m => {
      const nivelActual = mejoras[m.id] || 0;
      const costoSiguiente = nivelActual < m.nivelMaximo ? m.costos[nivelActual] : null;
      return {
        ...m,
        costos: [...m.costos],
        nivelActual,
        costoSiguiente,
        enMaximo: nivelActual >= m.nivelMaximo
      };
    }),
    paletasPintura: PALETAS_PINTURA.map(p => ({
      ...p,
      desbloqueada: garaje.pinturasDesbloqueadas.includes(p.id),
      equipada: garaje.pinturaActual === p.id
    })),
    catalogoSombreros: CATALOGO_SOMBREROS.map(s => ({
      ...s,
      desbloqueado: garaje.sombrerosDesbloqueados.includes(s.id),
      equipado: garaje.sombreroActual === s.id
    })),
    tiposCarga: TIPOS_CARGA.map(c => ({
      ...c,
      seleccionada: garaje.tipoCargaSeleccionado === c.id
    }))
  };
}

export function comprarVehiculo(idVehiculo, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const definicion = CATALOGO_VEHICULOS.find(v => v.id === idVehiculo);
  if (!definicion) {
    return { ok: false, motivo: 'vehiculo_invalido', dinero: progresoCarrera.dinero };
  }
  const garaje = progresoCarrera.garaje;
  if (garaje.vehiculosDesbloqueados.includes(definicion.id)) {
    garaje.vehiculoActual = definicion.id;
    persistirProgreso();
    emitirCambioGaraje('seleccionar-vehiculo', { vehiculoId: definicion.id });
    return { ok: true, motivo: 'ya_desbloqueado', vehiculoId: definicion.id, dinero: progresoCarrera.dinero };
  }
  if (progresoCarrera.dinero < definicion.costo) {
    return { ok: false, motivo: 'fondos_insuficientes', costo: definicion.costo, dinero: progresoCarrera.dinero };
  }
  progresoCarrera.dinero -= definicion.costo;
  garaje.vehiculosDesbloqueados.push(definicion.id);
  garaje.vehiculoActual = definicion.id;
  persistirProgreso();
  audio.reproducirCajaRegistradora();
  emitirCambioEconomia('compra-vehiculo', { vehiculoId: definicion.id, costo: definicion.costo });
  emitirCambioGaraje('compra-vehiculo', { vehiculoId: definicion.id, costo: definicion.costo });
  notificarCambioEstado('compra-vehiculo', { vehiculoId: definicion.id });
  return {
    ok: true,
    motivo: 'comprado',
    vehiculoId: definicion.id,
    costo: definicion.costo,
    dinero: progresoCarrera.dinero
  };
}

export function seleccionarVehiculo(idVehiculo, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const garaje = progresoCarrera.garaje;
  if (!garaje.vehiculosDesbloqueados.includes(idVehiculo)) {
    return { ok: false, motivo: 'bloqueado', vehiculoActual: garaje.vehiculoActual };
  }
  garaje.vehiculoActual = idVehiculo;
  persistirProgreso();
  emitirCambioGaraje('seleccionar-vehiculo', { vehiculoId: idVehiculo });
  notificarCambioEstado('vehiculo-seleccionado', { vehiculoId: idVehiculo });
  return { ok: true, motivo: 'seleccionado', vehiculoActual: idVehiculo };
}

export function comprarMejoraTaller(idMejora, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const definicion = obtenerDefinicionMejora(idMejora);
  if (!definicion) {
    return { ok: false, motivo: 'mejora_invalida', dinero: progresoCarrera.dinero };
  }
  const garaje = progresoCarrera.garaje;
  const nivelActual = garaje.mejoras[definicion.id] || 0;
  if (nivelActual >= definicion.nivelMaximo) {
    return { ok: false, motivo: 'nivel_maximo', mejoraId: definicion.id, nivel: nivelActual, dinero: progresoCarrera.dinero };
  }
  const costo = definicion.costos[nivelActual];
  if (progresoCarrera.dinero < costo) {
    return { ok: false, motivo: 'fondos_insuficientes', mejoraId: definicion.id, costo, nivel: nivelActual, dinero: progresoCarrera.dinero };
  }
  progresoCarrera.dinero -= costo;
  const nuevoNivel = nivelActual + 1;
  garaje.mejoras[definicion.id] = nuevoNivel;
  if (definicion.id === 'parachoques-reforzado') {
    escudoParachoquesRestante = Math.max(escudoParachoquesRestante, nuevoNivel);
  }
  persistirProgreso();
  audio.reproducirCajaRegistradora();
  emitirCambioEconomia('mejora-taller', { mejoraId: definicion.id, nivel: nuevoNivel, costo });
  emitirCambioGaraje('mejora-taller', { mejoraId: definicion.id, nivel: nuevoNivel, costo });
  notificarCambioEstado('mejora-taller', { mejoraId: definicion.id, nivel: nuevoNivel });
  return {
    ok: true,
    motivo: 'mejorada',
    mejoraId: definicion.id,
    nivel: nuevoNivel,
    costo,
    dinero: progresoCarrera.dinero
  };
}

export function comprarPintura(idPintura, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const definicion = PALETAS_PINTURA.find(p => p.id === idPintura);
  if (!definicion) {
    return { ok: false, motivo: 'pintura_invalida', dinero: progresoCarrera.dinero };
  }
  const garaje = progresoCarrera.garaje;
  if (garaje.pinturasDesbloqueadas.includes(definicion.id)) {
    garaje.pinturaActual = definicion.id;
    persistirProgreso();
    emitirCambioGaraje('seleccionar-pintura', { pinturaId: definicion.id });
    return { ok: true, motivo: 'ya_desbloqueada', pinturaId: definicion.id, dinero: progresoCarrera.dinero };
  }
  if (progresoCarrera.dinero < definicion.costo) {
    return { ok: false, motivo: 'fondos_insuficientes', costo: definicion.costo, dinero: progresoCarrera.dinero };
  }
  progresoCarrera.dinero -= definicion.costo;
  garaje.pinturasDesbloqueadas.push(definicion.id);
  garaje.pinturaActual = definicion.id;
  persistirProgreso();
  audio.reproducirCajaRegistradora();
  emitirCambioEconomia('compra-pintura', { pinturaId: definicion.id, costo: definicion.costo });
  emitirCambioGaraje('compra-pintura', { pinturaId: definicion.id, costo: definicion.costo });
  return { ok: true, motivo: 'comprada', pinturaId: definicion.id, costo: definicion.costo, dinero: progresoCarrera.dinero };
}

export function seleccionarPintura(idPintura, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const garaje = progresoCarrera.garaje;
  if (!garaje.pinturasDesbloqueadas.includes(idPintura)) {
    return { ok: false, motivo: 'bloqueada', pinturaActual: garaje.pinturaActual };
  }
  garaje.pinturaActual = idPintura;
  persistirProgreso();
  emitirCambioGaraje('seleccionar-pintura', { pinturaId: idPintura });
  return { ok: true, motivo: 'seleccionada', pinturaActual: idPintura };
}

export function comprarSombrero(idSombrero, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const definicion = CATALOGO_SOMBREROS.find(s => s.id === idSombrero);
  if (!definicion) {
    return { ok: false, motivo: 'sombrero_invalido', dinero: progresoCarrera.dinero };
  }
  const garaje = progresoCarrera.garaje;
  if (garaje.sombrerosDesbloqueados.includes(definicion.id)) {
    garaje.sombreroActual = definicion.id;
    persistirProgreso();
    emitirCambioGaraje('seleccionar-sombrero', { sombreroId: definicion.id });
    return { ok: true, motivo: 'ya_desbloqueado', sombreroId: definicion.id, dinero: progresoCarrera.dinero };
  }
  if (progresoCarrera.dinero < definicion.costo) {
    return { ok: false, motivo: 'fondos_insuficientes', costo: definicion.costo, dinero: progresoCarrera.dinero };
  }
  progresoCarrera.dinero -= definicion.costo;
  garaje.sombrerosDesbloqueados.push(definicion.id);
  garaje.sombreroActual = definicion.id;
  persistirProgreso();
  audio.reproducirCajaRegistradora();
  emitirCambioEconomia('compra-sombrero', { sombreroId: definicion.id, costo: definicion.costo });
  emitirCambioGaraje('compra-sombrero', { sombreroId: definicion.id, costo: definicion.costo });
  return { ok: true, motivo: 'comprado', sombreroId: definicion.id, costo: definicion.costo, dinero: progresoCarrera.dinero };
}

export function seleccionarSombrero(idSombrero, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const garaje = progresoCarrera.garaje;
  if (!garaje.sombrerosDesbloqueados.includes(idSombrero)) {
    return { ok: false, motivo: 'bloqueado', sombreroActual: garaje.sombreroActual };
  }
  garaje.sombreroActual = idSombrero;
  persistirProgreso();
  emitirCambioGaraje('seleccionar-sombrero', { sombreroId: idSombrero });
  return { ok: true, motivo: 'seleccionado', sombreroActual: idSombrero };
}

export function seleccionarTipoCarga(tipoCarga, storageExplicito = null) {
  if (storageExplicito) {
    storageProgresoActivo = storageExplicito;
  }
  const definicion = TIPOS_CARGA.find(c => c.id === tipoCarga);
  if (!definicion) {
    return { ok: false, motivo: 'carga_invalida', tipoCarga: progresoCarrera.garaje.tipoCargaSeleccionado };
  }
  progresoCarrera.garaje.tipoCargaSeleccionado = definicion.id;
  inicializarCargaTurno(definicion.id);
  persistirProgreso();
  if (dependencias.vehiculo && typeof dependencias.vehiculo.establecerTipoCarga === 'function') {
    dependencias.vehiculo.establecerTipoCarga(definicion.id);
  }
  emitirCambioGaraje('seleccionar-carga', { tipoCarga: definicion.id });
  return { ok: true, motivo: 'seleccionada', tipoCarga: definicion.id, carga: obtenerEstadoCarga() };
}

export function configurarCargaTurno(tipoCarga) {
  const carga = inicializarCargaTurno(tipoCarga);
  if (dependencias.vehiculo && typeof dependencias.vehiculo.establecerTipoCarga === 'function') {
    dependencias.vehiculo.establecerTipoCarga(carga.tipoCarga);
  }
  notificarCambioEstado('carga-configurada', carga);
  return carga;
}

export function obtenerEstadoCarga() {
  return {
    ...estadoCargaTurno,
    tiempoExplosivo:
      estadoCargaTurno.tiempoExplosivo !== null
        ? Math.round(estadoCargaTurno.tiempoExplosivo * 100) / 100
        : null,
    integridadDelicada: Math.round(estadoCargaTurno.integridadDelicada * 10) / 10
  };
}

export function reportarTelemetriaCarga(datos = {}) {
  if (!datos || typeof datos !== 'object') {
    return obtenerEstadoCarga();
  }
  if (typeof datos.tipoCarga === 'string' && TIPOS_CARGA.some(c => c.id === datos.tipoCarga)) {
    if (datos.tipoCarga !== estadoCargaTurno.tipoCarga) {
      inicializarCargaTurno(datos.tipoCarga);
    }
  }
  if (esNumeroValido(datos.integridadDelicada)) {
    estadoCargaTurno.integridadDelicada = limitar(datos.integridadDelicada, 0, 100);
    estadoCargaTurno.grietas =
      estadoCargaTurno.integridadDelicada >= 75
        ? 0
        : estadoCargaTurno.integridadDelicada >= 45
          ? 1
          : estadoCargaTurno.integridadDelicada > 0
            ? 2
            : 3;
    estadoCargaTurno.rota = estadoCargaTurno.integridadDelicada <= 0;
  }
  if (esNumeroValido(datos.tiempoExplosivo)) {
    estadoCargaTurno.tiempoExplosivo = Math.max(0, datos.tiempoExplosivo);
  }
  return obtenerEstadoCarga();
}

export function activarHitStop(duracion = DURACION_HIT_STOP_DEFECTO, motivo = 'impacto') {
  const seg = esNumeroValido(duracion) && duracion > 0 ? Math.min(duracion, 0.25) : DURACION_HIT_STOP_DEFECTO;
  estadoTiempoEscala.hitStopRestante = Math.max(estadoTiempoEscala.hitStopRestante, seg);
  estadoTiempoEscala.enHitStop = true;
  estadoTiempoEscala.activo = true;
  estadoTiempoEscala.motivo = motivo;
  return obtenerEstadoTiempoEscala();
}

export function activarSlowMo(opciones = {}) {
  const opts = opciones && typeof opciones === 'object' ? opciones : {};
  const escala = esNumeroValido(opts.escala) ? limitar(opts.escala, 0.1, 0.95) : ESCALA_SLOW_MO;
  const duracion = esNumeroValido(opts.duracion) && opts.duracion > 0 ? opts.duracion : DURACION_SLOW_MO;
  const hitStop = esNumeroValido(opts.hitStop) && opts.hitStop >= 0 ? opts.hitStop : DURACION_HIT_STOP_DEFECTO;
  const motivo = typeof opts.motivo === 'string' && opts.motivo ? opts.motivo : 'dramatico';

  estadoTiempoEscala.activo = true;
  estadoTiempoEscala.escala = escala;
  estadoTiempoEscala.slowMoRestante = Math.max(estadoTiempoEscala.slowMoRestante, duracion);
  estadoTiempoEscala.duracionTotal = Math.max(estadoTiempoEscala.duracionTotal, duracion);
  estadoTiempoEscala.motivo = motivo;
  estadoTiempoEscala.totalSlowMoDisparados += 1;
  if (hitStop > 0) {
    estadoTiempoEscala.hitStopRestante = Math.max(estadoTiempoEscala.hitStopRestante, hitStop);
    estadoTiempoEscala.enHitStop = true;
  }
  const resumen = obtenerEstadoTiempoEscala();
  if (typeof dependencias.alSlowMo === 'function') {
    dependencias.alSlowMo(resumen);
  }
  notificarCambioEstado('slow-mo', resumen);
  return resumen;
}

export function obtenerEstadoTiempoEscala() {
  const enHitStop = estadoTiempoEscala.hitStopRestante > 0;
  const slowMoActivo = estadoTiempoEscala.slowMoRestante > 0;
  const escalaEfectiva = enHitStop ? 0 : slowMoActivo ? estadoTiempoEscala.escala : 1;
  return {
    activo: enHitStop || slowMoActivo,
    enHitStop,
    slowMoActivo,
    escala: escalaEfectiva,
    escalaSlowMo: estadoTiempoEscala.escala,
    slowMoRestante: Math.round(estadoTiempoEscala.slowMoRestante * 1000) / 1000,
    hitStopRestante: Math.round(estadoTiempoEscala.hitStopRestante * 1000) / 1000,
    motivo: enHitStop || slowMoActivo ? estadoTiempoEscala.motivo : null,
    totalSlowMoDisparados: estadoTiempoEscala.totalSlowMoDisparados
  };
}

export function aplicarEscalaTiempo(dtReal) {
  const real = esNumeroValido(dtReal) && dtReal > 0 ? Math.min(dtReal, 0.25) : 0;
  if (estadoTiempoEscala.cooldownEsquive > 0) {
    estadoTiempoEscala.cooldownEsquive = Math.max(0, estadoTiempoEscala.cooldownEsquive - real);
  }
  if (estadoTiempoEscala.hitStopRestante > 0) {
    estadoTiempoEscala.hitStopRestante = Math.max(0, estadoTiempoEscala.hitStopRestante - real);
    estadoTiempoEscala.enHitStop = estadoTiempoEscala.hitStopRestante > 0;
    return {
      dtEscalado: 0,
      dtReal: real,
      escala: 0,
      enHitStop: true,
      slowMoActivo: estadoTiempoEscala.slowMoRestante > 0,
      motivo: estadoTiempoEscala.motivo
    };
  }
  estadoTiempoEscala.enHitStop = false;
  if (estadoTiempoEscala.slowMoRestante > 0) {
    const escala = estadoTiempoEscala.escala;
    estadoTiempoEscala.slowMoRestante = Math.max(0, estadoTiempoEscala.slowMoRestante - real);
    if (estadoTiempoEscala.slowMoRestante <= 0) {
      estadoTiempoEscala.activo = false;
      estadoTiempoEscala.escala = 1;
      estadoTiempoEscala.motivo = null;
    }
    return {
      dtEscalado: real * escala,
      dtReal: real,
      escala,
      enHitStop: false,
      slowMoActivo: true,
      motivo: estadoTiempoEscala.motivo
    };
  }
  estadoTiempoEscala.activo = false;
  estadoTiempoEscala.escala = 1;
  return {
    dtEscalado: real,
    dtReal: real,
    escala: 1,
    enHitStop: false,
    slowMoActivo: false,
    motivo: null
  };
}

export function registrarDetonacionCarga(detalle = {}) {
  if (obtenerEstadoPartida() !== ESTADOS_PARTIDA.JUGANDO) {
    return { ok: false, motivo: 'estado_invalido' };
  }
  estadoCargaTurno.detonaciones += 1;
  const def = obtenerDefinicionCarga('explosivo');
  estadoCargaTurno.tiempoExplosivo = def.tiempoDetonacion;
  audio.reproducirExplosion();
  const slowMo = activarSlowMo({
    escala: ESCALA_SLOW_MO,
    duracion: DURACION_SLOW_MO,
    hitStop: 0.09,
    motivo: 'explosion-barril'
  });
  if (dependencias.vehiculo && typeof dependencias.vehiculo.aplicarImpulsoExplosivo === 'function') {
    dependencias.vehiculo.aplicarImpulsoExplosivo(1.15);
  }
  const descontada = registrarChoque({
    ...(detalle && typeof detalle === 'object' ? detalle : {}),
    motivo: 'explosion-barril',
    ignorarEscudo: true,
    silencioso: true
  });
  notificarCambioEstado('detonacion-carga', {
    detonaciones: estadoCargaTurno.detonaciones,
    slowMo,
    descontada
  });
  return {
    ok: true,
    detonaciones: estadoCargaTurno.detonaciones,
    cajasRestantes: cajasDisponibles,
    slowMo
  };
}

export function registrarRupturaCargaDelicada(detalle = {}) {
  if (obtenerEstadoPartida() !== ESTADOS_PARTIDA.JUGANDO) {
    return { ok: false, motivo: 'estado_invalido' };
  }
  audio.reproducirRupturaVidrio();
  estadoCargaTurno.integridadDelicada = 100;
  estadoCargaTurno.grietas = 0;
  estadoCargaTurno.rota = false;
  const descontada = registrarChoque({
    ...(detalle && typeof detalle === 'object' ? detalle : {}),
    motivo: 'carga-delicada-rota',
    ignorarEscudo: true,
    silencioso: true
  });
  notificarCambioEstado('ruptura-carga-delicada', { cajasRestantes: cajasDisponibles, descontada });
  return { ok: true, cajasRestantes: cajasDisponibles, descontada };
}

export function registrarEsquiveCercano(distancia, detalle = {}) {
  if (obtenerEstadoPartida() !== ESTADOS_PARTIDA.JUGANDO) {
    return { ok: false, motivo: 'estado_invalido' };
  }
  const dist = esNumeroValido(distancia) ? distancia : Infinity;
  if (dist > UMBRAL_ESQUIVE_CERCANO) {
    return { ok: false, motivo: 'muy_lejos', distancia: dist };
  }
  if (estadoTiempoEscala.cooldownEsquive > 0) {
    return { ok: false, motivo: 'en_cooldown', cooldown: estadoTiempoEscala.cooldownEsquive };
  }
  estadoTiempoEscala.cooldownEsquive = 2.6;
  puntuacion += 80;
  const slowMo = activarSlowMo({
    escala: ESCALA_SLOW_MO,
    duracion: DURACION_SLOW_MO,
    hitStop: 0.045,
    motivo: 'esquive-cercano'
  });
  notificarCambioEstado('esquive-cercano', {
    distancia: Math.round(dist * 100) / 100,
    obstaculoId: detalle?.obstaculoId || null,
    slowMo
  });
  return {
    ok: true,
    distancia: Math.round(dist * 100) / 100,
    bonoPuntos: 80,
    slowMo
  };
}

export function obtenerUltimoEventoChoque() {
  return ultimoEventoChoque ? { ...ultimoEventoChoque } : null;
}

inicializarTemporizadoresTurno(mapaActual);

export function calcularEstrellas(cajas = cajasDisponibles, tiempo = tiempoTranscurrido, mapaId = mapaActual) {
  let cajasEval = cajas;
  let tiempoEval = tiempo;
  let mapaEval = mapaId;

  if (cajas && typeof cajas === 'object') {
    cajasEval = cajas.cajas ?? cajas.cajasDisponibles ?? cajasDisponibles;
    tiempoEval = cajas.tiempo ?? cajas.tiempoTranscurrido ?? tiempoTranscurrido;
    mapaEval = cajas.mapaId ?? cajas.mapaActual ?? mapaActual;
  }

  const cajasNum = esNumeroValido(cajasEval) ? cajasEval : 0;
  const tiempoNum = esNumeroValido(tiempoEval) ? Math.max(0, tiempoEval) : 0;

  if (cajasNum <= 0) {
    return 0;
  }

  const meta = obtenerMetaTiempoMapa(normalizarMapaId(mapaEval));
  if (cajasNum >= 4 && tiempoNum <= meta.oro) {
    return 3;
  }
  if (cajasNum >= 4 || (cajasNum >= 3 && tiempoNum <= meta.plata)) {
    return 2;
  }
  return 1;
}

function guardarRecordVictoria() {
  const clave = mapaActual;
  const previo = recordsPorMapa[clave] || {
    estrellas: 0,
    mejorPuntuacion: 0,
    mejorTiempo: null,
    victorias: 0
  };
  const tiempoRedondeado = Math.round(tiempoTranscurrido * 100) / 100;
  const mejorTiempo =
    previo.mejorTiempo === null || (tiempoRedondeado > 0 && tiempoRedondeado < previo.mejorTiempo)
      ? tiempoRedondeado
      : previo.mejorTiempo;

  recordsPorMapa = {
    ...recordsPorMapa,
    [clave]: {
      estrellas: Math.max(previo.estrellas || 0, estrellasObtenidas),
      mejorPuntuacion: Math.max(previo.mejorPuntuacion || 0, puntuacion),
      mejorTiempo,
      victorias: (previo.victorias || 0) + 1
    }
  };
  guardarRecordsPersistidos(recordsPorMapa);
}

function notificarCambioEstado(evento, extra = null) {
  if (typeof dependencias.alCambiarEstado === 'function') {
    dependencias.alCambiarEstado(getEstadoPartida(), evento, extra);
  }
}

export function obtenerEstadoPartida() {
  if (estadoActual === ESTADOS_PARTIDA.MENU) {
    return ESTADOS_PARTIDA.MENU;
  }
  if (!turnoInfinito.activo && puestosAtendidos.size >= ENTREGAS_NECESARIAS) {
    estadoActual = ESTADOS_PARTIDA.VICTORIA;
    return ESTADOS_PARTIDA.VICTORIA;
  }
  if (cajasDisponibles <= 0 || (turnoInfinito.activo && turnoInfinito.tiempoRestante <= 0)) {
    estadoActual = ESTADOS_PARTIDA.DERROTA;
    return ESTADOS_PARTIDA.DERROTA;
  }
  estadoActual = ESTADOS_PARTIDA.JUGANDO;
  return ESTADOS_PARTIDA.JUGANDO;
}

export function esPuestoAtendido(puestoId) {
  return puestosAtendidos.has(puestoId);
}

export function obtenerResumenPartida() {
  return {
    cajas: cajasDisponibles,
    entregas: puestosAtendidos.size,
    entregasNecesarias: ENTREGAS_NECESARIAS,
    estado: obtenerEstadoPartida()
  };
}

export function getEstadoPartida() {
  const estado = obtenerEstadoPartida();
  const estrellas = estado === ESTADOS_PARTIDA.VICTORIA ? estrellasObtenidas : 0;
  const recordActual = recordsPorMapa[mapaActual]
    ? { ...recordsPorMapa[mapaActual] }
    : { estrellas: 0, mejorPuntuacion: 0, mejorTiempo: null, victorias: 0 };

  return {
    cajasDisponibles,
    cajas: cajasDisponibles,
    cajasIniciales: CAJAS_INICIALES,
    entregasCompletadas: puestosAtendidos.size,
    entregas: puestosAtendidos.size,
    entregasNecesarias: ENTREGAS_NECESARIAS,
    puestosAtendidos: Array.from(puestosAtendidos),
    mapaActual,
    tiempoTranscurrido: Math.round(tiempoTranscurrido * 100) / 100,
    choquesSufridos,
    puntuacion,
    estrellas,
    estado,
    audioActivo: audio.estaAudioActivo(),
    musicaActiva: audio.estaMusicaActiva(),
    recordMapa: recordActual,
    recordsPorMapa: { ...recordsPorMapa },
    historialEntregas: historialEntregas.map(item => ({ ...item })),
    economia: obtenerEconomia(),
    dinero: progresoCarrera.dinero,
    nivelCasa: progresoCarrera.nivelCasa,
    temporizadorPaquete: obtenerTemporizadorPaquete(),
    radarMulta: obtenerEstadoRadarMulta(),
    logros: obtenerLogros(),
    totalLogrosDesbloqueados: Object.keys(progresoCarrera.logrosDesbloqueados).length,
    garaje: obtenerGaraje(),
    carga: obtenerEstadoCarga(),
    tiempoEscala: obtenerEstadoTiempoEscala(),
    escudoParachoquesRestante,
    turnoInfinito: obtenerEstadoTurnoInfinito(),
    modoCarrera: obtenerEstadoModoCarrera(),
    musicaAdaptativa: audio.obtenerEstadoMusica(),
    salaP2P: obtenerEstadoSalaCarrera(),
    mecanicasAndinas: obtenerResumenMecanicasAndinas()
  };
}

export function obtenerEstadoQuimicaCarga() {
  return {
    estado: {
      ...estadoQuimicaCarga,
      reactionsLog: estadoQuimicaCarga.reactionsLog.slice(-12)
    },
    ultimoReporte: { ...ultimoReporteQuimica },
    items: Array.from(bahiaQuimicaCarga.items.values()).map(it => ({ ...it }))
  };
}

export function configurarBahiaQuimicaCarga(opciones = {}) {
  if (typeof opciones === 'string') {
    bahiaQuimicaCarga = crearBahiaCargaDesdeTipo(opciones);
  } else if (opciones && typeof opciones === 'object') {
    bahiaQuimicaCarga = crearBahiaCargaDesdeTipo(opciones.tipoCarga || estadoCargaTurno.tipoCarga, opciones);
  }
  estadoQuimicaCarga = quimicaCarga.createState();
  return obtenerEstadoQuimicaCarga();
}

export function obtenerEstadoEventosAndinos() {
  return motorEventosAndinos.getState();
}

export function dispararEventoAndino(tipo = TIPOS_EVENTO_ANDINO.HUAICO, contexto = {}) {
  const res = motorEventosAndinos.triggerEvent(
    tipo,
    { biomeId: mapaActual, ...contexto },
    tickSimulacionAndina
  );
  ultimoReporteEventos = motorEventosAndinos.getState();
  const tipoActivo = ultimoReporteEventos.activeEvent ? ultimoReporteEventos.activeEvent.type : null;
  if (res.ok && dependencias.vehiculo && typeof dependencias.vehiculo.aplicarEfectosEventoExterno === 'function') {
    dependencias.vehiculo.aplicarEfectosEventoExterno(ultimoReporteEventos.effects, tipoActivo);
  }
  if (res.ok && dependencias.escenario && typeof dependencias.escenario.aplicarEventoDinamico === 'function') {
    const posActual = contexto.posicion || (dependencias.vehiculo && typeof dependencias.vehiculo.obtenerPosicion === 'function'
      ? dependencias.vehiculo.obtenerPosicion()
      : null);
    dependencias.escenario.aplicarEventoDinamico(ultimoReporteEventos, posActual);
  }
  return res;
}

function sincronizarRadioYMusica(activarReproduccion = false) {
  const audioGlobal = audio.estaAudioActivo();
  radioCumbre.setGlobalAudioEnabled(audioGlobal);
  const st = radioCumbre.getState();
  const silenciarSintetica = Boolean(st.poweredOn || st.muted);
  audio.establecerSilencioMusicaPorRadio(silenciarSintetica);
  if (activarReproduccion && st.poweredOn && !st.muted && audioGlobal) {
    radioCumbre.activatePlayback();
  }
  ultimoReporteRadio = radioCumbre.getState();
  return ultimoReporteRadio;
}

export function obtenerEstadoRadioAndina() {
  return {
    cumbreAM: radioCumbre.getState(),
    paranormal: radioParanormal.getTelemetry(horaDiaAndina),
    horaDiaAndina: Number(horaDiaAndina.toFixed(2)),
    estaciones: RADIO_STATIONS,
    pistasAudio: RADIO_AUDIO_TRACKS,
    dialMusical: RADIO_DIAL_MUSICAL
  };
}

export function sintonizarRadioAndina(freqOEstacion) {
  if (freqOEstacion === undefined || freqOEstacion === null) {
    return sintonizarSiguienteRadioAndina();
  }
  if (!radioCumbre.getState().poweredOn) {
    radioCumbre.setPower(true, tickSimulacionAndina);
  }
  if (typeof freqOEstacion === 'number') {
    const tuned = radioCumbre.tuneFrequency(freqOEstacion, tickSimulacionAndina);
    sincronizarRadioYMusica(true);
    return { ok: true, ...tuned };
  }
  const res = radioCumbre.selectStation(freqOEstacion, tickSimulacionAndina);
  sincronizarRadioYMusica(Boolean(res && res.ok));
  return res;
}

export function sintonizarSiguienteRadioAndina() {
  const res = radioCumbre.cycleStation(tickSimulacionAndina);
  sincronizarRadioYMusica(Boolean(res && res.ok));
  return res;
}

export function alternarRadioAndina(encendida = null) {
  const estadoActualRadio = radioCumbre.getState().poweredOn;
  const siguiente = typeof encendida === 'boolean' ? encendida : !estadoActualRadio;
  const resultado = radioCumbre.setPower(siguiente, tickSimulacionAndina);
  sincronizarRadioYMusica(resultado);
  return resultado;
}

export function alternarSilencioRadioAndina(forzar = null) {
  const silenciada = radioCumbre.toggleMute(forzar, tickSimulacionAndina);
  sincronizarRadioYMusica(!silenciada);
  notificarCambioEstado('radio-silencio', { silenciada });
  return silenciada;
}

export function aplicarDuckingRadioDonRogelio(activo = true, duracionMs = 4200) {
  const factor = activo ? RADIO_DUCKING_ROGELIO : 1;
  const aplicado = radioCumbre.setDuckingFactor(factor, activo ? duracionMs : 0);
  ultimoReporteRadio = radioCumbre.getState();
  return aplicado;
}

export function detenerRadioAndina() {
  radioCumbre.stopPlayback();
  radioCumbre.setDuckingFactor(1, 0);
  ultimoReporteRadio = radioCumbre.getState();
  return ultimoReporteRadio;
}

export function establecerFabricaAudioRadio(fabrica = null) {
  return radioCumbre.setAudioFactory(fabrica);
}

export function establecerHoraAndina(horas = 10) {
  horaDiaAndina = ((Number(horas) % 24) + 24) % 24;
  ultimoReporteParanormal = radioParanormal.getTelemetry(horaDiaAndina);
  return horaDiaAndina;
}

export function ofrecerChallaAndina(contexto = {}) {
  const res = radioParanormal.offerChalla(contexto, tickSimulacionAndina);
  ultimoReporteParanormal = radioParanormal.getTelemetry(horaDiaAndina);
  return res;
}

export function responderPasajeraFantasma(accion = 'respectful_drop', contexto = {}) {
  const res = radioParanormal.respondToPasajera(accion, contexto, tickSimulacionAndina);
  ultimoReporteParanormal = radioParanormal.getTelemetry(horaDiaAndina);
  return res;
}

export function obtenerTuneoChichaPartida() {
  return tuneoChichaPartida.getSnapshot();
}

export function configurarTuneoChichaPartida(config = {}) {
  const snap = tuneoChichaPartida.applyChichaPreset(config);
  if (dependencias.vehiculo && typeof dependencias.vehiculo.configurarTuneoChicha === 'function') {
    dependencias.vehiculo.configurarTuneoChicha(config);
  }
  return snap;
}

export function instalarModFrankensteinPartida(modId) {
  const ok = tuneoChichaPartida.installFrankensteinMod(modId);
  if (ok && dependencias.vehiculo && typeof dependencias.vehiculo.instalarModFrankenstein === 'function') {
    dependencias.vehiculo.instalarModFrankenstein(modId);
  }
  return { ok, tuneo: tuneoChichaPartida.getSnapshot() };
}

export function obtenerResumenMecanicasAndinas() {
  return {
    quimicaCarga: {
      chickensInCabin: estadoQuimicaCarga.chickensInCabin,
      cabinVisionPenalty: estadoQuimicaCarga.cabinVisionPenalty,
      fireworksBurstCount: estadoQuimicaCarga.fireworksBurstCount,
      gasMissileCount: estadoQuimicaCarga.gasMissileCount,
      petrifiedCount: estadoQuimicaCarga.petrifiedCount,
      avalancheNoiseDb: ultimoReporteQuimica.avalancheNoiseDb,
      totalMassKg: ultimoReporteQuimica.totalMassKg
    },
    eventosAndinos: ultimoReporteEventos,
    radio: {
      cumbreAM: ultimoReporteRadio,
      paranormal: ultimoReporteParanormal,
      horaDiaAndina: Number(horaDiaAndina.toFixed(2))
    },
    tuneoChicha: tuneoChichaPartida.getSnapshot(),
    catalogosChicha: {
      frases: CHICHA_BUMPER_PHRASES,
      santitos: SANTITOS_RPG_CATALOG,
      modsFrankenstein: FRANKENSTEIN_MODS
    }
  };
}

let estadoModoCarrera = {
  activo: false,
  submodo: MODOS_CARRERA.INDIVIDUAL,
  mapaId: MAPAS_RUTA[0],
  codigoSala: null,
  participantes: new Map(),
  podio: [],
  finalizada: false,
  tiempoInicio: 0
};

let salaP2PActiva = null;

export function calcularPuntajeCarrera(datos = {}) {
  const opts = datos && typeof datos === 'object' ? datos : {};
  const velocidadPromedioKmh = esNumeroValido(opts.velocidadPromedioKmh)
    ? Math.max(0, opts.velocidadPromedioKmh)
    : esNumeroValido(opts.velocidadKmh)
      ? Math.max(0, opts.velocidadKmh)
      : 0;
  const tiempoSegundos = esNumeroValido(opts.tiempoSegundos) && opts.tiempoSegundos > 0 ? opts.tiempoSegundos : 0;
  const bonoRapidezTiempo = tiempoSegundos > 0 ? Math.max(0, Math.round((120 - tiempoSegundos) * 4)) : 0;
  const puntosVelocidad = Math.round(velocidadPromedioKmh * PESOS_PODIO_CARRERA.VELOCIDAD) + bonoRapidezTiempo;
  const cajasIntactas = esNumeroValido(opts.cajasIntactas)
    ? Math.max(0, Math.round(opts.cajasIntactas))
    : esNumeroValido(opts.cajas)
      ? Math.max(0, Math.round(opts.cajas))
      : 0;
  const entregas = esNumeroValido(opts.entregas) ? Math.max(0, Math.round(opts.entregas)) : 0;
  const multasSoles = esNumeroValido(opts.multasSoles)
    ? Math.max(0, Math.round(opts.multasSoles))
    : esNumeroValido(opts.multas)
      ? Math.max(0, Math.round(opts.multas))
      : 0;

  const puntosPaquetes = cajasIntactas * PESOS_PODIO_CARRERA.PAQUETE_INTACTO;
  const puntosEntregas = entregas * PESOS_PODIO_CARRERA.ENTREGA;
  const descuentoMultas = multasSoles * PESOS_PODIO_CARRERA.PENALIZACION_MULTA;
  const total = Math.max(0, puntosVelocidad + puntosPaquetes + puntosEntregas - descuentoMultas);

  return {
    total,
    puntosVelocidad,
    puntosPaquetes,
    puntosEntregas,
    descuentoMultas,
    velocidadPromedioKmh: Math.round(velocidadPromedioKmh * 10) / 10,
    cajasIntactas,
    entregas,
    multasSoles
  };
}

export function calcularPodioCarrera(participantes = []) {
  const lista = Array.isArray(participantes) ? participantes : [];
  const evaluados = lista.map((item, idx) => {
    const desglose = calcularPuntajeCarrera(item);
    return {
      id: item.id || `corredor-${idx + 1}`,
      nombre: item.nombre || `Corredor ${idx + 1}`,
      esJugador: Boolean(item.esJugador),
      esIA: Boolean(item.esIA),
      esRemoto: Boolean(item.esRemoto),
      vehiculoId: item.vehiculoId || 'la-chatita',
      pinturaId: item.pinturaId || 'naranja-andino',
      cajas: desglose.cajasIntactas,
      entregas: desglose.entregas,
      multas: desglose.multasSoles,
      velocidadPromedioKmh: desglose.velocidadPromedioKmh,
      tiempoSegundos: esNumeroValido(item.tiempoSegundos) ? Math.round(item.tiempoSegundos * 100) / 100 : 0,
      terminado: Boolean(item.terminado),
      puntaje: desglose.total,
      desglose
    };
  });

  evaluados.sort((a, b) => {
    if (b.puntaje !== a.puntaje) return b.puntaje - a.puntaje;
    if (b.entregas !== a.entregas) return b.entregas - a.entregas;
    if (b.cajas !== a.cajas) return b.cajas - a.cajas;
    return a.tiempoSegundos - b.tiempoSegundos;
  });

  const medallas = ['oro', 'plata', 'bronce', 'diploma'];
  return evaluados.map((item, idx) => ({
    ...item,
    posicion: idx + 1,
    medalla: medallas[idx] || 'diploma'
  }));
}

export function iniciarModoCarrera(submodo = MODOS_CARRERA.CARRERA_IA, opciones = {}) {
  const validos = Object.values(MODOS_CARRERA);
  const modo = validos.includes(submodo) ? submodo : MODOS_CARRERA.CARRERA_IA;
  const mapaId = normalizarMapaId(opciones.mapaId || mapaActual);
  estadoModoCarrera = {
    activo: modo !== MODOS_CARRERA.INDIVIDUAL,
    submodo: modo,
    mapaId,
    codigoSala: typeof opciones.codigoSala === 'string' ? normalizarCodigoSala(opciones.codigoSala) : null,
    participantes: new Map(),
    podio: [],
    finalizada: false,
    tiempoInicio: Date.now()
  };

  estadoModoCarrera.participantes.set('jugador-1', {
    id: 'jugador-1',
    nombre: opciones.nombreJugador1 || 'Jugador 1',
    esJugador: true,
    esIA: false,
    esRemoto: false,
    vehiculoId: progresoCarrera.garaje.vehiculoActual,
    pinturaId: progresoCarrera.garaje.pinturaActual,
    x: 0,
    y: 0,
    z: 2,
    yaw: 0,
    velocidadKmh: 0,
    velocidadPromedioKmh: 0,
    muestrasVel: 0,
    sumaVel: 0,
    cajas: CAJAS_INICIALES,
    entregas: 0,
    multas: 0,
    tiempoSegundos: 0,
    terminado: false
  });

  if (modo === MODOS_CARRERA.PANTALLA_DIVIDIDA) {
    estadoModoCarrera.participantes.set('jugador-2', {
      id: 'jugador-2',
      nombre: opciones.nombreJugador2 || 'Jugador 2',
      esJugador: true,
      esIA: false,
      esRemoto: false,
      vehiculoId: 'el-toro',
      pinturaId: 'azul-titicaca',
      x: 2.6,
      y: 0,
      z: 2,
      yaw: 0,
      velocidadKmh: 0,
      velocidadPromedioKmh: 0,
      muestrasVel: 0,
      sumaVel: 0,
      cajas: CAJAS_INICIALES,
      entregas: 0,
      multas: 0,
      tiempoSegundos: 0,
      terminado: false
    });
  }

  reiniciarPartida(mapaId, { ...opciones, enMenu: false });
  notificarCambioEstado('modo-carrera-inicio', obtenerEstadoModoCarrera());
  return obtenerEstadoModoCarrera();
}

export function actualizarParticipanteCarrera(id, datos = {}) {
  if (!id || typeof id !== 'string') {
    return null;
  }
  const previo = estadoModoCarrera.participantes.get(id) || {
    id,
    nombre: datos.nombre || id,
    esJugador: Boolean(datos.esJugador),
    esIA: Boolean(datos.esIA),
    esRemoto: Boolean(datos.esRemoto),
    vehiculoId: datos.vehiculoId || 'la-chatita',
    pinturaId: datos.pinturaId || 'naranja-andino',
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    velocidadKmh: 0,
    velocidadPromedioKmh: 0,
    muestrasVel: 0,
    sumaVel: 0,
    cajas: CAJAS_INICIALES,
    entregas: 0,
    multas: 0,
    tiempoSegundos: 0,
    terminado: false
  };

  const velKmh = esNumeroValido(datos.velocidadKmh) ? Math.max(0, datos.velocidadKmh) : previo.velocidadKmh;
  const muestrasVel = previo.muestrasVel + (esNumeroValido(datos.velocidadKmh) ? 1 : 0);
  const sumaVel = previo.sumaVel + (esNumeroValido(datos.velocidadKmh) ? velKmh : 0);
  const velocidadPromedioKmh = esNumeroValido(datos.velocidadPromedioKmh)
    ? datos.velocidadPromedioKmh
    : muestrasVel > 0
      ? sumaVel / muestrasVel
      : velKmh;

  const actualizado = {
    ...previo,
    ...datos,
    id,
    velocidadKmh: velKmh,
    muestrasVel,
    sumaVel,
    velocidadPromedioKmh: Math.round(velocidadPromedioKmh * 10) / 10
  };
  estadoModoCarrera.participantes.set(id, actualizado);
  return { ...actualizado };
}

export function obtenerEstadoModoCarrera() {
  const lista = Array.from(estadoModoCarrera.participantes.values());
  const clasificacion = calcularPodioCarrera(lista);
  return {
    activo: estadoModoCarrera.activo,
    submodo: estadoModoCarrera.submodo,
    mapaId: estadoModoCarrera.mapaId,
    codigoSala: estadoModoCarrera.codigoSala,
    finalizada: estadoModoCarrera.finalizada,
    participantes: lista.map(p => ({ ...p })),
    clasificacion,
    podio: estadoModoCarrera.finalizada ? estadoModoCarrera.podio.map(p => ({ ...p })) : clasificacion
  };
}

export function finalizarModoCarrera() {
  const lista = Array.from(estadoModoCarrera.participantes.values());
  estadoModoCarrera.podio = calcularPodioCarrera(lista);
  estadoModoCarrera.finalizada = true;
  notificarCambioEstado('modo-carrera-fin', obtenerEstadoModoCarrera());
  return obtenerEstadoModoCarrera();
}

export function salirModoCarrera() {
  estadoModoCarrera = {
    activo: false,
    submodo: MODOS_CARRERA.INDIVIDUAL,
    mapaId: mapaActual,
    codigoSala: null,
    participantes: new Map(),
    podio: [],
    finalizada: false,
    tiempoInicio: 0
  };
  notificarCambioEstado('modo-carrera-salida', obtenerEstadoModoCarrera());
  return obtenerEstadoModoCarrera();
}

const ALFABETO_SALA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generarCodigoSala() {
  let codigo = '';
  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(Math.random() * ALFABETO_SALA.length);
    codigo += ALFABETO_SALA[idx];
  }
  return codigo;
}

export function normalizarCodigoSala(codigo) {
  if (typeof codigo !== 'string') {
    return generarCodigoSala();
  }
  const limpio = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  if (limpio.length === 4) {
    return limpio;
  }
  return (limpio + generarCodigoSala()).slice(0, 4);
}

export function crearSalaP2P(opciones = {}) {
  const opts = opciones && typeof opciones === 'object' ? opciones : {};
  const peerId = opts.peerId || `peer-${Math.random().toString(36).slice(2, 8)}`;
  let nombreLocal = typeof opts.nombre === 'string' && opts.nombre.trim() ? opts.nombre.trim() : 'Repartidor';
  let codigoSala = null;
  let esAnfitrion = false;
  let conectada = false;
  let canalBroadcast = null;
  let peerConnection = null;
  let dataChannel = null;
  let transporte = 'inactivo';
  const peers = new Map();
  const escuchas = new Set();
  const busPersonalizado = opts.bus || null;
  const alRecibirEstado = typeof opts.alRecibirEstado === 'function' ? opts.alRecibirEstado : null;
  const alCambiarPeers = typeof opts.alCambiarPeers === 'function' ? opts.alCambiarPeers : null;

  function emitirMensajeInterno(mensaje) {
    if (!mensaje || typeof mensaje !== 'object' || mensaje.peerId === peerId) {
      return;
    }
    if (mensaje.tipo === 'estado-jugador') {
      const registro = {
        peerId: mensaje.peerId,
        nombre: mensaje.nombre || 'Amigo P2P',
        vehiculoId: mensaje.vehiculoId || 'el-condor',
        pinturaId: mensaje.pinturaId || 'morado-nazca',
        x: esNumeroValido(mensaje.x) ? mensaje.x : 0,
        y: esNumeroValido(mensaje.y) ? mensaje.y : 0,
        z: esNumeroValido(mensaje.z) ? mensaje.z : 2,
        yaw: esNumeroValido(mensaje.yaw) ? mensaje.yaw : 0,
        velocidad: esNumeroValido(mensaje.velocidad) ? mensaje.velocidad : 0,
        velocidadKmh: esNumeroValido(mensaje.velocidadKmh) ? mensaje.velocidadKmh : 0,
        cajas: esNumeroValido(mensaje.cajas) ? mensaje.cajas : CAJAS_INICIALES,
        entregas: esNumeroValido(mensaje.entregas) ? mensaje.entregas : 0,
        multas: esNumeroValido(mensaje.multas) ? mensaje.multas : 0,
        puntaje: esNumeroValido(mensaje.puntaje) ? mensaje.puntaje : 0,
        terminado: Boolean(mensaje.terminado),
        ultimoPing: Date.now()
      };
      peers.set(mensaje.peerId, registro);
      if (alRecibirEstado) {
        alRecibirEstado(registro);
      }
      if (alCambiarPeers) {
        alCambiarPeers(obtenerPeers());
      }
    } else if (mensaje.tipo === 'saludo-sala') {
      if (!peers.has(mensaje.peerId)) {
        peers.set(mensaje.peerId, {
          peerId: mensaje.peerId,
          nombre: mensaje.nombre || 'Amigo P2P',
          vehiculoId: mensaje.vehiculoId || 'el-condor',
          pinturaId: mensaje.pinturaId || 'morado-nazca',
          x: -2.4,
          y: 0,
          z: 3,
          yaw: 0,
          velocidad: 0,
          velocidadKmh: 0,
          cajas: CAJAS_INICIALES,
          entregas: 0,
          multas: 0,
          puntaje: 0,
          terminado: false,
          ultimoPing: Date.now()
        });
        if (alCambiarPeers) {
          alCambiarPeers(obtenerPeers());
        }
      }
    } else if (mensaje.tipo === 'salida-sala') {
      if (peers.delete(mensaje.peerId) && alCambiarPeers) {
        alCambiarPeers(obtenerPeers());
      }
    }
    for (const fn of escuchas) {
      fn(mensaje);
    }
  }

  function despacharPaquete(paquete) {
    if (!conectada || !codigoSala) {
      return false;
    }
    const envoltorio = { ...paquete, peerId, codigoSala, timestamp: Date.now() };
    let enviado = false;
    if (dataChannel && dataChannel.readyState === 'open') {
      try {
        dataChannel.send(JSON.stringify(envoltorio));
        enviado = true;
      } catch {
      }
    }
    if (canalBroadcast && typeof canalBroadcast.postMessage === 'function') {
      try {
        canalBroadcast.postMessage(envoltorio);
        enviado = true;
      } catch {
      }
    }
    if (busPersonalizado && typeof busPersonalizado.publicar === 'function') {
      busPersonalizado.publicar(codigoSala, envoltorio);
      enviado = true;
    }
    return enviado;
  }

  let desuscribirBus = null;

  function conectarTransporte(codigo) {
    desconectarTransporte();
    codigoSala = normalizarCodigoSala(codigo);
    conectada = true;
    transporte = 'local-memoria';

    if (busPersonalizado && typeof busPersonalizado.suscribir === 'function') {
      desuscribirBus = busPersonalizado.suscribir(codigoSala, emitirMensajeInterno);
      transporte = 'bus-inyectado';
    } else if (typeof globalThis !== 'undefined' && typeof globalThis.BroadcastChannel === 'function') {
      try {
        canalBroadcast = new globalThis.BroadcastChannel(`ruta-andina-sala-${codigoSala}`);
        canalBroadcast.onmessage = ev => {
          emitirMensajeInterno(ev ? ev.data : null);
        };
        transporte = 'BroadcastChannel';
      } catch {
        canalBroadcast = null;
      }
    }

    despacharPaquete({
      tipo: 'saludo-sala',
      nombre: nombreLocal,
      vehiculoId: progresoCarrera.garaje.vehiculoActual,
      pinturaId: progresoCarrera.garaje.pinturaActual
    });
    return obtenerEstadoSala();
  }

  function desconectarTransporte() {
    if (conectada && codigoSala) {
      despacharPaquete({ tipo: 'salida-sala' });
    }
    if (desuscribirBus) {
      desuscribirBus();
      desuscribirBus = null;
    }
    if (canalBroadcast && typeof canalBroadcast.close === 'function') {
      try {
        canalBroadcast.close();
      } catch {
      }
    }
    canalBroadcast = null;
    if (dataChannel && typeof dataChannel.close === 'function') {
      try {
        dataChannel.close();
      } catch {
      }
    }
    dataChannel = null;
    if (peerConnection && typeof peerConnection.close === 'function') {
      try {
        peerConnection.close();
      } catch {
      }
    }
    peerConnection = null;
    peers.clear();
    conectada = false;
    transporte = 'inactivo';
  }

  function crearSala(nombre = nombreLocal, codigoExplicito = null) {
    if (typeof nombre === 'string' && nombre.trim()) {
      nombreLocal = nombre.trim();
    }
    esAnfitrion = true;
    return conectarTransporte(codigoExplicito || generarCodigoSala());
  }

  function unirseSala(codigo, nombre = nombreLocal) {
    if (typeof nombre === 'string' && nombre.trim()) {
      nombreLocal = nombre.trim();
    }
    esAnfitrion = false;
    return conectarTransporte(codigo);
  }

  function enviarEstado(estadoJugador = {}) {
    return despacharPaquete({
      tipo: 'estado-jugador',
      nombre: nombreLocal,
      ...estadoJugador
    });
  }

  async function crearOfertaWebRTC() {
    if (typeof globalThis === 'undefined' || typeof globalThis.RTCPeerConnection !== 'function') {
      return null;
    }
    peerConnection = new globalThis.RTCPeerConnection({ iceServers: [] });
    dataChannel = peerConnection.createDataChannel(`ruta-andina-${codigoSala || 'P2P'}`);
    dataChannel.onmessage = ev => {
      try {
        emitirMensajeInterno(JSON.parse(ev.data));
      } catch {
      }
    };
    const oferta = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(oferta);
    transporte = 'WebRTC+BroadcastChannel';
    return JSON.stringify(peerConnection.localDescription);
  }

  async function aceptarOfertaWebRTC(ofertaJson) {
    if (typeof globalThis === 'undefined' || typeof globalThis.RTCPeerConnection !== 'function') {
      return null;
    }
    peerConnection = new globalThis.RTCPeerConnection({ iceServers: [] });
    peerConnection.ondatachannel = ev => {
      dataChannel = ev.channel;
      dataChannel.onmessage = msg => {
        try {
          emitirMensajeInterno(JSON.parse(msg.data));
        } catch {
        }
      };
    };
    await peerConnection.setRemoteDescription(JSON.parse(ofertaJson));
    const respuesta = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(respuesta);
    transporte = 'WebRTC+BroadcastChannel';
    return JSON.stringify(peerConnection.localDescription);
  }

  async function aplicarRespuestaWebRTC(respuestaJson) {
    if (!peerConnection) {
      return false;
    }
    await peerConnection.setRemoteDescription(JSON.parse(respuestaJson));
    return true;
  }

  function obtenerPeers() {
    return Array.from(peers.values()).map(p => ({ ...p }));
  }

  function obtenerEstadoSala() {
    return {
      conectada,
      codigoSala,
      peerId,
      nombreLocal,
      esAnfitrion,
      transporte,
      cantidadPeers: peers.size,
      peers: obtenerPeers()
    };
  }

  function cerrarSala() {
    desconectarTransporte();
    codigoSala = null;
    esAnfitrion = false;
  }

  return {
    crearSala,
    unirseSala,
    enviarEstado,
    crearOfertaWebRTC,
    aceptarOfertaWebRTC,
    aplicarRespuestaWebRTC,
    obtenerPeers,
    obtenerEstadoSala,
    suscribir: fn => {
      if (typeof fn === 'function') escuchas.add(fn);
      return () => escuchas.delete(fn);
    },
    cerrarSala
  };
}

export function crearSalaCarrera(nombre = 'Jugador 1', opciones = {}) {
  if (salaP2PActiva) {
    salaP2PActiva.cerrarSala();
  }
  salaP2PActiva = crearSalaP2P({ ...opciones, nombre });
  const estado = salaP2PActiva.crearSala(nombre, opciones.codigoSala || null);
  notificarCambioEstado('sala-p2p-creada', estado);
  return estado;
}

export function unirseSalaCarrera(codigo, nombre = 'Jugador 2', opciones = {}) {
  if (salaP2PActiva) {
    salaP2PActiva.cerrarSala();
  }
  salaP2PActiva = crearSalaP2P({ ...opciones, nombre });
  const estado = salaP2PActiva.unirseSala(codigo, nombre);
  notificarCambioEstado('sala-p2p-unida', estado);
  return estado;
}

export function enviarEstadoSalaCarrera(estadoJugador = {}) {
  if (!salaP2PActiva) {
    return false;
  }
  return salaP2PActiva.enviarEstado(estadoJugador);
}

export function obtenerEstadoSalaCarrera() {
  if (!salaP2PActiva) {
    return {
      conectada: false,
      codigoSala: null,
      peerId: null,
      nombreLocal: null,
      esAnfitrion: false,
      transporte: 'inactivo',
      cantidadPeers: 0,
      peers: []
    };
  }
  return salaP2PActiva.obtenerEstadoSala();
}

export function cerrarSalaCarrera() {
  if (salaP2PActiva) {
    salaP2PActiva.cerrarSala();
    salaP2PActiva = null;
  }
  notificarCambioEstado('sala-p2p-cerrada', obtenerEstadoSalaCarrera());
}

export function obtenerEstadoTurnoInfinito() {
  return {
    activo: turnoInfinito.activo,
    semilla: turnoInfinito.semilla,
    tiempoRestante: Math.round(turnoInfinito.tiempoRestante * 100) / 100,
    multiplicador: turnoInfinito.multiplicador,
    entregas: turnoInfinito.entregas,
    bonoTiempoPorEntrega: BONO_TIEMPO_TURNO_INFINITO
  };
}

export function iniciarTurnoInfinito(semilla = 1337, opciones = {}) {
  const semillaNum = Math.abs(Math.floor(Number(semilla) || 1337)) >>> 0;
  const tiempoInicial =
    esNumeroValido(opciones.tiempoInicial) && opciones.tiempoInicial > 0 ? opciones.tiempoInicial : 45;
  reiniciarPartida(MAPAS_RUTA[0], { ...opciones, enMenu: false, turnoInfinito: true });
  turnoInfinito = {
    activo: true,
    semilla: semillaNum,
    tiempoRestante: tiempoInicial,
    multiplicador: 1.0,
    entregas: 0
  };
  if (dependencias.escenario && typeof dependencias.escenario.iniciarTurnoInfinito === 'function') {
    dependencias.escenario.iniciarTurnoInfinito(semillaNum, { tiempoInicial });
  }
  notificarCambioEstado('turno-infinito-inicio', obtenerEstadoTurnoInfinito());
  return obtenerEstadoTurnoInfinito();
}

function registrarEntregaInterna(puestoId, detallePuesto = null) {
  puestosAtendidos.add(puestoId);

  const tramoTiempo = Math.max(0, tiempoTranscurrido - tiempoUltimaEntrega);
  tiempoUltimaEntrega = tiempoTranscurrido;

  const tempPuesto = temporizadoresPuestos[puestoId] || {
    puestoId,
    tiempoLimite: 45,
    tiempoRestante: 20,
    esExpresDorado: false,
    multiplicador: 1,
    expirado: false,
    entregado: false
  };
  tempPuesto.entregado = true;
  const aTiempo = turnoInfinito.activo ? turnoInfinito.tiempoRestante > 0 : !tempPuesto.expirado && tempPuesto.tiempoRestante > 0;
  const multBase = aTiempo && tempPuesto.esExpresDorado ? MULTIPLICADOR_EXPRES_DORADO : 1;
  const multiplicador = turnoInfinito.activo ? Number((multBase * turnoInfinito.multiplicador).toFixed(2)) : multBase;
  const factorCarga = estadoCargaTurno.factorPropina || 1;
  const factorIntegridad =
    estadoCargaTurno.tipoCarga === 'delicada'
      ? limitar(estadoCargaTurno.integridadDelicada / 100, 0.1, 1)
      : 1;
  const pagoBase = Math.round((aTiempo ? PAGO_BASE_ENTREGA : PAGO_BASE_ENTREGA * 0.5) * multiplicador);
  const propinaVelocidad = aTiempo
    ? Math.round(tempPuesto.tiempoRestante * PROPINA_POR_SEGUNDO * multiplicador * factorCarga * factorIntegridad)
    : 0;
  const bonoCargaIntacta =
    cajasDisponibles * BONO_SOLES_POR_CAJA + (cajasDisponibles >= CAJAS_INICIALES ? BONO_CARGA_PERFECTA : 0);
  const pagoTotalSoles = pagoBase + propinaVelocidad + bonoCargaIntacta;

  if (turnoInfinito.activo) {
    turnoInfinito.entregas += 1;
    turnoInfinito.tiempoRestante = Math.round((turnoInfinito.tiempoRestante + BONO_TIEMPO_TURNO_INFINITO) * 100) / 100;
    turnoInfinito.multiplicador = Number((1 + turnoInfinito.entregas * PASO_MULTIPLICADOR_TURNO_INFINITO).toFixed(1));
  }

  if (estadoCargaTurno.tipoCarga === 'explosivo') {
    const defExplosivo = obtenerDefinicionCarga('explosivo');
    estadoCargaTurno.tiempoExplosivo = defExplosivo.tiempoDetonacion;
  } else if (estadoCargaTurno.tipoCarga === 'delicada') {
    estadoCargaTurno.integridadDelicada = 100;
    estadoCargaTurno.grietas = 0;
    estadoCargaTurno.rota = false;
  }

  progresoCarrera.dinero += pagoTotalSoles;
  progresoCarrera.gananciasTotales += pagoTotalSoles;
  progresoCarrera.estadisticas.entregasTotales += 1;
  progresoCarrera.estadisticas.rachaEntregasSinPerder += 1;
  if (aTiempo && tempPuesto.tiempoRestante <= 5) {
    progresoCarrera.estadisticas.entregasLimiteCritico += 1;
  }
  if (aTiempo && tempPuesto.esExpresDorado) {
    progresoCarrera.estadisticas.entregasExpresDorado += 1;
  }
  gananciasTurno += pagoTotalSoles;
  secuenciaCobro += 1;
  ultimoCobro = {
    id: secuenciaCobro,
    puestoId,
    nombre: detallePuesto?.nombre || `PUESTO ${puestoId}`,
    pagoBase,
    propinaVelocidad,
    bonoCargaIntacta,
    totalSoles: pagoTotalSoles,
    aTiempo,
    esExpresDorado: Boolean(tempPuesto.esExpresDorado && aTiempo),
    multiplicador,
    tiempoRestante: Math.round(tempPuesto.tiempoRestante * 100) / 100
  };
  puestoObjetivoActual = obtenerSiguientePuestoPendiente();

  const bonoVelocidad = Math.max(0, Math.round((45 - tramoTiempo) * 6));
  const bonoCajas = cajasDisponibles * PUNTOS_POR_CAJA_ENTREGA;
  let puntosGanados = PUNTOS_BASE_ENTREGA + bonoCajas + bonoVelocidad;
  puntuacion += puntosGanados;

  const esVictoria = !turnoInfinito.activo && puestosAtendidos.size >= ENTREGAS_NECESARIAS;
  if (esVictoria) {
    if (aTiempo && tempPuesto.tiempoRestante < UMBRAL_ENTREGA_SLOW_MO) {
      activarSlowMo({
        escala: ESCALA_SLOW_MO,
        duracion: DURACION_SLOW_MO,
        hitStop: 0.07,
        motivo: 'entrega-ultimo-segundo'
      });
    }
    estadoActual = ESTADOS_PARTIDA.VICTORIA;
    estrellasObtenidas = calcularEstrellas(cajasDisponibles, tiempoTranscurrido, mapaActual);
    const meta = obtenerMetaTiempoMapa(mapaActual);
    const bonoTiempoFinal = Math.max(0, Math.round((meta.plata - tiempoTranscurrido) * 8));
    const bonoVictoria =
      PUNTOS_VICTORIA_BASE +
      cajasDisponibles * PUNTOS_POR_CAJA_VICTORIA +
      estrellasObtenidas * PUNTOS_POR_ESTRELLA +
      bonoTiempoFinal;
    puntuacion += bonoVictoria;
    puntosGanados += bonoVictoria;
    if (estrellasObtenidas >= 3) {
      progresoCarrera.estadisticas.victorias3Estrellas += 1;
    }
    guardarRecordVictoria();
    if (choquesSufridos === 0 && cajasDisponibles >= CAJAS_INICIALES) {
      desbloquearLogro('intocable');
    }
    if (cantidadMultasTurno === 0) {
      desbloquearLogro('conductor-ejemplar');
    }
    audio.silenciarContinuos();
  }

  persistirProgreso();
  evaluarLogros();

  const registro = {
    puestoId,
    nombre: detallePuesto?.nombre || `PUESTO ${puestoId}`,
    tiempo: Math.round(tiempoTranscurrido * 100) / 100,
    puntos: puntosGanados,
    soles: pagoTotalSoles,
    pagoBase,
    propinaVelocidad,
    bonoCargaIntacta,
    aTiempo,
    esExpresDorado: Boolean(tempPuesto.esExpresDorado && aTiempo),
    cajasAlEntregar: cajasDisponibles
  };
  historialEntregas.push(registro);

  const destino = extraerPosicionPuesto(detallePuesto);
  if (dependencias.escenario && typeof dependencias.escenario.marcarPuestoEntregado === 'function') {
    dependencias.escenario.marcarPuestoEntregado(puestoId);
  }
  if (destino && dependencias.vehiculo && typeof dependencias.vehiculo.entregarCajaVisual === 'function') {
    dependencias.vehiculo.entregarCajaVisual(destino);
  }

  audio.reproducirCajaRegistradora();
  audio.reproducirEntrega(esVictoria, estrellasObtenidas);
  emitirCambioEconomia('entrega', { ...ultimoCobro });

  if (typeof dependencias.alEntregar === 'function') {
    dependencias.alEntregar({
      puestoId,
      puesto: detallePuesto,
      esVictoria,
      puntosGanados,
      cobro: { ...ultimoCobro },
      estrellas: estrellasObtenidas,
      partida: getEstadoPartida()
    });
  }
  notificarCambioEstado(esVictoria ? 'victoria' : 'entrega', registro);

  return {
    esVictoria,
    puntosGanados,
    cobro: { ...ultimoCobro },
    estrellas: estrellasObtenidas
  };
}

export function registrarEntrega(puestoId, camionetaDetenida) {
  if (obtenerEstadoPartida() !== ESTADOS_PARTIDA.JUGANDO) {
    return false;
  }
  const idValido = turnoInfinito.activo
    ? Number.isInteger(puestoId) && puestoId >= 1
    : PUESTOS_VALIDOS.includes(puestoId);
  if (!idValido) {
    return false;
  }
  const velocidadValida =
    typeof camionetaDetenida === 'number'
      ? Math.abs(camionetaDetenida) < VELOCIDAD_MAXIMA_ENTREGA
      : Boolean(camionetaDetenida);

  if (!velocidadValida) {
    return false;
  }
  if (puestosAtendidos.has(puestoId)) {
    return false;
  }
  if (cajasDisponibles <= 0) {
    return false;
  }

  registrarEntregaInterna(puestoId, null);
  return true;
}

function resolverListaPuestos(contexto) {
  if (Array.isArray(contexto.puestos)) {
    return contexto.puestos;
  }
  const esc = contexto.escenario || dependencias.escenario;
  if (esc) {
    if (typeof esc.obtenerPuestosEntrega === 'function') {
      return esc.obtenerPuestosEntrega() || [];
    }
    if (Array.isArray(esc.puestos)) {
      return esc.puestos;
    }
  }
  return [];
}

function resolverPosicionVehiculo(contexto) {
  if (contexto.posicion && esNumeroValido(contexto.posicion.x) && esNumeroValido(contexto.posicion.z)) {
    return contexto.posicion;
  }
  const veh = contexto.vehiculo || dependencias.vehiculo;
  if (veh && typeof veh.obtenerPosicion === 'function') {
    return veh.obtenerPosicion();
  }
  if (veh && typeof veh.obtenerEstado === 'function') {
    const est = veh.obtenerEstado();
    if (est && esNumeroValido(est.x) && esNumeroValido(est.z)) {
      return { x: est.x, y: esNumeroValido(est.y) ? est.y : 0, z: est.z };
    }
  }
  return null;
}

function resolverVelocidadVehiculo(contexto) {
  if (esNumeroValido(contexto.velocidad)) {
    return Math.abs(contexto.velocidad);
  }
  if (typeof contexto.obtenerVelocidad === 'function') {
    const v = contexto.obtenerVelocidad();
    if (esNumeroValido(v)) {
      return Math.abs(v);
    }
  }
  const veh = contexto.vehiculo || dependencias.vehiculo;
  if (veh && typeof veh.obtenerVelocidad === 'function') {
    const v = veh.obtenerVelocidad();
    if (esNumeroValido(v)) {
      return Math.abs(v);
    }
  }
  if (veh && typeof veh.obtenerEstado === 'function') {
    const est = veh.obtenerEstado();
    if (est && esNumeroValido(est.velocidad)) {
      return Math.abs(est.velocidad);
    }
  }
  if (typeof contexto.detenido === 'boolean') {
    return contexto.detenido ? 0 : VELOCIDAD_MAXIMA_ENTREGA + 1;
  }
  return 0;
}

function buscarPuestoEnPosicion(posicion, contexto) {
  if (contexto.puesto && typeof contexto.puesto === 'object') {
    if (!posicion) {
      return contexto.puesto;
    }
    const posPuesto = extraerPosicionPuesto(contexto.puesto);
    if (!posPuesto) {
      return contexto.puesto;
    }
    const dist = Math.hypot(posicion.x - posPuesto.x, posicion.z - posPuesto.z);
    return dist <= obtenerRadioPuesto(contexto.puesto) ? contexto.puesto : null;
  }

  if (!posicion) {
    return null;
  }

  const esc = contexto.escenario || dependencias.escenario;
  if (esc && typeof esc.puestoEn === 'function') {
    const detectado = esc.puestoEn(posicion.x, posicion.z);
    if (detectado) {
      return detectado;
    }
  }

  const puestos = resolverListaPuestos(contexto);
  for (const puesto of puestos) {
    const posPuesto = extraerPosicionPuesto(puesto);
    if (!posPuesto) {
      continue;
    }
    const dist = Math.hypot(posicion.x - posPuesto.x, posicion.z - posPuesto.z);
    if (dist <= obtenerRadioPuesto(puesto)) {
      return puesto;
    }
  }
  return null;
}

export function evaluarProximidadPuesto(posicion, puestos = null, velocidad = 0) {
  const lista = Array.isArray(puestos) ? puestos : resolverListaPuestos({});
  const rapidez = Math.abs(esNumeroValido(velocidad) ? velocidad : 0);

  let puestoEnZona = null;
  let puestoCercano = null;
  let distanciaCercano = Infinity;

  if (posicion && esNumeroValido(posicion.x) && esNumeroValido(posicion.z)) {
    for (const puesto of lista) {
      const posPuesto = extraerPosicionPuesto(puesto);
      if (!posPuesto) {
        continue;
      }
      const dist = Math.hypot(posicion.x - posPuesto.x, posicion.z - posPuesto.z);
      const radio = obtenerRadioPuesto(puesto);
      if (dist <= radio && !puestoEnZona) {
        puestoEnZona = puesto;
      }
      if (!esPuestoAtendido(puesto.id) && dist < distanciaCercano) {
        distanciaCercano = dist;
        puestoCercano = puesto;
      }
    }
  }

  const yaAtendido = Boolean(puestoEnZona && esPuestoAtendido(puestoEnZona.id));
  const enPendiente = Boolean(puestoEnZona && !yaAtendido);
  const necesitaFrenar = enPendiente && rapidez >= VELOCIDAD_MAXIMA_ENTREGA;
  const puedeEntregar =
    obtenerEstadoPartida() === ESTADOS_PARTIDA.JUGANDO &&
    enPendiente &&
    !necesitaFrenar &&
    cajasDisponibles > 0;

  let motivo = 'fuera_de_puesto';
  if (yaAtendido) {
    motivo = 'puesto_ya_atendido';
  } else if (necesitaFrenar) {
    motivo = 'velocidad_alta';
  } else if (puedeEntregar) {
    motivo = 'listo_para_entregar';
  }

  return {
    puestoEnZona,
    puestoCercano,
    distanciaCercano: Number.isFinite(distanciaCercano) ? Math.round(distanciaCercano * 10) / 10 : null,
    puedeEntregar,
    necesitaFrenar,
    motivo
  };
}

export function intentarEntrega(contexto = {}) {
  const opts = contexto && typeof contexto === 'object' ? contexto : {};
  const velocidad = resolverVelocidadVehiculo(opts);
  const estado = obtenerEstadoPartida();

  const construirRespuesta = (ok, motivo, puesto = null, puntosGanados = 0) => ({
    ok,
    motivo,
    puesto,
    velocidad,
    puntosGanados,
    estrellas: obtenerEstadoPartida() === ESTADOS_PARTIDA.VICTORIA ? estrellasObtenidas : 0,
    estado: obtenerEstadoPartida(),
    resumen: obtenerResumenPartida(),
    partida: getEstadoPartida()
  });

  if (estado !== ESTADOS_PARTIDA.JUGANDO) {
    return construirRespuesta(false, 'estado_invalido');
  }
  if (cajasDisponibles <= 0) {
    return construirRespuesta(false, 'sin_cajas');
  }

  const posicion = resolverPosicionVehiculo(opts);
  const puesto = buscarPuestoEnPosicion(posicion, opts);
  if (!puesto || !PUESTOS_VALIDOS.includes(puesto.id)) {
    return construirRespuesta(false, 'sin_puesto');
  }

  if (puestosAtendidos.has(puesto.id) || puesto.completado === true) {
    return construirRespuesta(false, 'puesto_ya_atendido', puesto);
  }

  if (velocidad >= VELOCIDAD_MAXIMA_ENTREGA) {
    return construirRespuesta(false, 'velocidad_alta', puesto);
  }

  const resultado = registrarEntregaInterna(puesto.id, puesto);
  return construirRespuesta(
    true,
    resultado.esVictoria ? 'victoria' : 'entregado',
    puesto,
    resultado.puntosGanados
  );
}

export function registrarChoque(detalle = null) {
  if (obtenerEstadoPartida() !== ESTADOS_PARTIDA.JUGANDO) {
    return false;
  }

  const esCaida = Boolean(detalle && detalle.esCaida);
  const ignorarEscudo = Boolean(detalle && detalle.ignorarEscudo);
  if (escudoParachoquesRestante > 0 && !esCaida && !ignorarEscudo) {
    escudoParachoquesRestante = Math.max(0, escudoParachoquesRestante - 1);
    ultimoEventoChoque = {
      absorbidoPorEscudo: true,
      escudoRestante: escudoParachoquesRestante,
      cajasDisponibles,
      detalle: detalle ? { ...detalle } : null
    };
    const silenciarEscudo = Boolean(detalle && (detalle.silencioso === true || detalle.reproducirSonido === false));
    if (!silenciarEscudo) {
      audio.reproducirEscudoImpacto();
    }
    notificarCambioEstado('escudo-absorbido', ultimoEventoChoque);
    return false;
  }

  cajasDisponibles = Math.max(0, cajasDisponibles - 1);
  choquesSufridos += 1;
  puntuacion = Math.max(0, puntuacion - PENALIZACION_CHOQUE);
  ultimoEventoChoque = {
    absorbidoPorEscudo: false,
    escudoRestante: escudoParachoquesRestante,
    cajasDisponibles,
    detalle: detalle ? { ...detalle } : null
  };

  const esDerrota = cajasDisponibles <= 0;
  if (esDerrota) {
    estadoActual = ESTADOS_PARTIDA.DERROTA;
    estrellasObtenidas = 0;
    progresoCarrera.estadisticas.rachaEntregasSinPerder = 0;
    persistirProgreso();
    audio.silenciarContinuos();
  }

  if (dependencias.vehiculo && typeof dependencias.vehiculo.actualizarCarga === 'function') {
    dependencias.vehiculo.actualizarCarga(cajasDisponibles);
  }
  const impactoGChoque = detalle && esNumeroValido(detalle.intensidad) ? Math.max(2.2, detalle.intensidad * 3.6) : 3.6;
  ultimoReporteQuimica = quimicaCarga.step(
    estadoQuimicaCarga,
    bahiaQuimicaCarga,
    { impactG: impactoGChoque, tick: tickSimulacionAndina },
    1 / 60
  );
  if (
    ultimoReporteQuimica.missileIds.length > 0 &&
    dependencias.vehiculo &&
    typeof dependencias.vehiculo.aplicarImpulsoQuimicaCarga === 'function'
  ) {
    dependencias.vehiculo.aplicarImpulsoQuimicaCarga(ultimoReporteQuimica.netImpulseN);
  }

  const silenciarImpacto = Boolean(detalle && (detalle.silencioso === true || detalle.reproducirSonido === false));
  if (!silenciarImpacto) {
    const intensidad = detalle && esNumeroValido(detalle.intensidad) ? detalle.intensidad : 1;
    const esCaida = Boolean(detalle && detalle.esCaida);
    audio.reproducirChoque(intensidad, esCaida);
  }
  if (esDerrota) {
    audio.reproducirDerrota();
  }

  if (typeof dependencias.alChocar === 'function') {
    dependencias.alChocar({
      detalle,
      cajasDisponibles,
      choquesSufridos,
      esDerrota,
      partida: getEstadoPartida()
    });
  }
  notificarCambioEstado(esDerrota ? 'derrota' : 'choque', detalle);

  return true;
}

export function seleccionarMapa(idMapa, reiniciar = false) {
  mapaActual = normalizarMapaId(idMapa);
  audio.establecerTemaBioma(mapaActual);
  if (dependencias.escenario && typeof dependencias.escenario.cargarMapa === 'function') {
    dependencias.escenario.cargarMapa(mapaActual);
  }
  if (reiniciar) {
    return reiniciarPartida(mapaActual);
  }
  notificarCambioEstado('mapa', { mapaActual });
  return getEstadoPartida();
}

export function reiniciarPartida(idMapa = null, opciones = {}) {
  let opts = opciones && typeof opciones === 'object' ? opciones : {};
  if (idMapa && typeof idMapa === 'object') {
    opts = idMapa;
  } else if (typeof idMapa === 'string' && idMapa.trim().length > 0) {
    mapaActual = normalizarMapaId(idMapa);
  }

  cajasDisponibles = CAJAS_INICIALES;
  puestosAtendidos.clear();
  tiempoTranscurrido = 0;
  tiempoUltimaEntrega = 0;
  choquesSufridos = 0;
  puntuacion = 0;
  estrellasObtenidas = 0;
  historialEntregas = [];
  gananciasTurno = 0;
  multasTurno = 0;
  cantidadMultasTurno = 0;
  ultimoCobro = null;
  ultimaMulta = null;
  ultimoEventoChoque = null;
  escudoParachoquesRestante = progresoCarrera.garaje.mejoras['parachoques-reforzado'] || 0;
  inicializarCargaTurno(opts.tipoCarga || progresoCarrera.garaje.tipoCargaSeleccionado);
  motorEventosAndinos.reset(22);
  ultimoReporteEventos = motorEventosAndinos.getState();
  if (dependencias.escenario && typeof dependencias.escenario.aplicarEventoDinamico === 'function') {
    dependencias.escenario.aplicarEventoDinamico(ultimoReporteEventos, null);
  }
  if (dependencias.vehiculo && typeof dependencias.vehiculo.aplicarEfectosEventoExterno === 'function') {
    dependencias.vehiculo.aplicarEfectosEventoExterno(null, null);
  }
  ultimoReporteRadio = radioCumbre.getState();
  ultimoReporteParanormal = radioParanormal.getTelemetry(horaDiaAndina);
  reiniciarTiempoEscala();
  if (!opts.turnoInfinito) {
    turnoInfinito = {
      activo: false,
      semilla: turnoInfinito.semilla || 1337,
      tiempoRestante: 45,
      multiplicador: 1.0,
      entregas: 0
    };
  }
  radarMulta = {
    activo: false,
    tiempoFuera: 0,
    graciaRestante: TIEMPO_GRACIA_FUERA_CARRETERA,
    cooldownMulta: 0
  };
  inicializarTemporizadoresTurno(mapaActual, opts);
  estadoActual = opts.enMenu ? ESTADOS_PARTIDA.MENU : ESTADOS_PARTIDA.JUGANDO;

  audio.establecerTemaBioma(mapaActual);
  audio.establecerUrgenciaMusica(false);
  audio.silenciarContinuos();

  if (dependencias.escenario) {
    if (typeof idMapa === 'string' && typeof dependencias.escenario.cargarMapa === 'function') {
      dependencias.escenario.cargarMapa(mapaActual);
    } else if (typeof dependencias.escenario.reiniciarPuestos === 'function') {
      dependencias.escenario.reiniciarPuestos();
    }
  }
  if (dependencias.vehiculo) {
    if (typeof dependencias.vehiculo.establecerConfiguracionGaraje === 'function') {
      dependencias.vehiculo.establecerConfiguracionGaraje(obtenerGaraje());
    }
    if (typeof dependencias.vehiculo.establecerTipoCarga === 'function') {
      dependencias.vehiculo.establecerTipoCarga(estadoCargaTurno.tipoCarga);
    }
    if (typeof dependencias.vehiculo.actualizarCarga === 'function') {
      dependencias.vehiculo.actualizarCarga(cajasDisponibles);
    }
  }

  notificarCambioEstado('reinicio', { mapaActual });
  return getEstadoPartida();
}

export function iniciarPartida(idMapa = null) {
  if (typeof idMapa === 'string' && idMapa.trim().length > 0) {
    mapaActual = normalizarMapaId(idMapa);
  }
  if (estadoActual === ESTADOS_PARTIDA.MENU) {
    estadoActual = ESTADOS_PARTIDA.JUGANDO;
  } else if (estadoActual !== ESTADOS_PARTIDA.JUGANDO) {
    return reiniciarPartida(mapaActual, { enMenu: false });
  }
  if (audio.estaAudioActivo() && audio.estaMusicaActiva()) {
    audio.iniciarMusicaAmbiente();
  }
  notificarCambioEstado('inicio', { mapaActual });
  return getEstadoPartida();
}

export function irAlMenu() {
  estadoActual = ESTADOS_PARTIDA.MENU;
  audio.silenciarContinuos();
  notificarCambioEstado('menu');
  return getEstadoPartida();
}

export function actualizarPartida(dt, telemetria = null) {
  const paso = esNumeroValido(dt) && dt > 0 ? Math.min(dt, 0.25) : 0;
  const estado = obtenerEstadoPartida();

  if (estado === ESTADOS_PARTIDA.JUGANDO) {
    tiempoTranscurrido += paso;

    if (turnoInfinito.activo) {
      turnoInfinito.tiempoRestante = Math.max(0, turnoInfinito.tiempoRestante - paso);
      if (turnoInfinito.tiempoRestante <= 0) {
        estadoActual = ESTADOS_PARTIDA.DERROTA;
        progresoCarrera.estadisticas.rachaEntregasSinPerder = 0;
        persistirProgreso();
        audio.silenciarContinuos();
        audio.reproducirDerrota();
        notificarCambioEstado('turno-infinito-fin', obtenerEstadoTurnoInfinito());
        return getEstadoPartida();
      }
    }

    const objetivoId = obtenerSiguientePuestoPendiente();
    puestoObjetivoActual = objetivoId;
    let tiempoUrgencia = Infinity;
    if (objetivoId && temporizadoresPuestos[objetivoId]) {
      const temp = temporizadoresPuestos[objetivoId];
      if (!temp.entregado && !temp.expirado) {
        temp.tiempoRestante = Math.max(0, temp.tiempoRestante - paso);
        tiempoUrgencia = temp.tiempoRestante;
        if (temp.tiempoRestante <= 0) {
          temp.expirado = true;
          notificarCambioEstado('tiempo-paquete-agotado', { puestoId: objetivoId });
        }
      }
    }
    if (turnoInfinito.activo) {
      tiempoUrgencia = Math.min(tiempoUrgencia, turnoInfinito.tiempoRestante);
    }
    audio.establecerTemaBioma(mapaActual);
    audio.establecerUrgenciaMusica(tiempoUrgencia > 0 && tiempoUrgencia < UMBRAL_URGENCIA_MUSICA);

    let enAsfalto = true;
    if (telemetria && typeof telemetria === 'object') {
      if (typeof telemetria.enCarretera === 'boolean' || typeof telemetria.enPuente === 'boolean') {
        enAsfalto = Boolean(telemetria.enCarretera || telemetria.enPuente);
      } else if (
        telemetria.posicion &&
        dependencias.escenario &&
        typeof dependencias.escenario.obtenerInfoTerreno === 'function'
      ) {
        const info = dependencias.escenario.obtenerInfoTerreno(telemetria.posicion.x, telemetria.posicion.z);
        if (info) {
          enAsfalto = Boolean(info.enCarretera || info.enPuente);
        }
      }

      const velocidad = esNumeroValido(telemetria.velocidad) ? telemetria.velocidad : 0;
      audio.actualizarMotor(velocidad, {
        activo: true,
        acelerando: Boolean(telemetria.acelerando),
        enTurbo: Boolean(telemetria.enTurbo),
        vehiculoId: telemetria.vehiculoId || progresoCarrera.garaje.vehiculoActual
      });
      const intensidadDerrape = esNumeroValido(telemetria.intensidadDerrape)
        ? telemetria.intensidadDerrape
        : telemetria.derrapando
          ? limitar(Math.abs(velocidad) / 14, 0.25, 1)
          : 0;
      audio.actualizarDerrape(intensidadDerrape);
      if (telemetria.clima && typeof telemetria.clima === 'object') {
        audio.actualizarAmbienteClima(telemetria.clima);
      }

      if (telemetria.carga && typeof telemetria.carga === 'object') {
        reportarTelemetriaCarga(telemetria.carga);
      }

      tickSimulacionAndina += 1;
      horaDiaAndina = (horaDiaAndina + paso * 0.02) % 24;
      const lluviaActual =
        telemetria.clima && esNumeroValido(telemetria.clima.lluvia)
          ? telemetria.clima.lluvia
          : 0;
      const altitudActual = esNumeroValido(telemetria.altitudMsnm)
        ? telemetria.altitudMsnm
        : calcularAltitudBioma(
            mapaActual,
            telemetria.posicion && esNumeroValido(telemetria.posicion.y) ? telemetria.posicion.y : 0,
            telemetria.posicion && esNumeroValido(telemetria.posicion.z) ? telemetria.posicion.z : 0
          );
      const chispasFreno = esNumeroValido(telemetria.brilloFrenos) ? telemetria.brilloFrenos * 1.4 : 0;
      const impactoG = esNumeroValido(telemetria.impactG) ? telemetria.impactG : 0;

      ultimoReporteQuimica = quimicaCarga.step(
        estadoQuimicaCarga,
        bahiaQuimicaCarga,
        {
          rainIntensity: lluviaActual,
          brakeSparkIntensity: chispasFreno,
          impactG: impactoG,
          sloshWaterLiters: lluviaActual > 0.5 && telemetria.derrapando ? 1.2 : 0,
          tick: tickSimulacionAndina
        },
        paso
      );
      if (
        ultimoReporteQuimica.missileIds.length > 0 &&
        dependencias.vehiculo &&
        typeof dependencias.vehiculo.aplicarImpulsoQuimicaCarga === 'function'
      ) {
        dependencias.vehiculo.aplicarImpulsoQuimicaCarga(ultimoReporteQuimica.netImpulseN);
      }

      ultimoReporteEventos = motorEventosAndinos.step(paso, {
        biomeId: mapaActual,
        rainIntensity: lluviaActual,
        altitudeMeters: altitudActual,
        speedMs: Math.abs(velocidad),
        avalancheNoiseDb: ultimoReporteQuimica.avalancheNoiseDb,
        tick: tickSimulacionAndina
      });
      const tipoEventoActivo = ultimoReporteEventos.active && ultimoReporteEventos.activeEvent
        ? ultimoReporteEventos.activeEvent.type
        : null;
      if (dependencias.vehiculo && typeof dependencias.vehiculo.aplicarEfectosEventoExterno === 'function') {
        dependencias.vehiculo.aplicarEfectosEventoExterno(
          ultimoReporteEventos.active ? ultimoReporteEventos.effects : null,
          tipoEventoActivo
        );
      }
      if (dependencias.escenario && typeof dependencias.escenario.aplicarEventoDinamico === 'function') {
        dependencias.escenario.aplicarEventoDinamico(ultimoReporteEventos, telemetria.posicion || null);
      }

      const repRadio = radioCumbre.step(paso, {
        biomeId: mapaActual,
        altitudeMeters: altitudActual,
        rainIntensity: lluviaActual,
        inTunnel: Boolean(telemetria.enTunel),
        timeOfDayHours: horaDiaAndina,
        tick: tickSimulacionAndina
      });
      ultimoReporteRadio = radioCumbre.getState();
      if (repRadio.startedBroadcast && dependencias.interfaz && typeof dependencias.interfaz.transmitirWalkieTalkie === 'function') {
        const b = repRadio.startedBroadcast;
        const esBoletinEvento = Boolean(b.eventType);
        const compatibleConEvento = tipoEventoActivo
          ? Boolean(esBoletinEvento && b.eventType === tipoEventoActivo)
          : !esBoletinEvento;
        if (compatibleConEvento && !tipoEventoActivo) {
          dependencias.interfaz.transmitirWalkieTalkie(b.text, {
            canal: `${repRadio.frequencyKhz} AM · ${repRadio.stationName}`,
            eventoTipo: 'ninguno'
          });
        }
      }

      ultimoReporteParanormal = radioParanormal.step(paso, {
        radioFrequencyKhz: repRadio.frequencyKhz,
        altitudeMeters: altitudActual,
        fogDensity: lluviaActual * 0.5 + (altitudActual > 4200 ? 0.35 : 0.15),
        inTunnel: Boolean(telemetria.enTunel),
        hornActive: Boolean(telemetria.bocinaActiva),
        timeOfDayHours: horaDiaAndina,
        position: telemetria.posicion || { x: 0, y: 0, z: 0 },
        tick: tickSimulacionAndina
      });
    }

    if (estadoCargaTurno.tipoCarga === 'explosivo' && esNumeroValido(estadoCargaTurno.tiempoExplosivo)) {
      estadoCargaTurno.tiempoExplosivo = Math.max(0, estadoCargaTurno.tiempoExplosivo - paso);
      if (estadoCargaTurno.tiempoExplosivo <= 0) {
        registrarDetonacionCarga({ motivo: 'cuenta-regresiva' });
      }
    }

    if (radarMulta.cooldownMulta > 0) {
      radarMulta.cooldownMulta = Math.max(0, radarMulta.cooldownMulta - paso);
    }
    if (!enAsfalto) {
      radarMulta.activo = true;
      radarMulta.tiempoFuera += paso;
      radarMulta.graciaRestante = Math.max(0, TIEMPO_GRACIA_FUERA_CARRETERA - radarMulta.tiempoFuera);
      if (radarMulta.tiempoFuera >= TIEMPO_GRACIA_FUERA_CARRETERA && radarMulta.cooldownMulta <= 0) {
        registrarMulta({ motivo: 'fuera_de_carretera', monto: MULTA_FUERA_CARRETERA });
        radarMulta.cooldownMulta = COOLDOWN_MULTA_REPETIDA;
      }
    } else {
      radarMulta.activo = false;
      radarMulta.tiempoFuera = 0;
      radarMulta.graciaRestante = TIEMPO_GRACIA_FUERA_CARRETERA;
    }
  } else {
    radarMulta.activo = false;
    radarMulta.tiempoFuera = 0;
    radarMulta.graciaRestante = TIEMPO_GRACIA_FUERA_CARRETERA;
    audio.silenciarContinuos();
  }

  return getEstadoPartida();
}

export function configurarPartida(opciones = {}) {
  if (!opciones || typeof opciones !== 'object') {
    return getEstadoPartida();
  }
  if ('storage' in opciones) {
    storageProgresoActivo = opciones.storage || null;
    progresoCarrera = leerProgresoStorage(storageProgresoActivo);
  }
  if ('escenario' in opciones) {
    dependencias.escenario = opciones.escenario || null;
  }
  if ('vehiculo' in opciones) {
    dependencias.vehiculo = opciones.vehiculo || null;
  }
  if ('interfaz' in opciones) {
    dependencias.interfaz = opciones.interfaz || null;
  }
  if ('alCambiarEstado' in opciones) {
    dependencias.alCambiarEstado = typeof opciones.alCambiarEstado === 'function' ? opciones.alCambiarEstado : null;
  }
  if ('alEntregar' in opciones) {
    dependencias.alEntregar = typeof opciones.alEntregar === 'function' ? opciones.alEntregar : null;
  }
  if ('alChocar' in opciones) {
    dependencias.alChocar = typeof opciones.alChocar === 'function' ? opciones.alChocar : null;
  }
  if ('alMulta' in opciones) {
    dependencias.alMulta = typeof opciones.alMulta === 'function' ? opciones.alMulta : null;
  }
  if ('alDesbloquearLogro' in opciones) {
    dependencias.alDesbloquearLogro = typeof opciones.alDesbloquearLogro === 'function' ? opciones.alDesbloquearLogro : null;
  }
  if ('alCambiarEconomia' in opciones) {
    dependencias.alCambiarEconomia = typeof opciones.alCambiarEconomia === 'function' ? opciones.alCambiarEconomia : null;
  }
  if ('alCambiarGaraje' in opciones) {
    dependencias.alCambiarGaraje = typeof opciones.alCambiarGaraje === 'function' ? opciones.alCambiarGaraje : null;
  }
  if ('alSlowMo' in opciones) {
    dependencias.alSlowMo = typeof opciones.alSlowMo === 'function' ? opciones.alSlowMo : null;
  }
  return getEstadoPartida();
}

function esElementoEditable(target) {
  if (!target || typeof target !== 'object') {
    return false;
  }
  const etiqueta = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
  return etiqueta === 'INPUT' || etiqueta === 'TEXTAREA' || etiqueta === 'SELECT' || Boolean(target.isContentEditable);
}

export function manejarTeclaPartida(evento, contexto = {}) {
  if (!evento || evento.repeat || esElementoEditable(evento.target)) {
    return null;
  }
  const tecla = typeof evento.key === 'string' ? evento.key.toLowerCase() : '';
  const codigo = typeof evento.code === 'string' ? evento.code : '';

  if (tecla === 'e' || codigo === 'KeyE') {
    return intentarEntrega(contexto);
  }
  if (tecla === 'h' || codigo === 'KeyH') {
    if (obtenerEstadoPartida() === ESTADOS_PARTIDA.JUGANDO) {
      registrarUsoBocina(1);
      return { accion: 'bocina', ok: audio.reproducirBocina() };
    }
    return { accion: 'bocina', ok: false };
  }
  if (tecla === 'm' || codigo === 'KeyM') {
    const silenciada = alternarSilencioRadioAndina();
    return { accion: 'radio_silencio', silenciada, audioActivo: audio.estaAudioActivo() };
  }
  return null;
}

export function vincularTecladoPartida(objetivo = null, obtenerContexto = null) {
  const destino = objetivo || (typeof globalThis !== 'undefined' ? globalThis.window : null);
  if (!destino || typeof destino.addEventListener !== 'function') {
    return () => {};
  }
  const manejador = evento => {
    const ctx = typeof obtenerContexto === 'function' ? obtenerContexto(evento) : {};
    manejarTeclaPartida(evento, ctx);
  };
  destino.addEventListener('keydown', manejador);
  return () => {
    if (typeof destino.removeEventListener === 'function') {
      destino.removeEventListener('keydown', manejador);
    }
  };
}

export function obtenerRecordsMapas() {
  const salida = {};
  for (const mapa of MAPAS_RUTA) {
    salida[mapa] = recordsPorMapa[mapa]
      ? { ...recordsPorMapa[mapa] }
      : { estrellas: 0, mejorPuntuacion: 0, mejorTiempo: null, victorias: 0 };
  }
  for (const [clave, valor] of Object.entries(recordsPorMapa)) {
    if (!salida[clave]) {
      salida[clave] = { ...valor };
    }
  }
  return salida;
}

export function obtenerRecordMapa(idMapa = mapaActual) {
  const clave = normalizarMapaId(idMapa);
  return recordsPorMapa[clave]
    ? { ...recordsPorMapa[clave] }
    : { estrellas: 0, mejorPuntuacion: 0, mejorTiempo: null, victorias: 0 };
}

export function limpiarRecordsMapas() {
  recordsPorMapa = {};
  guardarRecordsPersistidos(recordsPorMapa);
}

export function alternarAudio(forzar) {
  const activo = audio.alternarAudio(forzar);
  radioCumbre.setGlobalAudioEnabled(activo);
  ultimoReporteRadio = radioCumbre.getState();
  notificarCambioEstado('audio', { audioActivo: activo });
  return activo;
}

export function alternarMusica(forzar) {
  const activa = audio.alternarMusica(forzar);
  notificarCambioEstado('musica', { musicaActiva: activa });
  return activa;
}

export function actualizarAudioMotor(velocidad = 0, opciones = {}) {
  return audio.actualizarMotor(velocidad, opciones);
}

export function actualizarAudioDerrape(intensidad = 0) {
  return audio.actualizarDerrape(intensidad);
}

export function reproducirBocina() {
  registrarUsoBocina(1);
  return audio.reproducirBocina();
}

export function reproducirSirenaMulta() {
  return audio.reproducirSirenaMulta();
}

export function reproducirCajaRegistradora() {
  return audio.reproducirCajaRegistradora();
}

export function reproducirSonidoLogro() {
  return audio.reproducirLogro();
}

export function reproducirSonidoChoque(intensidad = 1, esCaida = false) {
  return audio.reproducirChoque(intensidad, esCaida);
}

export function reproducirSonidoEntrega(esVictoria = false, estrellas = 3) {
  return audio.reproducirEntrega(esVictoria, estrellas);
}

export function reproducirSonidoDerrota() {
  return audio.reproducirDerrota();
}

export function reproducirSonidoExplosion() {
  return audio.reproducirExplosion();
}

export function reproducirSonidoVidrio() {
  return audio.reproducirRupturaVidrio();
}

export function reproducirSonidoEscudo() {
  return audio.reproducirEscudoImpacto();
}

export function iniciarMusicaAmbiente() {
  audio.establecerTemaBioma(mapaActual);
  const stRadio = radioCumbre.getState();
  if (stRadio.poweredOn) {
    sincronizarRadioYMusica(true);
    return false;
  }
  audio.establecerSilencioMusicaPorRadio(stRadio.muted);
  return audio.iniciarMusicaAmbiente();
}

export function detenerMusicaAmbiente() {
  audio.detenerMusicaAmbiente();
  detenerRadioAndina();
}

export function establecerTemaMusicalBioma(idMapa = mapaActual) {
  return audio.establecerTemaBioma(idMapa);
}

export function establecerUrgenciaMusical(urgente = false) {
  return audio.establecerUrgenciaMusica(urgente);
}

export function actualizarAudioClima(clima = {}) {
  return audio.actualizarAmbienteClima(clima);
}

export function reproducirRogerBeepWalkie(duracionMs = 420) {
  aplicarDuckingRadioDonRogelio(true, Math.max(1200, Number(duracionMs) || 420));
  return audio.reproducirVozWalkieTalkie(duracionMs);
}

export function reproducirSonidoNitro() {
  return audio.reproducirNitroBoost();
}

export function reproducirChirridoFrenos(intensidad = 0.75, omitirCooldown = false) {
  return audio.reproducirFrenosChirrido(intensidad, omitirCooldown);
}

export function reproducirSilbatoTren() {
  return audio.reproducirSilbatoTren();
}

export function reproducirWhooshTrailer() {
  return audio.reproducirTrailerWhoosh();
}

export function establecerCatalogoAudio(catalogo = catalogoAssets) {
  return audio.establecerCatalogoAudio(catalogo);
}

export function obtenerEstadoMusicaAdaptativa() {
  return audio.obtenerEstadoMusica();
}

export function obtenerEstadoAudio() {
  return audio.obtenerEstado();
}

export function destruirAudio() {
  detenerRadioAndina();
  audio.destruir();
}

export function crearPartida(opciones = {}) {
  configurarPartida(opciones);
  if (opciones.idMapa || opciones.enMenu !== undefined) {
    reiniciarPartida(opciones.idMapa || mapaActual, { enMenu: Boolean(opciones.enMenu) });
  }
  return {
    CAJAS_INICIALES,
    ENTREGAS_NECESARIAS,
    VELOCIDAD_MAXIMA_ENTREGA,
    PUESTOS_VALIDOS,
    DINERO_INICIAL,
    TIEMPO_GRACIA_FUERA_CARRETERA,
    MULTA_FUERA_CARRETERA,
    MULTA_FAUNA_PEATON,
    NIVELES_CASA,
    CATALOGO_LOGROS,
    CATALOGO_VEHICULOS,
    CATALOGO_MEJORAS,
    PALETAS_PINTURA,
    CATALOGO_SOMBREROS,
    TIPOS_CARGA,
    ESCALA_SLOW_MO,
    DURACION_SLOW_MO,
    DURACION_HIT_STOP_DEFECTO,
    UMBRAL_ENTREGA_SLOW_MO,
    UMBRAL_ESQUIVE_CERCANO,
    MAPAS_RUTA,
    ESTADOS_PARTIDA,
    getEstadoPartida,
    obtenerEstadoPartida,
    obtenerResumenPartida,
    esPuestoAtendido,
    registrarEntrega,
    intentarEntrega,
    registrarChoque,
    obtenerUltimoEventoChoque,
    registrarMulta,
    registrarUsoBocina,
    obtenerEconomia,
    obtenerGaraje,
    obtenerEspecificacionesActivas,
    comprarVehiculo,
    seleccionarVehiculo,
    comprarMejoraTaller,
    comprarPintura,
    seleccionarPintura,
    comprarSombrero,
    seleccionarSombrero,
    seleccionarTipoCarga,
    configurarCargaTurno,
    obtenerEstadoCarga,
    reportarTelemetriaCarga,
    registrarDetonacionCarga,
    registrarRupturaCargaDelicada,
    activarSlowMo,
    activarHitStop,
    obtenerEstadoTiempoEscala,
    aplicarEscalaTiempo,
    registrarEsquiveCercano,
    obtenerNivelCasa,
    obtenerInfoNivelCasa,
    mejorarCasa,
    acreditarDinero,
    solicitarAdelantoDonRogelio,
    obtenerTemporizadorPaquete,
    activarPaqueteExpresDorado,
    obtenerEstadoRadarMulta,
    obtenerLogros,
    desbloquearLogro,
    evaluarLogros,
    consumirLogrosPendientes,
    marcarCinematicaVista,
    esCinematicaVista,
    cargarProgresoPersistido,
    guardarProgresoPersistido,
    reiniciarProgresoCarrera,
    reiniciarPartida,
    iniciarPartida,
    irAlMenu,
    seleccionarMapa,
    actualizarPartida,
    evaluarProximidadPuesto,
    calcularEstrellas,
    manejarTeclaPartida,
    vincularTecladoPartida,
    obtenerRecordsMapas,
    obtenerRecordMapa,
    limpiarRecordsMapas,
    alternarAudio,
    alternarMusica,
    actualizarAudioMotor,
    actualizarAudioDerrape,
    reproducirBocina,
    reproducirSirenaMulta,
    reproducirCajaRegistradora,
    reproducirSonidoLogro,
    reproducirSonidoChoque,
    reproducirSonidoEntrega,
    reproducirSonidoDerrota,
    reproducirSonidoExplosion,
    reproducirSonidoVidrio,
    reproducirSonidoEscudo,
    iniciarMusicaAmbiente,
    detenerMusicaAmbiente,
    establecerTemaMusicalBioma,
    establecerUrgenciaMusical,
    actualizarAudioClima,
    reproducirRogerBeepWalkie,
    reproducirSonidoNitro,
    reproducirChirridoFrenos,
    reproducirSilbatoTren,
    reproducirWhooshTrailer,
    establecerCatalogoAudio,
    obtenerEstadoMusicaAdaptativa,
    obtenerEstadoAudio,
    destruirAudio,
    MODOS_CARRERA,
    PESOS_PODIO_CARRERA,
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
    crearSalaCarrera,
    unirseSalaCarrera,
    enviarEstadoSalaCarrera,
    obtenerEstadoSalaCarrera,
    cerrarSalaCarrera,
    obtenerEstadoQuimicaCarga,
    configurarBahiaQuimicaCarga,
    obtenerEstadoEventosAndinos,
    dispararEventoAndino,
    obtenerEstadoRadioAndina,
    sintonizarRadioAndina,
    sintonizarSiguienteRadioAndina,
    alternarRadioAndina,
    alternarSilencioRadioAndina,
    aplicarDuckingRadioDonRogelio,
    detenerRadioAndina,
    establecerFabricaAudioRadio,
    RADIO_AUDIO_TRACKS,
    RADIO_DIAL_MUSICAL,
    RADIO_DUCKING_ROGELIO,
    establecerHoraAndina,
    ofrecerChallaAndina,
    responderPasajeraFantasma,
    obtenerTuneoChichaPartida,
    configurarTuneoChichaPartida,
    instalarModFrankensteinPartida,
    obtenerResumenMecanicasAndinas
  };
}
