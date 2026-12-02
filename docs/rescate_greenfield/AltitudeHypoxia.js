import { COMPONENT_TYPES } from '../ecs/Components.js';
import { getVehicleClass, hasVehicleClass } from './VehicleClasses.js';

export const ALTITUDE_BANDS = Object.freeze({
  COSTA: { id: 'costa', minM: 0, maxM: 1500, label: 'Costa' },
  YUNGA: { id: 'yunga', minM: 1500, maxM: 2500, label: 'Yunga' },
  QUECHUA: { id: 'quechua', minM: 2500, maxM: 3500, label: 'Quechua' },
  SUNI: { id: 'suni', minM: 3500, maxM: 4000, label: 'Suni' },
  PUNA_SOROCHE: { id: 'puna_soroche', minM: 4000, maxM: 4800, label: 'Puna (Soroche)' },
  JANCA_TICLIO: { id: 'janca_ticlio', minM: 4800, maxM: 6500, label: 'Janca / Ticlio' }
});

export const ASPIRATION_TYPES = Object.freeze({
  NATURALLY_ASPIRATED: 'naturally_aspirated',
  HIGH_ALTITUDE_TUNED: 'high_altitude_tuned',
  SUPERCHARGED: 'supercharged',
  TURBOCHARGED: 'turbocharged'
});

export const NITRO_BLENDS = Object.freeze({
  chicha_alcohol: Object.freeze({
    id: 'chicha_alcohol',
    name: 'Nitro Artesanal de Chicha-Alcohol',
    powerBoost: 0.34,
    oxygenRecovery: 0.65,
    burnRatePerSec: 16,
    heatDeltaCPerSec: 11.5,
    stressPerSec: 0.19,
    backfireBaseProb: 0.24
  }),
  minero_ether: Object.freeze({
    id: 'minero_ether',
    name: 'Mezcla Eter Minero',
    powerBoost: 0.48,
    oxygenRecovery: 0.85,
    burnRatePerSec: 22,
    heatDeltaCPerSec: 17.0,
    stressPerSec: 0.32,
    backfireBaseProb: 0.38
  }),
  industrial_n2o: Object.freeze({
    id: 'industrial_n2o',
    name: 'Oxido Nitroso Industrial',
    powerBoost: 0.52,
    oxygenRecovery: 0.95,
    burnRatePerSec: 18,
    heatDeltaCPerSec: 13.0,
    stressPerSec: 0.22,
    backfireBaseProb: 0.14
  })
});

const SEA_LEVEL_PRESSURE_KPA = 101.325;
const SEA_LEVEL_TEMP_K = 288.15;
const TEMP_LAPSE_RATE_K_PER_M = 0.0065;
const SOROCHE_THRESHOLD_M = 4000;

function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

export function getAltitudeBand(altitudeMeters) {
  const alt = Math.max(0, Number(altitudeMeters ?? 0));
  if (alt >= ALTITUDE_BANDS.JANCA_TICLIO.minM) return ALTITUDE_BANDS.JANCA_TICLIO;
  if (alt >= ALTITUDE_BANDS.PUNA_SOROCHE.minM) return ALTITUDE_BANDS.PUNA_SOROCHE;
  if (alt >= ALTITUDE_BANDS.SUNI.minM) return ALTITUDE_BANDS.SUNI;
  if (alt >= ALTITUDE_BANDS.QUECHUA.minM) return ALTITUDE_BANDS.QUECHUA;
  if (alt >= ALTITUDE_BANDS.YUNGA.minM) return ALTITUDE_BANDS.YUNGA;
  return ALTITUDE_BANDS.COSTA;
}

export function computeAtmosphere(altitudeMeters, ambientTempCOverride = null) {
  const alt = clamp(Number(altitudeMeters ?? 0), 0, 7000);
  const standardTempK = Math.max(220, SEA_LEVEL_TEMP_K - TEMP_LAPSE_RATE_K_PER_M * alt);
  const tempK = ambientTempCOverride !== null && ambientTempCOverride !== undefined
    ? Number(ambientTempCOverride) + 273.15
    : standardTempK;
  const pressureRatio = Math.pow(1 - (TEMP_LAPSE_RATE_K_PER_M * alt) / SEA_LEVEL_TEMP_K, 5.25588);
  const pressureKpa = SEA_LEVEL_PRESSURE_KPA * pressureRatio;
  const airDensityRatio = clamp(pressureRatio * (SEA_LEVEL_TEMP_K / Math.max(210, tempK)), 0.35, 1.05);
  const oxygenRatio = clamp(pressureRatio, 0.35, 1.0);
  const boilingPointC = clamp(100 - (alt / 300) * 1.0, 76, 100);
  const sorocheSeverity = alt <= SOROCHE_THRESHOLD_M
    ? 0
    : clamp((alt - SOROCHE_THRESHOLD_M) / 1200, 0, 1);

  return {
    altitudeMeters: alt,
    ambientTempC: tempK - 273.15,
    pressureKpa,
    pressureRatio,
    airDensityRatio,
    oxygenRatio,
    boilingPointC,
    sorocheSeverity,
    band: getAltitudeBand(alt)
  };
}

export class AltitudeHypoxia {
  constructor(options = {}) {
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? null;
    this._sorocheThresholdM = Number(options.sorocheThresholdM ?? SOROCHE_THRESHOLD_M);
  }

  createState(overrides = {}) {
    const blendKey = overrides.nitroBlend && NITRO_BLENDS[overrides.nitroBlend]
      ? overrides.nitroBlend
      : 'chicha_alcohol';

    return {
      aspiration: overrides.aspiration ?? ASPIRATION_TYPES.NATURALLY_ASPIRATED,
      altitudeJettingLevel: clamp(Number(overrides.altitudeJettingLevel ?? 0), 0, 3),
      turboInstalled: Boolean(overrides.turboInstalled ?? (overrides.aspiration === ASPIRATION_TYPES.TURBOCHARGED)),
      turboMaxBoostBar: Number(overrides.turboMaxBoostBar ?? 1.15),
      turboBoostBar: Number(overrides.turboBoostBar ?? 0),
      turboSpool: clamp(Number(overrides.turboSpool ?? 0), 0, 1),
      nitroInstalled: Boolean(overrides.nitroInstalled ?? false),
      nitroBlend: blendKey,
      nitroTank: clamp(Number(overrides.nitroTank ?? (overrides.nitroInstalled ? 100 : 0)), 0, 100),
      nitroActive: false,
      nitroCooldownS: Number(overrides.nitroCooldownS ?? 0),
      engineStress: clamp(Number(overrides.engineStress ?? 0), 0, 1),
      chokeFactor: 0,
      powerMultiplier: 1,
      torqueMultiplier: 1,
      exhaustSmoke: 0,
      misfireTimer: 0,
      misfireActive: false,
      backfireCount: 0,
      sorocheActive: false
    };
  }

  installUpgrade(state, upgrade = {}) {
    if (upgrade.aspiration && Object.values(ASPIRATION_TYPES).includes(upgrade.aspiration)) {
      state.aspiration = upgrade.aspiration;
      if (upgrade.aspiration === ASPIRATION_TYPES.TURBOCHARGED) {
        state.turboInstalled = true;
      }
    }
    if (upgrade.turboInstalled !== undefined) {
      state.turboInstalled = Boolean(upgrade.turboInstalled);
      if (state.turboInstalled && state.aspiration === ASPIRATION_TYPES.NATURALLY_ASPIRATED) {
        state.aspiration = ASPIRATION_TYPES.TURBOCHARGED;
      }
    }
    if (upgrade.turboMaxBoostBar !== undefined) {
      state.turboMaxBoostBar = clamp(Number(upgrade.turboMaxBoostBar), 0.4, 2.4);
    }
    if (upgrade.altitudeJettingLevel !== undefined) {
      state.altitudeJettingLevel = clamp(Number(upgrade.altitudeJettingLevel), 0, 3);
    }
    if (upgrade.nitroInstalled !== undefined) {
      state.nitroInstalled = Boolean(upgrade.nitroInstalled);
    }
    if (upgrade.nitroBlend && NITRO_BLENDS[upgrade.nitroBlend]) {
      state.nitroBlend = upgrade.nitroBlend;
    }
    if (upgrade.nitroTank !== undefined) {
      state.nitroTank = clamp(Number(upgrade.nitroTank), 0, 100);
    }
    return state;
  }

  refillNitro(state, amount = 100, blend = null) {
    if (blend && NITRO_BLENDS[blend]) {
      state.nitroBlend = blend;
    }
    state.nitroInstalled = true;
    state.nitroTank = clamp(state.nitroTank + Math.max(0, Number(amount)), 0, 100);
    return state.nitroTank;
  }

  step(state, input = {}, context = {}, dt = 1 / 60) {
    const safeDt = clamp(Number(dt), 0, 0.25);
    const altitudeMeters = Math.max(0, Number(context.altitudeMeters ?? 3500));
    const throttle = clamp(Number(input.throttle ?? 0), 0, 1);
    const nitroPressed = Boolean(input.nitro);
    const tick = Number(context.tick ?? 0);
    const spec = context.classId && hasVehicleClass(context.classId)
      ? getVehicleClass(context.classId)
      : getVehicleClass('combi_guerrera');
    const rpm = Number(context.rpm ?? spec.drivetrain.idleRpm);
    const redlineRpm = Number(context.redlineRpm ?? spec.drivetrain.redlineRpm);
    const rpmNorm = clamp((rpm - spec.drivetrain.idleRpm) / Math.max(500, redlineRpm - spec.drivetrain.idleRpm), 0, 1);

    const atm = computeAtmosphere(altitudeMeters, context.ambientTempC ?? null);
    const aboveSoroche = altitudeMeters > this._sorocheThresholdM;
    const sorocheFactor = aboveSoroche
      ? clamp((altitudeMeters - this._sorocheThresholdM) / 1100, 0, 1)
      : 0;

    const jettingBonus = state.altitudeJettingLevel * 0.055;
    let basePower = 1;
    let chokeFactor = 0;

    if (state.aspiration === ASPIRATION_TYPES.TURBOCHARGED || state.turboInstalled) {
      const thinAirLag = 1 + (1 - atm.airDensityRatio) * 0.85;
      const targetSpool = throttle > 0.15 && rpmNorm > 0.18
        ? clamp(throttle * (0.35 + 0.65 * rpmNorm), 0, 1)
        : 0;
      const spoolRate = targetSpool > state.turboSpool ? 1.8 / thinAirLag : 2.9;
      state.turboSpool = clamp(state.turboSpool + (targetSpool - state.turboSpool) * Math.min(1, spoolRate * safeDt), 0, 1);
      state.turboBoostBar = state.turboSpool * state.turboMaxBoostBar * (0.72 + 0.28 * atm.airDensityRatio);

      const effectiveIntakeRatio = clamp(atm.airDensityRatio * (1 + state.turboBoostBar * 0.62), 0.55, 1.38);
      basePower = clamp(0.82 + (effectiveIntakeRatio - 0.72) * 0.75 + jettingBonus, 0.68, 1.32);
      chokeFactor = aboveSoroche ? clamp((1 - state.turboSpool) * sorocheFactor * 0.25, 0, 0.35) : 0;
    } else if (state.aspiration === ASPIRATION_TYPES.SUPERCHARGED) {
      state.turboSpool = rpmNorm;
      state.turboBoostBar = 0.55 * rpmNorm;
      basePower = clamp(0.86 * atm.airDensityRatio + 0.32 + jettingBonus, 0.72, 1.18);
      chokeFactor = aboveSoroche ? clamp(sorocheFactor * 0.18, 0, 0.25) : 0;
    } else if (state.aspiration === ASPIRATION_TYPES.HIGH_ALTITUDE_TUNED) {
      state.turboSpool = 0;
      state.turboBoostBar = 0;
      const altitudeDecay = (1 - atm.airDensityRatio) * 0.58;
      basePower = clamp(1 - altitudeDecay - sorocheFactor * 0.1 + jettingBonus, 0.58, 1.02);
      chokeFactor = aboveSoroche ? clamp(sorocheFactor * 0.24, 0, 0.35) : 0;
    } else {
      state.turboSpool = 0;
      state.turboBoostBar = 0;
      const barometricLoss = (1 - atm.airDensityRatio) * 0.82;
      const hypoxiaCollapse = aboveSoroche ? Math.pow(sorocheFactor, 1.25) * 0.24 : 0;
      basePower = clamp(1 - barometricLoss - hypoxiaCollapse + jettingBonus, 0.38, 1.0);
      chokeFactor = aboveSoroche ? clamp(sorocheFactor * (0.65 + 0.35 * throttle) - jettingBonus, 0, 0.92) : 0;
    }

    if (state.nitroCooldownS > 0) {
      state.nitroCooldownS = Math.max(0, state.nitroCooldownS - safeDt);
    }

    const blend = NITRO_BLENDS[state.nitroBlend] ?? NITRO_BLENDS.chicha_alcohol;
    const canFireNitro = state.nitroInstalled && nitroPressed && state.nitroTank > 0.1 && state.nitroCooldownS <= 0 && throttle > 0.1;
    let nitroActive = false;
    let heatDeltaCPerSec = aboveSoroche && throttle > 0.7 ? 1.8 * sorocheFactor : 0;
    let backfireTriggered = false;
    let fuelBurnMultiplier = 1 + chokeFactor * 0.35;

    if (canFireNitro) {
      nitroActive = true;
      state.nitroTank = Math.max(0, state.nitroTank - blend.burnRatePerSec * safeDt);
      const restoredHypoxia = (1 - Math.min(1, basePower)) * blend.oxygenRecovery;
      basePower = clamp(basePower + restoredHypoxia + blend.powerBoost, 0.65, 1.68);
      chokeFactor *= 0.2;
      heatDeltaCPerSec += blend.heatDeltaCPerSec;
      state.engineStress = clamp(state.engineStress + blend.stressPerSec * safeDt, 0, 1);
      fuelBurnMultiplier += 0.55;

      if (state.engineStress >= 0.78) {
        const roll = this._rng ? this._rng.next() : ((state.engineStress - 0.78) * 4.5);
        if (roll < blend.backfireBaseProb * safeDt * 10 || state.engineStress >= 0.96) {
          backfireTriggered = true;
          state.backfireCount += 1;
          state.nitroCooldownS = 3.5;
          state.engineStress = Math.max(0.45, state.engineStress - 0.25);
          basePower *= 0.65;
          this._emit('engine:nitro_backfire', {
            blend: blend.id,
            altitudeMeters,
            backfireCount: state.backfireCount
          }, tick);
        }
      }
    } else {
      state.engineStress = Math.max(0, state.engineStress - 0.11 * safeDt);
    }

    state.misfireTimer += safeDt;
    const misfireActive = chokeFactor > 0.42 && !nitroActive && Math.sin(state.misfireTimer * 14.5) > (0.92 - chokeFactor * 0.45);
    if (misfireActive) {
      basePower *= 0.84;
    }

    const wasSoroche = state.sorocheActive;
    state.sorocheActive = aboveSoroche && chokeFactor > 0.18;
    if (state.sorocheActive && !wasSoroche) {
      this._emit('engine:soroche_onset', {
        altitudeMeters,
        powerMultiplier: basePower,
        chokeFactor
      }, tick);
    }

    state.nitroActive = nitroActive;
    state.chokeFactor = chokeFactor;
    state.powerMultiplier = basePower;
    state.torqueMultiplier = clamp(basePower * (nitroActive ? 1.08 : 1 - chokeFactor * 0.12), 0.35, 1.75);
    state.exhaustSmoke = clamp(chokeFactor * 0.85 + (nitroActive ? 0.35 : 0), 0, 1);
    state.misfireActive = misfireActive;

    return {
      powerMultiplier: state.powerMultiplier,
      torqueMultiplier: state.torqueMultiplier,
      airDensityRatio: atm.airDensityRatio,
      oxygenRatio: atm.oxygenRatio,
      pressureKpa: atm.pressureKpa,
      boilingPointC: atm.boilingPointC,
      ambientTempC: atm.ambientTempC,
      sorocheSeverity: atm.sorocheSeverity,
      sorocheActive: state.sorocheActive,
      chokeFactor: state.chokeFactor,
      turboBoostBar: state.turboBoostBar,
      turboSpool: state.turboSpool,
      nitroActive,
      nitroTank: state.nitroTank,
      engineStress: state.engineStress,
      heatDeltaCPerSec,
      fuelBurnMultiplier,
      exhaustSmoke: state.exhaustSmoke,
      misfireActive,
      backfireTriggered,
      band: atm.band
    };
  }

  applyToECS(world, stateMap, dt, tick = 0) {
    const entities = world.query([
      COMPONENT_TYPES.VEHICLE_STATE,
      COMPONENT_TYPES.TERRAIN_CONTACT,
      COMPONENT_TYPES.INPUT_STATE
    ]);
    const results = [];
    for (let i = 0; i < entities.length; i += 1) {
      const entityId = entities[i];
      let hypoxiaState = stateMap.get(entityId);
      if (!hypoxiaState) {
        hypoxiaState = this.createState();
        stateMap.set(entityId, hypoxiaState);
      }
      const vehicle = world.getComponent(entityId, COMPONENT_TYPES.VEHICLE_STATE);
      const terrain = world.getComponent(entityId, COMPONENT_TYPES.TERRAIN_CONTACT);
      const input = world.getComponent(entityId, COMPONENT_TYPES.INPUT_STATE);

      const res = this.step(
        hypoxiaState,
        { throttle: input.throttle, nitro: input.nitro },
        {
          classId: vehicle.classId,
          altitudeMeters: terrain.altitudeMeters,
          rpm: vehicle.rpm,
          tick
        },
        dt
      );
      vehicle.enginePowerRatio = res.powerMultiplier;
      vehicle.engineTempC = clamp(vehicle.engineTempC + res.heatDeltaCPerSec * dt, 40, 140);
      results.push({ entityId, result: res });
    }
    return results;
  }

  _emit(type, payload, tick) {
    if (this._eventBus && typeof this._eventBus.emit === 'function') {
      this._eventBus.emit(type, payload, tick);
    }
  }
}
