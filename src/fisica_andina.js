export function crearRngDeterminista(semillaInicial = 1337) {
  let estado = (Math.trunc(Number(semillaInicial) || 1337) >>> 0) || 1;
  function next() {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range(min = 0, max = 1) {
      return min + (max - min) * next();
    },
    int(min = 0, max = 1) {
      const lo = Math.ceil(Number(min));
      const hi = Math.floor(Number(max));
      if (hi <= lo) return lo;
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    chance(prob = 0.5) {
      return next() < prob;
    }
  };
}

function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export const PERFILES_FISICA_VEHICULO = Object.freeze({
  'la-chatita': Object.freeze({
    id: 'la-chatita',
    massKg: 1750,
    drivetrain: Object.freeze({
      gearRatios: Object.freeze([3.8, 2.25, 1.48, 1.05, 0.82]),
      finalDrive: 4.1,
      idleRpm: 850,
      redlineRpm: 5800,
      maxBrakeForceN: 15500,
      engineBrakeForceN: 4200
    }),
    suspension: Object.freeze({
      wheelRadius: 0.4
    })
  }),
  'el-toro': Object.freeze({
    id: 'el-toro',
    massKg: 2650,
    drivetrain: Object.freeze({
      gearRatios: Object.freeze([4.25, 2.52, 1.62, 1.12, 0.86]),
      finalDrive: 4.35,
      idleRpm: 800,
      redlineRpm: 5200,
      maxBrakeForceN: 21500,
      engineBrakeForceN: 6100
    }),
    suspension: Object.freeze({
      wheelRadius: 0.42
    })
  }),
  'el-condor': Object.freeze({
    id: 'el-condor',
    massKg: 1380,
    drivetrain: Object.freeze({
      gearRatios: Object.freeze([3.55, 2.15, 1.44, 1.04, 0.8]),
      finalDrive: 3.9,
      idleRpm: 950,
      redlineRpm: 6800,
      maxBrakeForceN: 14800,
      engineBrakeForceN: 3600
    }),
    suspension: Object.freeze({
      wheelRadius: 0.48
    })
  }),
  'el-titan': Object.freeze({
    id: 'el-titan',
    massKg: 5400,
    drivetrain: Object.freeze({
      gearRatios: Object.freeze([5.6, 3.35, 2.15, 1.42, 1.0, 0.78]),
      finalDrive: 4.85,
      idleRpm: 680,
      redlineRpm: 3800,
      maxBrakeForceN: 39000,
      engineBrakeForceN: 12800
    }),
    suspension: Object.freeze({
      wheelRadius: 0.46
    })
  }),
  combi_guerrera: Object.freeze({
    id: 'combi_guerrera',
    massKg: 2100,
    drivetrain: Object.freeze({
      gearRatios: Object.freeze([4.1, 2.4, 1.55, 1.08, 0.84]),
      finalDrive: 4.2,
      idleRpm: 820,
      redlineRpm: 5600,
      maxBrakeForceN: 18500,
      engineBrakeForceN: 5100
    }),
    suspension: Object.freeze({
      wheelRadius: 0.41
    })
  })
});

export function obtenerPerfilFisicaVehiculo(classIdOrSpec) {
  if (classIdOrSpec && typeof classIdOrSpec === 'object' && classIdOrSpec.drivetrain) {
    return classIdOrSpec;
  }
  if (typeof classIdOrSpec === 'string' && PERFILES_FISICA_VEHICULO[classIdOrSpec]) {
    return PERFILES_FISICA_VEHICULO[classIdOrSpec];
  }
  return PERFILES_FISICA_VEHICULO['la-chatita'];
}

export const UMBRALES_DERRAPE_SLIP = Object.freeze({
  slipOptimoRad: 0.14,
  slipInicioDerrapeRad: 0.19,
  slipCriticoRad: 0.62,
  velocidadMinDerrapeMs: 3.2,
  velocidadLateralMaxMs: 8.4
});

export function calcularDerrapeSlipAngle(params = {}) {
  const dt = clamp(Number(params.dt ?? 1 / 60), 0.001, 0.1);
  const velocidad = Number(params.velocidad ?? 0);
  const velocidadLateralActual = Number(params.velocidadLateral ?? 0);
  const velocidadAngular = Number(params.velocidadAngular ?? 0);
  const girar = clamp(Number(params.girar ?? 0), -1, 1);
  const friccion = clamp(Number(params.friccion ?? 1), 0.2, 1.35);
  const frenoMano = Boolean(params.frenoMano);
  const inerciaLateral = clamp(Number(params.inerciaLateral ?? 1), 0.6, 1.8);
  const vientoLateral = Number(params.vientoLateral ?? 0);
  const resistenciaViento = Math.max(0.75, Number(params.resistenciaViento ?? 1));
  const fuerzaLateralExterna = Number(params.fuerzaLateralExterna ?? 0);

  const velAbs = Math.abs(velocidad);
  const slipActualRad = velAbs > 0.35 ? Math.atan2(velocidadLateralActual, Math.max(0.65, velAbs)) : 0;
  const slipAbs = Math.abs(slipActualRad);
  const picoAgarre = 1 + 0.12 * smoothstep(0.02, UMBRALES_DERRAPE_SLIP.slipOptimoRad, slipAbs);
  const caidaDerrape = smoothstep(UMBRALES_DERRAPE_SLIP.slipInicioDerrapeRad, UMBRALES_DERRAPE_SLIP.slipCriticoRad, slipAbs);
  const factorAgarreLateral = clamp(friccion * picoAgarre * (1 - caidaDerrape * 0.52) * (frenoMano ? 0.38 : 1), 0.18, 1.35);

  let velocidadLateral = velocidadLateralActual;
  const empujeCentrifugo = -velocidadAngular * velocidad * (frenoMano ? 0.42 : 0.21) * inerciaLateral;
  const requiereDeslizamiento = frenoMano || friccion < 0.72 || inerciaLateral > 1.02 || Math.abs(girar) > 0.45;
  if (requiereDeslizamiento && velAbs > 1.2) {
    velocidadLateral += empujeCentrifugo * dt;
  }
  if (Math.abs(vientoLateral) > 0.05) {
    velocidadLateral += (vientoLateral * 0.85 / resistenciaViento) * dt;
  }
  if (Math.abs(fuerzaLateralExterna) > 0.01) {
    velocidadLateral += fuerzaLateralExterna * dt;
  }

  const contravolante = velocidadLateralActual !== 0 && Math.sign(girar) === Math.sign(velocidadLateralActual) && Math.abs(girar) > 0.15;
  const bonoEstabilizacion = contravolante ? 1.28 : 1.0;
  const tasaAgarre = ((frenoMano ? 2.15 : friccion < 0.5 ? 2.0 : 10.6 * factorAgarreLateral) * bonoEstabilizacion) / inerciaLateral;
  velocidadLateral *= Math.exp(-tasaAgarre * dt);
  velocidadLateral = clamp(velocidadLateral, -UMBRALES_DERRAPE_SLIP.velocidadLateralMaxMs, UMBRALES_DERRAPE_SLIP.velocidadLateralMaxMs);
  if (velAbs < 0.15 && Math.abs(velocidadLateral) < 0.05) {
    velocidadLateral = 0;
  }

  const slipAngleRad = velAbs > 0.35 ? Math.atan2(velocidadLateral, Math.max(0.65, velAbs)) : 0;
  const slipAngleDeg = slipAngleRad * (180 / Math.PI);
  const slipNorm = smoothstep(UMBRALES_DERRAPE_SLIP.slipInicioDerrapeRad * 0.75, UMBRALES_DERRAPE_SLIP.slipCriticoRad, Math.abs(slipAngleRad));
  const derrapando =
    (frenoMano && velAbs > UMBRALES_DERRAPE_SLIP.velocidadMinDerrapeMs) ||
    (velAbs > UMBRALES_DERRAPE_SLIP.velocidadMinDerrapeMs && Math.abs(slipAngleRad) >= UMBRALES_DERRAPE_SLIP.slipInicioDerrapeRad) ||
    Math.abs(velocidadLateral) > 1.35;
  const intensidadDerrape = derrapando
    ? clamp(Math.max(slipNorm, frenoMano ? 0.45 : 0) * clamp(velAbs / 12, 0.25, 1), 0, 1)
    : 0;

  return {
    velocidadLateral,
    slipAngleRad: Number(slipAngleRad.toFixed(4)),
    slipAngleDeg: Number(slipAngleDeg.toFixed(2)),
    intensidadDerrape: Number(intensidadDerrape.toFixed(3)),
    factorAgarreLateral: Number(factorAgarreLateral.toFixed(3)),
    contravolante,
    derrapando
  };
}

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

export const UMBRALES_FRENOS_TERMICOS = BRAKE_THRESHOLDS;

export const ENGINE_BRAKE_STAGES = Object.freeze({
  OFF: 0,
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
});

export const ETAPAS_FRENO_MOTOR = ENGINE_BRAKE_STAGES;

const STAGE_MULTIPLIERS = Object.freeze([0, 0.55, 0.85, 1.25]);
const STEFAN_BOLTZMANN = 5.670374419e-8;
const IRON_SPECIFIC_HEAT = 460;

function resolveSpec(context) {
  if (context && context.vehicleSpec) return context.vehicleSpec;
  if (context && context.classId) return obtenerPerfilFisicaVehiculo(context.classId);
  return obtenerPerfilFisicaVehiculo('la-chatita');
}

export function computeBrakeThermalCapacity(specOrId, brakeUpgradeStage = 0) {
  const spec = obtenerPerfilFisicaVehiculo(specOrId);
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

export const calcularCapacidadTermicaFrenos = computeBrakeThermalCapacity;

export function computeRecommendedDescentGear(classIdOrSpec, slopeRad, totalMassKg = 0) {
  const spec = obtenerPerfilFisicaVehiculo(classIdOrSpec);
  const ratios = spec.drivetrain.gearRatios;
  const descentRad = Math.abs(Math.min(0, Number(slopeRad ?? 0)));
  const grade = Math.tan(descentRad);
  const massRatio = totalMassKg > 0 ? totalMassKg / spec.massKg : 1;
  const severity = grade * massRatio;
  if (severity >= 0.16) return 1;
  if (severity >= 0.1) return Math.min(2, ratios.length);
  if (severity >= 0.06) return Math.min(3, ratios.length);
  return Math.min(4, ratios.length);
}

export const calcularMarchaDescensoRecomendada = computeRecommendedDescentGear;

export function estimarMarchaPorVelocidad(speedMs, velMaxMs = 20, totalMarchas = 5) {
  const proporcion = clamp(Math.abs(Number(speedMs ?? 0)) / Math.max(1, Number(velMaxMs ?? 20)), 0, 1.3);
  if (proporcion < 0.22) return 1;
  if (proporcion < 0.44) return Math.min(2, totalMarchas);
  if (proporcion < 0.68) return Math.min(3, totalMarchas);
  if (proporcion < 0.9) return Math.min(4, totalMarchas);
  return Math.min(5, totalMarchas);
}

export class ThermalBrakeSystem {
  constructor(options = {}) {
    this._eventBus = options.eventBus ?? null;
    this._thresholds = { ...BRAKE_THRESHOLDS, ...(options.thresholds ?? {}) };
  }

  createState(overrides = {}) {
    const ambientTempC = Number(overrides.ambientTempC ?? this._thresholds.ambientDefaultC);
    const spec = obtenerPerfilFisicaVehiculo(overrides.classId ?? 'la-chatita');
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
      engineBrakeStage: overrides.engineBrakeStage ?? ENGINE_BRAKE_STAGES.OFF,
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
    state.warpedFactor = 0;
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

  _emit(type, payload, tick) {
    if (this._eventBus && typeof this._eventBus.emit === 'function') {
      this._eventBus.emit(type, payload, tick);
    }
  }
}

export const SistemaFrenosTermicos = ThermalBrakeSystem;

export const ALTITUDE_BANDS = Object.freeze({
  COSTA: Object.freeze({ id: 'costa', minM: 0, maxM: 1500, label: 'Costa' }),
  YUNGA: Object.freeze({ id: 'yunga', minM: 1500, maxM: 2500, label: 'Yunga' }),
  QUECHUA: Object.freeze({ id: 'quechua', minM: 2500, maxM: 3500, label: 'Quechua' }),
  SUNI: Object.freeze({ id: 'suni', minM: 3500, maxM: 4000, label: 'Suni' }),
  PUNA_SOROCHE: Object.freeze({ id: 'puna_soroche', minM: 4000, maxM: 4800, label: 'Puna (Soroche)' }),
  JANCA_TICLIO: Object.freeze({ id: 'janca_ticlio', minM: 4800, maxM: 6500, label: 'Janca / Ticlio' })
});

export const BANDAS_ALTITUD = ALTITUDE_BANDS;

export const ALTITUD_BASE_BIOMAS = Object.freeze({
  'dunas-costeras': 180,
  'ceja-de-selva': 1650,
  'pueblo-en-fiesta': 2850,
  'valle-del-condor': 3350,
  'canon-de-los-faroles': 3600,
  'ruta-del-tren': 3820,
  'mina-subterranea': 4180,
  'puente-del-abismo': 4260,
  'nevado-huascaran': 4680,
  'cumbre-volcanica': 4950,
  'abra-de-ticlio': 4818,
  'espejo-del-titicaca': 3812
});

export function calcularAltitudBioma(biomaId = 'valle-del-condor', alturaY = 0, z = 0) {
  const base = ALTITUD_BASE_BIOMAS[biomaId] ?? 3350;
  const deltaY = Number.isFinite(alturaY) ? alturaY * 18 : 0;
  const avanceCordillera = Number.isFinite(z) ? clamp(-z * 0.45, 0, 260) : 0;
  return Math.round(clamp(base + deltaY + avanceCordillera, 0, 6200));
}

export const ASPIRATION_TYPES = Object.freeze({
  NATURALLY_ASPIRATED: 'naturally_aspirated',
  HIGH_ALTITUDE_TUNED: 'high_altitude_tuned',
  SUPERCHARGED: 'supercharged',
  TURBOCHARGED: 'turbocharged'
});

export const TIPOS_ASPIRACION = ASPIRATION_TYPES;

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

export const MEZCLAS_NITRO = NITRO_BLENDS;

const SEA_LEVEL_PRESSURE_KPA = 101.325;
const SEA_LEVEL_TEMP_K = 288.15;
const TEMP_LAPSE_RATE_K_PER_M = 0.0065;
const SOROCHE_THRESHOLD_M = 4000;

export function getAltitudeBand(altitudeMeters) {
  const alt = Math.max(0, Number(altitudeMeters ?? 0));
  if (alt >= ALTITUDE_BANDS.JANCA_TICLIO.minM) return ALTITUDE_BANDS.JANCA_TICLIO;
  if (alt >= ALTITUDE_BANDS.PUNA_SOROCHE.minM) return ALTITUDE_BANDS.PUNA_SOROCHE;
  if (alt >= ALTITUDE_BANDS.SUNI.minM) return ALTITUDE_BANDS.SUNI;
  if (alt >= ALTITUDE_BANDS.QUECHUA.minM) return ALTITUDE_BANDS.QUECHUA;
  if (alt >= ALTITUDE_BANDS.YUNGA.minM) return ALTITUDE_BANDS.YUNGA;
  return ALTITUDE_BANDS.COSTA;
}

export const obtenerBandaAltitud = getAltitudeBand;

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

export const calcularAtmosfera = computeAtmosphere;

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
    const spec = obtenerPerfilFisicaVehiculo(context.classId ?? 'la-chatita');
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

  _emit(type, payload, tick) {
    if (this._eventBus && typeof this._eventBus.emit === 'function') {
      this._eventBus.emit(type, payload, tick);
    }
  }
}

export const SistemaSorocheAltitud = AltitudeHypoxia;
