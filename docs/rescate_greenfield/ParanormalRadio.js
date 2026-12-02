import { DeterministicRNG } from '../core/DeterministicRNG.js';
import { AUDIO_BUSES } from '../audio/AudioMixer.js';

export const PARANORMAL_WINDOW = Object.freeze({
  START_HOUR: 0,
  END_HOUR: 4,
  MYSTERY_FREQUENCY_KHZ: 1313
});

export const PARANORMAL_EVENTS = Object.freeze({
  PASAJERA_FANTASMA: 'pasajera_fantasma',
  IRA_DE_LOS_APUS: 'ira_de_los_apus'
});

export const EVP_MESSAGES = Object.freeze({
  [PARANORMAL_EVENTS.PASAJERA_FANTASMA]: Object.freeze([
    'Baja despacio en la curva de la cruz... ahi me quede yo.',
    'Hace frio en el asiento de atras... no mires el retrovisor.',
    'Llevame hasta la animita del puente y te cuidare del abismo.'
  ]),
  [PARANORMAL_EVENTS.IRA_DE_LOS_APUS]: Object.freeze([
    'El cerro despierta cuando cruzas sin permiso ni challa.',
    'Tiembla la piedra sagrada... apaga la corneta y respeta la cumbre.',
    'Nieve y relampago bajan del Apu sobre el chofer soberbio.'
  ])
});

function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

export function isParanormalWindow(timeOfDayHours) {
  const hour = ((Number(timeOfDayHours ?? 12) % 24) + 24) % 24;
  return hour >= PARANORMAL_WINDOW.START_HOUR && hour < PARANORMAL_WINDOW.END_HOUR;
}

export class ParanormalRadio {
  constructor(options = {}) {
    this._audioMixer = options.audioMixer ?? null;
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? new DeterministicRNG(options.seed ?? 13130400);
    this._frequencyKhz = PARANORMAL_WINDOW.MYSTERY_FREQUENCY_KHZ;
    this._active = false;
    this._signalStrength = 0;
    this._dreadLevel = 0;
    this._activeEvent = null;
    this._cooldownSec = 0;
    this._challaOffered = false;
    this._history = [];
    this._stats = {
      encountersTriggered: 0,
      pasajeraCount: 0,
      apuWrathCount: 0,
      blessingsReceived: 0,
      hauntingsSurvived: 0
    };
  }

  _buildEffects() {
    if (!this._activeEvent) {
      return {
        cabinTempDropC: 0,
        rearviewApparition: false,
        electromagneticInterference: 0,
        headlightFlicker: 0,
        fogSurge: 0,
        rockfallRiskBonus: 0,
        infrasoundHz: 0,
        steeringChillPull: 0
      };
    }
    const sev = clamp(this._activeEvent.intensity, 0.2, 1);
    if (this._activeEvent.type === PARANORMAL_EVENTS.PASAJERA_FANTASMA) {
      return {
        cabinTempDropC: Number((-4.5 - sev * 5.5).toFixed(2)),
        rearviewApparition: true,
        electromagneticInterference: Number((0.25 + sev * 0.4).toFixed(3)),
        headlightFlicker: Number((0.15 + sev * 0.35).toFixed(3)),
        fogSurge: Number((0.2 + sev * 0.4).toFixed(3)),
        rockfallRiskBonus: 0,
        infrasoundHz: 38,
        steeringChillPull: Number((sev * 0.06).toFixed(3))
      };
    }
    return {
      cabinTempDropC: Number((-2.0 - sev * 3.0).toFixed(2)),
      rearviewApparition: false,
      electromagneticInterference: Number((0.55 + sev * 0.45).toFixed(3)),
      headlightFlicker: Number((0.45 + sev * 0.5).toFixed(3)),
      fogSurge: Number((0.35 + sev * 0.55).toFixed(3)),
      rockfallRiskBonus: Number((0.28 + sev * 0.52).toFixed(3)),
      infrasoundHz: 29,
      steeringChillPull: 0
    };
  }

  triggerEncounter(eventType, context = {}, tick = 0) {
    if (eventType !== PARANORMAL_EVENTS.PASAJERA_FANTASMA && eventType !== PARANORMAL_EVENTS.IRA_DE_LOS_APUS) {
      return { ok: false, reason: 'unknown_paranormal_event' };
    }
    const pool = EVP_MESSAGES[eventType];
    const message = pool[this._rng.int(0, pool.length - 1)];
    const intensity = clamp(Number(context.intensity ?? (0.55 + this._rng.range(0, 0.4))), 0.25, 1);
    const durationSec = clamp(Number(context.durationSec ?? (eventType === PARANORMAL_EVENTS.PASAJERA_FANTASMA ? 22 : 28)), 8, 60);

    this._activeEvent = {
      id: `${eventType}_${this._stats.encountersTriggered + 1}`,
      type: eventType,
      intensity,
      remainingSec: durationSec,
      durationSec,
      message,
      startedAtTick: tick,
      resolved: false,
      outcome: null
    };
    this._stats.encountersTriggered += 1;
    if (eventType === PARANORMAL_EVENTS.PASAJERA_FANTASMA) this._stats.pasajeraCount += 1;
    else this._stats.apuWrathCount += 1;

    this._dreadLevel = clamp(Math.max(this._dreadLevel, intensity), 0, 1);
    const effects = this._buildEffects();

    if (this._audioMixer) {
      this._audioMixer.setDucking({ music: 0.28, ambience: 0.65 });
      const pos = context.position ?? { x: 0, y: 0, z: 0 };
      if (eventType === PARANORMAL_EVENTS.PASAJERA_FANTASMA) {
        this._audioMixer.playSpatialTone({
          id: `${this._activeEvent.id}_whisper`,
          bus: AUDIO_BUSES.PARANORMAL,
          position: { x: pos.x - 0.6, y: pos.y + 0.3, z: pos.z + 1.4 },
          frequencyHz: 312,
          gain: 0.42 * intensity,
          durationS: 2.2,
          waveform: 'sine'
        });
      } else {
        this._audioMixer.playSpatialTone({
          id: `${this._activeEvent.id}_infrasound`,
          bus: AUDIO_BUSES.PARANORMAL,
          position: { x: pos.x, y: pos.y + 35, z: pos.z - 20 },
          frequencyHz: 31,
          gain: 0.85 * intensity,
          durationS: 3.4,
          waveform: 'sawtooth'
        });
      }
    }

    const payload = { ...this._activeEvent, effects };
    this._emit(`paranormal:${eventType}`, payload, tick);
    this._emit('paranormal:encounter_started', payload, tick);
    return { ok: true, encounter: payload };
  }

  respondToPasajera(action = 'respectful_drop', context = {}, tick = 0) {
    if (!this._activeEvent || this._activeEvent.type !== PARANORMAL_EVENTS.PASAJERA_FANTASMA) {
      return { ok: false, reason: 'no_pasajera_active' };
    }
    const karma = Number(context.karma ?? 0);
    let outcome = 'neutral_departure';
    let blessing = null;
    let fatigueDelta = 0;

    if (action === 'drop_at_animita' || action === 'respectful_drop' || (action === 'pray' && karma >= 0)) {
      outcome = 'blessing_of_the_road';
      blessing = { cliffGripBonus: 0.15, dreadCleared: true, karmaBonus: 12 };
      fatigueDelta = -12;
      this._stats.blessingsReceived += 1;
    } else if (action === 'accelerate_panic' || action === 'ignore') {
      outcome = 'rearview_chill';
      fatigueDelta = 14;
      this._stats.hauntingsSurvived += 1;
    }

    return this._finishEncounter(outcome, { action, blessing, fatigueDelta }, tick);
  }

  offerChalla(context = {}, tick = 0) {
    this._challaOffered = true;
    const hasCoca = Boolean(context.hasCocaLeaves ?? true);
    if (!this._activeEvent || this._activeEvent.type !== PARANORMAL_EVENTS.IRA_DE_LOS_APUS) {
      this._dreadLevel = Math.max(0, this._dreadLevel - 0.35);
      this._emit('paranormal:challa_offered', { preemptive: true, hasCoca }, tick);
      return { ok: true, preemptive: true, appeased: true };
    }
    const appeased = hasCoca || Number(context.karma ?? 0) >= 15;
    if (appeased) {
      this._stats.blessingsReceived += 1;
      return this._finishEncounter('apus_appeased', { hasCoca, rockfallCleared: true, karmaBonus: 10 }, tick);
    }
    this._activeEvent.intensity = clamp(this._activeEvent.intensity * 0.6, 0.2, 1);
    return { ok: true, appeased: false, remainingIntensity: this._activeEvent.intensity };
  }

  _finishEncounter(outcome, details = {}, tick = 0) {
    const finished = {
      ...this._activeEvent,
      resolved: true,
      outcome,
      details,
      resolvedAtTick: tick
    };
    this._history.push(finished);
    if (this._history.length > 20) this._history.shift();
    this._activeEvent = null;
    this._cooldownSec = 45;
    this._dreadLevel = Math.max(0, this._dreadLevel - 0.55);
    if (this._audioMixer) {
      this._audioMixer.setDucking({ music: 1, ambience: 1 });
    }
    this._emit('paranormal:resolved', finished, tick);
    return { ok: true, outcome, encounter: finished };
  }

  step(dt = 1 / 60, context = {}) {
    const safeDt = clamp(Number(dt), 0, 1.0);
    const tick = Number(context.tick ?? 0);
    const timeOfDayHours = ((Number(context.timeOfDayHours ?? 12) % 24) + 24) % 24;
    const inWindow = isParanormalWindow(timeOfDayHours);
    const tunedFreqKhz = Number(context.radioFrequencyKhz ?? this._frequencyKhz);
    const tunedToMystery = Math.abs(tunedFreqKhz - PARANORMAL_WINDOW.MYSTERY_FREQUENCY_KHZ) <= 18;
    const altitudeMeters = Math.max(0, Number(context.altitudeMeters ?? 3200));
    const fogDensity = clamp(Number(context.fogDensity ?? 0.2), 0, 1);
    const nearAnimita = Boolean(context.nearAnimita ?? false);
    const inTunnel = Boolean(context.inTunnel ?? false);
    const karma = Number(context.karma ?? 0);
    const hornDisrespect = Boolean(context.hornActive && altitudeMeters >= 4100 && !this._challaOffered);

    if (this._cooldownSec > 0) {
      this._cooldownSec = Math.max(0, this._cooldownSec - safeDt);
    }

    const wasActive = this._active;
    const bleedThrough = inWindow && (altitudeMeters >= 4300 || nearAnimita || karma <= -30);
    this._active = inWindow && (tunedToMystery || bleedThrough);

    if (!inWindow) {
      this._signalStrength = 0;
      this._dreadLevel = Math.max(0, this._dreadLevel - safeDt * 0.25);
      if (this._activeEvent) {
        this._finishEncounter('dawn_dissipated', { timeOfDayHours }, tick);
      }
      return this.getTelemetry(timeOfDayHours);
    }

    if (this._active && !wasActive) {
      this._emit('paranormal:frequency_locked', {
        frequencyKhz: PARANORMAL_WINDOW.MYSTERY_FREQUENCY_KHZ,
        timeOfDayHours,
        bleedThrough: !tunedToMystery
      }, tick);
    }

    const mysteryBoost = tunedToMystery ? 0.55 : 0.25;
    const envBoost = fogDensity * 0.25 + (nearAnimita ? 0.22 : 0) + (altitudeMeters > 4000 ? 0.18 : 0) + (inTunnel ? 0.15 : 0);
    this._signalStrength = this._active ? Number(clamp(mysteryBoost + envBoost, 0.1, 1).toFixed(3)) : 0;

    if (this._activeEvent) {
      this._activeEvent.remainingSec -= safeDt;
      this._dreadLevel = clamp(this._dreadLevel + safeDt * 0.03 * this._activeEvent.intensity, 0, 1);
      if (this._activeEvent.remainingSec <= 0) {
        this._stats.hauntingsSurvived += 1;
        this._finishEncounter('endured_encounter', { timeOfDayHours }, tick);
      }
    } else if (this._active && this._cooldownSec <= 0) {
      const apuTriggerScore = (altitudeMeters >= 4100 ? 0.32 : 0) + (hornDisrespect ? 0.45 : 0) + (karma < -15 ? 0.25 : 0) - (this._challaOffered ? 0.35 : 0);
      const pasajeraTriggerScore = (nearAnimita ? 0.42 : 0) + (fogDensity >= 0.45 ? 0.28 : 0) + (inTunnel ? 0.22 : 0) + (tunedToMystery ? 0.18 : 0);
      const bestScore = Math.max(apuTriggerScore, pasajeraTriggerScore);
      const triggerProb = clamp(bestScore * safeDt * 0.65, 0, 0.95);
      if (bestScore >= 0.35 && this._rng.chance(triggerProb)) {
        const chosen = apuTriggerScore > pasajeraTriggerScore
          ? PARANORMAL_EVENTS.IRA_DE_LOS_APUS
          : PARANORMAL_EVENTS.PASAJERA_FANTASMA;
        this.triggerEncounter(chosen, { position: context.position, intensity: clamp(0.45 + bestScore * 0.55, 0.4, 1) }, tick);
      }
    }

    return this.getTelemetry(timeOfDayHours);
  }

  getTelemetry(timeOfDayHours = 0) {
    const effects = this._buildEffects();
    return {
      inWindow: isParanormalWindow(timeOfDayHours),
      active: this._active,
      frequencyKhz: this._frequencyKhz,
      signalStrength: this._signalStrength,
      dreadLevel: Number(this._dreadLevel.toFixed(3)),
      challaOffered: this._challaOffered,
      activeEvent: this._activeEvent ? { ...this._activeEvent } : null,
      effects,
      stats: { ...this._stats }
    };
  }

  getHistory() {
    return this._history.map((h) => ({ ...h }));
  }

  _emit(type, payload, tick) {
    if (this._eventBus && typeof this._eventBus.emit === 'function') {
      this._eventBus.emit(type, payload, tick);
    }
  }
}

export default ParanormalRadio;
