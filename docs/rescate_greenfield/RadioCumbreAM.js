import { DeterministicRNG } from '../core/DeterministicRNG.js';
import { AUDIO_BUSES } from '../audio/AudioMixer.js';

export const RADIO_STATIONS = Object.freeze({
  CUMBRE_AM: Object.freeze({
    id: 'cumbre_am',
    name: 'Radio Cumbre 1180 AM - La Voz de los Abismos',
    frequencyKhz: 1180,
    band: 'AM',
    host: 'Don Jacinto Quispe',
    genre: 'chicha_psicodelica',
    basePower: 1.0
  }),
  SIERRA_VIVA: Object.freeze({
    id: 'sierra_viva',
    name: 'Radio Sierra Viva 940 AM',
    frequencyKhz: 940,
    band: 'AM',
    host: 'Comadre Marisol',
    genre: 'huayno_epico',
    basePower: 0.88
  }),
  TRUENO_ANDINO: Object.freeze({
    id: 'trueno_andino',
    name: 'Trueno Andino 1420 AM',
    frequencyKhz: 1420,
    band: 'AM',
    host: 'Cholo Voltaje',
    genre: 'rock_andino',
    basePower: 0.82
  }),
  FRECUENCIA_MISTERIO: Object.freeze({
    id: 'frecuencia_misterio',
    name: 'Frecuencia Misterio 1313 AM',
    frequencyKhz: 1313,
    band: 'AM',
    host: 'Senal Desconocida',
    genre: null,
    basePower: 0.65,
    paranormalOnly: true
  })
});

export const BROADCAST_TYPES = Object.freeze({
  TRAFFIC_ALERT: 'traffic_alert',
  WEATHER_BULLETIN: 'weather_bulletin',
  SHOUTOUT: 'shoutout',
  COMMERCIAL: 'commercial',
  NEWS_FLASH: 'news_flash'
});

const ROUTER_SHOUTOUTS = Object.freeze([
  'Saludos para la Combi Guerrera subiendo por Ticlio, no se duerman que hay hielo negro.',
  'Un saludo fuerte al cobrador de Huancayo que amarro en X con puro pulso.',
  'Piden una chicha brava desde el Canon del Pato, toquen corneta antes del tunel 14.',
  'Para la flota de Tarma que baja con carga viva, cuidado con las gallinas en cabina.'
]);

const CRIOLLO_COMMERCIALS = Object.freeze([
  'Huarique Dona Rosa en La Oroya: Patasca hirviendo y cafe pasado para espantar el cabeceo.',
  'Taller MacGyver de Huaraz: alambre dulce, agua de rio y radiadores al toque.',
  'Llantas Condor Andino: agarre garantizado aunque venga el Fenomeno del Nino.'
]);

function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

export class RadioCumbreAM {
  constructor(options = {}) {
    this._audioMixer = options.audioMixer ?? null;
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? new DeterministicRNG(options.seed ?? 11801180);
    this._poweredOn = Boolean(options.poweredOn ?? true);
    this._volume = clamp(Number(options.volume ?? 0.8), 0, 1);
    this._frequencyKhz = Number(options.frequencyKhz ?? RADIO_STATIONS.CUMBRE_AM.frequencyKhz);
    this._activeStation = this._matchStation(this._frequencyKhz);
    this._signalQuality = 1;
    this._staticLevel = 0;
    this._bulletinQueue = [];
    this._currentBroadcast = null;
    this._broadcastRemainingS = 0;
    this._chatterCooldownS = Number(options.initialChatterDelayS ?? 8);
    this._history = [];
    this._unsubscribers = [];
    this._stats = {
      bulletinsAired: 0,
      urgentAlertsAired: 0,
      driverWakeBoosts: 0
    };
    if (this._eventBus && options.autoSubscribe !== false) {
      this._bindWorldEvents();
    }
  }

  _bindWorldEvents() {
    const bind = (eventName, builder) => {
      const off = this._eventBus.on(eventName, (payload) => {
        const msg = builder(payload || {});
        if (msg) this.enqueueBulletin(msg);
      });
      this._unsubscribers.push(off);
    };
    bind('event:huaico_triggered', (p) => ({
      type: BROADCAST_TYPES.TRAFFIC_ALERT,
      priority: 10,
      durationS: 7,
      text: `Alerta Cumbre AM: huaico reportado en ${p.region ?? 'la quebrada'}, reduzcan velocidad y busquen refugio.`
    }));
    bind('event:roadblock_started', (p) => ({
      type: BROADCAST_TYPES.TRAFFIC_ALERT,
      priority: 9,
      durationS: 6.5,
      text: `Ultimo minuto: paro comunal bloqueando el paso en ${p.location ?? 'la ruta central'}, preparen pala o paciencia.`
    }));
    bind('acoustics:trailer_horn_reply', (p) => ({
      type: BROADCAST_TYPES.TRAFFIC_ALERT,
      priority: 10,
      durationS: 5.5,
      text: `Atencion en ${p.tunnelId ?? 'el tunel'}: se escucha corneta de trailer bajando en sentido contrario.`
    }));
    bind('biome:carpish_waterfall_surge', () => ({
      type: BROADCAST_TYPES.WEATHER_BULLETIN,
      priority: 8,
      durationS: 6,
      text: 'Reporte Carpish: cataratas crecidas y puentes de madera cediendo tabla por tabla.'
    }));
  }

  _matchStation(freqKhz) {
    const stations = Object.values(RADIO_STATIONS);
    let closest = null;
    let minDiff = Infinity;
    for (let i = 0; i < stations.length; i += 1) {
      const st = stations[i];
      const diff = Math.abs(st.frequencyKhz - freqKhz);
      if (diff < minDiff) {
        minDiff = diff;
        closest = st;
      }
    }
    return minDiff <= 18 ? closest : null;
  }

  setPower(on, tick = 0) {
    this._poweredOn = Boolean(on);
    if (!this._poweredOn && this._audioMixer) {
      this._audioMixer.setDucking({ music: 1 });
    }
    this._emit('radio:power_changed', { poweredOn: this._poweredOn, frequencyKhz: this._frequencyKhz }, tick);
    return this._poweredOn;
  }

  setVolume(volume, driverSurvival = null, tick = 0) {
    this._volume = clamp(Number(volume), 0, 1);
    if (this._audioMixer) {
      this._audioMixer.setBusVolume(AUDIO_BUSES.RADIO, this._poweredOn ? this._volume : 0);
    }
    if (this._poweredOn && this._volume >= 0.85 && driverSurvival && typeof driverSurvival.boostRadioAlert === 'function') {
      driverSurvival.boostRadioAlert(this._volume, tick);
      this._stats.driverWakeBoosts += 1;
    }
    return this._volume;
  }

  tuneFrequency(freqKhz, tick = 0) {
    const nextFreq = clamp(Math.round(Number(freqKhz)), 530, 1700);
    this._frequencyKhz = nextFreq;
    this._activeStation = this._matchStation(nextFreq);
    this._emit('radio:tuned', {
      frequencyKhz: this._frequencyKhz,
      stationId: this._activeStation?.id ?? null,
      stationName: this._activeStation?.name ?? 'Estatica AM'
    }, tick);
    return { frequencyKhz: this._frequencyKhz, station: this._activeStation };
  }

  selectStation(stationKeyOrId, tick = 0) {
    const stations = Object.values(RADIO_STATIONS);
    const found = stations.find((s) => s.id === stationKeyOrId) || RADIO_STATIONS[stationKeyOrId];
    if (!found) return { ok: false, reason: 'unknown_station' };
    this.tuneFrequency(found.frequencyKhz, tick);
    return { ok: true, station: found };
  }

  enqueueBulletin(bulletin = {}) {
    const entry = {
      id: bulletin.id ?? `bul_${this._stats.bulletinsAired + this._bulletinQueue.length + 1}`,
      type: bulletin.type ?? BROADCAST_TYPES.NEWS_FLASH,
      priority: clamp(Number(bulletin.priority ?? 5), 1, 10),
      durationS: clamp(Number(bulletin.durationS ?? 6), 2, 20),
      text: String(bulletin.text ?? 'Boletin de Radio Cumbre 1180 AM.').trim(),
      stationId: bulletin.stationId ?? RADIO_STATIONS.CUMBRE_AM.id
    };
    this._bulletinQueue.push(entry);
    this._bulletinQueue.sort((a, b) => b.priority - a.priority);
    return entry;
  }

  generateContextBulletin(worldState = {}) {
    const rain = clamp(Number(worldState.rainIntensity ?? 0), 0, 1);
    const altitude = Number(worldState.altitudeMeters ?? 3200);
    const season = worldState.seasonId ?? 'dry';
    const biomeId = worldState.biomeId ?? 'ticlio';

    if (season === 'el_nino' || rain >= 0.72) {
      return {
        type: BROADCAST_TYPES.WEATHER_BULLETIN,
        priority: 8,
        durationS: 6.5,
        text: `Boletin del clima en ${biomeId}: lluvias intensas de Fenomeno del Nino, activen limpiaparabrisas y cuiden la carga.`
      };
    }
    if (altitude >= 4400) {
      return {
        type: BROADCAST_TYPES.WEATHER_BULLETIN,
        priority: 7,
        durationS: 6,
        text: 'Aviso de altura en la cordillera: mas de 4,400 metros, revisen el soroche del motor y tengan hoja de coca a mano.'
      };
    }
    if (this._rng.chance(0.55)) {
      const idx = this._rng.int(0, ROUTER_SHOUTOUTS.length - 1);
      return { type: BROADCAST_TYPES.SHOUTOUT, priority: 4, durationS: 5.5, text: ROUTER_SHOUTOUTS[idx] };
    }
    const cIdx = this._rng.int(0, CRIOLLO_COMMERCIALS.length - 1);
    return { type: BROADCAST_TYPES.COMMERCIAL, priority: 3, durationS: 5.0, text: CRIOLLO_COMMERCIALS[cIdx] };
  }

  computeReception(context = {}) {
    if (!this._poweredOn) {
      return { signalQuality: 0, staticLevel: 0, locked: false, tuningAccuracy: 0 };
    }
    const station = this._activeStation;
    const tuningAccuracy = station
      ? clamp(1 - Math.abs(this._frequencyKhz - station.frequencyKhz) / 20, 0, 1)
      : 0;
    const inTunnel = Boolean(context.inTunnel ?? false);
    const altitudeMeters = Math.max(0, Number(context.altitudeMeters ?? 3000));
    const stormIntensity = clamp(Number(context.stormIntensity ?? context.rainIntensity ?? 0), 0, 1);
    const canyonDepthM = Math.max(0, Number(context.canyonDropDepthM ?? 0));
    const hour = ((Number(context.timeOfDayHours ?? 12) % 24) + 24) % 24;
    const nightIonosphereBoost = hour >= 20 || hour < 5 ? 0.1 : 0;

    if (!station || (station.paranormalOnly && !(hour >= 0 && hour < 4))) {
      return { signalQuality: 0.05, staticLevel: 0.95, locked: false, tuningAccuracy };
    }

    const altPenalty = altitudeMeters > 4100 ? clamp((altitudeMeters - 4100) / 1400, 0, 0.42) : 0;
    const canyonPenalty = canyonDepthM > 250 ? 0.22 : 0;
    const tunnelPenalty = inTunnel ? 0.72 : 0;
    const stormPenalty = stormIntensity * 0.34;
    const raw = (station.basePower * tuningAccuracy + nightIonosphereBoost) - altPenalty - canyonPenalty - tunnelPenalty - stormPenalty;
    const signalQuality = Number(clamp(raw, 0.04, 1).toFixed(3));
    const staticLevel = Number(clamp(1 - signalQuality, 0, 0.96).toFixed(3));
    return { signalQuality, staticLevel, locked: signalQuality >= 0.22, tuningAccuracy: Number(tuningAccuracy.toFixed(3)) };
  }

  step(dt = 1 / 60, context = {}) {
    const safeDt = clamp(Number(dt), 0, 1.0);
    const tick = Number(context.tick ?? 0);
    const reception = this.computeReception(context);
    this._signalQuality = reception.signalQuality;
    this._staticLevel = reception.staticLevel;

    let startedBroadcast = null;
    if (!this._poweredOn || !reception.locked) {
      if (this._currentBroadcast) {
        this._broadcastRemainingS = Math.max(0, this._broadcastRemainingS - safeDt);
        if (this._broadcastRemainingS === 0) this._currentBroadcast = null;
      }
      if (this._audioMixer) this._audioMixer.setDucking({ music: 1 });
      return this._buildStepReport(reception, null);
    }

    if (this._currentBroadcast) {
      this._broadcastRemainingS = Math.max(0, this._broadcastRemainingS - safeDt);
      if (this._broadcastRemainingS <= 0) {
        this._currentBroadcast = null;
        if (this._audioMixer) this._audioMixer.setDucking({ music: 1 });
      }
    } else {
      this._chatterCooldownS = Math.max(0, this._chatterCooldownS - safeDt);
      if (this._bulletinQueue.length === 0 && this._chatterCooldownS <= 0) {
        this.enqueueBulletin(this.generateContextBulletin(context));
        this._chatterCooldownS = this._rng.range(16, 28);
      }
      if (this._bulletinQueue.length > 0) {
        const next = this._bulletinQueue.shift();
        this._currentBroadcast = {
          ...next,
          stationName: this._activeStation?.name ?? RADIO_STATIONS.CUMBRE_AM.name,
          host: this._activeStation?.host ?? RADIO_STATIONS.CUMBRE_AM.host,
          airedAtTick: tick
        };
        this._broadcastRemainingS = next.durationS;
        this._stats.bulletinsAired += 1;
        if (next.priority >= 8) this._stats.urgentAlertsAired += 1;
        this._history.push(this._currentBroadcast);
        if (this._history.length > 24) this._history.shift();
        startedBroadcast = this._currentBroadcast;
        if (this._audioMixer) {
          this._audioMixer.setDucking({ music: 0.45 });
          this._audioMixer.playSpatialTone({
            id: `radio_cue_${this._stats.bulletinsAired}`,
            bus: AUDIO_BUSES.RADIO,
            frequencyHz: next.priority >= 8 ? 880 : 520,
            gain: 0.25 * this._volume * reception.signalQuality,
            durationS: 0.18,
            waveform: 'sine'
          });
        }
        if (next.priority >= 8 && context.driverSurvival && typeof context.driverSurvival.boostRadioAlert === 'function') {
          context.driverSurvival.boostRadioAlert(this._volume, tick);
          this._stats.driverWakeBoosts += 1;
        }
        this._emit('radio:broadcast_started', this._currentBroadcast, tick);
      }
    }

    return this._buildStepReport(reception, startedBroadcast);
  }

  _buildStepReport(reception, startedBroadcast) {
    return {
      poweredOn: this._poweredOn,
      frequencyKhz: this._frequencyKhz,
      stationId: this._activeStation?.id ?? null,
      stationName: this._activeStation?.name ?? 'Estatica AM',
      signalQuality: reception.signalQuality,
      staticLevel: reception.staticLevel,
      locked: reception.locked,
      speaking: Boolean(this._currentBroadcast),
      currentBroadcast: this._currentBroadcast ? { ...this._currentBroadcast } : null,
      startedBroadcast,
      queuedBulletins: this._bulletinQueue.length
    };
  }

  getState() {
    return {
      poweredOn: this._poweredOn,
      volume: this._volume,
      frequencyKhz: this._frequencyKhz,
      stationId: this._activeStation?.id ?? null,
      signalQuality: this._signalQuality,
      staticLevel: this._staticLevel,
      currentBroadcast: this._currentBroadcast ? { ...this._currentBroadcast } : null,
      queuedBulletins: this._bulletinQueue.length,
      recentHistory: this._history.slice(-8),
      stats: { ...this._stats }
    };
  }

  dispose() {
    for (let i = 0; i < this._unsubscribers.length; i += 1) {
      if (typeof this._unsubscribers[i] === 'function') this._unsubscribers[i]();
    }
    this._unsubscribers.length = 0;
  }

  _emit(type, payload, tick) {
    if (this._eventBus && typeof this._eventBus.emit === 'function') {
      this._eventBus.emit(type, payload, tick);
    }
  }
}

export default RadioCumbreAM;
