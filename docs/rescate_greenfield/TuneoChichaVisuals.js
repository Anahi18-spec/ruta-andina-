export const CHICHA_BUMPER_PHRASES = [
  'TU ENVIDIA ES MI PROGRESO',
  'SOLTERO CODICIADO',
  'NO CORRO, VUELO BAJITO',
  'PROPIEDAD DE LA TIA VENENO',
  'TINGO MARIA - RUTA 22',
  'EL REY DEL ABISMO'
];

export const SANTITOS_RPG_CATALOG = {
  sarita_colonia: {
    id: 'sarita_colonia',
    label: 'Sarita Colonia',
    rockAvoidanceBonus: 0.05,
    tipMultiplier: 1.05,
    miracleChanceBonus: 0.04
  },
  ekeko: {
    id: 'ekeko',
    label: 'Ekeko de la Abundancia',
    rockAvoidanceBonus: 0.02,
    tipMultiplier: 1.15,
    miracleChanceBonus: 0.02
  },
  senor_muruhuay: {
    id: 'senor_muruhuay',
    label: 'Senor de Muruhuay',
    rockAvoidanceBonus: 0.08,
    tipMultiplier: 1.08,
    miracleChanceBonus: 0.06
  }
};

export const FRANKENSTEIN_MODS = {
  bus_engine_swap: { id: 'bus_engine_swap', powerFactor: 1.42, massKgDelta: 380, piDelta: 95 },
  tractor_tires: { id: 'tractor_tires', mudGripBonus: 0.45, massKgDelta: 160, piDelta: 55 },
  rebar_rock_armor: { id: 'rebar_rock_armor', rockMitigation: 0.4, massKgDelta: 420, piDelta: 70 }
};

export class TuneoChichaVisuals {
  constructor(initialConfig = {}) {
    this.state = {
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
      neonOpacity: 0.28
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
    this.state.steerAngleRad = Math.max(-0.55, Math.min(0.55, steerAngle));
    this.state.bobbleSwing = Math.sin(this._pulsePhase * 1.7) * Math.min(1, Math.abs(speedMs) / 18);
    this.state.bottleTiltRad = Math.max(-0.6, Math.min(0.6, steerAngle * 0.85));
    return this.getSnapshot();
  }

  applyToMesh(arg = {}) {
    this.state.lastAction = 'applyToMesh';
    return this.getSnapshot();
  }

  buildVisualDescriptor() {
    return {
      vehicleClass: this.state.vehicleClass || 'combi_guerrera',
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

  decorateVehicle(arg = {}) {
    this.state.lastAction = 'decorateVehicle';
    return this.getSnapshot();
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

  setVehicleClass(vehicleClass = 'combi_guerrera') {
    this.state.vehicleClass = String(vehicleClass || 'combi_guerrera');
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

export const TUNEO_PALETTES = TuneoChichaVisuals;
export const CHICHA_PHRASES = TuneoChichaVisuals;
export const LED_TREE_PATTERNS = TuneoChichaVisuals;
export const FRANKENSTEIN_PARTS = TuneoChichaVisuals;
export const CLAN_BANNER_STYLES = TuneoChichaVisuals;
