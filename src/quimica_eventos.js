import { crearRngDeterminista } from './fisica_andina.js';

function clamp(v, min, max) {
  return v < min ? min : (v > max ? max : v);
}

export function crearBusEventosAndinos() {
  const oyentes = new Map();
  const historial = [];
  return {
    on(tipo, fn) {
      if (typeof fn !== 'function') return () => {};
      if (!oyentes.has(tipo)) oyentes.set(tipo, new Set());
      oyentes.get(tipo).add(fn);
      return () => {
        const conj = oyentes.get(tipo);
        if (conj) conj.delete(fn);
      };
    },
    emit(tipo, payload = {}, tick = 0) {
      const registro = { tipo, payload, tick };
      historial.push(registro);
      if (historial.length > 64) historial.shift();
      const conj = oyentes.get(tipo);
      if (conj) {
        for (const fn of conj) {
          fn(payload, tick, tipo);
        }
      }
      const todos = oyentes.get('*');
      if (todos) {
        for (const fn of todos) {
          fn(payload, tick, tipo);
        }
      }
      return registro;
    },
    obtenerHistorial() {
      return historial.map((h) => ({ ...h }));
    },
    limpiar() {
      oyentes.clear();
      historial.length = 0;
    }
  };
}

export const CadenaAlimenticia = 'Cadena Alimenticia';
export const FuegoFiesta = 'Fuego+Fiesta';
export const HumedadFatal = 'Humedad Fatal';

export const CADENA_ALIMENTICIA = CadenaAlimenticia;
export const FUEGO_FIESTA = FuegoFiesta;
export const HUMEDAD_FATAL = HumedadFatal;

export const CATALOGO_CARGA_QUIMICA = Object.freeze({
  perro_chacra: Object.freeze({
    catalogId: 'perro_chacra',
    label: 'Perro de Chacra',
    baseMassKg: 28,
    tags: Object.freeze(['dog', 'live']),
    gridPos: Object.freeze({ x: 0, y: 0, z: 0 })
  }),
  gallinas_jaula: Object.freeze({
    catalogId: 'gallinas_jaula',
    label: 'Jaula de Gallinas',
    baseMassKg: 24,
    tags: Object.freeze(['chicken', 'live']),
    gridPos: Object.freeze({ x: 1, y: 0, z: 0 })
  }),
  saco_maiz: Object.freeze({
    catalogId: 'saco_maiz',
    label: 'Saco de Maiz',
    baseMassKg: 50,
    tags: Object.freeze(['grain']),
    gridPos: Object.freeze({ x: 1, y: 0, z: 1 })
  }),
  olla_pachamanca: Object.freeze({
    catalogId: 'olla_pachamanca',
    label: 'Olla de Pachamanca Caliente',
    baseMassKg: 36,
    temperatureC: 94,
    coolingRateCPerSec: 0.12,
    tags: Object.freeze(['heat_source']),
    gridPos: Object.freeze({ x: 0, y: 0, z: 1 })
  }),
  caja_cohetes: Object.freeze({
    catalogId: 'caja_cohetes',
    label: 'Caja de Cohetes de Fiesta',
    baseMassKg: 18,
    tags: Object.freeze(['pyrotechnic']),
    gridPos: Object.freeze({ x: 0.8, y: 0, z: 1.2 })
  }),
  balon_gas_glp: Object.freeze({
    catalogId: 'balon_gas_glp',
    label: 'Balon de Gas GLP',
    baseMassKg: 45,
    tags: Object.freeze(['gas_cylinder']),
    gridPos: Object.freeze({ x: -0.6, y: 0, z: 1 })
  }),
  saco_cemento: Object.freeze({
    catalogId: 'saco_cemento',
    label: 'Saco de Cemento Andino',
    baseMassKg: 42.5,
    tags: Object.freeze(['cement']),
    gridPos: Object.freeze({ x: 0, y: 0, z: 0.5 })
  }),
  bidon_chicha: Object.freeze({
    catalogId: 'bidon_chicha',
    label: 'Bidon de Chicha de Jora',
    baseMassKg: 30,
    lidSealed: true,
    tags: Object.freeze(['liquid']),
    gridPos: Object.freeze({ x: -0.8, y: 0, z: 0.4 })
  })
});

function clonarItemQuimico(item, indice = 0) {
  const base = typeof item === 'string'
    ? (CATALOGO_CARGA_QUIMICA[item] || CATALOGO_CARGA_QUIMICA.saco_maiz)
    : item;
  const catalogId = base.catalogId || base.id || `item_${indice + 1}`;
  const baseMassKg = Number(base.baseMassKg ?? base.massKg ?? 30);
  const pos = base.gridPos || { x: indice * 0.6, y: 0, z: 0 };
  return {
    id: base.id || `${catalogId}_${indice + 1}`,
    catalogId,
    label: base.label || catalogId,
    baseMassKg,
    massKg: Number(base.massKg ?? baseMassKg),
    integrity: clamp(Number(base.integrity ?? 1), 0, 1),
    tags: Array.isArray(base.tags) ? [...base.tags] : [],
    gridPos: { x: Number(pos.x ?? 0), y: Number(pos.y ?? 0), z: Number(pos.z ?? 0) },
    temperatureC: typeof base.temperatureC === 'number' ? base.temperatureC : 20,
    coolingRateCPerSec: Number(base.coolingRateCPerSec ?? 0),
    lidSealed: base.lidSealed !== undefined ? Boolean(base.lidSealed) : true,
    panicLevel: Number(base.panicLevel ?? 0),
    escapedToCabin: Boolean(base.escapedToCabin),
    heatAccum: Number(base.heatAccum ?? 0),
    ignited: Boolean(base.ignited),
    detonated: Boolean(base.detonated),
    moisture: Number(base.moisture ?? 0),
    petrified: Boolean(base.petrified)
  };
}

export function crearBahiaCargaDesdeTipo(tipoCarga = 'estandar', opciones = {}) {
  const mapaItems = new Map();
  let lista = [];
  if (Array.isArray(opciones.items) && opciones.items.length > 0) {
    lista = opciones.items;
  } else if (tipoCarga === 'ultra-pesada') {
    lista = [
      { ...CATALOGO_CARGA_QUIMICA.saco_cemento, id: 'cemento_1', gridPos: { x: 0, y: 0, z: 0 } },
      { ...CATALOGO_CARGA_QUIMICA.saco_cemento, id: 'cemento_2', gridPos: { x: 0.6, y: 0, z: 0 } },
      { ...CATALOGO_CARGA_QUIMICA.bidon_chicha, id: 'chicha_1', lidSealed: true, gridPos: { x: -0.6, y: 0, z: 0 } }
    ];
  } else if (tipoCarga === 'explosivo') {
    lista = [
      { ...CATALOGO_CARGA_QUIMICA.balon_gas_glp, id: 'glp_1', gridPos: { x: 0, y: 0, z: 0.4 } },
      { ...CATALOGO_CARGA_QUIMICA.caja_cohetes, id: 'cohetes_1', gridPos: { x: 0.9, y: 0, z: 0.5 } }
    ];
  } else if (tipoCarga === 'delicada') {
    lista = [
      { ...CATALOGO_CARGA_QUIMICA.gallinas_jaula, id: 'gallinas_1', gridPos: { x: 0.4, y: 0, z: 0 } },
      { ...CATALOGO_CARGA_QUIMICA.saco_maiz, id: 'maiz_1', gridPos: { x: 1.1, y: 0, z: 0.4 } },
      { ...CATALOGO_CARGA_QUIMICA.bidon_chicha, id: 'chicha_1', lidSealed: true, gridPos: { x: -0.5, y: 0, z: 0 } }
    ];
  } else {
    lista = [
      { ...CATALOGO_CARGA_QUIMICA.saco_maiz, id: 'maiz_1', gridPos: { x: 0, y: 0, z: 0 } },
      { ...CATALOGO_CARGA_QUIMICA.saco_cemento, id: 'cemento_1', gridPos: { x: 0.8, y: 0, z: 0.2 } }
    ];
  }

  for (let i = 0; i < lista.length; i += 1) {
    const clon = clonarItemQuimico(lista[i], i);
    mapaItems.set(clon.id, clon);
  }

  return {
    tipoCarga,
    items: mapaItems,
    tarp: {
      equipped: Boolean(opciones.tarpEquipped ?? false),
      ripped: Boolean(opciones.tarpRipped ?? false),
      rainProtection: clamp(Number(opciones.rainProtection ?? 0.7), 0, 0.95)
    }
  };
}

function gridDistance(a, b) {
  const pa = a.gridPos ?? { x: 0, y: 0, z: 0 };
  const pb = b.gridPos ?? { x: 0, y: 0, z: 0 };
  return Math.hypot(pa.x - pb.x, pa.y - pb.y, pa.z - pb.z);
}

export class CargoChemistry {
  constructor(options = {}) {
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? crearRngDeterminista(options.seed ?? 40404);
  }

  createState() {
    return {
      chickensInCabin: 0,
      cabinVisionPenalty: 0,
      fireworksBurstCount: 0,
      gasMissileCount: 0,
      petrifiedCount: 0,
      reactionsLog: []
    };
  }

  step(chemState, bayState, env = {}, dt = 1 / 60) {
    const safeDt = Math.max(0.001, Number(dt));
    const tick = Number(env.tick ?? 0);
    const impactG = Math.max(0, Number(env.impactG ?? 0));
    const brakeSparkIntensity = clamp(Number(env.brakeSparkIntensity ?? 0), 0, 2);
    const rainIntensity = clamp(Number(env.rainIntensity ?? 0), 0, 1);
    const sloshWaterLiters = Math.max(0, Number(env.sloshWaterLiters ?? 0));

    const items = bayState && bayState.items instanceof Map ? Array.from(bayState.items.values()) : [];
    const missileIds = [];
    const netImpulseN = { fx: 0, fy: 0, fz: 0 };
    let avalancheNoiseDb = 42;
    const reactionsTriggered = [];

    const dogs = items.filter((it) => it.catalogId === 'perro_chacra' || it.tags?.includes('dog'));
    const chickens = items.filter((it) => it.catalogId === 'gallinas_jaula' || it.tags?.includes('chicken'));
    const grains = items.filter((it) => it.catalogId === 'saco_maiz' || it.tags?.includes('grain'));
    const heatSources = items.filter((it) => it.catalogId === 'olla_pachamanca' || it.tags?.includes('heat_source'));
    const pyros = items.filter((it) => it.catalogId === 'caja_cohetes' || it.tags?.includes('pyrotechnic'));
    const gasCylinders = items.filter((it) => it.catalogId === 'balon_gas_glp' || it.tags?.includes('gas_cylinder'));
    const cements = items.filter((it) => it.catalogId === 'saco_cemento' || it.tags?.includes('cement'));
    const leakyLiquids = items.filter((it) => it.tags?.includes('liquid') && (!it.lidSealed || it.integrity < 0.8));

    if (dogs.length > 0 && chickens.length > 0) {
      for (let i = 0; i < chickens.length; i += 1) {
        const cage = chickens[i];
        const nearDog = dogs.some((d) => gridDistance(d, cage) <= 2.6);
        if (!nearDog) continue;

        cage.panicLevel = clamp((cage.panicLevel ?? 0) + (0.45 + impactG * 0.55) * safeDt, 0, 2);
        if (!cage.escapedToCabin && cage.panicLevel >= 0.75) {
          cage.escapedToCabin = true;
          const escapedCount = 3 + Math.floor(this._rng.next() * 3);
          chemState.chickensInCabin += escapedCount;
          chemState.cabinVisionPenalty = clamp(chemState.cabinVisionPenalty + 0.52, 0, 0.92);
          reactionsTriggered.push(CadenaAlimenticia);
          chemState.reactionsLog.push({ type: CadenaAlimenticia, tick, itemId: cage.id });
          if (this._eventBus) {
            this._eventBus.emit('chemistry:food_chain', { predator: dogs[0].id, prey: cage.id, escapedCount }, tick);
            this._eventBus.emit('chemistry:chickens_in_cabin', { count: chemState.chickensInCabin, visionPenalty: chemState.cabinVisionPenalty }, tick);
          }
        }
      }
    }

    if (chickens.length > 0 && grains.length > 0) {
      for (let i = 0; i < grains.length; i += 1) {
        const grain = grains[i];
        const activeFeeders = chickens.filter((c) => c.escapedToCabin || gridDistance(c, grain) <= 2.2);
        if (activeFeeders.length > 0) {
          grain.integrity = clamp(grain.integrity - 0.14 * activeFeeders.length * safeDt, 0, 1);
          if (dogs.length > 0) {
            dogs[0].massKg = Math.min(dogs[0].baseMassKg * 1.12, dogs[0].massKg + 0.08 * safeDt);
          }
        }
      }
    }

    for (let i = 0; i < pyros.length; i += 1) {
      const pyro = pyros[i];
      if (pyro.ignited) {
        avalancheNoiseDb = Math.max(avalancheNoiseDb, 118);
        continue;
      }
      const nearHeat = heatSources.some((h) => gridDistance(h, pyro) <= 2.5 && (h.temperatureC ?? 90) > 65);
      const heatRate = (nearHeat ? 0.55 : 0) + brakeSparkIntensity * 1.1;
      if (heatRate > 0) {
        pyro.heatAccum = (pyro.heatAccum ?? 0) + heatRate * safeDt;
        if (pyro.heatAccum >= 0.85) {
          pyro.ignited = true;
          pyro.integrity = 0;
          chemState.fireworksBurstCount += 1;
          avalancheNoiseDb = Math.max(avalancheNoiseDb, 126);
          reactionsTriggered.push(FuegoFiesta);
          chemState.reactionsLog.push({ type: FuegoFiesta, tick, itemId: pyro.id });
          if (this._eventBus) {
            this._eventBus.emit('chemistry:fireworks_burst', { itemId: pyro.id, noiseDb: avalancheNoiseDb }, tick);
          }
        }
      }
    }

    const activeFire = pyros.some((p) => p.ignited);
    for (let i = 0; i < gasCylinders.length; i += 1) {
      const gas = gasCylinders[i];
      if (gas.detonated) continue;
      const thermalTrigger = activeFire || heatSources.some((h) => gridDistance(h, gas) <= 1.5 && brakeSparkIntensity > 0.25);
      if (thermalTrigger) {
        gas.heatAccum = (gas.heatAccum ?? 0) + (activeFire ? 1.15 : 0.4) * safeDt;
      }
      const impactTrigger = impactG >= 3.5;
      if (impactTrigger || (gas.heatAccum ?? 0) >= 0.9) {
        gas.detonated = true;
        gas.integrity = 0;
        chemState.gasMissileCount += 1;
        missileIds.push(gas.id);
        const thrustDir = this._rng.next() > 0.5 ? 1 : -1;
        netImpulseN.fz += thrustDir * 9600;
        netImpulseN.fx += (this._rng.next() - 0.5) * 2400;
        avalancheNoiseDb = Math.max(avalancheNoiseDb, 134);
        reactionsTriggered.push('gas_missile');
        chemState.reactionsLog.push({ type: 'gas_missile', tick, itemId: gas.id, impactTrigger });
        if (this._eventBus) {
          this._eventBus.emit('chemistry:gas_missile', { itemId: gas.id, impulseN: { ...netImpulseN }, noiseDb: avalancheNoiseDb }, tick);
        }
      }
    }

    const tarpProtection = bayState?.tarp?.equipped && !bayState?.tarp?.ripped
      ? clamp(Number(bayState.tarp.rainProtection ?? 0.7), 0, 0.95)
      : 0;
    const exposedRain = rainIntensity * (1 - tarpProtection);
    const liquidLeakMoisture = leakyLiquids.length > 0 ? 0.26 * leakyLiquids.length : 0;
    const sloshMoisture = clamp(sloshWaterLiters * 0.16, 0, 0.65);

    for (let i = 0; i < cements.length; i += 1) {
      const cement = cements[i];
      if (cement.petrified) continue;
      const moistureRate = exposedRain * 0.35 + liquidLeakMoisture + sloshMoisture;
      if (moistureRate > 0) {
        cement.moisture = clamp((cement.moisture ?? 0) + moistureRate * safeDt, 0, 1.2);
        cement.massKg = cement.baseMassKg * (1 + cement.moisture * 0.24);
        if (cement.moisture >= 0.85) {
          cement.petrified = true;
          cement.integrity = 0;
          cement.massKg = cement.baseMassKg * 1.28;
          chemState.petrifiedCount += 1;
          reactionsTriggered.push(HumedadFatal);
          chemState.reactionsLog.push({ type: HumedadFatal, tick, itemId: cement.id });
          if (this._eventBus) {
            this._eventBus.emit('chemistry:cement_petrified', { itemId: cement.id, massKg: cement.massKg }, tick);
          }
        }
      }
    }

    for (let i = 0; i < heatSources.length; i += 1) {
      const h = heatSources[i];
      if (h.coolingRateCPerSec > 0) {
        h.temperatureC = Math.max(15, h.temperatureC - h.coolingRateCPerSec * safeDt);
      }
    }

    let totalMassKg = 0;
    for (let i = 0; i < items.length; i += 1) {
      totalMassKg += Number(items[i].massKg ?? items[i].baseMassKg ?? 0);
    }

    return {
      avalancheNoiseDb,
      missileIds,
      netImpulseN,
      cabinVisionPenalty: chemState.cabinVisionPenalty,
      reactionsTriggered,
      totalMassKg: Number(totalMassKg.toFixed(2))
    };
  }
}

export const SistemaQuimicaCarga = CargoChemistry;

export const DYNAMIC_EVENT_TYPES = Object.freeze({
  HUAICO: 'huaico',
  SISMO: 'sismo',
  PARO_COMUNAL: 'paro_comunal',
  CRUCE_ALPACAS: 'cruce_alpacas'
});

export const TIPOS_EVENTO_ANDINO = DYNAMIC_EVENT_TYPES;

const PESOS_EVENTO_POR_BIOMA = Object.freeze({
  'valle-del-condor': Object.freeze({ huaico: 0.35, sismo: 0.25, paro_comunal: 0.15, cruce_alpacas: 0.25 }),
  'puente-del-abismo': Object.freeze({ huaico: 0.25, sismo: 0.4, paro_comunal: 0.1, cruce_alpacas: 0.25 }),
  'nevado-huascaran': Object.freeze({ huaico: 0.2, sismo: 0.45, paro_comunal: 0.05, cruce_alpacas: 0.3 }),
  'canon-de-los-faroles': Object.freeze({ huaico: 0.35, sismo: 0.35, paro_comunal: 0.15, cruce_alpacas: 0.15 }),
  'ceja-de-selva': Object.freeze({ huaico: 0.6, sismo: 0.15, paro_comunal: 0.15, cruce_alpacas: 0.1 }),
  'dunas-costeras': Object.freeze({ huaico: 0.1, sismo: 0.35, paro_comunal: 0.4, cruce_alpacas: 0.15 }),
  'mina-subterranea': Object.freeze({ huaico: 0.15, sismo: 0.65, paro_comunal: 0.15, cruce_alpacas: 0.05 }),
  'pueblo-en-fiesta': Object.freeze({ huaico: 0.1, sismo: 0.15, paro_comunal: 0.45, cruce_alpacas: 0.3 }),
  'ruta-del-tren': Object.freeze({ huaico: 0.2, sismo: 0.25, paro_comunal: 0.35, cruce_alpacas: 0.2 }),
  'cumbre-volcanica': Object.freeze({ huaico: 0.15, sismo: 0.65, paro_comunal: 0.05, cruce_alpacas: 0.15 }),
  'abra-de-ticlio': Object.freeze({ huaico: 0.2, sismo: 0.45, paro_comunal: 0.1, cruce_alpacas: 0.25 }),
  'espejo-del-titicaca': Object.freeze({ huaico: 0.35, sismo: 0.2, paro_comunal: 0.2, cruce_alpacas: 0.25 })
});

const REGIONES_BIOMA = Object.freeze({
  'valle-del-condor': 'Quebrada del Condor',
  'puente-del-abismo': 'Abismo de Ticlio',
  'nevado-huascaran': 'Paso Huascaran',
  'canon-de-los-faroles': 'Canon del Pato',
  'ceja-de-selva': 'Quebrada Carpish',
  'dunas-costeras': 'Panamericana Sur',
  'mina-subterranea': 'Socavon Cerro de Pasco',
  'pueblo-en-fiesta': 'Plaza de Huancayo',
  'ruta-del-tren': 'Cruce La Oroya',
  'cumbre-volcanica': 'Ladera del Misti',
  'abra-de-ticlio': 'Abra de Ticlio (4,818 msnm)',
  'espejo-del-titicaca': 'Calzada del Titicaca'
});

export class DynamicEventsEngine {
  constructor(options = {}) {
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? crearRngDeterminista(options.seed ?? 202604);
    this._minCooldownSec = Math.max(2, Number(options.minCooldownSec ?? 18));
    this._maxCooldownSec = Math.max(this._minCooldownSec, Number(options.maxCooldownSec ?? 34));
    this._autoTriggerEnabled = options.autoTriggerEnabled !== false;
    this._activeEvent = null;
    this._cooldownSec = Number(options.initialCooldownSec ?? 22);
    this._history = [];
    this._stats = {
      totalTriggered: 0,
      huaicos: 0,
      sismos: 0,
      paros: 0,
      crucesAlpacas: 0,
      despejadosPorBocina: 0
    };
  }

  reset(initialCooldownSec = 22) {
    this._activeEvent = null;
    this._cooldownSec = Math.max(0, Number(initialCooldownSec));
    this._history.length = 0;
    this._stats = {
      totalTriggered: 0,
      huaicos: 0,
      sismos: 0,
      paros: 0,
      crucesAlpacas: 0,
      despejadosPorBocina: 0
    };
    return this.getState();
  }

  _buildEventEffects(ev) {
    if (!ev) {
      return {
        cameraShake: 0,
        frictionMultiplier: 1,
        lateralForce: 0,
        speedCapFactor: 1,
        rockfallRisk: 0,
        visibilityPenalty: 0
      };
    }
    const progreso = ev.durationSec > 0 ? clamp(1 - ev.remainingSec / ev.durationSec, 0, 1) : 0;
    const envolvente = Math.sin(progreso * Math.PI);
    const sev = clamp(ev.intensity, 0.25, 1);

    if (ev.type === DYNAMIC_EVENT_TYPES.HUAICO) {
      return {
        cameraShake: Number((0.18 * sev * envolvente).toFixed(3)),
        frictionMultiplier: Number(clamp(1 - 0.56 * sev, 0.35, 1).toFixed(3)),
        lateralForce: Number((ev.direction * 3.8 * sev * (0.45 + 0.55 * envolvente)).toFixed(3)),
        speedCapFactor: Number(clamp(1 - 0.32 * sev, 0.55, 1).toFixed(3)),
        rockfallRisk: Number((0.55 * sev).toFixed(3)),
        visibilityPenalty: Number((0.28 * sev).toFixed(3))
      };
    }
    if (ev.type === DYNAMIC_EVENT_TYPES.SISMO) {
      const pulso = 0.55 + 0.45 * Math.abs(Math.sin(progreso * Math.PI * 10));
      return {
        cameraShake: Number((0.82 * sev * (0.35 + 0.65 * envolvente) * pulso).toFixed(3)),
        frictionMultiplier: Number(clamp(1 - 0.22 * sev, 0.65, 1).toFixed(3)),
        lateralForce: Number((Math.sin(progreso * Math.PI * 12) * 3.2 * sev).toFixed(3)),
        speedCapFactor: 1,
        rockfallRisk: Number((0.78 * sev).toFixed(3)),
        visibilityPenalty: Number((0.2 * sev).toFixed(3))
      };
    }
    if (ev.type === DYNAMIC_EVENT_TYPES.PARO_COMUNAL) {
      return {
        cameraShake: 0,
        frictionMultiplier: 0.92,
        lateralForce: 0,
        speedCapFactor: Number(clamp(0.45 - 0.15 * sev, 0.25, 0.6).toFixed(3)),
        rockfallRisk: 0.1,
        visibilityPenalty: Number((0.18 * sev).toFixed(3))
      };
    }
    return {
      cameraShake: 0,
      frictionMultiplier: 0.95,
      lateralForce: 0,
      speedCapFactor: 0.58,
      rockfallRisk: 0,
      visibilityPenalty: 0.05
    };
  }

  triggerEvent(type, context = {}, tick = 0) {
    const validos = Object.values(DYNAMIC_EVENT_TYPES);
    if (!validos.includes(type)) {
      return { ok: false, reason: 'unknown_dynamic_event' };
    }
    const biomeId = context.biomeId ?? 'valle-del-condor';
    const region = context.region ?? REGIONES_BIOMA[biomeId] ?? 'la cordillera';
    const intensity = clamp(Number(context.intensity ?? (0.55 + this._rng.range(0, 0.42))), 0.25, 1);
    const duracionDefecto =
      type === DYNAMIC_EVENT_TYPES.SISMO
        ? 10
        : type === DYNAMIC_EVENT_TYPES.HUAICO
          ? 14
          : type === DYNAMIC_EVENT_TYPES.PARO_COMUNAL
            ? 16
            : 11;
    const durationSec = clamp(Number(context.durationSec ?? duracionDefecto), 3, 45);
    const magnitude = type === DYNAMIC_EVENT_TYPES.SISMO
      ? Number((4.5 + intensity * 2.7).toFixed(1))
      : null;

    this._stats.totalTriggered += 1;
    if (type === DYNAMIC_EVENT_TYPES.HUAICO) this._stats.huaicos += 1;
    else if (type === DYNAMIC_EVENT_TYPES.SISMO) this._stats.sismos += 1;
    else if (type === DYNAMIC_EVENT_TYPES.PARO_COMUNAL) this._stats.paros += 1;
    else this._stats.crucesAlpacas += 1;

    const direction = this._rng.chance(0.5) ? 1 : -1;
    const alertaTexto =
      type === DYNAMIC_EVENT_TYPES.HUAICO
        ? `¡HUAICO en ${region}! Barro y piedras bajando por la quebrada.`
        : type === DYNAMIC_EVENT_TYPES.SISMO
          ? `¡SISMO M${magnitude} en ${region}! Sujeta el volante ante el temblor.`
          : type === DYNAMIC_EVENT_TYPES.PARO_COMUNAL
            ? `¡PARO COMUNAL en ${region}! Reduce velocidad o busca desvio.`
            : `¡CRUCE DE ALPACAS en ${region}! Toca la bocina (H) para despejar.`;

    this._activeEvent = {
      id: `${type}_${this._stats.totalTriggered}`,
      type,
      biomeId,
      region,
      location: region,
      intensity,
      magnitude,
      direction,
      durationSec,
      remainingSec: durationSec,
      startedAtTick: tick,
      alertaTexto,
      clearedByHorn: false
    };

    const effects = this._buildEventEffects(this._activeEvent);
    const payload = { ...this._activeEvent, effects };
    if (type === DYNAMIC_EVENT_TYPES.HUAICO) {
      this._emit('event:huaico_triggered', payload, tick);
    } else if (type === DYNAMIC_EVENT_TYPES.PARO_COMUNAL) {
      this._emit('event:roadblock_started', payload, tick);
    } else if (type === DYNAMIC_EVENT_TYPES.SISMO) {
      this._emit('event:sismo_triggered', payload, tick);
    } else {
      this._emit('event:alpaca_crossing', payload, tick);
    }
    this._emit('event:dynamic_started', payload, tick);
    return { ok: true, event: payload };
  }

  responderConBocina(tick = 0) {
    if (!this._activeEvent) {
      return { ok: false, cleared: false };
    }
    if (this._activeEvent.type === DYNAMIC_EVENT_TYPES.CRUCE_ALPACAS) {
      this._activeEvent.clearedByHorn = true;
      this._stats.despejadosPorBocina += 1;
      const finalizado = this._finishActiveEvent('cleared_by_horn', tick);
      return { ok: true, cleared: true, event: finalizado };
    }
    if (this._activeEvent.type === DYNAMIC_EVENT_TYPES.PARO_COMUNAL) {
      this._activeEvent.remainingSec = Math.max(0.5, this._activeEvent.remainingSec - 4.5);
      return { ok: true, cleared: false, remainingSec: this._activeEvent.remainingSec };
    }
    return { ok: false, cleared: false };
  }

  _finishActiveEvent(reason, tick) {
    const finished = {
      ...this._activeEvent,
      resolvedReason: reason,
      resolvedAtTick: tick
    };
    this._history.push(finished);
    if (this._history.length > 24) this._history.shift();
    this._activeEvent = null;
    this._cooldownSec = this._rng.range(this._minCooldownSec, this._maxCooldownSec);
    this._emit('event:dynamic_ended', finished, tick);
    return finished;
  }

  _pickEventType(context = {}) {
    const biomeId = context.biomeId ?? 'valle-del-condor';
    const base = PESOS_EVENTO_POR_BIOMA[biomeId] || PESOS_EVENTO_POR_BIOMA['valle-del-condor'];
    const rain = clamp(Number(context.rainIntensity ?? 0), 0, 1);
    const noiseDb = Number(context.avalancheNoiseDb ?? 42);
    const weights = {
      [DYNAMIC_EVENT_TYPES.HUAICO]: base.huaico + rain * 0.45 + (noiseDb >= 115 ? 0.35 : 0),
      [DYNAMIC_EVENT_TYPES.SISMO]: base.sismo + (noiseDb >= 125 ? 0.25 : 0),
      [DYNAMIC_EVENT_TYPES.PARO_COMUNAL]: base.paro_comunal,
      [DYNAMIC_EVENT_TYPES.CRUCE_ALPACAS]: base.cruce_alpacas
    };
    const entries = Object.entries(weights);
    let total = 0;
    for (let i = 0; i < entries.length; i += 1) total += entries[i][1];
    let r = this._rng.next() * total;
    for (let i = 0; i < entries.length; i += 1) {
      r -= entries[i][1];
      if (r <= 0) return entries[i][0];
    }
    return DYNAMIC_EVENT_TYPES.HUAICO;
  }

  step(dt = 1 / 60, context = {}) {
    const safeDt = clamp(Number(dt), 0, 0.5);
    const tick = Number(context.tick ?? 0);
    let triggered = null;

    if (this._activeEvent) {
      this._activeEvent.remainingSec = Math.max(0, this._activeEvent.remainingSec - safeDt);
      if (this._activeEvent.remainingSec <= 0) {
        this._finishActiveEvent('expired', tick);
      }
    } else if (this._autoTriggerEnabled) {
      const rateBonus = clamp(Number(context.rainIntensity ?? 0), 0, 1) * 0.4 + (Number(context.avalancheNoiseDb ?? 42) >= 115 ? 0.8 : 0);
      this._cooldownSec = Math.max(0, this._cooldownSec - safeDt * (1 + rateBonus));
      const moving = Math.abs(Number(context.speedMs ?? 0)) > 2.0;
      if (this._cooldownSec <= 0 && (moving || context.allowStationaryTrigger)) {
        const chosen = this._pickEventType(context);
        const res = this.triggerEvent(chosen, context, tick);
        if (res.ok) triggered = res.event;
      }
    }

    const effects = this._buildEventEffects(this._activeEvent);
    return {
      active: Boolean(this._activeEvent),
      activeEvent: this._activeEvent ? { ...this._activeEvent } : null,
      effects,
      triggered,
      cooldownSec: Number(this._cooldownSec.toFixed(2)),
      stats: { ...this._stats }
    };
  }

  obtenerEfectosActivos() {
    return {
      active: Boolean(this._activeEvent),
      activeEvent: this._activeEvent ? { ...this._activeEvent } : null,
      ...this._buildEventEffects(this._activeEvent)
    };
  }

  getState() {
    return {
      active: Boolean(this._activeEvent),
      activeEvent: this._activeEvent ? { ...this._activeEvent } : null,
      effects: this._buildEventEffects(this._activeEvent),
      cooldownSec: Number(this._cooldownSec.toFixed(2)),
      recentHistory: this._history.slice(-8).map((h) => ({ ...h })),
      stats: { ...this._stats }
    };
  }

  _emit(type, payload, tick) {
    if (this._eventBus && typeof this._eventBus.emit === 'function') {
      this._eventBus.emit(type, payload, tick);
    }
  }
}

export const MotorEventosDinamicosAndinos = DynamicEventsEngine;
