import { crearRngDeterminista } from './fisica_andina.js';

function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

export const AUDIO_BUSES = Object.freeze({
  MASTER: 'master',
  MUSIC: 'music',
  SFX: 'sfx',
  AMBIENCE: 'ambience',
  RADIO: 'radio',
  PARANORMAL: 'paranormal'
});

export const RADIO_DUCKING_ROGELIO = 0.3;

export const RADIO_AUDIO_TRACKS = Object.freeze({
  sierra_viva: Object.freeze({
    key: 'radioSierraViva',
    src: './assets/audio/radio_940_sierra_viva.wav',
    frequencyKhz: 940
  }),
  chicha_power: Object.freeze({
    key: 'radioChichaPower',
    src: './assets/audio/radio_1020_chicha_power.wav',
    frequencyKhz: 1020
  }),
  cumbre_am: Object.freeze({
    key: 'radioCumbreRock',
    src: './assets/audio/radio_1180_cumbre_rock.wav',
    frequencyKhz: 1180
  }),
  trueno_andino: Object.freeze({
    key: 'radioFrecuenciaAbismo',
    src: './assets/audio/radio_1420_frecuencia_abismo.wav',
    frequencyKhz: 1420
  }),
  frecuencia_misterio: Object.freeze({
    key: 'radioFrecuenciaAbismo',
    src: './assets/audio/radio_1420_frecuencia_abismo.wav',
    frequencyKhz: 1313
  })
});

export const RADIO_DIAL_MUSICAL = Object.freeze([
  'sierra_viva',
  'chicha_power',
  'cumbre_am',
  'trueno_andino'
]);

export const RADIO_STATIONS = Object.freeze({
  SIERRA_VIVA: Object.freeze({
    id: 'sierra_viva',
    name: 'Radio Sierra Viva 940 AM',
    frequencyKhz: 940,
    band: 'AM',
    host: 'Comadre Marisol',
    genre: 'huayno_epico',
    basePower: 0.92,
    trackKey: RADIO_AUDIO_TRACKS.sierra_viva.key,
    audioSrc: RADIO_AUDIO_TRACKS.sierra_viva.src
  }),
  CHICHA_POWER: Object.freeze({
    id: 'chicha_power',
    name: 'Radio Chicha Power 1020 AM',
    frequencyKhz: 1020,
    band: 'AM',
    host: 'DJ Chicha Brava',
    genre: 'chicha_psicodelica',
    basePower: 0.95,
    trackKey: RADIO_AUDIO_TRACKS.chicha_power.key,
    audioSrc: RADIO_AUDIO_TRACKS.chicha_power.src
  }),
  CUMBRE_AM: Object.freeze({
    id: 'cumbre_am',
    name: 'Radio Cumbre Rock 1180 AM',
    frequencyKhz: 1180,
    band: 'AM',
    host: 'Don Jacinto Quispe',
    genre: 'rock_andino',
    basePower: 1.0,
    trackKey: RADIO_AUDIO_TRACKS.cumbre_am.key,
    audioSrc: RADIO_AUDIO_TRACKS.cumbre_am.src
  }),
  TRUENO_ANDINO: Object.freeze({
    id: 'trueno_andino',
    name: 'Frecuencia Abismo 1420 AM',
    frequencyKhz: 1420,
    band: 'AM',
    host: 'Cholo Voltaje',
    genre: 'frecuencia_abismo',
    basePower: 0.88,
    trackKey: RADIO_AUDIO_TRACKS.trueno_andino.key,
    audioSrc: RADIO_AUDIO_TRACKS.trueno_andino.src
  }),
  FRECUENCIA_MISTERIO: Object.freeze({
    id: 'frecuencia_misterio',
    name: 'Frecuencia Misterio 1313 AM',
    frequencyKhz: 1313,
    band: 'AM',
    host: 'Senal Desconocida',
    genre: null,
    basePower: 0.65,
    paranormalOnly: true,
    trackKey: RADIO_AUDIO_TRACKS.frecuencia_misterio.key,
    audioSrc: RADIO_AUDIO_TRACKS.frecuencia_misterio.src
  })
});

export const ESTACIONES_RADIO = RADIO_STATIONS;

export const BROADCAST_TYPES = Object.freeze({
  TRAFFIC_ALERT: 'traffic_alert',
  WEATHER_BULLETIN: 'weather_bulletin',
  SHOUTOUT: 'shoutout',
  COMMERCIAL: 'commercial',
  NEWS_FLASH: 'news_flash'
});

export const TIPOS_BOLETIN_RADIO = BROADCAST_TYPES;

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

export class RadioCumbreAM {
  constructor(options = {}) {
    this._audioMixer = options.audioMixer ?? null;
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? crearRngDeterminista(options.seed ?? 11801180);
    this._poweredOn = Boolean(options.poweredOn ?? true);
    this._volume = clamp(Number(options.volume ?? 0.8), 0, 1);
    this._baseVolume = clamp(Number(options.baseVolume ?? 0.42), 0, 1);
    this._muted = Boolean(options.muted ?? false);
    this._globalAudioEnabled = Boolean(options.globalAudioEnabled ?? true);
    this._duckingFactor = 1;
    this._duckTimer = null;
    this._audioFactory = typeof options.audioFactory === 'function' ? options.audioFactory : null;
    this._audioCache = new Map();
    this._activeAudio = null;
    this._activeTrackKey = null;
    this._activeTrackSrc = null;
    this._isPlayingTrack = false;
    this._playbackStarted = false;
    this._frequencyKhz = Number(options.frequencyKhz ?? RADIO_STATIONS.CUMBRE_AM.frequencyKhz);
    this._activeStation = this._matchStation(this._frequencyKhz);
    const pistaInicial = this._resolveStationTrack(this._activeStation);
    if (pistaInicial) {
      this._activeTrackKey = pistaInicial.key;
      this._activeTrackSrc = pistaInicial.src;
    }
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

  _resolveStationTrack(station = this._activeStation) {
    if (!station) {
      return null;
    }
    if (RADIO_AUDIO_TRACKS[station.id]) {
      return RADIO_AUDIO_TRACKS[station.id];
    }
    if (station.audioSrc) {
      return { key: station.trackKey || station.id, src: station.audioSrc, frequencyKhz: station.frequencyKhz };
    }
    return null;
  }

  _getOrCreateAudioElement(src) {
    if (!src) {
      return null;
    }
    if (this._audioCache.has(src)) {
      return this._audioCache.get(src);
    }
    let el = null;
    try {
      if (this._audioFactory) {
        el = this._audioFactory(src);
      } else if (typeof Audio !== 'undefined') {
        el = new Audio(src);
      }
    } catch {
      el = null;
    }
    if (el) {
      el.loop = true;
      if ('preload' in el || typeof el.preload === 'string') {
        el.preload = 'auto';
      }
      this._audioCache.set(src, el);
    }
    return el;
  }

  getEffectiveVolume() {
    if (!this._poweredOn || this._muted || !this._globalAudioEnabled) {
      return 0;
    }
    return Number(clamp(this._volume * this._baseVolume * this._duckingFactor, 0, 1).toFixed(4));
  }

  _pausarElemento(el, reiniciarTiempo = false) {
    if (!el) {
      return;
    }
    try {
      if (typeof el.pause === 'function') {
        el.pause();
      }
      if (reiniciarTiempo && typeof el.currentTime === 'number') {
        el.currentTime = 0;
      }
    } catch {
    }
  }

  _syncAudioPlayback(iniciarSiEncendida = false) {
    const pista = this._resolveStationTrack(this._activeStation);
    if (pista) {
      this._activeTrackKey = pista.key;
      this._activeTrackSrc = pista.src;
    } else {
      this._activeTrackKey = null;
      this._activeTrackSrc = null;
    }

    const debeSonar = Boolean(
      this._poweredOn &&
      !this._muted &&
      this._globalAudioEnabled &&
      pista &&
      pista.src &&
      (iniciarSiEncendida || this._playbackStarted)
    );

    if (!debeSonar) {
      if (this._activeAudio) {
        this._activeAudio.volume = 0;
        this._activeAudio.muted = Boolean(this._muted || !this._globalAudioEnabled);
        this._pausarElemento(this._activeAudio, !this._poweredOn);
      }
      this._isPlayingTrack = false;
      return false;
    }

    const siguienteAudio = this._getOrCreateAudioElement(pista.src);
    if (this._activeAudio && this._activeAudio !== siguienteAudio) {
      this._pausarElemento(this._activeAudio, true);
    }
    this._activeAudio = siguienteAudio;
    this._playbackStarted = true;

    if (!this._activeAudio) {
      this._isPlayingTrack = true;
      return true;
    }

    this._activeAudio.loop = true;
    this._activeAudio.muted = false;
    this._activeAudio.volume = this.getEffectiveVolume();
    try {
      if (typeof this._activeAudio.play === 'function') {
        const prom = this._activeAudio.play();
        if (prom && typeof prom.catch === 'function') {
          prom.catch(() => {});
        }
      }
      this._isPlayingTrack = true;
    } catch {
      this._isPlayingTrack = false;
    }
    return this._isPlayingTrack;
  }

  activatePlayback() {
    if (!this._poweredOn) {
      return false;
    }
    this._playbackStarted = true;
    return this._syncAudioPlayback(true);
  }

  stopPlayback() {
    this._playbackStarted = false;
    this._isPlayingTrack = false;
    if (this._activeAudio) {
      this._pausarElemento(this._activeAudio, false);
    }
    return true;
  }

  setAudioFactory(factory = null) {
    this.stopPlayback();
    for (const el of this._audioCache.values()) {
      this._pausarElemento(el, true);
    }
    this._audioCache.clear();
    this._activeAudio = null;
    this._audioFactory = typeof factory === 'function' ? factory : null;
    return true;
  }

  setGlobalAudioEnabled(enabled) {
    this._globalAudioEnabled = Boolean(enabled);
    this._syncAudioPlayback(false);
    return this._globalAudioEnabled;
  }

  setMuted(muted, tick = 0) {
    this._muted = Boolean(muted);
    this._syncAudioPlayback(false);
    this._emit('radio:mute_changed', { muted: this._muted, poweredOn: this._poweredOn }, tick);
    return this._muted;
  }

  toggleMute(forzar = null, tick = 0) {
    const siguiente = typeof forzar === 'boolean' ? forzar : !this._muted;
    return this.setMuted(siguiente, tick);
  }

  setDuckingFactor(factor = 1, durationMs = 0) {
    this._duckingFactor = Number(clamp(Number(factor), 0, 1).toFixed(3));
    if (this._duckTimer && typeof clearTimeout === 'function') {
      clearTimeout(this._duckTimer);
      this._duckTimer = null;
    }
    if (this._activeAudio) {
      this._activeAudio.volume = this.getEffectiveVolume();
    }
    if (durationMs > 0 && this._duckingFactor < 1 && typeof setTimeout === 'function') {
      this._duckTimer = setTimeout(() => {
        this._duckTimer = null;
        this._duckingFactor = 1;
        if (this._activeAudio) {
          this._activeAudio.volume = this.getEffectiveVolume();
        }
      }, durationMs);
    }
    return this._duckingFactor;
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
      eventId: p.id ?? null,
      eventType: 'huaico',
      text: `Alerta Cumbre AM: huaico reportado en ${p.region ?? 'la quebrada'}, reduzcan velocidad y busquen refugio.`
    }));
    bind('event:roadblock_started', (p) => ({
      type: BROADCAST_TYPES.TRAFFIC_ALERT,
      priority: 9,
      durationS: 6.5,
      eventId: p.id ?? null,
      eventType: 'paro_comunal',
      text: `Ultimo minuto: paro comunal bloqueando el paso en ${p.location ?? p.region ?? 'la ruta central'}, preparen pala o paciencia.`
    }));
    bind('event:sismo_triggered', (p) => ({
      type: BROADCAST_TYPES.TRAFFIC_ALERT,
      priority: 10,
      durationS: 6.5,
      eventId: p.id ?? null,
      eventType: 'sismo',
      text: `Alerta sismica en ${p.region ?? 'la cordillera'}: temblor magnitud ${p.magnitude ?? '5.6'}, cuidado con desprendimientos.`
    }));
    bind('event:alpaca_crossing', (p) => ({
      type: BROADCAST_TYPES.TRAFFIC_ALERT,
      priority: 8,
      durationS: 5.5,
      eventId: p.id ?? null,
      eventType: 'cruce_alpacas',
      text: `Aviso en ${p.region ?? 'la puna'}: tropa de alpacas cruzando la via, toquen bocina con respeto.`
    }));
    const offStarted = this._eventBus.on('event:dynamic_started', (p) => {
      const idActivo = p && p.id ? p.id : null;
      this._bulletinQueue = this._bulletinQueue.filter((b) => !b.eventType || (idActivo && b.eventId === idActivo));
    });
    this._unsubscribers.push(offStarted);
    const offEnded = this._eventBus.on('event:dynamic_ended', (p) => {
      const idFin = p && p.id ? p.id : null;
      const tipoFin = p && p.type ? p.type : null;
      this._bulletinQueue = this._bulletinQueue.filter((b) => {
        if (!b.eventType) return true;
        if (idFin && b.eventId === idFin) return false;
        if (tipoFin && b.eventType === tipoFin) return false;
        return true;
      });
      if (this._currentBroadcast && this._currentBroadcast.eventType) {
        if ((idFin && this._currentBroadcast.eventId === idFin) || (tipoFin && this._currentBroadcast.eventType === tipoFin)) {
          this._currentBroadcast = null;
          this._broadcastRemainingS = 0;
        }
      }
    });
    this._unsubscribers.push(offEnded);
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
    if (!this._poweredOn && this._audioMixer && typeof this._audioMixer.setDucking === 'function') {
      this._audioMixer.setDucking({ music: 1 });
    }
    if (this._poweredOn) {
      this._playbackStarted = true;
      this._syncAudioPlayback(true);
    } else {
      this._syncAudioPlayback(false);
    }
    this._emit('radio:power_changed', {
      poweredOn: this._poweredOn,
      frequencyKhz: this._frequencyKhz,
      trackKey: this._activeTrackKey,
      trackSrc: this._activeTrackSrc
    }, tick);
    return this._poweredOn;
  }

  setVolume(volume, driverSurvival = null, tick = 0) {
    this._volume = clamp(Number(volume), 0, 1);
    if (this._audioMixer && typeof this._audioMixer.setBusVolume === 'function') {
      this._audioMixer.setBusVolume(AUDIO_BUSES.RADIO, this._poweredOn ? this._volume : 0);
    }
    if (this._activeAudio) {
      this._activeAudio.volume = this.getEffectiveVolume();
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
    if (this._poweredOn) {
      this._playbackStarted = true;
      this._syncAudioPlayback(true);
    } else {
      const pista = this._resolveStationTrack(this._activeStation);
      this._activeTrackKey = pista ? pista.key : null;
      this._activeTrackSrc = pista ? pista.src : null;
    }
    this._emit('radio:tuned', {
      frequencyKhz: this._frequencyKhz,
      stationId: this._activeStation?.id ?? null,
      stationName: this._activeStation?.name ?? 'Estatica AM',
      trackKey: this._activeTrackKey,
      trackSrc: this._activeTrackSrc
    }, tick);
    return {
      frequencyKhz: this._frequencyKhz,
      station: this._activeStation,
      trackKey: this._activeTrackKey,
      trackSrc: this._activeTrackSrc
    };
  }

  selectStation(stationKeyOrId, tick = 0) {
    const stations = Object.values(RADIO_STATIONS);
    const found = stations.find((s) => s.id === stationKeyOrId || s.trackKey === stationKeyOrId) || RADIO_STATIONS[stationKeyOrId];
    if (!found) return { ok: false, reason: 'unknown_station' };
    this.tuneFrequency(found.frequencyKhz, tick);
    return {
      ok: true,
      station: found,
      trackKey: this._activeTrackKey,
      trackSrc: this._activeTrackSrc
    };
  }

  cycleStation(tick = 0) {
    const actualId = this._activeStation?.id ?? null;
    const idx = RADIO_DIAL_MUSICAL.indexOf(actualId);
    const siguienteId = RADIO_DIAL_MUSICAL[(idx + 1) % RADIO_DIAL_MUSICAL.length];
    if (!this._poweredOn) {
      this._poweredOn = true;
    }
    return this.selectStation(siguienteId, tick);
  }

  enqueueBulletin(bulletin = {}) {
    const entry = {
      id: bulletin.id ?? `bul_${this._stats.bulletinsAired + this._bulletinQueue.length + 1}`,
      type: bulletin.type ?? BROADCAST_TYPES.NEWS_FLASH,
      priority: clamp(Number(bulletin.priority ?? 5), 1, 10),
      durationS: clamp(Number(bulletin.durationS ?? 6), 2, 20),
      text: String(bulletin.text ?? 'Boletin de Radio Cumbre 1180 AM.').trim(),
      stationId: bulletin.stationId ?? RADIO_STATIONS.CUMBRE_AM.id,
      eventId: bulletin.eventId ?? null,
      eventType: bulletin.eventType ?? null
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
      if (this._audioMixer && typeof this._audioMixer.setDucking === 'function') {
        this._audioMixer.setDucking({ music: 1 });
      }
      return this._buildStepReport(reception, null);
    }

    if (this._currentBroadcast) {
      this._broadcastRemainingS = Math.max(0, this._broadcastRemainingS - safeDt);
      if (this._broadcastRemainingS <= 0) {
        this._currentBroadcast = null;
        if (this._audioMixer && typeof this._audioMixer.setDucking === 'function') {
          this._audioMixer.setDucking({ music: 1 });
        }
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
        if (this._audioMixer && typeof this._audioMixer.setDucking === 'function') {
          this._audioMixer.setDucking({ music: 0.45 });
        }
        if (this._audioMixer && typeof this._audioMixer.playSpatialTone === 'function') {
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
      muted: this._muted,
      globalAudioEnabled: this._globalAudioEnabled,
      volume: this._volume,
      baseVolume: this._baseVolume,
      duckingFactor: this._duckingFactor,
      effectiveVolume: this.getEffectiveVolume(),
      frequencyKhz: this._frequencyKhz,
      stationId: this._activeStation?.id ?? null,
      stationName: this._activeStation?.name ?? 'Estatica AM',
      trackKey: this._activeTrackKey,
      trackSrc: this._activeTrackSrc,
      playingTrack: this._isPlayingTrack,
      looping: Boolean(this._activeAudio ? this._activeAudio.loop : this._isPlayingTrack),
      signalQuality: this._signalQuality,
      staticLevel: this._staticLevel,
      currentBroadcast: this._currentBroadcast ? { ...this._currentBroadcast } : null,
      queuedBulletins: this._bulletinQueue.length,
      recentHistory: this._history.slice(-8),
      stats: { ...this._stats }
    };
  }

  dispose() {
    if (this._duckTimer && typeof clearTimeout === 'function') {
      clearTimeout(this._duckTimer);
      this._duckTimer = null;
    }
    this.stopPlayback();
    for (const el of this._audioCache.values()) {
      this._pausarElemento(el, true);
    }
    this._audioCache.clear();
    this._activeAudio = null;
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

export function isParanormalWindow(timeOfDayHours) {
  const hour = ((Number(timeOfDayHours ?? 12) % 24) + 24) % 24;
  return hour >= PARANORMAL_WINDOW.START_HOUR && hour < PARANORMAL_WINDOW.END_HOUR;
}

export class ParanormalRadio {
  constructor(options = {}) {
    this._audioMixer = options.audioMixer ?? null;
    this._eventBus = options.eventBus ?? null;
    this._rng = options.rng ?? crearRngDeterminista(options.seed ?? 13130400);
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

    if (this._audioMixer && typeof this._audioMixer.setDucking === 'function') {
      this._audioMixer.setDucking({ music: 0.28, ambience: 0.65 });
    }
    if (this._audioMixer && typeof this._audioMixer.playSpatialTone === 'function') {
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
    if (this._audioMixer && typeof this._audioMixer.setDucking === 'function') {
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

export const CHICHA_BUMPER_PHRASES = Object.freeze([
  'TU ENVIDIA ES MI PROGRESO',
  'SOLTERO CODICIADO',
  'NO CORRO, VUELO BAJITO',
  'PROPIEDAD DE LA TIA VENENO',
  'TINGO MARIA - RUTA 22',
  'EL REY DEL ABISMO'
]);

export const FRASES_PARACHOQUES_CHICHA = CHICHA_BUMPER_PHRASES;

export const SANTITOS_RPG_CATALOG = Object.freeze({
  sarita_colonia: Object.freeze({
    id: 'sarita_colonia',
    label: 'Sarita Colonia',
    rockAvoidanceBonus: 0.05,
    tipMultiplier: 1.05,
    miracleChanceBonus: 0.04
  }),
  ekeko: Object.freeze({
    id: 'ekeko',
    label: 'Ekeko de la Abundancia',
    rockAvoidanceBonus: 0.02,
    tipMultiplier: 1.15,
    miracleChanceBonus: 0.02
  }),
  senor_muruhuay: Object.freeze({
    id: 'senor_muruhuay',
    label: 'Senor de Muruhuay',
    rockAvoidanceBonus: 0.08,
    tipMultiplier: 1.08,
    miracleChanceBonus: 0.06
  })
});

export const FRANKENSTEIN_MODS = Object.freeze({
  bus_engine_swap: Object.freeze({ id: 'bus_engine_swap', powerFactor: 1.42, massKgDelta: 380, piDelta: 95 }),
  tractor_tires: Object.freeze({ id: 'tractor_tires', mudGripBonus: 0.45, massKgDelta: 160, piDelta: 55 }),
  rebar_rock_armor: Object.freeze({ id: 'rebar_rock_armor', rockMitigation: 0.4, massKgDelta: 420, piDelta: 70 })
});

export class TuneoChichaVisuals {
  constructor(initialConfig = {}) {
    this.state = {
      vehicleClass: initialConfig.vehicleClass || 'la-chatita',
      neonColor: initialConfig.neonColor ?? 0xff007f,
      ledBar: Boolean(initialConfig.ledBar ?? true),
      underglowActive: Boolean(initialConfig.underglowActive ?? true),
      phrase: initialConfig.phrase || CHICHA_BUMPER_PHRASES[0],
      clanTag: initialConfig.clanTag || 'SINDICATO ANDINO',
      frankensteinArmor: Boolean(initialConfig.frankensteinArmor ?? false),
      activeMods: Array.isArray(initialConfig.activeMods) ? [...initialConfig.activeMods] : [],
      santitoId: initialConfig.santitoId || 'sarita_colonia',
      wheelSpinRad: 0,
      steerAngleRad: 0,
      bobbleSwing: 0,
      bottleTiltRad: 0,
      neonOpacity: 0.28,
      lastAction: null
    };
    this._pulsePhase = 0;
  }

  applyChichaPreset(targetOrConfig, maybeConfig) {
    const cfg = maybeConfig && typeof maybeConfig === 'object'
      ? maybeConfig
      : targetOrConfig && typeof targetOrConfig === 'object'
        ? targetOrConfig
        : {};
    if (typeof cfg.neonColor === 'number') this.state.neonColor = cfg.neonColor;
    if (typeof cfg.ledBar === 'boolean') this.state.ledBar = cfg.ledBar;
    if (typeof cfg.underglowActive === 'boolean') this.state.underglowActive = cfg.underglowActive;
    if (typeof cfg.phrase === 'string' && cfg.phrase.trim()) this.state.phrase = cfg.phrase.trim();
    if (typeof cfg.clanTag === 'string' && cfg.clanTag.trim()) this.state.clanTag = cfg.clanTag.trim();
    if (typeof cfg.frankensteinArmor === 'boolean') {
      this.state.frankensteinArmor = cfg.frankensteinArmor;
      if (cfg.frankensteinArmor && !this.state.activeMods.includes('rebar_rock_armor')) {
        this.state.activeMods.push('rebar_rock_armor');
      }
    }
    if (typeof cfg.santitoId === 'string' && SANTITOS_RPG_CATALOG[cfg.santitoId]) {
      this.state.santitoId = cfg.santitoId;
    }
    if (typeof cfg.vehicleClass === 'string' && cfg.vehicleClass.trim()) {
      this.state.vehicleClass = cfg.vehicleClass.trim();
    }
    return this.getSnapshot();
  }

  installFrankensteinMod(modId) {
    const mod = FRANKENSTEIN_MODS[modId];
    if (!mod) return false;
    if (!this.state.activeMods.includes(modId)) {
      this.state.activeMods.push(modId);
    }
    if (modId === 'rebar_rock_armor') {
      this.state.frankensteinArmor = true;
    }
    return true;
  }

  getActivePerks() {
    const santito = SANTITOS_RPG_CATALOG[this.state.santitoId] || SANTITOS_RPG_CATALOG.sarita_colonia;
    let extraMassKg = 0;
    let extraPi = 0;
    let powerFactor = 1.0;
    let mudGripBonus = 0;
    let rockImpactMitigation = 0;

    for (const modId of this.state.activeMods) {
      const m = FRANKENSTEIN_MODS[modId];
      if (!m) continue;
      extraMassKg += m.massKgDelta || 0;
      extraPi += m.piDelta || 0;
      if (m.powerFactor) powerFactor *= m.powerFactor;
      if (m.mudGripBonus) mudGripBonus += m.mudGripBonus;
      if (m.rockMitigation) rockImpactMitigation += m.rockMitigation;
    }

    return {
      santito: santito.label,
      rockAvoidanceBonus: santito.rockAvoidanceBonus,
      tipMultiplier: santito.tipMultiplier,
      miracleChanceBonus: santito.miracleChanceBonus,
      fogVisibilityBonus: this.state.ledBar ? 0.35 : 0,
      mudDepthScanBonus: this.state.underglowActive ? 0.25 : 0,
      extraMassKg,
      extraPi,
      powerFactor,
      mudGripBonus,
      rockImpactMitigation
    };
  }

  update(dtOrTarget, maybeDt, maybeSpeedMs, maybeSteerAngle) {
    const dt = typeof dtOrTarget === 'number' ? dtOrTarget : Number(maybeDt || 1 / 60);
    const speedMs = typeof dtOrTarget === 'number' ? Number(maybeDt || 0) : Number(maybeSpeedMs || 0);
    const steerAngle = typeof dtOrTarget === 'number' ? Number(maybeSpeedMs || 0) : Number(maybeSteerAngle || 0);

    this._pulsePhase += dt * 4.5;
    this.state.neonOpacity = 0.24 + Math.sin(this._pulsePhase) * 0.08;
    this.state.wheelSpinRad = (this.state.wheelSpinRad + (speedMs * dt) / 0.44) % (Math.PI * 2);
    this.state.steerAngleRad = clamp(steerAngle, -0.55, 0.55);
    this.state.bobbleSwing = Math.sin(this._pulsePhase * 1.7) * Math.min(1, Math.abs(speedMs) / 18);
    this.state.bottleTiltRad = clamp(steerAngle * 0.85, -0.6, 0.6);
    return this.getSnapshot();
  }

  applyToMesh(target = null, THREE = null) {
    this.state.lastAction = 'applyToMesh';
    if (target && typeof target.add === 'function' && THREE) {
      let grupoChicha = typeof target.getObjectByName === 'function'
        ? target.getObjectByName('tuneo_chicha_goldsrc')
        : null;
      if (!grupoChicha) {
        grupoChicha = new THREE.Group();
        grupoChicha.name = 'tuneo_chicha_goldsrc';
        const matLed = new THREE.MeshBasicMaterial({
          color: this.state.neonColor,
          transparent: true,
          opacity: 0.82
        });
        const barraLed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.09, 0.12), matLed);
        barraLed.name = 'barra_led_chicha';
        barraLed.position.set(0, 1.92, -0.92);
        grupoChicha.add(barraLed);

        const matPlaca = new THREE.MeshLambertMaterial({
          color: 0xfacc15,
          flatShading: true
        });
        const placaTrasera = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 0.06), matPlaca);
        placaTrasera.name = 'placa_frase_chicha';
        placaTrasera.position.set(0, 0.54, 2.02);
        grupoChicha.add(placaTrasera);

        const matUnderglow = new THREE.MeshBasicMaterial({
          color: this.state.neonColor,
          transparent: true,
          opacity: this.state.neonOpacity
        });
        const planoNeon = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.1), matUnderglow);
        planoNeon.name = 'underglow_chicha';
        planoNeon.rotation.x = -Math.PI * 0.5;
        planoNeon.position.set(0, 0.06, 0);
        grupoChicha.add(planoNeon);

        target.add(grupoChicha);
      }
      grupoChicha.userData = {
        ...grupoChicha.userData,
        phrase: this.state.phrase,
        clanTag: this.state.clanTag,
        santitoId: this.state.santitoId,
        frankensteinArmor: this.state.frankensteinArmor
      };
      const barra = typeof grupoChicha.getObjectByName === 'function' ? grupoChicha.getObjectByName('barra_led_chicha') : null;
      if (barra) {
        barra.visible = this.state.ledBar;
        if (barra.material && barra.material.color && typeof barra.material.color.setHex === 'function') {
          barra.material.color.setHex(this.state.neonColor);
        }
      }
      const neon = typeof grupoChicha.getObjectByName === 'function' ? grupoChicha.getObjectByName('underglow_chicha') : null;
      if (neon) {
        neon.visible = this.state.underglowActive;
        if (neon.material) {
          neon.material.opacity = this.state.neonOpacity;
          if (neon.material.color && typeof neon.material.color.setHex === 'function') {
            neon.material.color.setHex(this.state.neonColor);
          }
        }
      }
    }
    return this.getSnapshot();
  }

  buildVisualDescriptor() {
    return {
      vehicleClass: this.state.vehicleClass || 'la-chatita',
      neonColor: this.state.neonColor,
      ledBar: this.state.ledBar,
      underglowActive: this.state.underglowActive,
      phrase: this.state.phrase,
      clanTag: this.state.clanTag,
      frankensteinArmor: this.state.frankensteinArmor,
      santitoId: this.state.santitoId,
      perks: this.getActivePerks()
    };
  }

  decorateVehicle(target = null, THREE = null) {
    this.state.lastAction = 'decorateVehicle';
    return this.applyToMesh(target, THREE);
  }

  setClanTag(tag) {
    if (typeof tag === 'string' && tag.trim()) this.state.clanTag = tag.trim();
    return this.getSnapshot();
  }

  setNeonColor(neonColor = 0xff007f) {
    this.state.neonColor = neonColor;
    return this.getSnapshot();
  }

  setPhrase(phrase) {
    if (typeof phrase === 'string' && phrase.trim()) this.state.phrase = phrase.trim();
    return this.getSnapshot();
  }

  setSantito(santitoId) {
    if (SANTITOS_RPG_CATALOG[santitoId]) this.state.santitoId = santitoId;
    return this.getSnapshot();
  }

  setVehicleClass(vehicleClass = 'la-chatita') {
    this.state.vehicleClass = String(vehicleClass || 'la-chatita');
    return this.getSnapshot();
  }

  getSnapshot() {
    return {
      ...this.state,
      activeMods: [...this.state.activeMods],
      perks: this.getActivePerks()
    };
  }
}

export default RadioCumbreAM;
