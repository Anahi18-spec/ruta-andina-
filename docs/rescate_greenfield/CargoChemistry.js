import { DeterministicRNG } from '../core/DeterministicRNG.js';

export const CadenaAlimenticia = 'Cadena Alimenticia';
export const FuegoFiesta = 'Fuego+Fiesta';
export const HumedadFatal = 'Humedad Fatal';

function clamp(v, min, max) {
  return v < min ? min : (v > max ? max : v);
}

function gridDistance(a, b) {
  const pa = a.gridPos ?? { x: 0, y: 0, z: 0 };
  const pb = b.gridPos ?? { x: 0, y: 0, z: 0 };
  return Math.hypot(pa.x - pb.x, pa.y - pb.y, pa.z - pb.z);
}

export class CargoChemistry {
  constructor(options = {}) {
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? new DeterministicRNG(options.seed ?? 40404);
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

    return {
      avalancheNoiseDb,
      missileIds,
      netImpulseN,
      cabinVisionPenalty: chemState.cabinVisionPenalty,
      reactionsTriggered
    };
  }
}

export default CargoChemistry;
