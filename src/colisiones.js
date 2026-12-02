export const COOLDOWN_INVULNERABILIDAD = 1.6;
export const UMBRAL_CAIDA_Y = 2.5;
export const FRECUENCIA_PARPADEO = 14;
export const ESCALA_HITBOX_OBB = 0.85;
export const UMBRAL_ROCE_PENETRACION = 0.22;
export const COOLDOWN_ROCE = 0.28;
export const UMBRAL_ESQUIVE_DISTANCIA = 0.65;
export const COOLDOWN_ESQUIVE = 2.4;
export const RADIO_ONDA_BOCINA_DEFECTO = 12;

const TIPOS_FAUNA = new Set(['llama', 'perro', 'fauna']);
const TIPOS_PEATON = new Set(['peaton', 'bailarin']);
const TIPOS_TRAFICO_VEHICULO = new Set(['auto-lento', 'quitanieves', 'auto-contrario']);

const MAX_PARTICULAS_IMPACTO = 48;
const EPSILON = 1e-6;
const COLOR_DEBUG_LIBRE = 0x22c55e;
const COLOR_DEBUG_IMPACTO = 0xef4444;

let instanciaActiva = null;
let contextoAudio = null;

function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

function esNumeroValido(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function resolverNumero(valor, defecto = 0) {
  return esNumeroValido(valor) ? valor : defecto;
}

export function crearCajaAABB(x, z, ancho, largo, alto = 2, yBase = 0) {
  const medioAncho = ancho / 2;
  const medioLargo = largo / 2;
  return {
    min: { x: x - medioAncho, y: yBase, z: z - medioLargo },
    max: { x: x + medioAncho, y: yBase + alto, z: z + medioLargo }
  };
}

export function crearOBB(x, y, z, ancho, alto, largo, rotacionY = 0, escala = ESCALA_HITBOX_OBB) {
  const factor = esNumeroValido(escala) && escala > 0 ? escala : ESCALA_HITBOX_OBB;
  const halfX = Math.max(0, ancho * 0.5 * factor);
  const halfY = Math.max(0, alto * 0.5 * factor);
  const halfZ = Math.max(0, largo * 0.5 * factor);
  const alturaVisualMitad = Math.max(0, alto * 0.5);
  return {
    tipo: 'obb',
    escala: factor,
    escalaAplicada: true,
    posicion: { x, y, z },
    centro: { x, y: y + alturaVisualMitad, z },
    halfExtents: { x: halfX, y: halfY, z: halfZ },
    rotacionY,
    radio: Math.hypot(halfX, halfZ)
  };
}

export function intersectan(a, b) {
  if (!a || !b || !a.min || !a.max || !b.min || !b.max) {
    return false;
  }
  return (
    a.min.x <= b.max.x &&
    a.max.x >= b.min.x &&
    a.min.y <= b.max.y &&
    a.max.y >= b.min.y &&
    a.min.z <= b.max.z &&
    a.max.z >= b.min.z
  );
}

export const intersectanCajas = intersectan;

export function normalizarOBB(volumen, margen = 0, escala = ESCALA_HITBOX_OBB) {
  if (!volumen || typeof volumen !== 'object') {
    return null;
  }

  const ajuste = resolverNumero(margen, 0);
  const yaEscalada = Boolean(volumen.escalaAplicada || volumen.ejeX);
  const factor = yaEscalada
    ? 1
    : esNumeroValido(escala) && escala > 0
      ? escala
      : ESCALA_HITBOX_OBB;

  if (volumen.halfExtents) {
    const rawHx = Math.max(0, resolverNumero(volumen.halfExtents.x, 0));
    const rawHy = Math.max(0, resolverNumero(volumen.halfExtents.y, 0));
    const rawHz = Math.max(0, resolverNumero(volumen.halfExtents.z, 0));
    const hx = Math.max(0, rawHx * factor + ajuste);
    const hy = Math.max(0, rawHy * factor + ajuste);
    const hz = Math.max(0, rawHz * factor + ajuste);
    const rotacionY = resolverNumero(volumen.rotacionY ?? volumen.yaw, 0);

    let cx;
    let cy;
    let cz;

    if (volumen.centro) {
      cx = resolverNumero(volumen.centro.x, 0);
      cy = resolverNumero(volumen.centro.y, rawHy);
      cz = resolverNumero(volumen.centro.z, 0);
    } else if (volumen.caja && volumen.caja.min && volumen.caja.max) {
      cx = (volumen.caja.min.x + volumen.caja.max.x) * 0.5;
      cy = (volumen.caja.min.y + volumen.caja.max.y) * 0.5;
      cz = (volumen.caja.min.z + volumen.caja.max.z) * 0.5;
    } else if (volumen.posicion) {
      cx = resolverNumero(volumen.posicion.x, 0);
      cy = resolverNumero(volumen.posicion.y, 0) + rawHy;
      cz = resolverNumero(volumen.posicion.z, 0);
    } else {
      cx = resolverNumero(volumen.x, 0);
      cy = resolverNumero(volumen.y, 0) + rawHy;
      cz = resolverNumero(volumen.z, 0);
    }

    return construirEstructuraOBB(cx, cy, cz, hx, hy, hz, rotacionY, yaEscalada ? resolverNumero(volumen.escala, ESCALA_HITBOX_OBB) : factor);
  }

  if (volumen.min && volumen.max) {
    const hx = Math.max(0, (volumen.max.x - volumen.min.x) * 0.5 * factor + ajuste);
    const hy = Math.max(0, (volumen.max.y - volumen.min.y) * 0.5 * factor + ajuste);
    const hz = Math.max(0, (volumen.max.z - volumen.min.z) * 0.5 * factor + ajuste);
    const cx = (volumen.min.x + volumen.max.x) * 0.5;
    const cy = (volumen.min.y + volumen.max.y) * 0.5;
    const cz = (volumen.min.z + volumen.max.z) * 0.5;
    return construirEstructuraOBB(cx, cy, cz, hx, hy, hz, 0, factor);
  }

  if (volumen.caja && volumen.caja.min && volumen.caja.max) {
    return normalizarOBB(volumen.caja, ajuste, factor);
  }

  if (esNumeroValido(volumen.radio)) {
    const r = Math.max(0, volumen.radio * factor + ajuste);
    const alto = resolverNumero(volumen.alto, 2);
    const hy = Math.max(0, alto * 0.5 * factor + ajuste);
    const cx = resolverNumero(volumen.centro?.x ?? volumen.posicion?.x ?? volumen.x, 0);
    const cz = resolverNumero(volumen.centro?.z ?? volumen.posicion?.z ?? volumen.z, 0);
    const cy = esNumeroValido(volumen.centro?.y)
      ? volumen.centro.y
      : resolverNumero(volumen.posicion?.y ?? volumen.y, 0) + alto * 0.5;
    return construirEstructuraOBB(cx, cy, cz, r, hy, r, resolverNumero(volumen.rotacionY ?? volumen.yaw, 0), factor);
  }

  return null;
}

function construirEstructuraOBB(cx, cy, cz, hx, hy, hz, rotacionY, escala = ESCALA_HITBOX_OBB) {
  const cosY = Math.cos(rotacionY);
  const sinY = Math.sin(rotacionY);
  return {
    tipo: 'obb',
    escala,
    escalaAplicada: true,
    centro: { x: cx, y: cy, z: cz },
    halfExtents: { x: hx, y: hy, z: hz },
    rotacionY,
    cosY,
    sinY,
    ejeX: { x: cosY, z: -sinY },
    ejeZ: { x: sinY, z: cosY },
    radioXZ: Math.hypot(hx, hz)
  };
}

function resolverCilindro(item, margen = 0) {
  if (!item || !esNumeroValido(item.radio)) {
    return null;
  }
  const ajuste = resolverNumero(margen, 0);
  const radio = Math.max(0, item.radio + ajuste);
  let hy;
  let cy;

  if (item.halfExtents && esNumeroValido(item.halfExtents.y)) {
    hy = Math.max(0, item.halfExtents.y + ajuste);
    cy = esNumeroValido(item.centro?.y)
      ? item.centro.y
      : item.caja && item.caja.min && item.caja.max
        ? (item.caja.min.y + item.caja.max.y) * 0.5
        : resolverNumero(item.posicion?.y ?? item.y, 0) + item.halfExtents.y;
  } else if (item.caja && item.caja.min && item.caja.max) {
    hy = Math.max(0, (item.caja.max.y - item.caja.min.y) * 0.5 + ajuste);
    cy = (item.caja.min.y + item.caja.max.y) * 0.5;
  } else {
    const alto = resolverNumero(item.alto, 2);
    hy = Math.max(0, alto * 0.5 + ajuste);
    cy = esNumeroValido(item.centro?.y)
      ? item.centro.y
      : resolverNumero(item.posicion?.y ?? item.y, 0) + alto * 0.5;
  }

  const cx = resolverNumero(item.centro?.x ?? item.posicion?.x ?? item.x, 0);
  const cz = resolverNumero(item.centro?.z ?? item.posicion?.z ?? item.z, 0);

  return {
    centro: { x: cx, y: cy, z: cz },
    radio,
    halfY: hy
  };
}

function esObstaculoCilindrico(item) {
  if (!item || !esNumeroValido(item.radio) || item.radio <= 0) {
    return false;
  }
  if (item.forma === 'cilindro' || item.forma === 'esfera') {
    return true;
  }
  if (item.tipo === 'roca' || item.tipo === 'barril') {
    return true;
  }
  return !item.halfExtents && !item.caja;
}

export function distanciaPuntoAOBB(punto, volumenOBB) {
  const obb = volumenOBB && volumenOBB.ejeX ? volumenOBB : normalizarOBB(volumenOBB, 0);
  if (!obb || !punto) {
    return Infinity;
  }
  const px = resolverNumero(punto.x, 0);
  const py = resolverNumero(punto.y, obb.centro.y);
  const pz = resolverNumero(punto.z, 0);

  const dx = px - obb.centro.x;
  const dy = py - obb.centro.y;
  const dz = pz - obb.centro.z;

  const lx = dx * obb.cosY - dz * obb.sinY;
  const lz = dx * obb.sinY + dz * obb.cosY;

  const clx = limitar(lx, -obb.halfExtents.x, obb.halfExtents.x);
  const cly = limitar(dy, -obb.halfExtents.y, obb.halfExtents.y);
  const clz = limitar(lz, -obb.halfExtents.z, obb.halfExtents.z);

  return Math.hypot(lx - clx, dy - cly, lz - clz);
}

export function intersectanOBBCilindro(volumenOBB, itemCilindro, margen = 0) {
  const obb = volumenOBB && volumenOBB.ejeX ? volumenOBB : normalizarOBB(volumenOBB, margen);
  const cilindro = itemCilindro && itemCilindro.centro && esNumeroValido(itemCilindro.halfY)
    ? itemCilindro
    : resolverCilindro(itemCilindro, 0);

  if (!obb || !cilindro) {
    return { colision: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const solapeY = obb.halfExtents.y + cilindro.halfY - Math.abs(obb.centro.y - cilindro.centro.y);
  if (solapeY < 0) {
    return { colision: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const dx = cilindro.centro.x - obb.centro.x;
  const dz = cilindro.centro.z - obb.centro.z;
  const radioTotal = obb.radioXZ + cilindro.radio;
  if (dx * dx + dz * dz > radioTotal * radioTotal + EPSILON) {
    return { colision: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const lx = dx * obb.cosY - dz * obb.sinY;
  const lz = dx * obb.sinY + dz * obb.cosY;

  const clx = limitar(lx, -obb.halfExtents.x, obb.halfExtents.x);
  const clz = limitar(lz, -obb.halfExtents.z, obb.halfExtents.z);

  const dlx = lx - clx;
  const dlz = lz - clz;
  const distSq = dlx * dlx + dlz * dlz;

  if (distSq > cilindro.radio * cilindro.radio + EPSILON) {
    return { colision: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const puntoContacto = {
    x: obb.centro.x + clx * obb.cosY + clz * obb.sinY,
    y: (obb.centro.y + cilindro.centro.y) * 0.5,
    z: obb.centro.z - clx * obb.sinY + clz * obb.cosY
  };

  let nlx = 0;
  let nlz = 1;
  let penetracion = cilindro.radio;

  if (distSq > EPSILON) {
    const dist = Math.sqrt(distSq);
    nlx = -dlx / dist;
    nlz = -dlz / dist;
    penetracion = Math.max(0, cilindro.radio - dist);
  } else {
    const penX = obb.halfExtents.x - Math.abs(lx) + cilindro.radio;
    const penZ = obb.halfExtents.z - Math.abs(lz) + cilindro.radio;
    if (penX < penZ) {
      nlx = lx >= 0 ? -1 : 1;
      nlz = 0;
      penetracion = penX;
    } else {
      nlx = 0;
      nlz = lz >= 0 ? -1 : 1;
      penetracion = penZ;
    }
  }

  const normal = {
    x: nlx * obb.cosY + nlz * obb.sinY,
    z: -nlx * obb.sinY + nlz * obb.cosY
  };

  return {
    colision: true,
    penetracion,
    normal,
    puntoContacto
  };
}

export function detallarInterseccionOBB(a, b, margen = 0, escala = ESCALA_HITBOX_OBB) {
  const obbA = a && a.ejeX ? a : normalizarOBB(a, margen, escala);
  const obbB = b && b.ejeX ? b : normalizarOBB(b, 0, escala);

  if (!obbA || !obbB) {
    return { colision: false, esRoce: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const solapeY = obbA.halfExtents.y + obbB.halfExtents.y - Math.abs(obbA.centro.y - obbB.centro.y);
  if (solapeY < 0) {
    return { colision: false, esRoce: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const dx = obbA.centro.x - obbB.centro.x;
  const dz = obbA.centro.z - obbB.centro.z;
  const radioTotal = obbA.radioXZ + obbB.radioXZ;
  if (dx * dx + dz * dz > radioTotal * radioTotal + EPSILON) {
    return { colision: false, esRoce: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const ejes = [obbA.ejeX, obbA.ejeZ, obbB.ejeX, obbB.ejeZ];
  let menorPenetracion = Infinity;
  let mejorEje = { x: 0, z: 1 };

  for (const eje of ejes) {
    const proyeccionCentro = dx * eje.x + dz * eje.z;
    const distancia = Math.abs(proyeccionCentro);

    const radioA =
      obbA.halfExtents.x * Math.abs(obbA.ejeX.x * eje.x + obbA.ejeX.z * eje.z) +
      obbA.halfExtents.z * Math.abs(obbA.ejeZ.x * eje.x + obbA.ejeZ.z * eje.z);
    const radioB =
      obbB.halfExtents.x * Math.abs(obbB.ejeX.x * eje.x + obbB.ejeX.z * eje.z) +
      obbB.halfExtents.z * Math.abs(obbB.ejeZ.x * eje.x + obbB.ejeZ.z * eje.z);

    const penetracion = radioA + radioB - distancia;
    if (penetracion < -EPSILON) {
      return { colision: false, esRoce: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
    }

    if (penetracion < menorPenetracion) {
      menorPenetracion = Math.max(0, penetracion);
      const signo = proyeccionCentro >= 0 ? 1 : -1;
      mejorEje = { x: eje.x * signo, z: eje.z * signo };
    }
  }

  const puntoContacto = {
    x: (obbA.centro.x + obbB.centro.x) * 0.5,
    y: (obbA.centro.y + obbB.centro.y) * 0.5,
    z: (obbA.centro.z + obbB.centro.z) * 0.5
  };

  const limiteRoce = Math.min(
    UMBRAL_ROCE_PENETRACION,
    Math.min(obbA.halfExtents.x, obbB.halfExtents.x, obbA.halfExtents.z, obbB.halfExtents.z) * 0.45
  );
  const esRoce = menorPenetracion > EPSILON && menorPenetracion <= limiteRoce;

  return {
    colision: true,
    esRoce,
    penetracion: menorPenetracion,
    normal: mejorEje,
    puntoContacto
  };
}

export function intersectanOBB(a, b, margen = 0, escala = ESCALA_HITBOX_OBB) {
  return detallarInterseccionOBB(a, b, margen, escala).colision;
}

export function detectarColisionObstaculo(volumenVehiculo, obstaculo, margen = 0, escala = ESCALA_HITBOX_OBB) {
  if (!volumenVehiculo || !obstaculo) {
    return { colision: false, esRoce: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  const obbVehiculo = volumenVehiculo.ejeX ? volumenVehiculo : normalizarOBB(volumenVehiculo, margen, escala);
  const obbObstaculo = obstaculo.ejeX ? obstaculo : normalizarOBB(obstaculo, 0, escala);
  if (!obbVehiculo || !obbObstaculo) {
    return { colision: false, esRoce: false, penetracion: 0, normal: { x: 0, z: 1 }, puntoContacto: null };
  }

  return detallarInterseccionOBB(obbVehiculo, obbObstaculo, 0, escala);
}

export function clasificarObstaculoColision(obstaculo) {
  if (!obstaculo || typeof obstaculo !== 'object') {
    return {
      esFaunaPeaton: false,
      esTren: false,
      esTraficoVivo: false,
      motivoMulta: null,
      multaSugerida: 0
    };
  }
  const tipo = typeof obstaculo.tipo === 'string' ? obstaculo.tipo.toLowerCase() : '';
  const categoria = typeof obstaculo.categoria === 'string' ? obstaculo.categoria.toLowerCase() : '';
  const esPeaton = categoria === 'peaton' || TIPOS_PEATON.has(tipo);
  const esFauna = categoria === 'fauna' || TIPOS_FAUNA.has(tipo);
  const esFaunaPeaton = Boolean(obstaculo.esFaunaPeaton || esPeaton || esFauna);
  const esTren = Boolean(obstaculo.esTren || tipo === 'tren' || categoria === 'tren');
  const esTraficoVivo = Boolean(obstaculo.esTraficoVivo || esFaunaPeaton || TIPOS_TRAFICO_VEHICULO.has(tipo));
  return {
    esFaunaPeaton,
    esTren,
    esTraficoVivo,
    motivoMulta: esPeaton ? 'peaton' : esFauna ? 'fauna' : null,
    multaSugerida: esFaunaPeaton ? 60 : 0
  };
}

export function evaluarOndaBocina(origen, radio = RADIO_ONDA_BOCINA_DEFECTO, entidades = []) {
  const ox = resolverNumero(origen?.x, 0);
  const oy = resolverNumero(origen?.y, 0);
  const oz = resolverNumero(origen?.z, 0);
  const radioSeguro = esNumeroValido(radio) && radio > 0 ? radio : RADIO_ONDA_BOCINA_DEFECTO;
  const lista = Array.isArray(entidades) ? entidades : [];
  const afectados = [];

  for (const item of lista) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const ix = resolverNumero(item.posicion?.x ?? item.x, NaN);
    const iz = resolverNumero(item.posicion?.z ?? item.z, NaN);
    if (!esNumeroValido(ix) || !esNumeroValido(iz)) {
      continue;
    }
    const distancia = Math.hypot(ix - ox, iz - oz);
    if (distancia > radioSeguro) {
      continue;
    }
    const tipo = typeof item.tipo === 'string' ? item.tipo.toLowerCase() : '';
    const categoria = typeof item.categoria === 'string' ? item.categoria.toLowerCase() : '';
    let reaccion = null;
    if (categoria === 'peaton' || TIPOS_PEATON.has(tipo)) {
      reaccion = 'saltando-acera';
    } else if (categoria === 'fauna' || TIPOS_FAUNA.has(tipo)) {
      reaccion = 'asustado';
    } else if (tipo === 'auto-lento') {
      reaccion = 'orillado';
    }
    if (!reaccion) {
      continue;
    }
    afectados.push({
      id: item.id ?? tipo,
      tipo,
      categoria: categoria || (reaccion === 'saltando-acera' ? 'peaton' : reaccion === 'asustado' ? 'fauna' : 'vehiculo'),
      reaccion,
      distancia: Math.round(distancia * 100) / 100
    });
  }

  return {
    origen: { x: ox, y: oy, z: oz },
    radio: radioSeguro,
    cantidad: afectados.length,
    afectados
  };
}

export function evaluarFueraDeRuta(posicion, infoTerreno = null, estaFueraDeLimites = null) {
  if (!posicion || typeof posicion !== 'object') {
    return { fuera: false, esCaida: false, motivo: null };
  }

  const y = resolverNumero(posicion.y, 0);
  const fueraPorFuncion = typeof estaFueraDeLimites === 'function' && Boolean(estaFueraDeLimites(posicion));

  if (infoTerreno && typeof infoTerreno === 'object') {
    const alturaTerreno = resolverNumero(infoTerreno.alturaY, 0);
    const caidaVertical = y < alturaTerreno - UMBRAL_CAIDA_Y || y < -UMBRAL_CAIDA_Y;
    const fueraSuperficie = infoTerreno.enCarretera === false && infoTerreno.enPuente === false;

    if (caidaVertical) {
      return { fuera: true, esCaida: true, motivo: 'caida al vacio' };
    }
    if (fueraSuperficie) {
      const esCaidaPuente = alturaTerreno <= -UMBRAL_CAIDA_Y;
      return {
        fuera: true,
        esCaida: esCaidaPuente,
        motivo: esCaidaPuente ? 'caida de puente' : 'fuera de carretera'
      };
    }
  }

  if (y < -UMBRAL_CAIDA_Y) {
    return { fuera: true, esCaida: true, motivo: 'caida al vacio' };
  }

  if (fueraPorFuncion) {
    return { fuera: true, esCaida: false, motivo: 'fuera de limites' };
  }

  return { fuera: false, esCaida: false, motivo: null };
}

export function reproducirSonidoChoque(intensidad = 1, esCaida = false) {
  if (typeof window === 'undefined') {
    return false;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return false;
  }
  try {
    if (!contextoAudio) {
      contextoAudio = new AudioCtx();
    }
    const ctx = contextoAudio;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {});
    }

    const ahora = ctx.currentTime;
    const fuerza = limitar(resolverNumero(intensidad, 1), 0.3, 1.5);

    const osc = ctx.createOscillator();
    const gananciaOsc = ctx.createGain();
    osc.type = esCaida ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(esCaida ? 320 : 155, ahora);
    osc.frequency.exponentialRampToValueAtTime(esCaida ? 55 : 36, ahora + (esCaida ? 0.34 : 0.22));
    gananciaOsc.gain.setValueAtTime(0.001, ahora);
    gananciaOsc.gain.linearRampToValueAtTime(0.22 * fuerza, ahora + 0.015);
    gananciaOsc.gain.exponentialRampToValueAtTime(0.001, ahora + (esCaida ? 0.36 : 0.24));
    osc.connect(gananciaOsc);
    gananciaOsc.connect(ctx.destination);
    osc.start(ahora);
    osc.stop(ahora + (esCaida ? 0.38 : 0.26));

    const duracionRuido = esCaida ? 0.24 : 0.26;
    const largoBuffer = Math.max(1, Math.floor(ctx.sampleRate * duracionRuido));
    const buffer = ctx.createBuffer(1, largoBuffer, ctx.sampleRate);
    const canal = buffer.getChannelData(0);
    for (let i = 0; i < largoBuffer; i++) {
      canal[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / largoBuffer, 1.6);
    }

    const fuenteRuido = ctx.createBufferSource();
    fuenteRuido.buffer = buffer;

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.setValueAtTime(esCaida ? 520 : 920, ahora);
    filtro.Q.setValueAtTime(1.1, ahora);

    const gananciaRuido = ctx.createGain();
    gananciaRuido.gain.setValueAtTime(0.18 * fuerza, ahora);
    gananciaRuido.gain.exponentialRampToValueAtTime(0.001, ahora + duracionRuido);

    fuenteRuido.connect(filtro);
    filtro.connect(gananciaRuido);
    gananciaRuido.connect(ctx.destination);
    fuenteRuido.start(ahora);
    fuenteRuido.stop(ahora + duracionRuido + 0.02);

    return true;
  } catch {
    return false;
  }
}

function crearParticulasImpactoPool() {
  const pool = [];
  for (let i = 0; i < MAX_PARTICULAS_IMPACTO; i++) {
    pool.push({
      activa: false,
      tipo: 'chispa',
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      edad: 0,
      vida: 0.5,
      tamano: 0.2,
      opacidad: 0,
      color: 0xfacc15,
      gravedad: 12
    });
  }
  return pool;
}

function emitirEstallidoInterno(pool, punto, normal, esCaida, esRoce = false) {
  const origenX = resolverNumero(punto?.x, 0);
  const origenY = resolverNumero(punto?.y, 0.9);
  const origenZ = resolverNumero(punto?.z, 0);
  const nx = resolverNumero(normal?.x, 0);
  const nz = resolverNumero(normal?.z, 1);

  const cantidadChispas = esRoce ? 8 : esCaida ? 6 : 12;
  const cantidadHumo = esRoce ? 0 : 6;
  const generadas = [];

  const tomarSlot = () => {
    let slot = pool.find(item => !item.activa);
    if (!slot) {
      slot = pool.reduce((mayor, actual) => (actual.edad > mayor.edad ? actual : mayor), pool[0]);
    }
    return slot;
  };

  for (let i = 0; i < cantidadChispas; i++) {
    const slot = tomarSlot();
    const angulo = (i / cantidadChispas) * Math.PI * 2 + (i % 3) * 0.21;
    const rapidez = 3.2 + (i % 4) * 1.15;
    slot.activa = true;
    slot.tipo = 'chispa';
    slot.x = origenX;
    slot.y = origenY + 0.15;
    slot.z = origenZ;
    slot.vx = Math.cos(angulo) * rapidez + nx * 2.4;
    slot.vy = 2.6 + (i % 3) * 1.3;
    slot.vz = Math.sin(angulo) * rapidez + nz * 2.4;
    slot.edad = 0;
    slot.vida = 0.42 + (i % 3) * 0.1;
    slot.tamano = 0.16;
    slot.opacidad = 0.95;
    slot.color = esCaida ? 0x38bdf8 : i % 2 === 0 ? 0xfacc15 : 0xf97316;
    slot.gravedad = 14.5;
    generadas.push({ ...slot });
  }

  for (let i = 0; i < cantidadHumo; i++) {
    const slot = tomarSlot();
    const angulo = (i / cantidadHumo) * Math.PI * 2 + 0.35;
    const rapidez = 1.1 + (i % 3) * 0.45;
    slot.activa = true;
    slot.tipo = 'humo';
    slot.x = origenX;
    slot.y = origenY + 0.2;
    slot.z = origenZ;
    slot.vx = Math.cos(angulo) * rapidez + nx * 0.8;
    slot.vy = 1.5 + (i % 2) * 0.6;
    slot.vz = Math.sin(angulo) * rapidez + nz * 0.8;
    slot.edad = 0;
    slot.vida = 0.65 + (i % 2) * 0.18;
    slot.tamano = 0.38;
    slot.opacidad = 0.72;
    slot.color = esCaida ? 0xe0f2fe : 0xcbd5e1;
    slot.gravedad = -1.2;
    generadas.push({ ...slot });
  }

  return generadas;
}

function resolverPuntoSeguroLibre(posicion, infoTerreno, obtenerInfoTerreno, obstaculos, volumenVehiculo) {
  const basePunto = infoTerreno && infoTerreno.puntoSeguroCercano
    ? {
        x: resolverNumero(infoTerreno.puntoSeguroCercano.x, 0),
        y: resolverNumero(infoTerreno.puntoSeguroCercano.y, 0),
        z: resolverNumero(infoTerreno.puntoSeguroCercano.z, 0),
        yaw: resolverNumero(infoTerreno.rotacionSeguraY ?? infoTerreno.puntoSeguroCercano.yaw, 0)
      }
    : null;

  if (!basePunto) {
    return null;
  }

  if (!Array.isArray(obstaculos) || obstaculos.length === 0) {
    return {
      punto: { x: basePunto.x, y: basePunto.y, z: basePunto.z, yaw: basePunto.yaw },
      rotacionY: basePunto.yaw
    };
  }

  const obbBase = normalizarOBB(volumenVehiculo, 0);
  const hx = obbBase ? obbBase.halfExtents.x + 0.35 : 1.4;
  const hy = obbBase ? obbBase.halfExtents.y : 1.05;
  const hz = obbBase ? obbBase.halfExtents.z + 0.35 : 2.35;

  const desplazamientosZ = [0, 4, 8, -4, 12, -8];
  for (const dz of desplazamientosZ) {
    let candidato = basePunto;
    if (dz !== 0 && typeof obtenerInfoTerreno === 'function') {
      const infoAlterna = obtenerInfoTerreno(basePunto.x, basePunto.z + dz);
      if (infoAlterna && infoAlterna.puntoSeguroCercano) {
        candidato = {
          x: resolverNumero(infoAlterna.puntoSeguroCercano.x, basePunto.x),
          y: resolverNumero(infoAlterna.puntoSeguroCercano.y, basePunto.y),
          z: resolverNumero(infoAlterna.puntoSeguroCercano.z, basePunto.z + dz),
          yaw: resolverNumero(infoAlterna.rotacionSeguraY ?? infoAlterna.puntoSeguroCercano.yaw, basePunto.yaw)
        };
      }
    }

    const pruebaOBB = construirEstructuraOBB(
      candidato.x,
      candidato.y + hy,
      candidato.z,
      hx,
      hy,
      hz,
      candidato.yaw
    );
    const bloqueado = obstaculos.some(item => detectarColisionObstaculo(pruebaOBB, item, 0).colision);
    if (!bloqueado) {
      return {
        punto: { x: candidato.x, y: candidato.y, z: candidato.z, yaw: candidato.yaw },
        rotacionY: candidato.yaw
      };
    }
  }

  return {
    punto: { x: basePunto.x, y: basePunto.y, z: basePunto.z, yaw: basePunto.yaw },
    rotacionY: basePunto.yaw
  };
}

export function crearColisiones(opciones = {}) {
  const vehiculo = opciones.vehiculo || null;
  const escenario = opciones.escenario || null;

  const obtenerHitboxVehiculo =
    typeof opciones.obtenerHitboxVehiculo === 'function'
      ? opciones.obtenerHitboxVehiculo
      : typeof opciones.obtenerHitbox === 'function'
        ? opciones.obtenerHitbox
        : vehiculo && typeof vehiculo.obtenerHitbox === 'function'
          ? () => vehiculo.obtenerHitbox()
          : null;

  const obtenerCajaVehiculo =
    typeof opciones.obtenerCajaVehiculo === 'function'
      ? opciones.obtenerCajaVehiculo
      : vehiculo && typeof vehiculo.obtenerCaja === 'function'
        ? () => vehiculo.obtenerCaja()
        : null;

  const obtenerObstaculos =
    typeof opciones.obtenerObstaculos === 'function'
      ? opciones.obtenerObstaculos
      : escenario && typeof escenario.obtenerObstaculos === 'function'
        ? () => escenario.obtenerObstaculos()
        : escenario && Array.isArray(escenario.obstaculos)
          ? () => escenario.obstaculos
          : () => [];

  const obtenerPosicionVehiculo =
    typeof opciones.obtenerPosicionVehiculo === 'function'
      ? opciones.obtenerPosicionVehiculo
      : typeof opciones.obtenerPosicion === 'function'
        ? opciones.obtenerPosicion
        : vehiculo && typeof vehiculo.obtenerPosicion === 'function'
          ? () => vehiculo.obtenerPosicion()
          : null;

  const obtenerInfoTerreno =
    typeof opciones.obtenerInfoTerreno === 'function'
      ? opciones.obtenerInfoTerreno
      : escenario && typeof escenario.obtenerInfoTerreno === 'function'
        ? (x, z) => escenario.obtenerInfoTerreno(x, z)
        : null;

  const estaFueraDeLimites =
    typeof opciones.estaFueraDeLimites === 'function'
      ? opciones.estaFueraDeLimites
      : escenario && typeof escenario.estaFueraDeLimites === 'function'
        ? pos => escenario.estaFueraDeLimites(pos)
        : () => false;

  const obtenerPuntoSeguroExterno =
    typeof opciones.obtenerPuntoSeguro === 'function'
      ? opciones.obtenerPuntoSeguro
      : escenario && typeof escenario.obtenerPuntoSeguroMasCercano === 'function'
        ? pos => escenario.obtenerPuntoSeguroMasCercano(pos)
        : null;

  const cooldownExplicito = esNumeroValido(opciones.cooldownSegundos);
  const cooldownBase = cooldownExplicito
    ? Math.max(0, opciones.cooldownSegundos)
    : COOLDOWN_INVULNERABILIDAD;
  const escalaOBB = esNumeroValido(opciones.escalaOBB) && opciones.escalaOBB > 0
    ? opciones.escalaOBB
    : ESCALA_HITBOX_OBB;
  const umbralRoce = esNumeroValido(opciones.umbralRoce) && opciones.umbralRoce >= 0
    ? opciones.umbralRoce
    : UMBRAL_ROCE_PENETRACION;
  const margenColision = resolverNumero(opciones.margenColision, 0);
  const avisarChoque = typeof opciones.avisarChoque === 'function' ? opciones.avisarChoque : () => {};
  const alRoce = typeof opciones.alRoce === 'function' ? opciones.alRoce : null;
  const alEsquiveCercano = typeof opciones.alEsquiveCercano === 'function' ? opciones.alEsquiveCercano : null;
  const alAtropellarFaunaPeaton =
    typeof opciones.alAtropellarFaunaPeaton === 'function' ? opciones.alAtropellarFaunaPeaton : null;
  const alChoqueTren = typeof opciones.alChoqueTren === 'function' ? opciones.alChoqueTren : null;
  const obtenerVelocidadVehiculo =
    typeof opciones.obtenerVelocidadVehiculo === 'function'
      ? opciones.obtenerVelocidadVehiculo
      : vehiculo && typeof vehiculo.obtenerVelocidad === 'function'
        ? () => vehiculo.obtenerVelocidad()
        : null;
  const alCambiarDebug = typeof opciones.alCambiarDebug === 'function' ? opciones.alCambiarDebug : null;
  const estaJugando = typeof opciones.estaJugando === 'function' ? opciones.estaJugando : () => true;
  const escenaDebug = opciones.escena || opciones.scene || null;
  const habilitarTeclaF3 = opciones.habilitarTeclaF3 !== false;
  let threeRef = opciones.THREE || null;

  const resetToSafePointCallback =
    typeof opciones.resetToSafePoint === 'function'
      ? opciones.resetToSafePoint
      : vehiculo && typeof vehiculo.resetToSafePoint === 'function'
        ? (pos, rotY) => vehiculo.resetToSafePoint(pos, rotY)
        : null;

  const volverPuntoSeguroCallback =
    typeof opciones.volverPuntoSeguro === 'function'
      ? opciones.volverPuntoSeguro
      : vehiculo && typeof vehiculo.volverPuntoSeguro === 'function'
        ? () => vehiculo.volverPuntoSeguro()
        : null;

  const activarParpadeoExterno =
    typeof opciones.activarParpadeo === 'function'
      ? opciones.activarParpadeo
      : vehiculo && typeof vehiculo.activarParpadeoInvulnerabilidad === 'function'
        ? duracion => vehiculo.activarParpadeoInvulnerabilidad(duracion)
        : null;

  const objetoVisualParpadeo =
    opciones.objetoVisual ||
    opciones.mallaVehiculo ||
    (!activarParpadeoExterno && vehiculo ? vehiculo.carroceriaGrupo || vehiculo.chassisGroup || vehiculo.grupo : null);

  const alCambiarParpadeo =
    typeof opciones.alCambiarParpadeo === 'function' ? opciones.alCambiarParpadeo : null;

  const aplicarSacudidaExterna =
    typeof opciones.aplicarSacudida === 'function'
      ? opciones.aplicarSacudida
      : vehiculo && typeof vehiculo.aplicarSacudidaImpacto === 'function'
        ? intensidad => vehiculo.aplicarSacudidaImpacto(intensidad)
        : null;

  const expulsarCajaExterna =
    typeof opciones.expulsarCaja === 'function'
      ? opciones.expulsarCaja
      : opciones.expulsarCajaAutomatica !== false && vehiculo && typeof vehiculo.expulsarCajaVisual === 'function'
        ? direccion => vehiculo.expulsarCajaVisual(direccion)
        : null;

  const emitirEfectosImpacto =
    typeof opciones.emitirEfectosImpacto === 'function'
      ? opciones.emitirEfectosImpacto
      : typeof opciones.alImpacto === 'function'
        ? opciones.alImpacto
        : null;

  const sonidoHabilitado = opciones.sonidoHabilitado !== false;
  const reproducirSonido =
    typeof opciones.reproducirSonido === 'function'
      ? opciones.reproducirSonido
      : sonidoHabilitado
        ? (intensidad, esCaida) => reproducirSonidoChoque(intensidad, esCaida)
        : null;

  const particulasImpacto = crearParticulasImpactoPool();

  let contacto = false;
  let tiempoCooldown = 0;
  let tiempoCooldownRoce = 0;
  let tiempoCooldownEsquive = 0;
  let tiempoResalteDebug = 0;
  let visibleParpadeo = true;
  let parpadeoActivoPrevio = false;
  let modoTemporal = false;
  let sacudidaActiva = 0;
  let faseSacudida = 0;
  let ultimoImpacto = null;
  let ultimoRoce = null;
  let rocesDetectados = 0;
  let debugActivo = Boolean(opciones.debugInicial);
  let obstaculoResaltadoDebug = null;
  let debugGrupo = null;
  let debugGeometria = null;
  let debugMaterialLibre = null;
  let debugMaterialImpacto = null;
  const debugLineasPool = [];

  if (typeof window !== 'undefined' && typeof document !== 'undefined' && escenaDebug && !threeRef) {
    import('three')
      .then(mod => {
        threeRef = mod;
        if (debugActivo) {
          actualizarVisorDebug();
        }
      })
      .catch(() => {});
  }

  function asegurarRecursosDebug() {
    if (!escenaDebug || !threeRef) {
      return false;
    }
    if (!debugGrupo) {
      debugGrupo = new threeRef.Group();
      debugGrupo.name = 'debug-hitboxes-obb';
      debugGrupo.visible = debugActivo;
      if (typeof escenaDebug.add === 'function') {
        escenaDebug.add(debugGrupo);
      }
      const cuboBase = new threeRef.BoxGeometry(1, 1, 1);
      debugGeometria = new threeRef.EdgesGeometry(cuboBase);
      cuboBase.dispose();
      debugMaterialLibre = new threeRef.LineBasicMaterial({
        color: COLOR_DEBUG_LIBRE,
        transparent: true,
        opacity: 0.92,
        depthTest: false
      });
      debugMaterialImpacto = new threeRef.LineBasicMaterial({
        color: COLOR_DEBUG_IMPACTO,
        transparent: true,
        opacity: 1,
        depthTest: false
      });
    }
    return true;
  }

  function obtenerHitboxesDebug() {
    const volumenVehiculo = leerVolumenVehiculo();
    const obbVehiculo = normalizarOBB(volumenVehiculo, margenColision, escalaOBB);
    const listaObstaculos = obtenerObstaculos() || [];
    const registros = [];
    let vehiculoEnAlerta = tiempoCooldown > 0 || tiempoResalteDebug > 0;

    for (let i = 0; i < listaObstaculos.length; i++) {
      const item = listaObstaculos[i];
      const obb = normalizarOBB(item, 0, escalaOBB);
      if (!obb) {
        continue;
      }
      const idItem = item.id ?? `${item.tipo || 'obstaculo'}-${i + 1}`;
      const col = obbVehiculo ? detallarInterseccionOBB(obbVehiculo, obb, 0, escalaOBB) : { colision: false, esRoce: false };
      const resaltado = col.colision || (tiempoResalteDebug > 0 && obstaculoResaltadoDebug === idItem);
      if (col.colision) {
        vehiculoEnAlerta = true;
      }
      registros.push({
        id: idItem,
        tipo: item.tipo || 'obstaculo',
        obb,
        estado: col.colision ? (col.esRoce ? 'roce' : 'colision') : resaltado ? 'colision' : 'libre',
        color: resaltado ? COLOR_DEBUG_IMPACTO : COLOR_DEBUG_LIBRE
      });
    }

    if (obbVehiculo) {
      registros.unshift({
        id: 'vehiculo',
        tipo: 'vehiculo',
        obb: obbVehiculo,
        estado: vehiculoEnAlerta ? 'colision' : 'libre',
        color: vehiculoEnAlerta ? COLOR_DEBUG_IMPACTO : COLOR_DEBUG_LIBRE
      });
    }

    return registros;
  }

  function actualizarVisorDebug() {
    if (!debugActivo) {
      if (debugGrupo) {
        debugGrupo.visible = false;
      }
      return [];
    }
    const registros = obtenerHitboxesDebug();
    if (!asegurarRecursosDebug()) {
      return registros;
    }
    debugGrupo.visible = true;
    for (let i = 0; i < registros.length; i++) {
      const reg = registros[i];
      let linea = debugLineasPool[i];
      if (!linea) {
        linea = new threeRef.LineSegments(debugGeometria, debugMaterialLibre);
        linea.renderOrder = 999;
        debugGrupo.add(linea);
        debugLineasPool.push(linea);
      }
      linea.visible = true;
      linea.material = reg.color === COLOR_DEBUG_IMPACTO ? debugMaterialImpacto : debugMaterialLibre;
      linea.position.set(reg.obb.centro.x, reg.obb.centro.y, reg.obb.centro.z);
      linea.scale.set(
        Math.max(0.05, reg.obb.halfExtents.x * 2),
        Math.max(0.05, reg.obb.halfExtents.y * 2),
        Math.max(0.05, reg.obb.halfExtents.z * 2)
      );
      linea.rotation.set(0, reg.obb.rotacionY, 0);
    }
    for (let i = registros.length; i < debugLineasPool.length; i++) {
      debugLineasPool[i].visible = false;
    }
    return registros;
  }

  function alternarDebugHitboxes(forzar) {
    debugActivo = typeof forzar === 'boolean' ? forzar : !debugActivo;
    actualizarVisorDebug();
    if (alCambiarDebug) {
      alCambiarDebug(debugActivo);
    }
    return debugActivo;
  }

  function alPresionarDebug(evento) {
    if (!evento || evento.repeat || evento.key !== 'F3') {
      return;
    }
    if (typeof evento.preventDefault === 'function') {
      evento.preventDefault();
    }
    alternarDebugHitboxes();
  }

  if (typeof window !== 'undefined' && habilitarTeclaF3 && typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', alPresionarDebug);
  }

  function leerVolumenVehiculo() {
    if (obtenerHitboxVehiculo) {
      const hitbox = obtenerHitboxVehiculo();
      if (hitbox) {
        return hitbox;
      }
    }
    if (obtenerCajaVehiculo) {
      return obtenerCajaVehiculo();
    }
    return null;
  }

  function leerPosicionVehiculo(volumen) {
    if (obtenerPosicionVehiculo) {
      const pos = obtenerPosicionVehiculo();
      if (pos) {
        return pos;
      }
    }
    if (volumen && volumen.posicion) {
      return volumen.posicion;
    }
    if (volumen && volumen.centro) {
      return {
        x: volumen.centro.x,
        y: volumen.halfExtents ? volumen.centro.y - volumen.halfExtents.y : volumen.centro.y,
        z: volumen.centro.z
      };
    }
    if (volumen && volumen.min && volumen.max) {
      return {
        x: (volumen.min.x + volumen.max.x) * 0.5,
        y: volumen.min.y,
        z: (volumen.min.z + volumen.max.z) * 0.5
      };
    }
    return null;
  }

  function leerInfoTerreno(posicion) {
    if (!obtenerInfoTerreno || !posicion) {
      return null;
    }
    return obtenerInfoTerreno(resolverNumero(posicion.x, 0), resolverNumero(posicion.z, 0)) || null;
  }

  function actualizarParpadeo() {
    const activo = tiempoCooldown > 0;
    const siguienteVisible = activo ? Math.floor(tiempoCooldown * FRECUENCIA_PARPADEO) % 2 === 0 : true;
    const cambio = siguienteVisible !== visibleParpadeo || activo !== parpadeoActivoPrevio;

    visibleParpadeo = siguienteVisible;
    parpadeoActivoPrevio = activo;

    if (objetoVisualParpadeo && typeof objetoVisualParpadeo === 'object') {
      objetoVisualParpadeo.visible = visibleParpadeo;
    }
    if (cambio && alCambiarParpadeo) {
      alCambiarParpadeo({
        activo,
        visible: visibleParpadeo,
        restante: tiempoCooldown,
        duracion: cooldownBase
      });
    }
  }

  function actualizarEfectos(dt) {
    if (!esNumeroValido(dt) || dt <= 0) {
      return;
    }
    if (sacudidaActiva > 0) {
      faseSacudida += dt * 42;
      sacudidaActiva = Math.max(0, sacudidaActiva - dt * 2.4);
    }
    for (const p of particulasImpacto) {
      if (!p.activa) {
        continue;
      }
      p.edad += dt;
      if (p.edad >= p.vida) {
        p.activa = false;
        p.opacidad = 0;
        continue;
      }
      const progreso = p.edad / p.vida;
      p.vy -= p.gravedad * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.opacidad = (1 - progreso) * (p.tipo === 'chispa' ? 0.95 : 0.7);
      p.tamano = p.tipo === 'humo' ? 0.35 + progreso * 0.85 : 0.16 * (1 - progreso * 0.5);
    }
  }

  function encontrarColisionObstaculo(volumen, listaObstaculos) {
    if (!volumen || !Array.isArray(listaObstaculos)) {
      return null;
    }
    const obbVehiculo = normalizarOBB(volumen, margenColision, escalaOBB);
    if (!obbVehiculo) {
      return null;
    }
    let roceDetectado = null;
    for (const item of listaObstaculos) {
      const obbObstaculo = normalizarOBB(item, 0, escalaOBB);
      if (!obbObstaculo) {
        continue;
      }
      const resultado = detallarInterseccionOBB(obbVehiculo, obbObstaculo, 0, escalaOBB);
      if (resultado.colision) {
        const limiteRoce = Math.min(
          umbralRoce,
          Math.min(obbVehiculo.halfExtents.x, obbObstaculo.halfExtents.x, obbVehiculo.halfExtents.z, obbObstaculo.halfExtents.z) * 0.45
        );
        const esRoce = umbralRoce > 0 && resultado.penetracion > EPSILON && resultado.penetracion <= limiteRoce;
        if (!esRoce) {
          return {
            obstaculo: item,
            detalle: { ...resultado, esRoce: false },
            esRoce: false
          };
        }
        if (!roceDetectado) {
          roceDetectado = {
            obstaculo: item,
            detalle: { ...resultado, esRoce: true },
            esRoce: true
          };
        }
      }
    }
    return roceDetectado;
  }

  function ejecutarResetSeguro(pos, rotY) {
    if (resetToSafePointCallback) {
      resetToSafePointCallback(pos, rotY);
      return true;
    }
    if (volverPuntoSeguroCallback) {
      volverPuntoSeguroCallback(pos, rotY);
      return true;
    }
    return false;
  }

  function actualizar(dt) {
    const paso = esNumeroValido(dt) && dt > 0 ? dt : 0;
    if (paso > 0) {
      modoTemporal = true;
      if (tiempoCooldown > 0) {
        tiempoCooldown = Math.max(0, tiempoCooldown - paso);
      }
      if (tiempoCooldownRoce > 0) {
        tiempoCooldownRoce = Math.max(0, tiempoCooldownRoce - paso);
      }
      if (tiempoCooldownEsquive > 0) {
        tiempoCooldownEsquive = Math.max(0, tiempoCooldownEsquive - paso);
      }
      if (tiempoResalteDebug > 0) {
        tiempoResalteDebug = Math.max(0, tiempoResalteDebug - paso);
        if (tiempoResalteDebug === 0) {
          obstaculoResaltadoDebug = null;
        }
      }
      actualizarParpadeo();
      actualizarEfectos(paso);
    }

    if (debugActivo) {
      actualizarVisorDebug();
    }

    if (!estaJugando()) {
      return false;
    }

    const volumen = leerVolumenVehiculo();
    const listaObstaculos = obtenerObstaculos() || [];
    const impactoObstaculo = encontrarColisionObstaculo(volumen, listaObstaculos);
    const posicion = leerPosicionVehiculo(volumen);
    const infoTerreno = leerInfoTerreno(posicion);
    const evaluacionRuta = evaluarFueraDeRuta(posicion, infoTerreno, estaFueraDeLimites);
    const fueraDeLimites = evaluacionRuta.fuera;

    if (!impactoObstaculo && !fueraDeLimites) {
      contacto = false;
      if (alEsquiveCercano && tiempoCooldown <= 0 && tiempoCooldownEsquive <= 0 && volumen) {
        const velocidadActual = obtenerVelocidadVehiculo ? Math.abs(resolverNumero(obtenerVelocidadVehiculo(), 0)) : 10;
        if (velocidadActual >= 7.5) {
          const obbVeh = normalizarOBB(volumen, margenColision, escalaOBB);
          if (obbVeh) {
            let mejorDistancia = Infinity;
            let obstaculoCercano = null;
            for (const item of listaObstaculos) {
              const obbObs = normalizarOBB(item, 0, escalaOBB);
              if (!obbObs) {
                continue;
              }
              const dx = obbVeh.centro.x - obbObs.centro.x;
              const dz = obbVeh.centro.z - obbObs.centro.z;
              const ejes = [obbVeh.ejeX, obbVeh.ejeZ, obbObs.ejeX, obbObs.ejeZ];
              let separacionMax = -Infinity;
              for (const eje of ejes) {
                const dist = Math.abs(dx * eje.x + dz * eje.z);
                const rA =
                  obbVeh.halfExtents.x * Math.abs(obbVeh.ejeX.x * eje.x + obbVeh.ejeX.z * eje.z) +
                  obbVeh.halfExtents.z * Math.abs(obbVeh.ejeZ.x * eje.x + obbVeh.ejeZ.z * eje.z);
                const rB =
                  obbObs.halfExtents.x * Math.abs(obbObs.ejeX.x * eje.x + obbObs.ejeX.z * eje.z) +
                  obbObs.halfExtents.z * Math.abs(obbObs.ejeZ.x * eje.x + obbObs.ejeZ.z * eje.z);
                const sep = dist - (rA + rB);
                if (sep > separacionMax) {
                  separacionMax = sep;
                }
              }
              if (separacionMax > 0.02 && separacionMax <= UMBRAL_ESQUIVE_DISTANCIA && separacionMax < mejorDistancia) {
                mejorDistancia = separacionMax;
                obstaculoCercano = item;
              }
            }
            if (obstaculoCercano) {
              tiempoCooldownEsquive = COOLDOWN_ESQUIVE;
              alEsquiveCercano({
                obstaculoId: obstaculoCercano.id ?? obstaculoCercano.tipo ?? 'obstaculo',
                obstaculo: obstaculoCercano,
                distancia: Math.round(mejorDistancia * 100) / 100,
                velocidad: velocidadActual
              });
            }
          }
        }
      }
      return false;
    }

    if (impactoObstaculo && impactoObstaculo.esRoce && !fueraDeLimites) {
      if (tiempoCooldown > 0 || tiempoCooldownRoce > 0) {
        return false;
      }
      tiempoCooldownRoce = COOLDOWN_ROCE;
      const obstaculoRoce = impactoObstaculo.obstaculo;
      const detalleRoce = impactoObstaculo.detalle;
      const normalRoce = detalleRoce.normal || { x: 0, z: 1 };
      const puntoRoce = detalleRoce.puntoContacto || {
        x: resolverNumero(posicion?.x, 0),
        y: resolverNumero(posicion?.y, 0) + 0.85,
        z: resolverNumero(posicion?.z, 0)
      };
      const intensidadRoce = 0.36;
      sacudidaActiva = Math.max(sacudidaActiva, intensidadRoce);
      obstaculoResaltadoDebug = obstaculoRoce.id ?? obstaculoRoce.tipo ?? 'roce';
      tiempoResalteDebug = 0.45;
      const particulasRoce = emitirEstallidoInterno(particulasImpacto, puntoRoce, normalRoce, false, true);
      const eventoRoce = {
        tipoImpacto: 'roce',
        esRoce: true,
        obstaculoId: obstaculoRoce.id ?? obstaculoRoce.tipo,
        obstaculo: obstaculoRoce,
        penetracion: detalleRoce.penetracion,
        normal: normalRoce,
        puntoContacto: puntoRoce,
        intensidad: intensidadRoce,
        particulas: particulasRoce
      };
      ultimoRoce = eventoRoce;
      rocesDetectados += 1;
      if (aplicarSacudidaExterna) {
        aplicarSacudidaExterna(intensidadRoce, eventoRoce);
      }
      if (vehiculo && typeof vehiculo.emitirChispasRoce === 'function') {
        vehiculo.emitirChispasRoce(puntoRoce, normalRoce);
      }
      if (emitirEfectosImpacto) {
        emitirEfectosImpacto(eventoRoce);
      }
      if (reproducirSonido) {
        reproducirSonido(intensidadRoce, false);
      }
      if (alRoce) {
        alRoce(eventoRoce);
      }
      if (debugActivo) {
        actualizarVisorDebug();
      }
      return false;
    }

    if (contacto || tiempoCooldown > 0) {
      return false;
    }

    const duracionCooldown = cooldownExplicito || modoTemporal ? cooldownBase : 0;
    contacto = true;
    tiempoCooldown = duracionCooldown;

    const obstaculo = impactoObstaculo ? impactoObstaculo.obstaculo : null;
    const detalle = impactoObstaculo ? impactoObstaculo.detalle : null;
    if (obstaculo) {
      obstaculoResaltadoDebug = obstaculo.id ?? obstaculo.tipo ?? null;
      tiempoResalteDebug = Math.max(0.6, duracionCooldown);
    }
    const normal = detalle ? detalle.normal : { x: 0, z: 1 };
    const puntoContacto = detalle && detalle.puntoContacto
      ? detalle.puntoContacto
      : posicion
        ? { x: posicion.x, y: resolverNumero(posicion.y, 0) + 0.9, z: posicion.z }
        : { x: 0, y: 0.9, z: 0 };

    const destinoSeguro =
      resolverPuntoSeguroLibre(posicion, infoTerreno, obtenerInfoTerreno, listaObstaculos, volumen) ||
      (obtenerPuntoSeguroExterno && posicion
        ? (() => {
            const p = obtenerPuntoSeguroExterno(posicion);
            return p ? { punto: p, rotacionY: resolverNumero(p.yaw, 0) } : null;
          })()
        : null);

    const puntoSeguro = destinoSeguro ? destinoSeguro.punto : null;
    const rotacionSeguraY = destinoSeguro ? destinoSeguro.rotacionY : 0;
    const clasificacion = clasificarObstaculoColision(obstaculo);
    const intensidad = clasificacion.esTren ? 1.45 : fueraDeLimites ? 1.15 : 0.95;

    sacudidaActiva = Math.max(sacudidaActiva, intensidad);
    const particulasGeneradas = emitirEstallidoInterno(
      particulasImpacto,
      puntoContacto,
      normal,
      evaluacionRuta.esCaida,
      false
    );

    const direccionExpulsion = {
      x: normal.x * (clasificacion.esTren ? 7.2 : 4.4) + (normal.x === 0 ? 2.6 : 0),
      y: clasificacion.esTren ? 8.8 : 6.5,
      z: normal.z * (clasificacion.esTren ? 7.2 : 4.4)
    };

    const eventoImpacto = {
      tipoImpacto: 'impacto',
      esRoce: false,
      obstaculoId: obstaculo ? (obstaculo.id ?? obstaculo.tipo) : 'fuera de limites',
      obstaculo,
      fueraDeLimites,
      esCaida: evaluacionRuta.esCaida,
      esFaunaPeaton: clasificacion.esFaunaPeaton,
      esTren: clasificacion.esTren,
      esTraficoVivo: clasificacion.esTraficoVivo,
      motivoMulta: clasificacion.motivoMulta,
      multaSugerida: clasificacion.multaSugerida,
      motivo: obstaculo ? (obstaculo.tipo || 'obstaculo') : evaluacionRuta.motivo || 'fuera de limites',
      penetracion: detalle ? detalle.penetracion : 0,
      normal,
      puntoContacto,
      puntoSeguro,
      rotacionSeguraY,
      cooldownSegundos: duracionCooldown,
      intensidad,
      particulas: particulasGeneradas
    };

    ultimoImpacto = eventoImpacto;

    if (aplicarSacudidaExterna) {
      aplicarSacudidaExterna(intensidad, eventoImpacto);
    }
    if (expulsarCajaExterna) {
      expulsarCajaExterna(direccionExpulsion, eventoImpacto);
    }
    if (emitirEfectosImpacto) {
      emitirEfectosImpacto(eventoImpacto);
    }
    if (reproducirSonido) {
      reproducirSonido(intensidad, evaluacionRuta.esCaida);
    }
    if (clasificacion.esFaunaPeaton && alAtropellarFaunaPeaton) {
      alAtropellarFaunaPeaton(eventoImpacto);
    }
    if (clasificacion.esTren && alChoqueTren) {
      alChoqueTren(eventoImpacto);
    }

    avisarChoque(eventoImpacto);
    ejecutarResetSeguro(puntoSeguro, rotacionSeguraY);

    if (duracionCooldown > 0 && activarParpadeoExterno) {
      activarParpadeoExterno(duracionCooldown);
    }
    actualizarParpadeo();

    const nuevoVolumen = leerVolumenVehiculo();
    const nuevaPosicion = leerPosicionVehiculo(nuevoVolumen);
    const nuevaInfoTerreno = leerInfoTerreno(nuevaPosicion);
    const sigueFuera = evaluarFueraDeRuta(nuevaPosicion, nuevaInfoTerreno, estaFueraDeLimites).fuera;
    const sigueObstaculo = Boolean(encontrarColisionObstaculo(nuevoVolumen, obtenerObstaculos() || []));
    contacto = sigueFuera || sigueObstaculo;

    if (debugActivo) {
      actualizarVisorDebug();
    }

    return true;
  }

  function aplicarSacudidaACamara(camara, dt = 0) {
    if (!camara || !camara.position || sacudidaActiva <= 0.002) {
      return;
    }
    if (esNumeroValido(dt) && dt > 0) {
      faseSacudida += dt * 42;
    }
    const amplitud = sacudidaActiva * 0.34;
    camara.position.x += Math.sin(faseSacudida * 1.13) * amplitud;
    camara.position.y += Math.cos(faseSacudida * 1.41) * amplitud * 0.65;
    camara.position.z += Math.sin(faseSacudida * 0.89) * amplitud * 0.45;
  }

  function reiniciar() {
    contacto = false;
    tiempoCooldown = 0;
    tiempoCooldownRoce = 0;
    tiempoCooldownEsquive = 0;
    tiempoResalteDebug = 0;
    obstaculoResaltadoDebug = null;
    visibleParpadeo = true;
    parpadeoActivoPrevio = false;
    sacudidaActiva = 0;
    faseSacudida = 0;
    ultimoImpacto = null;
    ultimoRoce = null;
    rocesDetectados = 0;
    for (const p of particulasImpacto) {
      p.activa = false;
      p.opacidad = 0;
    }
    if (objetoVisualParpadeo && typeof objetoVisualParpadeo === 'object') {
      objetoVisualParpadeo.visible = true;
    }
    if (alCambiarParpadeo) {
      alCambiarParpadeo({ activo: false, visible: true, restante: 0, duracion: cooldownBase });
    }
    if (debugActivo) {
      actualizarVisorDebug();
    }
  }

  function destruir() {
    reiniciar();
    if (typeof window !== 'undefined' && habilitarTeclaF3 && typeof window.removeEventListener === 'function') {
      window.removeEventListener('keydown', alPresionarDebug);
    }
    if (debugGrupo && escenaDebug && typeof escenaDebug.remove === 'function') {
      escenaDebug.remove(debugGrupo);
    }
    if (debugGeometria && typeof debugGeometria.dispose === 'function') {
      debugGeometria.dispose();
    }
    if (debugMaterialLibre && typeof debugMaterialLibre.dispose === 'function') {
      debugMaterialLibre.dispose();
    }
    if (debugMaterialImpacto && typeof debugMaterialImpacto.dispose === 'function') {
      debugMaterialImpacto.dispose();
    }
    debugGrupo = null;
    debugGeometria = null;
    debugMaterialLibre = null;
    debugMaterialImpacto = null;
    debugLineasPool.length = 0;
    if (instanciaActiva === api) {
      instanciaActiva = null;
    }
  }

  function emitirOndaBocinaInstancia(origen = null, radio = RADIO_ONDA_BOCINA_DEFECTO) {
    const posBase = origen || leerPosicionVehiculo(leerVolumenVehiculo()) || { x: 0, y: 0, z: 0 };
    if (escenario && typeof escenario.aplicarBocina === 'function') {
      return escenario.aplicarBocina(posBase, radio);
    }
    const lista = obtenerObstaculos() || [];
    return evaluarOndaBocina(posBase, radio, lista);
  }

  const api = {
    actualizar,
    actualizarColisiones: actualizar,
    reiniciar,
    hayContacto: () => contacto,
    estaInvulnerable: () => tiempoCooldown > 0,
    obtenerTiempoCooldown: () => tiempoCooldown,
    obtenerCooldownConfigurado: () => cooldownBase,
    obtenerEscalaOBB: () => escalaOBB,
    obtenerEstadoParpadeo: () => ({
      activo: tiempoCooldown > 0,
      visible: visibleParpadeo,
      restante: tiempoCooldown,
      duracion: cooldownBase
    }),
    obtenerSacudidaCamara: () => sacudidaActiva,
    obtenerParticulasImpacto: () => particulasImpacto.filter(p => p.activa).map(p => ({ ...p })),
    obtenerUltimoImpacto: () => ultimoImpacto,
    obtenerUltimoRoce: () => ultimoRoce,
    obtenerCantidadRoces: () => rocesDetectados,
    alternarDebugHitboxes,
    estaDebugHitboxesActivo: () => debugActivo,
    obtenerHitboxesDebug,
    actualizarVisorDebug,
    aplicarSacudidaACamara,
    emitirOndaBocina: emitirOndaBocinaInstancia,
    resetToSafePoint: ejecutarResetSeguro,
    volverPuntoSeguro: ejecutarResetSeguro,
    evaluarTerreno: pos => {
      const info = leerInfoTerreno(pos);
      return evaluarFueraDeRuta(pos, info, estaFueraDeLimites);
    },
    destruir
  };

  instanciaActiva = api;
  return api;
}

export function actualizarColisiones(dt = 0) {
  return instanciaActiva ? instanciaActiva.actualizar(dt) : false;
}

export function reiniciarColisiones() {
  if (instanciaActiva) {
    instanciaActiva.reiniciar();
  }
}

export function estaInvulnerable() {
  return instanciaActiva ? instanciaActiva.estaInvulnerable() : false;
}

export function obtenerEstadoParpadeo() {
  return instanciaActiva
    ? instanciaActiva.obtenerEstadoParpadeo()
    : { activo: false, visible: true, restante: 0, duracion: COOLDOWN_INVULNERABILIDAD };
}

export function obtenerParticulasImpacto() {
  return instanciaActiva ? instanciaActiva.obtenerParticulasImpacto() : [];
}

export function alternarDebugHitboxes(forzar) {
  return instanciaActiva ? instanciaActiva.alternarDebugHitboxes(forzar) : false;
}

export function estaDebugHitboxesActivo() {
  return instanciaActiva ? instanciaActiva.estaDebugHitboxesActivo() : false;
}

export function obtenerHitboxesDebug() {
  return instanciaActiva ? instanciaActiva.obtenerHitboxesDebug() : [];
}

export function emitirOndaBocina(origen = null, radio = RADIO_ONDA_BOCINA_DEFECTO) {
  return instanciaActiva
    ? instanciaActiva.emitirOndaBocina(origen, radio)
    : evaluarOndaBocina(origen || { x: 0, y: 0, z: 0 }, radio, []);
}
