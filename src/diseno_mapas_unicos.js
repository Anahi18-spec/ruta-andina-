import * as THREE from 'three';

export const LARGO_CARRETERA_MAESTRO = 1180;

export const PERFILES_RUTA_UNICOS = Object.freeze({
  'valle-del-condor': Object.freeze({
    largo: 1040,
    anchoBase: 8.6,
    puente: Object.freeze({ zInicio: -360, zFin: -435, ancho: 7.4, tipo: 'colgante' }),
    control: Object.freeze([
      [40, 0, 0.0, 8.8],
      [-45, 0, 0.0, 8.8],
      [-135, 16, 2.2, 8.6],
      [-235, -18, 3.6, 8.6],
      [-315, 4, 0.0, 8.2],
      [-355, 0, 0.0, 8.0],
      [-440, 0, 0.0, 8.0],
      [-480, 0, 0.0, 8.4],
      [-570, -24, 3.4, 8.6],
      [-680, 22, 4.2, 8.4],
      [-800, -18, 2.8, 8.4],
      [-925, 10, 1.2, 8.6],
      [-1005, 0, 0.0, 8.8],
      [-1260, 0, 0.0, 9.0]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-chacras-condor',
        nombre: 'Trocha de las Chacras',
        zInicio: -520,
        zFin: -710,
        lado: 1,
        desvioExtra: 13,
        ancho: 4.8,
        friccion: 0.72,
        textura: 'trocha'
      })
    ]),
    baches: Object.freeze([-150, -255, -595, -745, -875]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -610, zFin: -750, lado: 1 })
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
      [40, 0, 0.0, 8.2],
      [-45, 0, 0.0, 8.0],
      [-140, -26, 3.2, 7.6],
      [-250, 28, 4.4, 7.4],
      [-350, -16, 1.8, 7.4],
      [-400, 0, 0.0, 7.2],
      [-585, 0, 0.0, 7.2],
      [-690, 32, 3.8, 7.4],
      [-805, -30, 4.6, 7.2],
      [-930, 24, 3.2, 7.4],
      [-1045, -12, 1.4, 7.8],
      [-1105, 0, 0.0, 8.2],
      [-1360, 0, 0.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-cornisa-abismo',
        nombre: 'Cornisa del Abismo',
        zInicio: -640,
        zFin: -855,
        lado: -1,
        desvioExtra: 14,
        ancho: 4.4,
        friccion: 0.68,
        textura: 'piedraInca'
      })
    ]),
    baches: Object.freeze([-170, -290, -630, -765, -895, -1015]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -120, zFin: -360, lado: -1 }),
      Object.freeze({ zInicio: -635, zFin: -955, lado: 1 })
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
      [40, 0, 0.0, 8.2],
      [-45, 0, 0.0, 8.0],
      [-150, 22, 2.8, 7.8],
      [-270, -24, 4.2, 7.6],
      [-380, 22, 2.6, 7.6],
      [-455, 0, 0.0, 7.4],
      [-625, 0, 0.0, 7.4],
      [-740, -28, 3.6, 7.4],
      [-875, 28, 4.8, 7.4],
      [-1010, -22, 3.2, 7.6],
      [-1130, 8, 1.2, 8.0],
      [-1185, 0, 0.0, 8.4],
      [-1440, 0, 0.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-glaciar-huascaran',
        nombre: 'Paso Helado del Glaciar',
        zInicio: -690,
        zFin: -935,
        lado: 1,
        desvioExtra: 14,
        ancho: 4.5,
        friccion: 0.42,
        textura: 'hieloGrietas'
      })
    ]),
    baches: Object.freeze([-180, -320, -665, -815, -960, -1080]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -220, zFin: -420, lado: 1 }),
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
      [40, 0, 0.0, 8.0],
      [-45, 0, 0.0, 7.8],
      [-130, -20, 2.0, 7.4],
      [-235, 22, 3.4, 7.2],
      [-335, -24, 2.2, 7.2],
      [-415, 0, 0.0, 7.0],
      [-585, 0, 0.0, 7.0],
      [-685, 26, 3.0, 7.2],
      [-800, -28, 4.2, 7.2],
      [-920, 24, 2.8, 7.2],
      [-1040, -16, 1.4, 7.6],
      [-1145, 0, 0.0, 8.2],
      [-1400, 0, 0.0, 8.2]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-galeria-faroles',
        nombre: 'Galería Nocturna de Faroles',
        zInicio: -635,
        zFin: -855,
        lado: -1,
        desvioExtra: 13,
        ancho: 4.4,
        friccion: 0.78,
        textura: 'piedraInca'
      })
    ]),
    baches: Object.freeze([-150, -270, -615, -745, -885, -1020]),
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
      [40, 0, 0.0, 8.2],
      [-58, 0, 0.0, 8.0],
      [-165, 26, 3.2, 7.8],
      [-285, -28, 4.4, 7.6],
      [-405, 20, 2.2, 7.6],
      [-475, 0, 0.0, 7.4],
      [-650, 0, 0.0, 7.4],
      [-760, -26, 3.0, 7.6],
      [-895, 30, 4.2, 7.4],
      [-1030, -24, 2.6, 7.6],
      [-1150, 10, 1.0, 8.0],
      [-1205, 0, 0.0, 8.4],
      [-1460, 0, 0.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-troncos-selva',
        nombre: 'Sendero de Troncos del Bosque',
        zInicio: -700,
        zFin: -960,
        lado: 1,
        desvioExtra: 14,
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
      [40, 0, 0.0, 9.0],
      [-45, 0, 0.0, 9.0],
      [-145, -24, 3.8, 8.8],
      [-265, 26, 1.2, 8.8],
      [-365, -16, 3.4, 8.6],
      [-418, 0, 0.0, 8.2],
      [-575, 0, 0.0, 8.2],
      [-685, 32, 4.2, 8.8],
      [-810, -26, 1.6, 8.8],
      [-945, 24, 4.4, 8.6],
      [-1065, -12, 1.4, 8.8],
      [-1125, 0, 0.0, 9.2],
      [-1380, 0, 0.0, 9.2]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-duna-sur',
        nombre: 'Cresta Dakar del Oasis',
        zInicio: -180,
        zFin: -370,
        lado: 1,
        desvioExtra: 15,
        ancho: 5.2,
        friccion: 0.62,
        textura: 'arenaDunas'
      }),
      Object.freeze({
        id: 'atajo-duna-norte',
        nombre: 'Desvío de Palmeras',
        zInicio: -655,
        zFin: -890,
        lado: -1,
        desvioExtra: 15,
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
    anchoBase: 7.8,
    puente: Object.freeze({ zInicio: -480, zFin: -565, ancho: 6.8, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 0.0, 8.2],
      [-45, 0, 0.0, 8.0],
      [-145, 18, 2.2, 7.8],
      [-265, -22, 3.6, 7.6],
      [-375, 18, 1.8, 7.6],
      [-435, 0, 0.0, 7.4],
      [-605, 0, 0.0, 7.4],
      [-715, -24, 2.8, 7.6],
      [-845, 24, 3.8, 7.6],
      [-980, -18, 2.2, 7.6],
      [-1100, 10, 1.0, 7.8],
      [-1165, 0, 0.0, 8.2],
      [-1420, 0, 0.0, 8.2]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-socavon-mantenimiento',
        nombre: 'Socavón de Mantenimiento',
        zInicio: -675,
        zFin: -910,
        lado: 1,
        desvioExtra: 13,
        ancho: 4.5,
        friccion: 0.76,
        textura: 'piedraInca'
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
      [40, 0, 0.0, 8.6],
      [-55, 0, 0.0, 8.4],
      [-150, -18, 2.2, 8.2],
      [-245, 20, 3.4, 8.0],
      [-335, -16, 1.8, 8.0],
      [-390, 0, 0.0, 7.8],
      [-550, 0, 0.0, 7.8],
      [-650, 24, 2.8, 8.0],
      [-765, -22, 3.8, 8.0],
      [-890, 18, 2.4, 8.2],
      [-1015, -10, 1.0, 8.4],
      [-1085, 0, 0.0, 8.6],
      [-1340, 0, 0.0, 8.6]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-callejon-fiesta',
        nombre: 'Callejón del Mercado',
        zInicio: -615,
        zFin: -825,
        lado: -1,
        desvioExtra: 13,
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
    puente: Object.freeze({ zInicio: -430, zFin: -510, ancho: 7.0, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 0.0, 8.4],
      [-135, 0, 0.0, 8.2],
      [-245, -22, 3.2, 8.0],
      [-340, 16, 1.8, 7.8],
      [-390, 0, 0.0, 7.6],
      [-625, 0, 0.0, 7.8],
      [-760, -26, 3.2, 8.0],
      [-910, 28, 4.4, 7.8],
      [-1055, -20, 2.6, 8.0],
      [-1180, 10, 1.0, 8.2],
      [-1245, 0, 0.0, 8.4],
      [-1500, 0, 0.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-desvio-ferroviario',
        nombre: 'Desvío de Carga Ferroviaria',
        zInicio: -740,
        zFin: -980,
        lado: 1,
        desvioExtra: 14,
        ancho: 4.6,
        friccion: 0.74,
        textura: 'trocha'
      })
    ]),
    baches: Object.freeze([-190, -340, -700, -860, -1020, -1140]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -780, zFin: -1040, lado: 1 })
    ]),
    puestosZ: Object.freeze([-320, -830, -1200]),
    densidadObstaculos: 48,
    historiaCapitulo: 'Capítulo 9 · Expreso del Acero: el Ferrocarril Central cruza tu camino. Calcula tus tiempos o el tren de carga partirá tu tolva.'
  }),
  'cumbre-volcanica': Object.freeze({
    largo: 1340,
    anchoBase: 7.4,
    puente: Object.freeze({ zInicio: -560, zFin: -655, ancho: 6.4, tipo: 'metalico' }),
    control: Object.freeze([
      [40, 0, 0.0, 8.0],
      [-45, 0, 0.0, 7.8],
      [-155, -26, 3.2, 7.4],
      [-295, 30, 4.6, 7.2],
      [-430, -26, 2.8, 7.2],
      [-515, 0, 0.0, 7.0],
      [-695, 0, 0.0, 7.0],
      [-820, 32, 3.8, 7.2],
      [-965, -32, 4.8, 7.0],
      [-1110, 26, 3.4, 7.2],
      [-1235, -14, 1.6, 7.6],
      [-1305, 0, 0.0, 8.0],
      [-1560, 0, 0.0, 8.0]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-borde-crater',
        nombre: 'Borde del Cráter',
        zInicio: -775,
        zFin: -1030,
        lado: -1,
        desvioExtra: 14,
        ancho: 4.4,
        friccion: 0.66,
        textura: 'rocaCanon'
      })
    ]),
    baches: Object.freeze([-180, -330, -470, -735, -890, -1040, -1180]),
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
    anchoBase: 7.4,
    puente: Object.freeze({ zInicio: -600, zFin: -690, ancho: 6.4, tipo: 'piedra' }),
    control: Object.freeze([
      [40, 0, 0.0, 7.8],
      [-45, 0, 0.0, 7.6],
      [-145, 34, 3.4, 7.4],
      [-255, -34, 4.8, 7.2],
      [-370, 36, 4.4, 7.2],
      [-480, -28, 2.4, 7.2],
      [-555, 0, 0.0, 7.0],
      [-730, 0, 0.0, 7.0],
      [-845, 36, 3.8, 7.2],
      [-965, -36, 4.6, 7.2],
      [-1090, 30, 3.0, 7.4],
      [-1220, -22, 1.4, 7.6],
      [-1340, 0, 0.0, 8.0],
      [-1600, 0, 0.0, 8.0]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-herradura-ticlio',
        nombre: 'Antiguo Paso de Herradura',
        zInicio: -805,
        zFin: -1080,
        lado: 1,
        desvioExtra: 15,
        ancho: 4.4,
        friccion: 0.52,
        textura: 'trocha'
      })
    ]),
    baches: Object.freeze([-150, -280, -400, -765, -895, -1015, -1140, -1260]),
    precipicios: Object.freeze([
      Object.freeze({ zInicio: -110, zFin: -520, lado: -1 }),
      Object.freeze({ zInicio: -775, zFin: -1240, lado: 1 })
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
      [40, 0, 0.0, 8.2],
      [-45, 0, 0.0, 8.0],
      [-165, -28, 2.6, 7.8],
      [-310, 26, 4.0, 7.6],
      [-455, -18, 1.8, 7.6],
      [-535, 0, 0.0, 7.4],
      [-750, 0, 0.0, 7.4],
      [-875, 30, 3.4, 7.6],
      [-1020, -30, 4.4, 7.4],
      [-1165, 24, 2.8, 7.6],
      [-1290, -14, 1.2, 8.0],
      [-1360, 0, 0.0, 8.4],
      [-1620, 0, 0.0, 8.4]
    ]),
    atajos: Object.freeze([
      Object.freeze({
        id: 'atajo-terraplen-lago',
        nombre: 'Terraplén Inca sobre el Lago',
        zInicio: -840,
        zFin: -1120,
        lado: -1,
        desvioExtra: 14,
        ancho: 4.5,
        friccion: 0.65,
        textura: 'piedraInca'
      })
    ]),
    baches: Object.freeze([-180, -340, -490, -785, -935, -1080, -1220]),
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
  if (z >= -40 || z <= -(perfil.largo - 35)) {
    return 0;
  }
  if (z <= perfil.puente.zInicio + 30 && z >= perfil.puente.zFin - 30) {
    return 0;
  }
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
  const anchoMitad = calcularAnchoCarreteraUnico(mapaId, z) * 0.5;
  const lado = atajo.lado || (atajo.offsetX >= 0 ? 1 : -1);
  const extra = Number(atajo.desvioExtra || Math.abs(atajo.offsetX) || 13);
  return cxBase + lado * (anchoMitad + atajo.ancho * 0.5 + 0.4 + env * extra);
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
  if (z > -32 || z < -(perfil.largo - 32)) {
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
    const margenMin = anchoMitad + radio + 20;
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

export function crearGeometriaTaludLateral(mapaId, zInicio, zFin, pasos) {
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
    const mitad = calcularAnchoCarreteraUnico(mapaId, z) * 0.5 + 0.08;
    const yTop = calcularAlturaCarreteraUnico(mapaId, z) + 0.03;
    const yBot = -0.35;
    const expand = 1.8 + Math.max(0, yTop) * 1.45;

    if (i > 0) {
      dist += Math.hypot(cx - prevX, z - prevZ);
      prevX = cx;
      prevZ = z;
    }
    const v = dist / 8;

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
    const yTop = calcularAlturaCarreteraUnico(mapaId, z) + 0.07;
    const yBot = -0.3;
    const expand = 1.2 + Math.max(0, yTop) * 1.1;
    if (i > 0) {
      dist += Math.hypot(cx - prevX, z - prevZ);
      prevX = cx;
      prevZ = z;
    }
    const v = dist / 7;
    posiciones.push(
      cx - mitad - expand, yBot, z,
      cx - mitad, yTop, z,
      cx + mitad, yTop, z,
      cx + mitad + expand, yBot, z
    );
    uvs.push(0, v, 0.25, v, 0.75, v, 1, v);
    if (i < pasos) {
      const b = i * 4;
      indices.push(
        b, b + 1, b + 4, b + 1, b + 5, b + 4,
        b + 1, b + 2, b + 5, b + 2, b + 6, b + 5,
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
    const z = -48 - i * pasoZ - (rand() - 0.5) * Math.min(8, pasoZ * 0.35);
    if (estaEnZonaExclusionPuesto(mapaId, z, 26)) {
      continue;
    }
    if (z <= perfil.puente.zInicio + 14 && z >= perfil.puente.zFin - 14) {
      continue;
    }
    if (mapaId === 'ruta-del-tren' && (Math.abs(z + 112) < 22 || Math.abs(z + 592) < 22)) {
      continue;
    }
    const anchoMitad = calcularAnchoCarreteraUnico(mapaId, z) * 0.5;
    const carril = i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0;
    const desplMax = Math.max(1.2, anchoMitad - 1.55);
    const offsetX = carril === 0 ? (rand() - 0.5) * 1.4 : carril * (desplMax * (0.64 + rand() * 0.24));
    const tipo = tipos[Math.floor(rand() * tipos.length)];
    lista.push({
      tipo,
      z: Number(z.toFixed(1)),
      offsetX: Number(offsetX.toFixed(2)),
      escala: Number((0.92 + rand() * 0.24).toFixed(2))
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
    velocidadViento: 2.1,
    temaMusical: 'crepuculo-helado',
    dificultad: 'Extrema',
    descripcion: 'Seis curvas de herradura encadenadas sobre el abismo con soroche severo y frenos al límite.',
    semilla: 11481,
    fondoColor: 0x334155,
    nieblaColor: 0x475569,
    nieblaDensidad: 0.0046,
    cielo: Object.freeze({
      cenit: '#1e293b',
      medio: '#475569',
      horizonte: '#94a3b8',
      sueloCielo: '#cbd5e1'
    }),
    estrellas: false,
    luces: Object.freeze({
      hemiCielo: 0xcbd5e1,
      hemiTierra: 0x334155,
      hemiIntensidad: 1.05,
      solColor: 0xe2e8f0,
      solIntensidad: 1.3,
      solPos: Object.freeze([45, 78, 30])
    }),
    terreno: Object.freeze({
      base: '#d8e3ef',
      manchaA: 'rgba(241, 245, 249, 0.72)',
      manchaB: 'rgba(100, 116, 139, 0.35)',
      detalle: 'rgba(203, 213, 225, 0.45)'
    }),
    asfalto: Object.freeze({
      base: '#334155',
      granoClaro: 'rgba(226, 232, 240, 0.12)',
      granoOscuro: 'rgba(15, 23, 42, 0.24)',
      huella: 'rgba(15, 23, 42, 0.3)',
      borde: '#e2e8f0',
      lineaCentral: '#facc15',
      escarcha: true
    }),
    rio: Object.freeze({
      base: '#1e3a5f',
      onda: '#60a5fa',
      espuma: 'rgba(241, 245, 249, 0.88)',
      emisivo: 0x0f172a
    }),
    rocaColores: Object.freeze(['#475569', '#334155', '#64748b', '#94a3b8']),
    nubeColor: 0xe2e8f0,
    nubeOpacidad: 0.88,
    arbolColores: Object.freeze([0x334155, 0x475569]),
    tipoVegetacion: 'andino',
    arbolNevado: true,
    conFaroles: true,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    amplitudPre: 18,
    frecuenciaPre: 3,
    amplitudPost: 22,
    frecuenciaPost: 3,
    fasePost: 0.8,
    curvasEspecificas: Object.freeze([]),
    perfilElevacion: Object.freeze([]),
    tramosPrecipicio: Object.freeze([]),
    zonasBaches: Object.freeze([]),
    atajos: Object.freeze([]),
    puente: Object.freeze({ zInicio: -600, zFin: -690, ancho: 6.4, tipo: 'piedra' }),
    tramosHielo: Object.freeze([
      Object.freeze({ zInicio: -190, zFin: -310 }),
      Object.freeze({ zInicio: -780, zFin: -940 })
    ]),
    tramosCharcos: Object.freeze([]),
    tramosBarro: Object.freeze([]),
    tramosTunel: Object.freeze([]),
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
    traficoVivo: Object.freeze([
      Object.freeze({ id: 'auto-ticlio-1', tipo: 'auto-contrario', categoria: 'vehiculo', z: -220, carril: 1.8, velocidad: 7.5, sentido: 1, zMin: -540, zMax: -140 }),
      Object.freeze({ id: 'auto-ticlio-2', tipo: 'auto-lento', categoria: 'vehiculo', z: -820, carril: -1.8, velocidad: 6.2, sentido: -1, zMin: -1220, zMax: -740 })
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
    velocidadViento: 1.85,
    temaMusical: 'quena-alegre',
    dificultad: 'Maestra',
    descripcion: 'Ruta épica sobre calzadas de piedra y penínsulas del lago sagrado bajo ráfagas de tormenta.',
    semilla: 12381,
    fondoColor: 0x1e3a5f,
    nieblaColor: 0x254875,
    nieblaDensidad: 0.0034,
    cielo: Object.freeze({
      cenit: '#0f172a',
      medio: '#1d4ed8',
      horizonte: '#60a5fa',
      sueloCielo: '#1e3a5f'
    }),
    estrellas: false,
    luces: Object.freeze({
      hemiCielo: 0x93c5fd,
      hemiTierra: 0x1e3a5f,
      hemiIntensidad: 1.1,
      solColor: 0xfef08a,
      solIntensidad: 1.4,
      solPos: Object.freeze([-55, 82, 40])
    }),
    terreno: Object.freeze({
      base: '#1d4ed8',
      manchaA: 'rgba(30, 64, 175, 0.65)',
      manchaB: 'rgba(96, 165, 250, 0.35)',
      detalle: 'rgba(186, 230, 253, 0.25)'
    }),
    asfalto: Object.freeze({
      base: '#475569',
      granoClaro: 'rgba(226, 232, 240, 0.12)',
      granoOscuro: 'rgba(15, 23, 42, 0.2)',
      huella: 'rgba(15, 23, 42, 0.28)',
      borde: '#f8fafc',
      lineaCentral: '#fbbf24'
    }),
    rio: Object.freeze({
      base: '#0284c7',
      onda: '#7dd3fc',
      espuma: 'rgba(224, 242, 254, 0.9)',
      emisivo: 0x0369a1
    }),
    rocaColores: Object.freeze(['#64748b', '#78716c', '#57534e', '#475569']),
    nubeColor: 0x94a3b8,
    nubeOpacidad: 0.85,
    arbolColores: Object.freeze([0x65a30d, 0x84cc16]),
    tipoVegetacion: 'andino',
    arbolNevado: false,
    conFaroles: true,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    amplitudPre: 16,
    frecuenciaPre: 2,
    amplitudPost: 20,
    frecuenciaPost: 3,
    fasePost: 0.6,
    curvasEspecificas: Object.freeze([]),
    perfilElevacion: Object.freeze([]),
    tramosPrecipicio: Object.freeze([]),
    zonasBaches: Object.freeze([]),
    atajos: Object.freeze([]),
    puente: Object.freeze({ zInicio: -580, zFin: -710, ancho: 6.8, tipo: 'piedra' }),
    tramosHielo: Object.freeze([]),
    tramosCharcos: Object.freeze([
      Object.freeze({ zInicio: -195, zFin: -230 }),
      Object.freeze({ zInicio: -810, zFin: -855 }),
      Object.freeze({ zInicio: -1170, zFin: -1210 })
    ]),
    tramosBarro: Object.freeze([]),
    tramosTunel: Object.freeze([]),
    rampas: Object.freeze([
      Object.freeze({ zCentro: -260, largo: 16, alto: 1.8 }),
      Object.freeze({ zCentro: -1060, largo: 18, alto: 2.0 })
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
    peligrosEspeciales: Object.freeze([]),
    traficoVivo: Object.freeze([
      Object.freeze({ id: 'auto-titi-1', tipo: 'auto-lento', categoria: 'vehiculo', z: -180, carril: -1.8, velocidad: 6.4, sentido: -1, zMin: -540, zMax: -120 }),
      Object.freeze({ id: 'auto-titi-2', tipo: 'auto-contrario', categoria: 'vehiculo', z: -860, carril: 1.8, velocidad: 7.2, sentido: 1, zMin: -1240, zMax: -760 })
    ]),
    crucesTren: Object.freeze([])
  })
]);
