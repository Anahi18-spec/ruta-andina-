import { COMPONENT_TYPES } from '../ecs/Components.js';
import { getVehicleClass, hasVehicleClass } from './VehicleClasses.js';

export const BRAKE_THRESHOLDS = Object.freeze({
  ambientDefaultC: 14,
  optimalMinC: 80,
  fadeStartC: 340,
  smokeStartC: 310,
  glowStartC: 470,
  redHotC: 680,
  failureC: 820,
  recoveryC: 270,
  thermalShockC: 510,
  overrevMargin: 1.06
});

export const ENGINE_BRAKE_STAGES = Object.freeze({
  OFF: 0,
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
});

const STAGE_MULTIPLIERS = Object.freeze([0, 0.55, 0.85, 1.25]);
const STEFAN_BOLTZMANN = 5.670374419e-8;
const IRON_SPECIFIC_HEAT = 460;

function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function resolveSpec(context) {
  if (context && context.vehicleSpec) return context.vehicleSpec;
  if (context && context.classId && hasVehicleClass(context.classId)) {
    return getVehicleClass(context.classId);
  }
  return getVehicleClass('combi_guerrera');
}

export function computeBrakeThermalCapacity(spec, brakeUpgradeStage = 0) {
  const massFactor = clamp(spec.massKg / 1800, 0.35, 6.5);
  const rotorMassKg = (16 + massFactor * 14) * (1 + clamp(brakeUpgradeStage, 0, 3) * 0.16);
  const heatCapacityJPerK = rotorMassKg * IRON_SPECIFIC_HEAT;
  const surfaceAreaM2 = 0.24 + massFactor * 0.12;
  const baseCoolingWPerK = (18 + massFactor * 10) * (1 + clamp(brakeUpgradeStage, 0, 3) * 0.14);
  return {
    rotorMassKg,
    heatCapacityJPerK,
    surfaceAreaM2,
    baseCoolingWPerK
  };
}

export function computeRecommendedDescentGear(classIdOrSpec, slopeRad, totalMassKg = 0) {
  const spec = typeof classIdOrSpec === 'string' ? getVehicleClass(classIdOrSpec) : classIdOrSpec;
  const ratios = spec.drivetrain.gearRatios;
  const descentRad = Math.abs(Math.min(0, slopeRad));
  const grade = Math.tan(descentRad);
  const massRatio = totalMassKg > 0 ? totalMassKg / spec.massKg : 1;
  const severity = grade * massRatio;
  if (severity >= 0.16) return 1;
  if (severity >= 0.1) return Math.min(2, ratios.length);
  if (severity >= 0.06) return Math.min(3, ratios.length);
  return Math.min(4, ratios.length);
}

export class ThermalBrakeSystem {
  constructor(options = {}) {
    this._eventBus = options.eventBus ?? null;
    this._thresholds = { ...BRAKE_THRESHOLDS, ...(options.thresholds ?? {}) };
  }

  createState(overrides = {}) {
    const ambientTempC = Number(overrides.ambientTempC ?? this._thresholds.ambientDefaultC);
    const spec = overrides.classId && hasVehicleClass(overrides.classId)
      ? getVehicleClass(overrides.classId)
      : getVehicleClass('combi_guerrera');
    const thermal = computeBrakeThermalCapacity(spec, overrides.brakeUpgradeStage ?? 0);

    return {
      temperatureC: overrides.temperatureC ?? Math.max(ambientTempC + 15, 45),
      ambientTempC,
      fadeFactor: overrides.fadeFactor ?? 0,
      glowIntensity: overrides.glowIntensity ?? 0,
      smokeIntensity: overrides.smokeIntensity ?? 0,
      failed: overrides.failed ?? false,
      warpedFactor: overrides.warpedFactor ?? 0,
      brakeUpgradeStage: overrides.brakeUpgradeStage ?? 0,
      rotorMassKg: overrides.rotorMassKg ?? thermal.rotorMassKg,
      heatCapacityJPerK: overrides.heatCapacityJPerK ?? thermal.heatCapacityJPerK,
      surfaceAreaM2: overrides.surfaceAreaM2 ?? thermal.surfaceAreaM2,
      baseCoolingWPerK: overrides.baseCoolingWPerK ?? thermal.baseCoolingWPerK,
      engineBrakeActive: overrides.engineBrakeActive ?? false,
      engineBrakeStage: overrides.engineBrakeStage ?? ENGINE_BRAKE_STAGES.MEDIUM,
      engineBrakeForceN: overrides.engineBrakeForceN ?? 0,
      effectiveBrakeForceN: overrides.effectiveBrakeForceN ?? 0,
      inducedRpm: overrides.inducedRpm ?? spec.drivetrain.idleRpm,
      overrevRisk: overrides.overrevRisk ?? 0,
      totalHeatDissipatedKJ: overrides.totalHeatDissipatedKJ ?? 0,
      failureCount: overrides.failureCount ?? 0,
      warningEmitted: overrides.warningEmitted ?? false,
      redHotEmitted: overrides.redHotEmitted ?? false
    };
  }

  computeFadeFactor(temperatureC, failed = false, warpedFactor = 0) {
    if (failed) return 0.96;
    const t = this._thresholds;
    const thermalFade = smoothstep(t.fadeStartC, t.failureC, temperatureC) * 0.88;
    const warpPenalty = clamp(warpedFactor, 0, 1) * 0.25;
    return clamp(thermalFade + warpPenalty, 0, 0.95);
  }

  computeGlowIntensity(temperatureC) {
    const t = this._thresholds;
    return smoothstep(t.glowStartC, t.redHotC + 80, temperatureC);
  }

  computeEngineBraking(spec, input, context) {
    const speedMs = Math.abs(Number(context.speedMs ?? 0));
    const gear = Math.trunc(Number(input.gear ?? context.gear ?? 1));
    const clutch = clamp(Number(input.clutch ?? 0), 0, 1);
    const throttle = clamp(Number(input.throttle ?? 0), 0, 1);
    const stageRaw = input.engineBrakeStage ?? (input.engineBrake ? ENGINE_BRAKE_STAGES.HIGH : ENGINE_BRAKE_STAGES.OFF);
    const stage = clamp(Math.trunc(Number(stageRaw)), 0, 3);
    const ratios = spec.drivetrain.gearRatios;

    if (gear < 1 || gear > ratios.length || clutch >= 0.85 || speedMs < 0.8) {
      return {
        active: false,
        forceN: 0,
        inducedRpm: spec.drivetrain.idleRpm,
        overrevRisk: 0,
        stage
      };
    }

    const gearRatio = ratios[gear - 1];
    const topRatio = ratios[ratios.length - 1];
    const wheelRadius = Math.max(0.18, spec.suspension.wheelRadius);
    const wheelRpm = (speedMs / (2 * Math.PI * wheelRadius)) * 60;
    const inducedRpm = Math.max(spec.drivetrain.idleRpm, wheelRpm * gearRatio * spec.drivetrain.finalDrive);
    const rpmNorm = clamp((inducedRpm - spec.drivetrain.idleRpm) / Math.max(500, spec.drivetrain.redlineRpm - spec.drivetrain.idleRpm), 0, 1.5);

    const overrevThreshold = spec.drivetrain.redlineRpm * this._thresholds.overrevMargin;
    const overrevRisk = inducedRpm > overrevThreshold
      ? clamp((inducedRpm - overrevThreshold) / Math.max(400, spec.drivetrain.redlineRpm * 0.28), 0, 1)
      : 0;

    const passiveCoasting = throttle < 0.06 && speedMs > 3.5;
    const active = (stage > 0 || passiveCoasting) && throttle < 0.12;
    if (!active) {
      return {
        active: false,
        forceN: 0,
        inducedRpm,
        overrevRisk,
        stage
      };
    }

    const stageMult = stage > 0 ? STAGE_MULTIPLIERS[stage] : 0.32;
    const ratioBoost = clamp(gearRatio / Math.max(0.5, topRatio), 0.75, 4.8);
    const engagement = 1 - clutch;
    const rpmFactor = 0.35 + 0.65 * Math.min(1.2, rpmNorm);
    const forceN = spec.drivetrain.engineBrakeForceN * stageMult * (0.45 + 0.55 * (ratioBoost / 3.2)) * engagement * rpmFactor;

    return {
      active: true,
      forceN,
      inducedRpm,
      overrevRisk,
      stage
    };
  }

  coolDownAndBleed(state, targetTempC = null) {
    state.temperatureC = targetTempC ?? Math.max(state.ambientTempC + 10, 40);
    state.failed = false;
    state.fadeFactor = this.computeFadeFactor(state.temperatureC, false, state.warpedFactor);
    state.glowIntensity = this.computeGlowIntensity(state.temperatureC);
    state.smokeIntensity = 0;
    state.warningEmitted = false;
    state.redHotEmitted = false;
    return state;
  }

  step(state, input = {}, context = {}, dt = 1 / 60) {
    const safeDt = clamp(Number(dt), 0, 0.25);
    const spec = resolveSpec(context);
    const speedMs = Math.abs(Number(context.speedMs ?? 0));
    const massKg = Math.max(250, Number(context.massKg ?? spec.massKg));
    const altitudeMeters = Math.max(0, Number(context.altitudeMeters ?? 3500));
    const ambientTempC = Number(context.ambientTempC ?? state.ambientTempC ?? this._thresholds.ambientDefaultC);
    const wetness = clamp(Number(context.wetness ?? 0), 0, 1);
    const waterImmersion = clamp(Number(context.waterImmersion ?? 0), 0, 1);
    const slopeRad = Number(context.slopeRad ?? 0);
    const tick = Number(context.tick ?? 0);

    state.ambientTempC = ambientTempC;
    const brakePedal = clamp(Number(input.brake ?? 0), 0, 1);
    const handbrake = Boolean(input.handbrake);
    const effectivePedal = handbrake ? Math.max(brakePedal, 0.72) : brakePedal;

    const fadeBefore = this.computeFadeFactor(state.temperatureC, state.failed, state.warpedFactor);
    const maxBrakeForceN = Number(context.maxBrakeForceN ?? spec.drivetrain.maxBrakeForceN);
    const rawRequestedForceN = maxBrakeForceN * effectivePedal;
    const effectiveBrakeForceN = rawRequestedForceN * (1 - fadeBefore);

    const engineBrake = this.computeEngineBraking(spec, input, context);

    const downhillFactor = slopeRad < 0 ? 1 + Math.sin(Math.abs(slopeRad)) * (massKg / Math.max(400, spec.massKg)) * 0.45 : 1;
    const frictionPowerW = rawRequestedForceN * speedMs * (1 - fadeBefore * 0.45) * downhillFactor;
    const rotorHeatFraction = 0.78;
    const heatInJ = frictionPowerW * rotorHeatFraction * safeDt;

    const airDensityRatio = clamp(Math.exp(-altitudeMeters / 8500), 0.38, 1);
    const tempDelta = Math.max(0, state.temperatureC - ambientTempC);
    const convCoeff = state.baseCoolingWPerK * airDensityRatio * (0.45 + 0.085 * speedMs) * (1 + wetness * 1.45 + waterImmersion * 3.8);
    const convectiveLossW = convCoeff * tempDelta;

    const tempK = state.temperatureC + 273.15;
    const ambK = ambientTempC + 273.15;
    const emissivity = 0.72;
    const radiativeLossW = emissivity * STEFAN_BOLTZMANN * state.surfaceAreaM2 * (Math.pow(tempK, 4) - Math.pow(ambK, 4));

    const heatOutJ = Math.max(0, (convectiveLossW + radiativeLossW) * safeDt);
    const netHeatJ = heatInJ - heatOutJ;

    let thermalShockTriggered = false;
    if (waterImmersion > 0.35 && state.temperatureC >= this._thresholds.thermalShockC) {
      const shockSeverity = clamp((state.temperatureC - this._thresholds.thermalShockC) / 260, 0.1, 1);
      state.warpedFactor = clamp(state.warpedFactor + shockSeverity * 0.35 * safeDt * 6, 0, 1);
      thermalShockTriggered = true;
      this._emit('brake:thermal_shock', {
        temperatureC: state.temperatureC,
        warpedFactor: state.warpedFactor,
        waterImmersion
      }, tick);
    }

    const nextTempC = state.temperatureC + netHeatJ / Math.max(1500, state.heatCapacityJPerK);
    state.temperatureC = clamp(nextTempC, ambientTempC, 1050);
    state.totalHeatDissipatedKJ += heatOutJ / 1000;

    if (!state.failed && state.temperatureC >= this._thresholds.failureC) {
      state.failed = true;
      state.failureCount += 1;
      this._emit('brake:failed', {
        temperatureC: state.temperatureC,
        failureCount: state.failureCount
      }, tick);
    } else if (state.failed && state.temperatureC <= this._thresholds.recoveryC) {
      state.failed = false;
      this._emit('brake:recovered', {
        temperatureC: state.temperatureC
      }, tick);
    }

    state.fadeFactor = this.computeFadeFactor(state.temperatureC, state.failed, state.warpedFactor);
    state.glowIntensity = this.computeGlowIntensity(state.temperatureC);
    state.smokeIntensity = smoothstep(this._thresholds.smokeStartC, this._thresholds.redHotC, state.temperatureC);
    state.engineBrakeActive = engineBrake.active;
    state.engineBrakeStage = engineBrake.stage;
    state.engineBrakeForceN = engineBrake.forceN;
    state.effectiveBrakeForceN = maxBrakeForceN * effectivePedal * (1 - state.fadeFactor);
    state.inducedRpm = engineBrake.inducedRpm;
    state.overrevRisk = engineBrake.overrevRisk;

    if (state.temperatureC >= this._thresholds.fadeStartC && !state.warningEmitted) {
      state.warningEmitted = true;
      this._emit('brake:overheat_warning', {
        temperatureC: state.temperatureC,
        fadeFactor: state.fadeFactor
      }, tick);
    } else if (state.temperatureC < this._thresholds.fadeStartC - 40) {
      state.warningEmitted = false;
    }

    if (state.glowIntensity >= 0.45 && !state.redHotEmitted) {
      state.redHotEmitted = true;
      this._emit('brake:red_hot', {
        temperatureC: state.temperatureC,
        glowIntensity: state.glowIntensity
      }, tick);
    } else if (state.glowIntensity < 0.15) {
      state.redHotEmitted = false;
    }

    if (engineBrake.overrevRisk > 0.25) {
      this._emit('engine:overrev', {
        inducedRpm: engineBrake.inducedRpm,
        redlineRpm: spec.drivetrain.redlineRpm,
        overrevRisk: engineBrake.overrevRisk
      }, tick);
    }

    const totalRetardingForceN = state.effectiveBrakeForceN + engineBrake.forceN;
    const decelerationMs2 = totalRetardingForceN / massKg;

    return {
      temperatureC: state.temperatureC,
      fadeFactor: state.fadeFactor,
      glowIntensity: state.glowIntensity,
      smokeIntensity: state.smokeIntensity,
      failed: state.failed,
      warpedFactor: state.warpedFactor,
      effectiveBrakeForceN: state.effectiveBrakeForceN,
      engineBrakeActive: engineBrake.active,
      engineBrakeForceN: engineBrake.forceN,
      totalRetardingForceN,
      decelerationMs2,
      inducedRpm: engineBrake.inducedRpm,
      overrevRisk: engineBrake.overrevRisk,
      thermalShockTriggered,
      recommendedGear: computeRecommendedDescentGear(spec, slopeRad, massKg)
    };
  }

  applyToECS(world, dt, tick = 0) {
    const entities = world.query([
      COMPONENT_TYPES.THERMAL_BRAKE,
      COMPONENT_TYPES.VEHICLE_STATE,
      COMPONENT_TYPES.INPUT_STATE
    ]);
    const results = [];
    for (let i = 0; i < entities.length; i += 1) {
      const entityId = entities[i];
      const brakeState = world.getComponent(entityId, COMPONENT_TYPES.THERMAL_BRAKE);
      const vehicle = world.getComponent(entityId, COMPONENT_TYPES.VEHICLE_STATE);
      const input = world.getComponent(entityId, COMPONENT_TYPES.INPUT_STATE);
      const terrain = world.getComponent(entityId, COMPONENT_TYPES.TERRAIN_CONTACT);
      const rigidBody = world.getComponent(entityId, COMPONENT_TYPES.RIGID_BODY);

      const res = this.step(
        brakeState,
        {
          brake: input.brake,
          handbrake: input.handbrake,
          throttle: input.throttle,
          clutch: input.clutch,
          engineBrake: input.engineBrake,
          gear: vehicle.gear
        },
        {
          classId: vehicle.classId,
          speedMs: vehicle.speedMs,
          massKg: rigidBody ? rigidBody.mass : undefined,
          altitudeMeters: terrain ? terrain.altitudeMeters : 3500,
          slopeRad: terrain ? -terrain.slopeRad : 0,
          wetness: terrain && terrain.surfaceId === 'water' ? 0.9 : 0,
          waterImmersion: terrain && terrain.surfaceId === 'water' ? clamp(terrain.sinkDepth * 2, 0, 1) : 0,
          tick
        },
        dt
      );
      vehicle.engineBrakeEngaged = res.engineBrakeActive;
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
