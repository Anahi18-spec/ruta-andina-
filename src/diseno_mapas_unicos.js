import * as THREE from 'three';

export const LARGO_CARRETERA_MAESTRO = 1180;

export const PERFILES_RUTA_UNICOS = Object.freeze({
  'valle-del-condor': Object.freeze({
    largo: 1040,
    anchoBase: 8.6,
    puente: Object.freeze({ zInicio: -360, zFin: -435, ancho: 7.4, tipo: 'colgante' }),
    control: Object.freeze([
      [40, 0, 0, 8.8],
      [-20, 0, 0, 8.8],
      [-110, 14, 2.2, 8.6],
      [-210, -16, 5.4, 8.6],
      [-310, 8, 2.0, 8.4],
      [-355, 0, 0.0, 8.0],
      [-440, 0, 0.0, 8.0],
      [-540, -24, 4.2, 8.6],
      [-660, 22, 8.6, 8.4],
      [-790, -18, 5.2, 8.4],
      [-920, 12, 2.0, 8.6],
      [-1040, 0, 0.0, 9.0],
      [-1260, 0, 0.0, 9.0]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-chacras-condor',
        nombre: 'Trocha de las Chacras',
        zInicio: -520,
        zFin: -710,
        offsetX: 16,
        ancho: 4.8,
        friccion: 0.72,
        textura: 'trocha'
      })
    ]),
    baches: Object.freeze([-145, -245, -595, -735, -865]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -600, zFin: -740, lado: 1 })
    ]),
    puestosZ: Object.freeze([-260, -640, -960]),
    densidadObstaculos: 38,
    historiaCapitulo: 'Capítulo 1 · El Préstamo de Don Rogelio: demuestra en el Valle del Cóndor que puedes cuidar La Chatita y ganar tu primer jornal sin perder la carga familiar.'
  }),
  'puente-del-abismo': Object.freeze({
    largo: 1140,
    anchoBase: 7.6,
    puente: Object.freeze({ zInicio: -440, zFin: -545, ancho: 6.4, tipo: 'colgante' }),
    control: Object.freeze([
      [40, 0, 0, 8.2],
      [-20, 0, 0, 8.0],
      [-120, -26, 4.5, 7.6],
      [-230, 28, 9.2, 7.4],
      [-340, -24, 6.0, 7.4],
      [-430, 0, 2.0, 7.2],
      [-555, 0, 2.0, 7.2],
      [-670, 32, 7.8, 7.4],
      [-790, -30, 12.5, 7.2],
      [-920, 24, 8.0, 7.4],
      [-1040, -14, 3.0, 7.8],
      [-1140, 0, 0.0, 8.4],
      [-1360, 0, 0.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-cornisa-abismo',
        nombre: 'Cornisa del Abismo',
        zInicio: -650,
        zFin: -860,
        offsetX: -18,
        ancho: 4.3,
        friccion: 0.68,
        textura: 'piedraInca'
      })
    ]),
    baches: Object.freeze([-165, -285, -620, -760, -890, -1010]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -110, zFin: -370, lado: -1 }),
      Object.freeze({ zInicio: -630, zFin: -960, lado: 1 })
    ]),
    puestosZ: Object.freeze([-300, -730, -1060]),
    densidadObstaculos: 44,
    historiaCapitulo: 'Capítulo 2 · Cornisa del Viento: los pueblos del otro lado del cañón esperan víveres urgentes antes de que la tormenta cierre el puente colgante.'
  }),
  'nevado-huascaran': Object.freeze({
    largo: 1220,
    anchoBase: 7.8,
    puente: Object.freeze({ zInicio: -500, zFin: -585, ancho: 6.8, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 0, 8.2],
      [-20, 0, 0, 8.0],
      [-130, 22, 4.0, 7.8],
      [-250, -24, 9.0, 7.6],
      [-370, 26, 13.5, 7.6],
      [-490, 0, 10.0, 7.4],
      [-595, 0, 10.0, 7.4],
      [-720, -30, 15.0, 7.4],
      [-860, 28, 19.2, 7.4],
      [-1000, -22, 14.5, 7.6],
      [-1130, 10, 8.0, 8.0],
      [-1220, 0, 4.0, 8.4],
      [-1440, 0, 4.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-glaciar-huascaran',
        nombre: 'Paso Helado del Glaciar',
        zInicio: -700,
        zFin: -940,
        offsetX: 19,
        ancho: 4.5,
        friccion: 0.42,
        textura: 'hieloGrietas'
      })
    ]),
    baches: Object.freeze([-180, -320, -660, -810, -960, -1080]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -220, zFin: -440, lado: 1 }),
      Object.freeze({ zInicio: -710, zFin: -1020, lado: -1 })
    ]),
    puestosZ: Object.freeze([-330, -790, -1140]),
    densidadObstaculos: 46,
    historiaCapitulo: 'Capítulo 3 · Oxígeno al Límite: llevas medicinas a casi 5,000 msnm. El soroche ahoga el motor y el hielo negro castiga cada frenada brusca.'
  }),
  'canon-de-los-faroles': Object.freeze({
    largo: 1180,
    anchoBase: 7.4,
    puente: Object.freeze({ zInicio: -460, zFin: -545, ancho: 6.6, tipo: 'piedra' }),
    control: Object.freeze([
      [40, 0, 0, 8.0],
      [-20, 0, 0, 7.8],
      [-110, -20, 1.5, 7.4],
      [-210, 22, 3.8, 7.2],
      [-310, -26, 2.0, 7.2],
      [-400, 18, 0.8, 7.2],
      [-455, 0, 0.0, 7.0],
      [-550, 0, 0.0, 7.0],
      [-660, 26, 3.6, 7.2],
      [-780, -28, 6.5, 7.2],
      [-900, 24, 4.2, 7.2],
      [-1030, -18, 2.0, 7.6],
      [-1180, 0, 0.0, 8.2],
      [-1400, 0, 0.0, 8.2]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-galeria-faroles',
        nombre: 'Galería Nocturna de Faroles',
        zInicio: -630,
        zFin: -850,
        offsetX: -17,
        ancho: 4.4,
        friccion: 0.78,
        textura: 'piedraInca'
      })
    ]),
    baches: Object.freeze([-150, -270, -610, -740, -880, -1020]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -680, zFin: -930, lado: 1 })
    ]),
    puestosZ: Object.freeze([-320, -760, -1100]),
    densidadObstaculos: 45,
    historiaCapitulo: 'Capítulo 4 · Noche de Contrabando Legal: entregas nocturnas entre faroles de queroseno y camiones que bajan en sentido contrario sin luces altas.'
  }),
  'ceja-de-selva': Object.freeze({
    largo: 1240,
    anchoBase: 7.8,
    puente: Object.freeze({ zInicio: -520, zFin: -610, ancho: 6.8, tipo: 'colgante' }),
    control: Object.freeze([
      [40, 0, 14.0, 8.2],
      [-20, 0, 14.0, 8.0],
      [-140, 26, 11.2, 7.8],
      [-270, -28, 8.2, 7.6],
      [-400, 22, 5.8, 7.6],
      [-510, 0, 4.5, 7.4],
      [-620, 0, 4.5, 7.4],
      [-740, -26, 2.5, 7.6],
      [-880, 30, 0.8, 7.4],
      [-1020, -24, 3.2, 7.6],
      [-1150, 12, 1.5, 8.0],
      [-1240, 0, 1.0, 8.4],
      [-1460, 0, 1.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-troncos-selva',
        nombre: 'Sendero de Troncos del Bosque',
        zInicio: -700,
        zFin: -960,
        offsetX: 18,
        ancho: 4.5,
        friccion: 0.46,
        textura: 'lodoSelva'
      })
    ]),
    baches: Object.freeze([-160, -300, -440, -680, -830, -980, -1100]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -140, zFin: -380, lado: -1 }),
      Object.freeze({ zInicio: -760, zFin: -1020, lado: 1 })
    ]),
    puestosZ: Object.freeze([-340, -810, -1160]),
    densidadObstaculos: 48,
    historiaCapitulo: 'Capítulo 5 · Bajada al Diluvio: café y fruta fresca hacia la selva alta. La bajada calienta los frenos mientras el lodo y la lluvia buscan sacarte de pista.'
  }),
  'dunas-costeras': Object.freeze({
    largo: 1160,
    anchoBase: 8.8,
    puente: Object.freeze({ zInicio: -460, zFin: -535, ancho: 7.6, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 0, 9.0],
      [-20, 0, 0, 9.0],
      [-140, -24, 4.8, 8.8],
      [-260, 26, 1.2, 8.8],
      [-370, -18, 5.5, 8.6],
      [-450, 0, 1.0, 8.2],
      [-545, 0, 1.0, 8.2],
      [-670, 32, 6.2, 8.8],
      [-800, -26, 2.0, 8.8],
      [-940, 24, 6.6, 8.6],
      [-1060, -12, 2.0, 8.8],
      [-1160, 0, 0.0, 9.2],
      [-1380, 0, 0.0, 9.2]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-duna-sur',
        nombre: 'Cresta Dakar del Oasis',
        zInicio: -180,
        zFin: -380,
        offsetX: 19,
        ancho: 5.2,
        friccion: 0.62,
        textura: 'arenaDunas'
      }),
      Object.freeze({
        id: 'atajo-duna-norte',
        nombre: 'Desvío de Palmeras',
        zInicio: -650,
        zFin: -890,
        offsetX: -20,
        ancho: 5.0,
        friccion: 0.64,
        textura: 'arenaDunas'
      })
    ]),
    baches: Object.freeze([-200, -340, -640, -780, -920]),
    precipicios: Object.freeze([]),
    puestosZ: Object.freeze([-310, -740, -1080]),
    densidadObstaculos: 42,
    historiaCapitulo: 'Capítulo 6 · Travesía Dakar: baja a la costa desértica por dunas onduladas y rampas de salto para abastecer el puerto pesquero.'
  }),
  'mina-subterranea': Object.freeze({
    largo: 1200,
    anchoBase: 7.4,
    puente: Object.freeze({ zInicio: -480, zFin: -565, ancho: 6.4, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 10.0, 7.8],
      [-20, 0, 10.0, 7.6],
      [-130, 18, 7.4, 7.4],
      [-250, -22, 4.6, 7.2],
      [-370, 20, 6.8, 7.2],
      [-470, 0, 5.5, 7.0],
      [-575, 0, 5.5, 7.0],
      [-700, -24, 3.0, 7.2],
      [-830, 24, 0.8, 7.2],
      [-970, -18, 3.8, 7.4],
      [-1100, 10, 6.5, 7.6],
      [-1200, 0, 8.0, 8.0],
      [-1420, 0, 8.0, 8.0]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-socavon-mantenimiento',
        nombre: 'Socavón de Mantenimiento',
        zInicio: -670,
        zFin: -910,
        offsetX: 16,
        ancho: 4.3,
        friccion: 0.76,
        textura: 'rocaMinaCristal'
      })
    ]),
    baches: Object.freeze([-170, -290, -640, -780, -920, -1040]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -690, zFin: -960, lado: -1 })
    ]),
    puestosZ: Object.freeze([-320, -770, -1120]),
    densidadObstaculos: 46,
    historiaCapitulo: 'Capítulo 7 · Socavón Profundo: los mineros necesitan repuestos y dinamita estable; las vagonetas sin freno cruzan los rieles sin avisar.'
  }),
  'pueblo-en-fiesta': Object.freeze({
    largo: 1120,
    anchoBase: 8.2,
    puente: Object.freeze({ zInicio: -430, zFin: -510, ancho: 7.2, tipo: 'piedra' }),
    control: Object.freeze([
      [40, 0, 0, 8.6],
      [-20, 0, 0, 8.4],
      [-110, -18, 2.5, 8.2],
      [-210, 20, 5.0, 8.0],
      [-320, -20, 3.0, 8.0],
      [-420, 0, 1.0, 7.8],
      [-520, 0, 1.0, 7.8],
      [-630, 24, 4.5, 8.0],
      [-750, -22, 7.2, 8.0],
      [-880, 18, 4.0, 8.2],
      [-1010, -12, 1.5, 8.4],
      [-1120, 0, 0.0, 8.6],
      [-1340, 0, 0.0, 8.6]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-callejon-fiesta',
        nombre: 'Callejón del Mercado',
        zInicio: -610,
        zFin: -820,
        offsetX: -17,
        ancho: 4.5,
        friccion: 0.84,
        textura: 'piedraInca'
      })
    ]),
    baches: Object.freeze([-140, -260, -590, -720, -850, -970]),
    precipicios: Object.freeze([]),
    puestosZ: Object.freeze([-280, -700, -1040]),
    densidadObstaculos: 44,
    historiaCapitulo: 'Capítulo 8 · Fiesta Patronal: entrega fuegos artificiales e instrumentos entre comparsas, arcos de aguayo y calles adoquinadas sin atropellar a nadie.'
  }),
  'ruta-del-tren': Object.freeze({
    largo: 1280,
    anchoBase: 8.0,
    puente: Object.freeze({ zInicio: -540, zFin: -630, ancho: 7.0, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 0, 8.4],
      [-20, 0, 0, 8.2],
      [-140, 20, 2.0, 8.0],
      [-280, -22, 4.5, 8.0],
      [-410, 18, 2.5, 7.8],
      [-530, 0, 1.0, 7.6],
      [-640, 0, 1.0, 7.6],
      [-770, -26, 4.0, 8.0],
      [-920, 28, 7.5, 7.8],
      [-1060, -20, 3.8, 8.0],
      [-1180, 10, 1.0, 8.2],
      [-1280, 0, 0.0, 8.4],
      [-1500, 0, 0.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-desvio-ferroviario',
        nombre: 'Desvío de Carga Ferroviaria',
        zInicio: -740,
        zFin: -980,
        offsetX: 19,
        ancho: 4.6,
        friccion: 0.74,
        textura: 'trocha'
      })
    ]),
    baches: Object.freeze([-190, -340, -700, -860, -1020, -1140]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -780, zFin: -1040, lado: 1 })
    ]),
    puestosZ: Object.freeze([-350, -830, -1200]),
    densidadObstaculos: 48,
    historiaCapitulo: 'Capítulo 9 · Expreso del Acero: el Ferrocarril Central cruza tu camino tres veces. Calcula tus tiempos o el tren de carga partirá tu tolva.'
  }),
  'cumbre-volcanica': Object.freeze({
    largo: 1340,
    anchoBase: 7.4,
    puente: Object.freeze({ zInicio: -560, zFin: -655, ancho: 6.4, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 0, 8.0],
      [-20, 0, 0, 7.8],
      [-140, -26, 5.0, 7.4],
      [-280, 30, 11.2, 7.2],
      [-420, -28, 16.0, 7.2],
      [-550, 0, 13.0, 7.0],
      [-665, 0, 13.0, 7.0],
      [-800, 32, 18.5, 7.2],
      [-950, -32, 23.0, 7.0],
      [-1100, 26, 17.5, 7.2],
      [-1230, -14, 10.0, 7.6],
      [-1340, 0, 6.0, 8.0],
      [-1560, 0, 6.0, 8.0]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-borde-crater',
        nombre: 'Borde del Cráter',
        zInicio: -770,
        zFin: -1030,
        offsetX: -19,
        ancho: 4.3,
        friccion: 0.66,
        textura: 'rocaCanon'
      })
    ]),
    baches: Object.freeze([-180, -330, -470, -730, -890, -1040, -1180]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -150, zFin: -480, lado: 1 }),
      Object.freeze({ zInicio: -760, zFin: -1160, lado: -1 })
    ]),
    puestosZ: Object.freeze([-370, -880, -1260]),
    densidadObstaculos: 54,
    historiaCapitulo: 'Capítulo 10 · Prueba de Fuego: el observatorio vulcanológico espera sensores críticos bajo lluvia de ceniza y rocas incandescentes.'
  }),
  'abra-de-ticlio': Object.freeze({
    largo: 1380,
    anchoBase: 7.2,
    puente: Object.freeze({ zInicio: -600, zFin: -690, ancho: 6.2, tipo: 'piedra' }),
    control: Object.freeze([
      [40, 0, 4.0, 7.8],
      [-20, 0, 4.0, 7.6],
      [-120, 34, 9.5, 7.2],
      [-230, -34, 14.8, 7.0],
      [-340, 36, 19.6, 7.0],
      [-460, -32, 16.0, 7.0],
      [-590, 0, 12.0, 6.8],
      [-700, 0, 12.0, 6.8],
      [-820, 36, 17.5, 7.0],
      [-940, -36, 11.0, 7.0],
      [-1070, 32, 5.0, 7.2],
      [-1210, -26, 1.5, 7.4],
      [-1380, 0, 0.0, 8.0],
      [-1600, 0, 0.0, 8.0]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-herradura-ticlio',
        nombre: 'Antiguo Paso de Herradura',
        zInicio: -800,
        zFin: -1080,
        offsetX: 22,
        ancho: 4.2,
        friccion: 0.52,
        textura: 'trocha'
      })
    ]),
    baches: Object.freeze([-150, -280, -400, -760, -890, -1010, -1140, -1260]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -110, zFin: -520, lado: -1 }),
      Object.freeze({ zInicio: -770, zFin: -1240, lado: 1 })
    ]),
    puestosZ: Object.freeze([-390, -900, -1300]),
    densidadObstaculos: 56,
    historiaCapitulo: 'Capítulo 11 · Las Curvas de la Muerte (Ticlio): seis horquillas encadenadas a 4,818 msnm donde el freno de motor y el temple separan a los novatos de las leyendas.'
  }),
  'espejo-del-titicaca': Object.freeze({
    largo: 1400,
    anchoBase: 7.8,
    puente: Object.freeze({ zInicio: -580, zFin: -710, ancho: 6.8, tipo: 'piedra' }),
    control: Object.freeze([
      [40, 0, 0.5, 8.2],
      [-20, 0, 0.5, 8.0],
      [-150, -28, 3.8, 7.8],
      [-300, 26, 7.2, 7.6],
      [-450, -20, 3.2, 7.6],
      [-570, 0, 1.2, 7.2],
      [-720, 0, 1.2, 7.2],
      [-860, 30, 5.4, 7.6],
      [-1010, -30, 9.0, 7.4],
      [-1160, 24, 4.6, 7.6],
      [-1290, -14, 1.8, 8.0],
      [-1400, 0, 0.5, 8.4],
      [-1620, 0, 0.5, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-terraplen-lago',
        nombre: 'Terraplén Inca sobre el Lago',
        zInicio: -840,
        zFin: -1120,
        offsetX: -20,
        ancho: 4.4,
        friccion: 0.65,
        textura: 'piedraInca'
      })
    ]),
    baches: Object.freeze([-180, -340, -490, -780, -930, -1080, -1220]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -150, zFin: -500, lado: 1 }),
      Object.freeze({ zInicio: -830, zFin: -1200, lado: -1 })
    ]),
    puestosZ: Object.freeze([-380, -920, -1320]),
    densidadObstaculos: 54,
    historiaCapitulo: 'Capítulo Final · Leyenda del Altiplano: cruza la calzada de piedra bajo tormenta eléctrica para saldar la deuda familiar y levantar tu mansión andina.'
  })
});

export function obtenerPerfilRutaUnico(mapaId) {
  if (typeof mapaId === 'string' && PERFILES_RUTA_UNICOS[mapaId]) {
    return PERFILES_RUTA_UNICOS[mapaId];
  }
  return PERFILES_RUTA_UNICOS['valle-del-condor'];
}

export function obtenerLargoMapaUnico(mapaId) {
  return obtenerPerfilRutaUnico(mapaId).largo;
}

function interpolarHermiteSuave(puntos, z, colIdx) {
  const n = puntos.length;
  if (z >= puntos[0][0]) {
    return puntos[0][colIdx];
  }
  if (z <= puntos[n - 1][0]) {
    return puntos[n - 1][colIdx];
  }
  let idx = 0;
  for (let i = 0; i < n - 1; i += 1) {
    if (z <= puntos[i][0] && z >= puntos[i + 1][0]) {
      idx = i;
      break;
    }
  }
  const p0 = puntos[Math.max(0, idx - 1)];
  const p1 = puntos[idx];
  const p2 = puntos[idx + 1];
  const p3 = puntos[Math.min(n - 1, idx + 2)];

  const dz = p1[0] - p2[0];
  const t = dz > 0.0001 ? Math.max(0, Math.min(1, (p1[0] - z) / dz)) : 0;
  const t2 = t * t;
  const t3 = t2 * t;

  const y0 = p0[colIdx];
  const y1 = p1[colIdx];
  const y2 = p2[colIdx];
  const y3 = p3[colIdx];

  const m1 = idx === 0 ? 0 : 0.5 * (y2 - y0);
  const m2 = idx + 1 >= n - 1 ? 0 : 0.5 * (y3 - y1);

  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  return h00 * y1 + h10 * m1 + h01 * y2 + h11 * m2;
}

export function calcularCentroCarreteraUnico(mapaId, z) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  return interpolarHermiteSuave(perfil.control, z, 1);
}

export function calcularAlturaCarreteraUnico(mapaId, z) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  return Math.max(0, interpolarHermiteSuave(perfil.control, z, 2));
}

export function calcularAnchoCarreteraUnico(mapaId, z) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  return interpolarHermiteSuave(perfil.control, z, 3) || perfil.anchoBase;
}

export function calcularPendienteCarreteraUnico(mapaId, z) {
  const yAdelante = calcularAlturaCarreteraUnico(mapaId, z - 1.5);
  const yAtras = calcularAlturaCarreteraUnico(mapaId, z + 1.5);
  return Math.atan2(yAdelante - yAtras, 3.0);
}

export function calcularCentroAtajo(mapaId, atajo, z) {
  const t = Math.max(0, Math.min(1, (atajo.zInicio - z) / Math.max(1, atajo.zInicio - atajo.zFin)));
  const env = Math.sin(t * Math.PI);
  const cxBase = calcularCentroCarreteraUnico(mapaId, z);
  return cxBase + atajo.offsetX * env;
}

export function evaluarAtajoEn(mapaId, x, z) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  for (const atajo of perfil.atajos) {
    if (z <= atajo.zInicio + 4 && z >= atajo.zFin - 4) {
      const cxA = calcularCentroAtajo(mapaId, atajo, z);
      if (Math.abs(x - cxA) <= atajo.ancho * 0.5 + 1.1) {
        return {
          enAtajo: true,
          atajo,
          centroX: cxA,
          alturaY: calcularAlturaCarreteraUnico(mapaId, z) + 0.04,
          friccion: atajo.friccion
        };
      }
    }
  }
  return { enAtajo: false, atajo: null, centroX: 0, alturaY: 0, friccion: 1 };
}

export function evaluarBacheEn(mapaId, x, z) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  const cx = calcularCentroCarreteraUnico(mapaId, z);
  if (Math.abs(x - cx) > perfil.anchoBase * 0.55) {
    return false;
  }
  for (const zb of perfil.baches) {
    if (Math.abs(z - zb) <= 4.2) {
      return true;
    }
  }
  return false;
}

export function estaEnZonaExclusionPuesto(mapaId, z, margen = 26) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  for (const zp of perfil.puestosZ) {
    if (Math.abs(z - zp) <= margen) {
      return true;
    }
  }
  if (z > -28 || z < -(perfil.largo - 28)) {
    return true;
  }
  return false;
}

export function esPosicionSeguraParaMontana(mapaId, x, z, radio) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  const pasoZ = Math.max(8, radio * 0.45);
  const zMin = z - radio - 14;
  const zMax = z + radio + 14;

  for (let zMuestra = zMin; zMuestra <= zMax; zMuestra += pasoZ) {
    if (zMuestra > 65 || zMuestra < -(perfil.largo + 55)) {
      continue;
    }
    const cx = calcularCentroCarreteraUnico(mapaId, zMuestra);
    const anchoMitad = calcularAnchoCarreteraUnico(mapaId, zMuestra) * 0.5;
    const margenMin = anchoMitad + radio + 18;
    if (Math.abs(x - cx) < margenMin) {
      return false;
    }
    for (const atajo of perfil.atajos) {
      if (zMuestra <= atajo.zInicio + radio && zMuestra >= atajo.zFin - radio) {
        const cxA = calcularCentroAtajo(mapaId, atajo, zMuestra);
        if (Math.abs(x - cxA) < atajo.ancho * 0.5 + radio + 14) {
          return false;
        }
      }
    }
  }
  return true;
}

export function crearGeometriaCarreteraConTalud(mapaId, anchoDefecto, zInicio, zFin, pasos, yOffset, calcularRampaExtra) {
  const posiciones = [];
  const uvs = [];
  const indices = [];
  let dist = 0;
  let prevX = calcularCentroCarreteraUnico(mapaId, zInicio);
  let prevZ = zInicio;

  for (let i = 0; i <= pasos; i += 1) {
    const t = i / pasos;
    const z = zInicio + (zFin - zInicio) * t;
    const cx = calcularCentroCarreteraUnico(mapaId, z);
    const ancho = anchoDefecto > 0 ? anchoDefecto : calcularAnchoCarreteraUnico(mapaId, z);
    const mitad = ancho * 0.5;
    const yBase = calcularAlturaCarreteraUnico(mapaId, z);
    const yExtra = typeof calcularRampaExtra === 'function' ? calcularRampaExtra(cx, z) : 0;
    const y = yBase + yExtra + yOffset;
    if (i > 0) {
      dist += Math.hypot(cx - prevX, z - prevZ);
      prevX = cx;
      prevZ = z;
    }
    const v = dist / 8;
    posiciones.push(cx - mitad, y, z, cx + mitad, y, z);
    uvs.push(0, v, 1, v);
    if (i < pasos) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function crearGeometriaTaludLateral(mapaId, zInicio, zFin, pasos, profundidad = -16) {
  const posiciones = [];
  const uvs = [];
  const indices = [];
  let dist = 0;
  let prevX = calcularCentroCarreteraUnico(mapaId, zInicio);
  let prevZ = zInicio;

  for (let i = 0; i <= pasos; i += 1) {
    const t = i / pasos;
    const z = zInicio + (zFin - zInicio) * t;
    const cx = calcularCentroCarreteraUnico(mapaId, z);
    const mitad = calcularAnchoCarreteraUnico(mapaId, z) * 0.5 + 0.15;
    const yTop = calcularAlturaCarreteraUnico(mapaId, z) + 0.02;
    const yBot = Math.min(profundidad, yTop - 4.5);
    const expand = Math.max(4.5, (yTop - yBot) * 0.65);

    if (i > 0) {
      dist += Math.hypot(cx - prevX, z - prevZ);
      prevX = cx;
      prevZ = z;
    }
    const v = dist / 10;

    posiciones.push(
      cx - mitad - expand, yBot, z,
      cx - mitad, yTop, z,
      cx + mitad, yTop, z,
      cx + mitad + expand, yBot, z
    );
    uvs.push(0, v, 1, v, 0, v, 1, v);

    if (i < pasos) {
      const b = i * 4;
      indices.push(
        b, b + 1, b + 4, b + 1, b + 5, b + 4,
        b + 2, b + 3, b + 6, b + 3, b + 7, b + 6
      );
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function crearGeometriaAtajoSecreto(mapaId, atajo, pasos = 48) {
  const posiciones = [];
  const uvs = [];
  const indices = [];
  const mitad = atajo.ancho * 0.5;
  let dist = 0;
  let prevX = calcularCentroAtajo(mapaId, atajo, atajo.zInicio);
  let prevZ = atajo.zInicio;

  for (let i = 0; i <= pasos; i += 1) {
    const t = i / pasos;
    const z = atajo.zInicio + (atajo.zFin - atajo.zInicio) * t;
    const cx = calcularCentroAtajo(mapaId, atajo, z);
    const y = calcularAlturaCarreteraUnico(mapaId, z) + 0.08;
    if (i > 0) {
      dist += Math.hypot(cx - prevX, z - prevZ);
      prevX = cx;
      prevZ = z;
    }
    const v = dist / 7;
    posiciones.push(cx - mitad, y, z, cx + mitad, y, z);
    uvs.push(0, v, 1, v);
    if (i < pasos) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function generarDistribucionObstaculosJustos(mapaId, semilla = 101) {
  const perfil = obtenerPerfilRutaUnico(mapaId);
  const lista = [];
  let s = (Math.abs(Math.floor(semilla)) + perfil.largo * 17) >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const tiposPorMapa = {
    'valle-del-condor': ['roca', 'tronco', 'barril', 'fardo'],
    'puente-del-abismo': ['roca', 'barril', 'roca', 'valla'],
    'nevado-huascaran': ['roca', 'barril', 'tronco', 'valla'],
    'canon-de-los-faroles': ['roca', 'barril', 'valla', 'tronco'],
    'ceja-de-selva': ['tronco', 'roca', 'barril', 'tronco'],
    'dunas-costeras': ['roca', 'barril', 'valla', 'fardo'],
    'mina-subterranea': ['roca', 'barril', 'valla', 'roca'],
    'pueblo-en-fiesta': ['fardo', 'valla', 'barril', 'tronco'],
    'ruta-del-tren': ['barril', 'valla', 'roca', 'tronco'],
    'cumbre-volcanica': ['roca', 'barril', 'roca', 'barril'],
    'abra-de-ticlio': ['roca', 'barril', 'valla', 'roca'],
    'espejo-del-titicaca': ['roca', 'barril', 'valla', 'fardo']
  };
  const tipos = tiposPorMapa[mapaId] || ['roca', 'barril', 'tronco'];
  const cantidad = perfil.densidadObstaculos || 42;
  const pasoZ = (perfil.largo - 90) / Math.max(10, cantidad);

  for (let i = 0; i < cantidad; i += 1) {
    const z = -42 - i * pasoZ - (rand() - 0.5) * Math.min(8, pasoZ * 0.35);
    if (estaEnZonaExclusionPuesto(mapaId, z, 24)) {
      continue;
    }
    if (z <= perfil.puente.zInicio + 12 && z >= perfil.puente.zFin - 12) {
      continue;
    }
    const anchoMitad = calcularAnchoCarreteraUnico(mapaId, z) * 0.5;
    const carril = i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0;
    const desplMax = Math.max(1.2, anchoMitad - 1.55);
    const offsetX = carril === 0 ? (rand() - 0.5) * 1.6 : carril * (desplMax * (0.62 + rand() * 0.28));
    const tipo = tipos[Math.floor(rand() * tipos.length)];
    lista.push({
      tipo,
      z: Number(z.toFixed(1)),
      offsetX: Number(offsetX.toFixed(2)),
      escala: Number((0.92 + rand() * 0.28).toFixed(2))
    });
  }
  return lista;
}

export const NUEVOS_MAPAS_EXTRA_DEFINICIONES = Object.freeze([
  Object.freeze({
    id: 'abra-de-ticlio',
    nombre: 'Abra de Ticlio',
    subtitulo: '4,818 msnm · Curvas de la Muerte y Neblina',
    clima: 'helado',
    tipoClimaParticulas: 'nieve',
    intensidadClima: 0.92,
    vientoBase: 5.4,
    temaMusical: 'viento-helado',
    dificultad: 'Extrema',
    descripcion: 'Seis curvas de herradura encadenadas sobre el abismo con soroche severo y frenos al límite.',
    semilla: 11481,
    fondoColor: 0x334155,
    nieblaColor: 0x475569,
    nieblaDensidad: 0.0052,
    cielo: Object.freeze(['#1e293b', '#475569', '#94a3b8']),
    estrellas: false,
    luces: Object.freeze({ hemiCielo: 0xcbd5e1, hemiTierra: 0x334155, hemiIntensidad: 0.95, solColor: 0xe2e8f0, solIntensidad: 1.15, solPos: Object.freeze([45, 78, 30]) }),
    terreno: Object.freeze({ base: 0x64748b, manchaA: 0x475569, manchaB: 0xcbd5e1 }),
    asfalto: Object.freeze({ base: 0x334155, linea: 0xfacc15, borde: 0xe2e8f0 }),
    rio: Object.freeze({ base: 0x1e3a5f, espuma: 0xe2e8f0, emisivo: 0x0f172a }),
    rocaColores: Object.freeze([0x475569, 0x334155, 0x64748b]),
    arbolColores: Object.freeze([0x334155, 0x475569]),
    tipoVegetacion: 'pino',
    arbolNevado: true,
    conFaroles: true,
    conLlamas: true,
    amplitudPre: 18,
    frecuenciaPre: 3,
    amplitudPost: 22,
    frecuenciaPost: 3,
    puente: Object.freeze({ zInicio: -600, zFin: -690, ancho: 6.2, tipo: 'piedra' }),
    tramosHielo: Object.freeze([
      Object.freeze({ zInicio: -190, zFin: -310 }),
      Object.freeze({ zInicio: -780, zFin: -940 })
    ]),
    rampas: Object.freeze([]),
    puestosBase: Object.freeze([
      Object.freeze({ id: 1, nombre: 'Puesto 1 · Refugio Ticlio', z: -390, lado: -1 }),
      Object.freeze({ id: 2, nombre: 'Puesto 2 · Estación Anticona', z: -900, lado: 1 }),
      Object.freeze({ id: 3, nombre: 'Puesto 3 · Mirador Morococha', z: -1300, lado: -1 })
    ]),
    obstaculos: Object.freeze([]),
    barrerasMoviles: Object.freeze([
      Object.freeze({ id: 'barrera-ticlio-1', z: -520, velocidad: 2.3, amplitud: 2.6, fase: 0.4 }),
      Object.freeze({ id: 'barrera-ticlio-2', z: -1080, velocidad: 2.6, amplitud: 2.8, fase: 1.9 })
    ]),
    peligrosEspeciales: Object.freeze([
      Object.freeze({ id: 'desprendimiento-ticlio-1', tipo: 'desprendimiento', z: -260, ciclo: 4.4, fase: 0.5 }),
      Object.freeze({ id: 'desprendimiento-ticlio-2', tipo: 'desprendimiento', z: -850, ciclo: 4.1, fase: 1.7 }),
      Object.freeze({ id: 'desprendimiento-ticlio-3', tipo: 'desprendimiento', z: -1160, ciclo: 3.9, fase: 2.8 })
    ]),
    trafico: Object.freeze([
      Object.freeze({ id: 'auto-ticlio-1', tipo: 'auto', zInicio: -180, zFin: -560, carril: 1, velocidad: 8.5, color: 0xd97706 }),
      Object.freeze({ id: 'auto-ticlio-2', tipo: 'auto', zInicio: -740, zFin: -1240, carril: -1, velocidad: 9.2, color: 0x0ea5e9 })
    ]),
    crucesTren: Object.freeze([])
  }),
  Object.freeze({
    id: 'espejo-del-titicaca',
    nombre: 'Espejo del Titicaca',
    subtitulo: 'Altiplano Tormentoso · Calzada Incaica y Viento',
    clima: 'lluvia',
    tipoClimaParticulas: 'lluvia',
    intensidadClima: 0.85,
    vientoBase: 4.8,
    temaMusical: 'quena-alegre',
    dificultad: 'Maestra',
    descripcion: 'Ruta épica sobre calzadas de piedra y penínsulas del lago sagrado bajo ráfagas de tormenta.',
    semilla: 12381,
    fondoColor: 0x1e3a5f,
    nieblaColor: 0x254875,
    nieblaDensidad: 0.0036,
    cielo: Object.freeze(['#0f172a', '#1d4ed8', '#60a5fa']),
    estrellas: false,
    luces: Object.freeze({ hemiCielo: 0x93c5fd, hemiTierra: 0x1e3a5f, hemiIntensidad: 1.0, solColor: 0xfef08a, solIntensidad: 1.25, solPos: Object.freeze([-55, 82, 40]) }),
    terreno: Object.freeze({ base: 0x1d4ed8, manchaA: 0x1e40af, manchaB: 0x3b82f6 }),
    asfalto: Object.freeze({ base: 0x475569, linea: 0xfbbf24, borde: 0xf8fafc }),
    rio: Object.freeze({ base: 0x0284c7, espuma: 0xe0f2fe, emisivo: 0x0369a1 }),
    rocaColores: Object.freeze([0x64748b, 0x78716c, 0x57534e]),
    arbolColores: Object.freeze([0x65a30d, 0x84cc16]),
    tipoVegetacion: 'pino',
    arbolNevado: false,
    conFaroles: true,
    conLlamas: true,
    amplitudPre: 16,
    frecuenciaPre: 2,
    amplitudPost: 20,
    frecuenciaPost: 3,
    puente: Object.freeze({ zInicio: -580, zFin: -710, ancho: 6.8, tipo: 'piedra' }),
    tramosHielo: Object.freeze([]),
    rampas: Object.freeze([
      Object.freeze({ zCentro: -240, largo: 16, alto: 2.0 }),
      Object.freeze({ zCentro: -1060, largo: 18, alto: 2.2 })
    ]),
    puestosBase: Object.freeze([
      Object.freeze({ id: 1, nombre: 'Puesto 1 · Muelle Totora', z: -380, lado: 1 }),
      Object.freeze({ id: 2, nombre: 'Puesto 2 · Isla de Piedra', z: -920, lado: -1 }),
      Object.freeze({ id: 3, nombre: 'Puesto 3 · Hacienda del Lago', z: -1320, lado: 1 })
    ]),
    obstaculos: Object.freeze([]),
    barrerasMoviles: Object.freeze([
      Object.freeze({ id: 'barrera-titi-1', z: -480, velocidad: 2.2, amplitud: 2.8, fase: 0.7 }),
      Object.freeze({ id: 'barrera-titi-2', z: -1150, velocidad: 2.5, amplitud: 3.0, fase: 2.1 })
    ]),
    peligrosEspeciales: Object.freeze([
      Object.freeze({ id: 'charco-titi-1', tipo: 'charco', z: -210, radio: 3.6 }),
      Object.freeze({ id: 'charco-titi-2', tipo: 'charco', z: -830, radio: 3.9 }),
      Object.freeze({ id: 'charco-titi-3', tipo: 'charco', z: -1190, radio: 3.6 })
    ]),
    trafico: Object.freeze([
      Object.freeze({ id: 'auto-titi-1', tipo: 'auto', zInicio: -140, zFin: -540, carril: -1, velocidad: 9.0, color: 0xe11d48 }),
      Object.freeze({ id: 'auto-titi-2', tipo: 'auto', zInicio: -760, zFin: -1260, carril: 1, velocidad: 9.8, color: 0xf59e0b })
    ]),
    crucesTren: Object.freeze([])
  })
]);
