import * as THREE from 'three';
import { crearCajaAABB } from './colisiones.js';
import { GoldSrcMaterialFactory } from './goldsrc.js';
import { RUTAS_ASSETS_UI, catalogoAssets } from './catalogo_assets.js';
import {
  GltfModelNormalizer,
  SkeletonRigController,
  PivotSocketRegistry,
  ESTADOS_ANIMACION_RIG,
  crearRigRepartidorProcedural
} from './animacion_rig.js';

export const TEXTURAS_GOLDSRC_ESCENARIO = Object.freeze(Object.keys(RUTAS_ASSETS_UI.texturas3D));

export const ANCHO_CARRETERA = 8;
export const LARGO_CARRETERA = 760;
export const PUENTE = { zInicio: -320, zFin: -380 };
export const ZONA_EXCLUSION_PUESTO_M = 22;
export const ZONA_EXCLUSION_ESTRUCTURA_M = 30;
export const BONO_TIEMPO_INFINITO = 18;
export const PASO_MULTIPLICADOR_INFINITO = 0.5;
export const LARGO_SEGMENTO_INFINITO = 90;
export const RADIO_BOCINA_BASE = 12;
export const CLIMAS_BIOMA = Object.freeze([
  'soleado',
  'ventoso',
  'helado',
  'nocturno',
  'lluvia',
  'dorado',
  'caverna',
  'festivo',
  'industrial',
  'volcanico'
]);

const COLOR_PENDIENTE = 0xf59e0b;
const COLOR_COMPLETADO = 0x10b981;

const DIMENSIONES_OBSTACULO = {
  roca: { radio: 1.08, ancho: 2.1, largo: 2.1, alto: 1.65 },
  barril: { radio: 0.52, ancho: 1.0, largo: 1.0, alto: 1.18 },
  tronco: { radio: 1.8, ancho: 3.6, largo: 0.96, alto: 0.96 },
  barrera: { radio: 1.6, ancho: 3.2, largo: 0.72, alto: 1.25 },
  peaton: { radio: 0.55, ancho: 0.85, largo: 0.85, alto: 1.75 },
  llama: { radio: 0.78, ancho: 1.15, largo: 1.65, alto: 1.7 },
  perro: { radio: 0.52, ancho: 0.65, largo: 1.15, alto: 0.85 },
  'auto-lento': { radio: 1.45, ancho: 2.0, largo: 4.1, alto: 1.55 },
  quitanieves: { radio: 1.75, ancho: 2.5, largo: 5.2, alto: 2.2 },
  'auto-contrario': { radio: 1.45, ancho: 2.0, largo: 4.1, alto: 1.55 },
  tren: { radio: 2.6, ancho: 18.0, largo: 3.1, alto: 3.8 },
  'barrera-ferroviaria': { radio: 2.0, ancho: 7.4, largo: 0.45, alto: 1.2 },
  vagoneta: { radio: 1.1, ancho: 1.8, largo: 1.5, alto: 1.35 },
  'bola-nieve': { radio: 1.25, ancho: 2.3, largo: 2.3, alto: 2.3 },
  'roca-volcanica': { radio: 1.15, ancho: 2.1, largo: 2.1, alto: 2.0 },
  desprendimiento: { radio: 1.1, ancho: 2.0, largo: 2.0, alto: 1.8 },
  'roca-sismo': { radio: 1.12, ancho: 2.1, largo: 2.1, alto: 1.9 },
  'barricada-paro': { radio: 1.35, ancho: 2.6, largo: 1.35, alto: 1.3 }
};

const COLORES_CONFETI = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93, 0xff924c];

function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

function crearAzar(semilla) {
  let valor = semilla >>> 0;
  return function () {
    valor = (valor * 1664525 + 1013904223) % 4294967296;
    return valor / 4294967296;
  };
}

function crearCanvas(ancho, alto) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  return canvas;
}

function configurarTextura(textura, repetirX = 1, repetirY = 1) {
  GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true, repetir: true });
  textura.repeat.set(repetirX, repetirY);
  textura.needsUpdate = true;
  return textura;
}

function resolverClavesTexturaBioma(definicion) {
  const clima = definicion && definicion.clima ? definicion.clima : 'soleado';
  const cielo = clima === 'volcanico'
    ? 'cieloVolcan'
    : definicion && definicion.estrellas
      ? 'cieloNoche'
      : 'cieloAndino';
  const terreno = clima === 'helado'
    ? 'nieve'
    : clima === 'dorado'
      ? 'arenaDunas'
      : clima === 'lluvia'
        ? 'lodoSelva'
        : clima === 'caverna'
          ? 'rocaMinaCristal'
          : clima === 'volcanico'
            ? 'rocaCanon'
            : 'terrenoPasto';
  const roca = clima === 'caverna' ? 'rocaMinaCristal' : 'rocaCanon';
  const rio = clima === 'volcanico' ? 'lavaVolcan' : 'rioAgua';
  const asfalto = (clima === 'ventoso' || clima === 'lluvia' || clima === 'dorado' || clima === 'caverna')
    ? 'trocha'
    : 'asfalto';
  const tipoPuente = definicion && definicion.puente ? definicion.puente.tipo : 'colgante';
  const puente = tipoPuente === 'metalico'
    ? 'metalVehiculo'
    : tipoPuente === 'piedra'
      ? 'piedraInca'
      : 'maderaTolva';
  return { cielo, terreno, roca, rio, asfalto, puente };
}

function vincularTexturaGoldSrc(material, clave, opciones = {}, catalogo = catalogoAssets) {
  if (!material || !clave || !RUTAS_ASSETS_UI.texturas3D[clave]) {
    return material;
  }
  material.userData = {
    ...(material.userData || {}),
    texturaGoldSrcClave: clave
  };
  if (!catalogo || typeof catalogo.cargarTexturaGoldSrc !== 'function') {
    return material;
  }
  const repetir = opciones.repetir !== false;
  const repetirX = Number(opciones.repetirX) || 1;
  const repetirY = Number(opciones.repetirY) || 1;
  const aplicar = (tex) => {
    if (!tex || !material || (material.userData && material.userData.descartado)) {
      return;
    }
    GoldSrcMaterialFactory.GoldSrcTexturePolicy(tex, { esColor: true, repetir });
    if (repetir && tex.repeat && typeof tex.repeat.set === 'function') {
      tex.repeat.set(repetirX, repetirY);
    }
    material.map = tex;
    material.flatShading = true;
    material.needsUpdate = true;
    if (typeof opciones.alCargar === 'function') {
      opciones.alCargar(tex);
    }
  };
  const cacheada = typeof catalogo.obtenerTexturaCacheada === 'function'
    ? catalogo.obtenerTexturaCacheada(clave, { repetirX, repetirY })
    : null;
  if (cacheada) {
    aplicar(cacheada);
    return material;
  }
  catalogo
    .cargarTexturaGoldSrc(clave, { repetir, repetirX, repetirY })
    .then(aplicar)
    .catch(() => {});
  return material;
}

function crearTexturaCielo(paleta, conEstrellas, registrar) {
  const canvas = crearCanvas(512, 512);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  const gradiente = ctx.createLinearGradient(0, 0, 0, 512);
  gradiente.addColorStop(0, paleta.cenit);
  gradiente.addColorStop(0.46, paleta.medio);
  gradiente.addColorStop(0.72, paleta.horizonte);
  gradiente.addColorStop(1, paleta.sueloCielo);
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, 512, 512);

  if (conEstrellas) {
    const azar = crearAzar(9121);
    for (let i = 0; i < 220; i++) {
      const x = azar() * 512;
      const y = azar() * 250;
      const r = 0.7 + azar() * 1.8;
      ctx.fillStyle = `rgba(255, 248, 220, ${0.45 + azar() * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const luna = ctx.createRadialGradient(380, 118, 6, 380, 118, 42);
    luna.addColorStop(0, 'rgba(255, 250, 224, 1)');
    luna.addColorStop(0.35, 'rgba(255, 236, 179, 0.65)');
    luna.addColorStop(1, 'rgba(255, 236, 179, 0)');
    ctx.fillStyle = luna;
    ctx.beginPath();
    ctx.arc(380, 118, 42, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const solGrad = ctx.createRadialGradient(130, 195, 10, 130, 195, 95);
    solGrad.addColorStop(0, 'rgba(255, 250, 225, 0.95)');
    solGrad.addColorStop(0.4, 'rgba(255, 222, 148, 0.45)');
    solGrad.addColorStop(1, 'rgba(255, 222, 148, 0)');
    ctx.fillStyle = solGrad;
    ctx.beginPath();
    ctx.arc(130, 195, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  const textura = new THREE.CanvasTexture(canvas);
  GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true });
  registrar(textura);
  return textura;
}

function crearTexturaAsfalto(paleta, registrar) {
  const canvas = crearCanvas(512, 512);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = paleta.base;
  ctx.fillRect(0, 0, 512, 512);

  const azar = crearAzar(301);
  for (let i = 0; i < 2400; i++) {
    const x = azar() * 512;
    const y = azar() * 512;
    const tam = 1 + azar() * 3.2;
    ctx.fillStyle = azar() > 0.5 ? paleta.granoClaro : paleta.granoOscuro;
    ctx.fillRect(x, y, tam, tam);
  }

  ctx.fillStyle = paleta.huella;
  ctx.fillRect(118, 0, 74, 512);
  ctx.fillRect(320, 0, 74, 512);

  ctx.fillStyle = paleta.borde;
  ctx.fillRect(18, 0, 16, 512);
  ctx.fillRect(478, 0, 16, 512);

  ctx.fillStyle = paleta.lineaCentral;
  for (let y = 20; y < 512; y += 128) {
    ctx.fillRect(246, y, 20, 76);
  }

  if (paleta.escarcha) {
    ctx.fillStyle = 'rgba(226, 242, 255, 0.28)';
    for (let i = 0; i < 36; i++) {
      const lado = i % 2 === 0 ? 0 : 454;
      ctx.fillRect(lado + azar() * 42, azar() * 512, 16 + azar() * 24, 18 + azar() * 36);
    }
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 1, 1);
  registrar(textura);
  return textura;
}

function crearTexturaMadera(registrar) {
  const canvas = crearCanvas(512, 512);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9c6639';
  ctx.fillRect(0, 0, 512, 512);

  const azar = crearAzar(411);
  const filas = 8;
  const altoTablon = 512 / filas;
  for (let f = 0; f < filas; f++) {
    const y = f * altoTablon;
    const tonos = ['#a86f3e', '#945e33', '#b37a47', '#8b572f'];
    ctx.fillStyle = tonos[f % tonos.length];
    ctx.fillRect(0, y + 2, 512, altoTablon - 4);

    ctx.strokeStyle = 'rgba(72, 42, 18, 0.34)';
    ctx.lineWidth = 2;
    for (let v = 0; v < 5; v++) {
      ctx.beginPath();
      const yVeta = y + 8 + v * 11 + azar() * 4;
      ctx.moveTo(0, yVeta);
      ctx.bezierCurveTo(170, yVeta + (azar() - 0.5) * 8, 340, yVeta + (azar() - 0.5) * 8, 512, yVeta);
      ctx.stroke();
    }

    ctx.fillStyle = '#4e2f16';
    ctx.fillRect(0, y, 512, 4);

    ctx.fillStyle = '#3b2d26';
    for (const nx of [26, 486]) {
      ctx.beginPath();
      ctx.arc(nx, y + altoTablon * 0.32, 4, 0, Math.PI * 2);
      ctx.arc(nx, y + altoTablon * 0.72, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 1, 6);
  registrar(textura);
  return textura;
}

function crearTexturaMetal(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#5c6b7a';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#3f4c59';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  ctx.fillStyle = '#7e90a1';
  for (let y = 16; y < 256; y += 32) {
    for (let x = 16; x < 256; x += 32) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-6, -2, 12, 4);
      ctx.restore();
    }
  }

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 14, 256);
  ctx.fillRect(242, 0, 14, 256);

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 1, 10);
  registrar(textura);
  return textura;
}

function crearTexturaPiedraPuente(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#48413a';
  ctx.fillRect(0, 0, 256, 256);

  const tonos = ['#6d6155', '#5f554b', '#7a6d5f', '#564c43'];
  const filas = 8;
  const cols = 4;
  const h = 256 / filas;
  const w = 256 / cols;
  for (let r = 0; r < filas; r++) {
    const desp = (r % 2) * (w * 0.5);
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = tonos[(r * 3 + c + 4) % tonos.length];
      ctx.fillRect(c * w + desp + 2, r * h + 2, w - 4, h - 4);
    }
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 2, 10);
  registrar(textura);
  return textura;
}

function crearTexturaRocaAndina(colores, registrar) {
  const canvas = crearCanvas(512, 512);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = colores[0];
  ctx.fillRect(0, 0, 512, 512);

  const azar = crearAzar(521);
  let y = 0;
  let indice = 0;
  while (y < 512) {
    const alto = 26 + azar() * 44;
    ctx.fillStyle = colores[indice % colores.length];
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      ctx.lineTo(x, y + (azar() - 0.5) * 14);
    }
    ctx.lineTo(512, y + alto + 12);
    ctx.lineTo(0, y + alto + 12);
    ctx.closePath();
    ctx.fill();
    y += alto;
    indice += 1;
  }

  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = azar() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(25,18,12,0.12)';
    ctx.fillRect(azar() * 512, azar() * 512, 4 + azar() * 10, 3 + azar() * 6);
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 2, 2);
  registrar(textura);
  return textura;
}

function crearTexturaTerreno(paleta, registrar) {
  const canvas = crearCanvas(512, 512);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = paleta.base;
  ctx.fillRect(0, 0, 512, 512);

  const azar = crearAzar(733);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 2 === 0 ? paleta.manchaA : paleta.manchaB;
    ctx.beginPath();
    ctx.ellipse(
      azar() * 512,
      azar() * 512,
      14 + azar() * 34,
      10 + azar() * 24,
      azar() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  for (let i = 0; i < 800; i++) {
    ctx.fillStyle = paleta.detalle;
    ctx.fillRect(azar() * 512, azar() * 512, 3 + azar() * 5, 2 + azar() * 4);
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 18, 18);
  registrar(textura);
  return textura;
}

function crearTexturaNieve(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f4f8ff';
  ctx.fillRect(0, 0, 256, 256);

  const azar = crearAzar(819);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = 'rgba(191, 219, 254, 0.32)';
    ctx.beginPath();
    ctx.ellipse(azar() * 256, azar() * 256, 12 + azar() * 24, 6 + azar() * 14, azar(), 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillRect(azar() * 256, azar() * 256, 2.5, 2.5);
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 3, 3);
  registrar(textura);
  return textura;
}

function crearTexturaHielo(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9be7ff';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 6;
  for (let i = -256; i < 512; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 150, 256);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2;
  const azar = crearAzar(991);
  for (let i = 0; i < 28; i++) {
    const x = azar() * 256;
    const y = azar() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (azar() - 0.5) * 44, y + (azar() - 0.5) * 44);
    ctx.stroke();
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 1, 5);
  registrar(textura);
  return textura;
}

function crearTexturaAguayo(registrar) {
  const canvas = crearCanvas(512, 128);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  const bandas = [
    { y: 0, h: 18, color: '#d90429' },
    { y: 18, h: 14, color: '#ffbe0b' },
    { y: 32, h: 14, color: '#00b4d8' },
    { y: 46, h: 36, color: '#8338ec' },
    { y: 82, h: 14, color: '#ff006e' },
    { y: 96, h: 14, color: '#38b000' },
    { y: 110, h: 18, color: '#d90429' }
  ];
  for (const banda of bandas) {
    ctx.fillStyle = banda.color;
    ctx.fillRect(0, banda.y, 512, banda.h);
  }

  for (let x = 16; x < 512; x += 32) {
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.moveTo(x, 50);
    ctx.lineTo(x + 12, 64);
    ctx.lineTo(x, 78);
    ctx.lineTo(x - 12, 64);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffbe0b';
    ctx.beginPath();
    ctx.moveTo(x, 56);
    ctx.lineTo(x + 6, 64);
    ctx.lineTo(x, 72);
    ctx.lineTo(x - 6, 64);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = '#fff8e7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 512; x += 16) {
    const y = x % 32 === 0 ? 21 : 29;
    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 1, 1);
  registrar(textura);
  return textura;
}

function crearTexturaBarril(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 92, 256, 72);

  ctx.fillStyle = '#1f2937';
  for (let x = -64; x < 320; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 92);
    ctx.lineTo(x + 22, 92);
    ctx.lineTo(x + 48, 164);
    ctx.lineTo(x + 26, 164);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#9a3412';
  ctx.fillRect(0, 24, 256, 14);
  ctx.fillRect(0, 218, 256, 14);

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 1, 1);
  registrar(textura);
  return textura;
}

function crearTexturaRampa(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#fde047';
  for (let y = 32; y < 256; y += 72) {
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.lineTo(222, y + 42);
    ctx.lineTo(192, y + 42);
    ctx.lineTo(128, y + 16);
    ctx.lineTo(64, y + 42);
    ctx.lineTo(34, y + 42);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 18, 256);
  ctx.fillRect(238, 0, 18, 256);

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 1, 2);
  registrar(textura);
  return textura;
}

function crearTexturaRio(paleta, registrar) {
  const canvas = crearCanvas(512, 512);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = paleta.base;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 32) {
    ctx.strokeStyle = paleta.onda;
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const oy = Math.sin((x / 512) * Math.PI * 4 + y * 0.1) * 8;
      if (x === 0) {
        ctx.moveTo(x, y + oy);
      } else {
        ctx.lineTo(x, y + oy);
      }
    }
    ctx.stroke();

    ctx.strokeStyle = paleta.espuma;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const oy = Math.sin((x / 512) * Math.PI * 4 + y * 0.1 + 1.2) * 6;
      if (x === 0) {
        ctx.moveTo(x, y + 14 + oy);
      } else {
        ctx.lineTo(x, y + 14 + oy);
      }
    }
    ctx.stroke();
  }

  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 10, 2);
  registrar(textura);
  return textura;
}

function dibujarRectanguloRedondeado(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function pintarCartelPuesto(canvas, texto, completado) {
  if (!canvas) {
    return;
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const colorFondo = completado ? 'rgba(6, 78, 59, 0.92)' : 'rgba(30, 41, 59, 0.9)';
  const colorBorde = completado ? '#34d399' : '#fbbf24';
  const colorSub = completado ? '#a7f3d0' : '#fde68a';

  dibujarRectanguloRedondeado(ctx, 14, 14, 484, 132, 26);
  ctx.fillStyle = colorFondo;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = colorBorde;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 256, 66);

  ctx.fillStyle = colorSub;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(completado ? 'ENTREGADO' : 'ZONA DE ENTREGA', 256, 114);
}

function crearCartelInteractivo(texto, registrar) {
  const canvas = crearCanvas(512, 160);
  pintarCartelPuesto(canvas, texto, false);
  const textura = canvas ? new THREE.CanvasTexture(canvas) : null;
  if (textura) {
    GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true });
    registrar(textura);
  }
  const material = new THREE.SpriteMaterial({
    map: textura || null,
    transparent: true,
    depthWrite: false
  });
  registrar(material);
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(7.4, 2.3, 1);
  return {
    sprite,
    actualizarEstado(completado) {
      if (canvas && textura) {
        pintarCartelPuesto(canvas, texto, completado);
        textura.needsUpdate = true;
      }
    }
  };
}

function calcularCentroCarreteraMapa(mapa, z) {
  const puente = mapa.puente;
  const inicioPre = -16;
  const finPre = puente.zInicio + 18;
  let base = 0;
  let envolventeTramo = 0;

  if (z < inicioPre && z > finPre) {
    const t = limitar((inicioPre - z) / (inicioPre - finPre), 0, 1);
    envolventeTramo = Math.pow(Math.sin(t * Math.PI), 2);
    base = envolventeTramo * mapa.amplitudPre * Math.sin(t * Math.PI * mapa.frecuenciaPre);
  } else {
    const inicioPost = puente.zFin - 18;
    const finPost = -LARGO_CARRETERA + 8;
    if (z < inicioPost && z > finPost) {
      const t = limitar((inicioPost - z) / (inicioPost - finPost), 0, 1);
      envolventeTramo = Math.pow(Math.sin(t * Math.PI), 2);
      base = envolventeTramo * mapa.amplitudPost * Math.sin(t * Math.PI * mapa.frecuenciaPost + mapa.fasePost);
    }
  }

  let extra = 0;
  if (envolventeTramo > 0 && Array.isArray(mapa.curvasEspecificas)) {
    for (const curva of mapa.curvasEspecificas) {
      if (z < curva.zInicio && z > curva.zFin) {
        const u = limitar((curva.zInicio - z) / (curva.zInicio - curva.zFin), 0, 1);
        const env = Math.pow(Math.sin(u * Math.PI), 2);
        const dir = curva.direccion || 1;
        const amp = curva.amplitud || 10;
        if (curva.tipo === 'horquilla') {
          extra += env * dir * amp * (0.68 + 0.32 * Math.sin(u * Math.PI));
        } else if (curva.tipo === 'ese') {
          extra += env * dir * amp * Math.sin(u * Math.PI * 2 * (curva.ciclos || 1));
        } else {
          extra += env * dir * amp;
        }
      }
    }
  }

  const amortiguadorPuente = envolventeTramo > 0 ? Math.min(1, envolventeTramo * 2.4) : 0;
  return limitar(base + extra * amortiguadorPuente, -18.5, 18.5);
}

function calcularElevacionBaseMapa(mapa, z) {
  if (!mapa || !Array.isArray(mapa.perfilElevacion) || mapa.perfilElevacion.length === 0) {
    return 0;
  }
  const puente = mapa.puente;
  if (z >= -14 || z <= -LARGO_CARRETERA + 6) {
    return 0;
  }
  if (puente && z <= puente.zInicio + 14 && z >= puente.zFin - 14) {
    return 0;
  }
  let altura = 0;
  for (const seg of mapa.perfilElevacion) {
    if (z < seg.zInicio && z > seg.zFin) {
      const u = limitar((seg.zInicio - z) / (seg.zInicio - seg.zFin), 0, 1);
      const alto = Math.max(0, Number(seg.alto) || 0);
      if (seg.perfil === 'meseta') {
        if (u < 0.3) {
          const s = u / 0.3;
          altura += alto * (0.5 - 0.5 * Math.cos(s * Math.PI));
        } else if (u <= 0.7) {
          altura += alto;
        } else {
          const s = (u - 0.7) / 0.3;
          altura += alto * (0.5 + 0.5 * Math.cos(s * Math.PI));
        }
      } else if (seg.perfil === 'doble-cresta') {
        altura += alto * (0.65 * Math.pow(Math.sin(u * Math.PI), 2) + 0.35 * Math.pow(Math.sin(u * Math.PI * 2), 2));
      } else {
        altura += alto * Math.pow(Math.sin(u * Math.PI), 2);
      }
    }
  }
  return Math.max(0, altura);
}

function obtenerPrecipicioEn(mapa, z) {
  if (!mapa || !Array.isArray(mapa.tramosPrecipicio)) {
    return null;
  }
  for (const tramo of mapa.tramosPrecipicio) {
    if (z <= tramo.zInicio && z >= tramo.zFin) {
      return tramo;
    }
  }
  return null;
}

function calcularBacheEn(mapa, x, z) {
  if (!mapa || !Array.isArray(mapa.zonasBaches) || mapa.zonasBaches.length === 0) {
    return { enBache: false, intensidadBache: 0, desplazamientoBacheY: 0, zonaId: null };
  }
  const cx = calcularCentroCarreteraMapa(mapa, z);
  if (Math.abs(x - cx) > ANCHO_CARRETERA * 0.5 + 0.65) {
    return { enBache: false, intensidadBache: 0, desplazamientoBacheY: 0, zonaId: null };
  }
  for (const zona of mapa.zonasBaches) {
    if (z <= zona.zInicio && z >= zona.zFin) {
      const frec = zona.frecuencia || 2.4;
      const baseInt = limitar(zona.intensidad || 0.75, 0.2, 1.0);
      const onda = Math.abs(Math.sin(z * frec * 0.65 + x * 1.15) * Math.cos(z * frec * 0.35 - x * 0.7));
      const intensidadBache = limitar(baseInt * (0.45 + 0.55 * onda), 0, 1);
      const desplazamientoBacheY = -0.11 * baseInt * Math.pow(onda, 1.5);
      return { enBache: true, intensidadBache, desplazamientoBacheY, zonaId: zona.id };
    }
  }
  return { enBache: false, intensidadBache: 0, desplazamientoBacheY: 0, zonaId: null };
}

function resolverFriccionAtajo(superficie) {
  if (superficie === 'hielo') {
    return 0.52;
  }
  if (superficie === 'arena') {
    return 0.72;
  }
  if (superficie === 'roca') {
    return 0.78;
  }
  if (superficie === 'piedra') {
    return 0.85;
  }
  return 0.8;
}

function calcularCentroAtajo(mapa, atajo, z) {
  const u = limitar((atajo.zInicio - z) / Math.max(1, atajo.zInicio - atajo.zFin), 0, 1);
  const cxPrincipal = calcularCentroCarreteraMapa(mapa, z);
  const desplazamiento = (atajo.lado || 1) * (atajo.desvioMax || 10.5) * Math.pow(Math.sin(u * Math.PI), 1.35);
  const xAtajo = limitar(cxPrincipal + desplazamiento, -29.5, 29.5);
  const yInicio = calcularElevacionBaseMapa(mapa, atajo.zInicio);
  const yFin = calcularElevacionBaseMapa(mapa, atajo.zFin);
  const yBase = yInicio + (yFin - yInicio) * u + Math.sin(u * Math.PI) * (atajo.elevacionExtra || 0.65);
  return { x: xAtajo, y: Math.max(0, yBase), u, ancho: atajo.ancho || 5.2 };
}

function evaluarAtajoEn(mapa, x, z) {
  if (!mapa || !Array.isArray(mapa.atajos) || mapa.atajos.length === 0) {
    return { enAtajo: false, atajo: null, centroX: 0, alturaY: 0, friccion: 0.8 };
  }
  for (const atajo of mapa.atajos) {
    if (z <= atajo.zInicio + 2 && z >= atajo.zFin - 2) {
      const pt = calcularCentroAtajo(mapa, atajo, z);
      if (Math.abs(x - pt.x) <= pt.ancho * 0.5 + 0.85) {
        return {
          enAtajo: true,
          atajo,
          centroX: pt.x,
          alturaY: pt.y,
          friccion: resolverFriccionAtajo(atajo.superficie)
        };
      }
    }
  }
  return { enAtajo: false, atajo: null, centroX: 0, alturaY: 0, friccion: 0.8 };
}

function calcularAlturaRampaMapa(mapa, x, z) {
  if (!mapa.rampas || mapa.rampas.length === 0) {
    return { altura: 0, enRampa: false };
  }
  const cx = calcularCentroCarreteraMapa(mapa, z);
  if (Math.abs(x - cx) > ANCHO_CARRETERA * 0.5 + 0.6) {
    return { altura: 0, enRampa: false };
  }
  for (const rampa of mapa.rampas) {
    const zInicio = rampa.zCentro + rampa.largo * 0.5;
    const zFin = rampa.zCentro - rampa.largo * 0.5;
    if (z <= zInicio && z >= zFin) {
      const u = limitar((zInicio - z) / rampa.largo, 0, 1);
      if (u <= 0.72) {
        const subida = u / 0.72;
        return { altura: rampa.alto * (0.5 - 0.5 * Math.cos(subida * Math.PI)), enRampa: true };
      }
      const bajada = (u - 0.72) / 0.28;
      return { altura: rampa.alto * Math.cos(bajada * Math.PI * 0.5), enRampa: true };
    }
  }
  return { altura: 0, enRampa: false };
}

function calcularAlturaSuperficieMapa(mapa, x, z) {
  const yBase = calcularElevacionBaseMapa(mapa, z);
  const rampaInfo = calcularAlturaRampaMapa(mapa, x, z);
  return { altura: yBase + rampaInfo.altura, yBase, enRampa: rampaInfo.enRampa };
}

function calcularPendienteMapa(mapa, z) {
  const zAd = z - 0.6;
  const zAt = z + 0.6;
  const cxAd = calcularCentroCarreteraMapa(mapa, zAd);
  const cxAt = calcularCentroCarreteraMapa(mapa, zAt);
  const yAd = calcularAlturaSuperficieMapa(mapa, cxAd, zAd).altura;
  const yAt = calcularAlturaSuperficieMapa(mapa, cxAt, zAt).altura;
  const ds = Math.hypot(cxAd - cxAt, 1.2);
  return limitar(Math.atan2(yAd - yAt, ds), -0.38, 0.38);
}

function calcularDistanciaIntervalosZ(aMin, aMax, bMin, bMax) {
  const loA = Math.min(aMin, aMax);
  const hiA = Math.max(aMin, aMax);
  const loB = Math.min(bMin, bMax);
  const hiB = Math.max(bMin, bMax);
  if (hiA >= loB && hiB >= loA) {
    return 0;
  }
  return Math.max(loA - hiB, loB - hiA);
}

function estaEnExclusionPuesto(definicion, z, margen = ZONA_EXCLUSION_PUESTO_M) {
  if (!definicion || !Array.isArray(definicion.puestosBase)) {
    return false;
  }
  return definicion.puestosBase.some(p => Math.abs(z - p.z) < margen);
}

function obtenerIntervalosEstructura(definicion) {
  const lista = [];
  if (definicion && definicion.puente) {
    lista.push({
      tipo: 'puente',
      id: 'puente',
      zMin: Math.min(definicion.puente.zInicio, definicion.puente.zFin),
      zMax: Math.max(definicion.puente.zInicio, definicion.puente.zFin)
    });
  }
  if (definicion && Array.isArray(definicion.tramosTunel)) {
    definicion.tramosTunel.forEach((tunel, idx) => {
      lista.push({
        tipo: 'tunel',
        id: `tunel-${idx + 1}`,
        zMin: Math.min(tunel.zInicio, tunel.zFin),
        zMax: Math.max(tunel.zInicio, tunel.zFin)
      });
    });
  }
  if (definicion && Array.isArray(definicion.crucesTren)) {
    definicion.crucesTren.forEach((cruce) => {
      lista.push({
        tipo: 'cruce-tren',
        id: cruce.id,
        zMin: cruce.z - 4,
        zMax: cruce.z + 4
      });
    });
  }
  return lista;
}

function estaEnExclusionEstructura(definicion, z, margen = 12) {
  const estructuras = obtenerIntervalosEstructura(definicion);
  return estructuras.some(e => z >= e.zMin - margen && z <= e.zMax + margen);
}

export function validarAntiClippingMapa(definicion) {
  const errores = [];
  if (!definicion) {
    return {
      valido: false,
      errores: ['Definicion de mapa ausente'],
      mapaId: null,
      margenPuestoM: ZONA_EXCLUSION_PUESTO_M,
      margenEstructuraM: ZONA_EXCLUSION_ESTRUCTURA_M
    };
  }
  const estructuras = obtenerIntervalosEstructura(definicion);
  for (let i = 0; i < estructuras.length; i += 1) {
    for (let j = i + 1; j < estructuras.length; j += 1) {
      const a = estructuras[i];
      const b = estructuras[j];
      const dist = calcularDistanciaIntervalosZ(a.zMin, a.zMax, b.zMin, b.zMax);
      if (dist < ZONA_EXCLUSION_ESTRUCTURA_M) {
        errores.push(
          `[${definicion.id}] Estructura ${a.id} y ${b.id} separadas solo ${dist.toFixed(1)}m (< ${ZONA_EXCLUSION_ESTRUCTURA_M}m)`
        );
      }
    }
  }

  for (const puesto of definicion.puestosBase || []) {
    for (const est of estructuras) {
      const dist = calcularDistanciaIntervalosZ(puesto.z, puesto.z, est.zMin, est.zMax);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(
          `[${definicion.id}] Puesto ${puesto.id} demasiado cerca de ${est.id} (${dist.toFixed(1)}m < ${ZONA_EXCLUSION_PUESTO_M}m)`
        );
      }
    }
    for (const obs of definicion.obstaculos || []) {
      const dist = Math.abs(obs.z - puesto.z);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(
          `[${definicion.id}] Obstaculo ${obs.tipo} en z=${obs.z} invade zona de exclusion de Puesto ${puesto.id} (${dist.toFixed(1)}m < ${ZONA_EXCLUSION_PUESTO_M}m)`
        );
      }
    }
    for (const bar of definicion.barrerasMoviles || []) {
      const dist = Math.abs(bar.z - puesto.z);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(`[${definicion.id}] Barrera ${bar.id} invade exclusion de Puesto ${puesto.id}`);
      }
    }
    for (const pel of definicion.peligrosEspeciales || []) {
      const dist = Math.abs(pel.z - puesto.z);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(`[${definicion.id}] Peligro ${pel.id} invade exclusion de Puesto ${puesto.id}`);
      }
    }
    for (const rampa of definicion.rampas || []) {
      const dist = calcularDistanciaIntervalosZ(puesto.z, puesto.z, rampa.zCentro - rampa.largo * 0.5, rampa.zCentro + rampa.largo * 0.5);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(`[${definicion.id}] Rampa en z=${rampa.zCentro} invade exclusion de Puesto ${puesto.id}`);
      }
    }
    for (const bache of definicion.zonasBaches || []) {
      const dist = calcularDistanciaIntervalosZ(puesto.z, puesto.z, bache.zFin, bache.zInicio);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(`[${definicion.id}] Zona de baches ${bache.id} invade exclusion de Puesto ${puesto.id}`);
      }
    }
    for (const prec of definicion.tramosPrecipicio || []) {
      const dist = calcularDistanciaIntervalosZ(puesto.z, puesto.z, prec.zFin, prec.zInicio);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(`[${definicion.id}] Precipicio ${prec.id} invade exclusion de Puesto ${puesto.id}`);
      }
    }
    for (const atajo of definicion.atajos || []) {
      const dist = calcularDistanciaIntervalosZ(puesto.z, puesto.z, atajo.zFin, atajo.zInicio);
      if (dist < ZONA_EXCLUSION_PUESTO_M) {
        errores.push(`[${definicion.id}] Atajo ${atajo.id} invade exclusion de Puesto ${puesto.id}`);
      }
    }
  }

  for (const obs of definicion.obstaculos || []) {
    for (const cruce of definicion.crucesTren || []) {
      if (Math.abs(obs.z - cruce.z) < 12) {
        errores.push(`[${definicion.id}] Obstaculo ${obs.tipo} en z=${obs.z} demasiado cerca de cruce tren ${cruce.id}`);
      }
    }
  }

  return {
    valido: errores.length === 0,
    errores,
    mapaId: definicion.id,
    margenPuestoM: ZONA_EXCLUSION_PUESTO_M,
    margenEstructuraM: ZONA_EXCLUSION_ESTRUCTURA_M,
    estructuras
  };
}

function construirPuestosDeMapa(mapa) {
  return mapa.puestosBase.map(base => {
    const cx = calcularCentroCarreteraMapa(mapa, base.z);
    const y = calcularElevacionBaseMapa(mapa, base.z);
    const x = limitar(cx + base.lado * (ANCHO_CARRETERA * 0.5 + 4.8), -26.5, 26.5);
    return {
      id: base.id,
      nombre: base.nombre,
      color: COLOR_PENDIENTE,
      lado: base.lado,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      z: base.z,
      radio: base.radio || 4.8,
      bahiaAncho: ANCHO_CARRETERA * 0.5 + 9.4,
      bahiaLargo: 30,
      zonaExclusionM: ZONA_EXCLUSION_PUESTO_M
    };
  });
}

const DEFINICIONES_MAPAS = [
  {
    id: 'valle-del-condor',
    nombre: 'Valle del Cóndor',
    subtitulo: 'Día Soleado · Feria y Llamas',
    clima: 'soleado',
    tipoClimaParticulas: 'ninguno',
    intensidadClima: 0,
    vientoBase: 0,
    temaMusical: 'quena-alegre',
    dificultad: 'Normal',
    descripcion: 'Puestos de feria coloridos, llamas cruzando, perros callejeros, puente de piedra/colgante y cielo soleado.',
    semilla: 107,
    puente: { zInicio: -320, zFin: -380, ancho: ANCHO_CARRETERA + 2.4, tipo: 'colgante' },
    amplitudPre: 3.4,
    frecuenciaPre: 2.5,
    amplitudPost: 3.8,
    frecuenciaPost: 2.5,
    fasePost: 0.35,
    curvasEspecificas: [
      { tipo: 'ese', zInicio: -55, zFin: -145, amplitud: 7.5, direccion: 1, ciclos: 1 },
      { tipo: 'horquilla', zInicio: -405, zFin: -472, amplitud: 11.0, direccion: -1 },
      { tipo: 'ese', zInicio: -555, zFin: -665, amplitud: 8.5, direccion: 1, ciclos: 1.5 }
    ],
    perfilElevacion: [
      { zInicio: -45, zFin: -155, alto: 8.5, perfil: 'colina' },
      { zInicio: -400, zFin: -475, alto: 10.0, perfil: 'meseta' },
      { zInicio: -550, zFin: -675, alto: 11.5, perfil: 'doble-cresta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-valle-1', zInicio: -410, zFin: -470, lado: 1, profundidad: 14 }
    ],
    zonasBaches: [
      { id: 'baches-valle-1', zInicio: -82, zFin: -128, intensidad: 0.72, frecuencia: 2.2 },
      { id: 'baches-valle-2', zInicio: -575, zFin: -635, intensidad: 0.8, frecuencia: 2.5 }
    ],
    atajos: [
      { id: 'atajo-valle-1', nombre: 'Trocha del Pastor', zInicio: -228, zFin: -292, lado: -1, desvioMax: 10.5, ancho: 5.2, superficie: 'trocha' },
      { id: 'atajo-valle-2', nombre: 'Sendero de la Chacra', zInicio: -555, zFin: -645, lado: 1, desvioMax: 11.0, ancho: 5.2, superficie: 'trocha' }
    ],
    velocidadViento: 1.0,
    nieblaColor: 0x9ed8f5,
    nieblaDensidad: 0.0028,
    fondoColor: 0x7bc7f0,
    cielo: {
      cenit: '#2d8be8',
      medio: '#6ec4f8',
      horizonte: '#fce3b4',
      sueloCielo: '#e8c49a'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0x9fe0ff,
      hemiTierra: 0xb67a4e,
      hemiIntensidad: 1.15,
      solColor: 0xfff0cc,
      solIntensidad: 2.15,
      solPos: [-75, 110, 55]
    },
    asfalto: {
      base: '#3e4451',
      granoClaro: 'rgba(255,255,255,0.06)',
      granoOscuro: 'rgba(15,23,42,0.14)',
      huella: 'rgba(25,30,40,0.2)',
      borde: '#f8fafc',
      lineaCentral: '#facc15',
      escarcha: false
    },
    terreno: {
      base: '#6da34d',
      manchaA: 'rgba(132, 195, 86, 0.45)',
      manchaB: 'rgba(84, 138, 60, 0.4)',
      detalle: 'rgba(222, 240, 152, 0.25)'
    },
    rocaColores: ['#8e6e58', '#a67f62', '#7a6254', '#b88f6c'],
    rio: { base: '#0ea5e9', onda: '#38bdf8', espuma: 'rgba(240, 249, 255, 0.85)', emisivo: 0x0369a1 },
    nubeColor: 0xfffdf7,
    nubeOpacidad: 0.94,
    arbolColores: [0x22c55e, 0x65a30d, 0x16a34a],
    arbolNevado: false,
    tipoVegetacion: 'andino',
    conFaroles: false,
    conFeria: true,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [],
    barrerasMoviles: [],
    crucesTren: [],
    peligrosEspeciales: [],
    traficoVivo: [
      { id: 'llama-cruce-1', tipo: 'llama', categoria: 'fauna', z: -64, modo: 'cruce', velocidad: 1.85, fase: 0.4, amplitud: 4.8 },
      { id: 'perro-callejero-1', tipo: 'perro', categoria: 'fauna', z: -136, modo: 'cruce', velocidad: 2.6, fase: 1.5, amplitud: 4.6 },
      { id: 'llama-cruce-2', tipo: 'llama', categoria: 'fauna', z: -262, modo: 'cruce', velocidad: 1.75, fase: 2.3, amplitud: 4.8 },
      { id: 'perro-callejero-2', tipo: 'perro', categoria: 'fauna', z: -454, modo: 'cruce', velocidad: 2.75, fase: 0.9, amplitud: 4.5 },
      { id: 'llama-cruce-3', tipo: 'llama', categoria: 'fauna', z: -624, modo: 'cruce', velocidad: 1.9, fase: 1.1, amplitud: 4.7 },
      { id: 'auto-lento-valle-1', tipo: 'auto-lento', categoria: 'vehiculo', z: -120, carril: 1.8, velocidad: 5.2, sentido: -1, zMin: -300, zMax: -24 },
      { id: 'auto-lento-valle-2', tipo: 'auto-lento', categoria: 'vehiculo', z: -580, carril: -1.8, velocidad: 5.5, sentido: 1, zMin: -682, zMax: -410 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: 1, z: -190, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: -1, z: -510, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: 1, z: -712, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'roca', offsetX: -2.1, z: -38 },
      { tipo: 'barril', offsetX: 2.4, z: -68 },
      { tipo: 'roca', offsetX: 1.9, z: -110 },
      { tipo: 'tronco', offsetX: -1.6, z: -148, rotacionY: 0.14 },
      { tipo: 'barril', offsetX: 2.2, z: -238 },
      { tipo: 'roca', offsetX: -2.0, z: -276 },
      { tipo: 'barril', offsetX: -1.9, z: -342 },
      { tipo: 'roca', offsetX: 1.8, z: -362 },
      { tipo: 'roca', offsetX: -2.3, z: -424 },
      { tipo: 'tronco', offsetX: 1.6, z: -456, rotacionY: -0.16 },
      { tipo: 'barril', offsetX: -2.2, z: -552 },
      { tipo: 'roca', offsetX: 2.1, z: -592 },
      { tipo: 'barril', offsetX: -2.0, z: -634 },
      { tipo: 'roca', offsetX: 1.9, z: -672 },
      { tipo: 'barril', offsetX: -1.8, z: -744 }
    ]
  },
  {
    id: 'puente-del-abismo',
    nombre: 'Puente del Abismo',
    subtitulo: 'Atardecer Ventoso · Ráfagas y Desprendimientos',
    clima: 'ventoso',
    tipoClimaParticulas: 'viento',
    intensidadClima: 1.0,
    vientoBase: 4.8,
    temaMusical: 'viento-epico',
    dificultad: 'Media',
    descripcion: 'Puente colgante extenso sobre el abismo con ráfagas de viento lateral visibles y desprendimientos anunciados.',
    semilla: 151,
    puente: { zInicio: -300, zFin: -420, ancho: ANCHO_CARRETERA + 1.4, tipo: 'colgante' },
    amplitudPre: 2.8,
    frecuenciaPre: 2.0,
    amplitudPost: 3.2,
    frecuenciaPost: 2.2,
    fasePost: 0.7,
    curvasEspecificas: [
      { tipo: 'horquilla', zInicio: -65, zFin: -145, amplitud: 12.5, direccion: -1 },
      { tipo: 'ese', zInicio: -442, zFin: -502, amplitud: 9.0, direccion: 1, ciclos: 1 },
      { tipo: 'horquilla', zInicio: -580, zFin: -670, amplitud: 13.0, direccion: 1 }
    ],
    perfilElevacion: [
      { zInicio: -50, zFin: -155, alto: 12.0, perfil: 'meseta' },
      { zInicio: -440, zFin: -505, alto: 9.5, perfil: 'colina' },
      { zInicio: -570, zFin: -680, alto: 14.0, perfil: 'meseta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-abismo-1', zInicio: -70, zFin: -140, lado: 1, profundidad: 16 },
      { id: 'precipicio-abismo-2', zInicio: -585, zFin: -665, lado: -1, profundidad: 16 }
    ],
    zonasBaches: [
      { id: 'baches-abismo-1', zInicio: -222, zFin: -268, intensidad: 0.78, frecuencia: 2.4 },
      { id: 'baches-abismo-2', zInicio: -572, zFin: -620, intensidad: 0.85, frecuencia: 2.7 }
    ],
    atajos: [
      { id: 'atajo-abismo-1', nombre: 'Cornisa del Cóndor', zInicio: -220, zFin: -275, lado: -1, desvioMax: 10.0, ancho: 5.0, superficie: 'piedra' },
      { id: 'atajo-abismo-2', nombre: 'Corte del Ventarrón', zInicio: -575, zFin: -668, lado: 1, desvioMax: 12.0, ancho: 5.0, superficie: 'roca' }
    ],
    velocidadViento: 2.65,
    nieblaColor: 0xe69f73,
    nieblaDensidad: 0.0033,
    fondoColor: 0xd97b59,
    cielo: {
      cenit: '#2d2458',
      medio: '#b85358',
      horizonte: '#ff9d52',
      sueloCielo: '#d47c4a'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0xffb380,
      hemiTierra: 0x6b4534,
      hemiIntensidad: 1.1,
      solColor: 0xff9b4c,
      solIntensidad: 2.25,
      solPos: [-120, 48, -60]
    },
    asfalto: {
      base: '#3b3f4a',
      granoClaro: 'rgba(255,214,170,0.08)',
      granoOscuro: 'rgba(15,23,42,0.18)',
      huella: 'rgba(28,32,42,0.24)',
      borde: '#fde68a',
      lineaCentral: '#f97316',
      escarcha: false
    },
    terreno: {
      base: '#8a6240',
      manchaA: 'rgba(164, 114, 72, 0.45)',
      manchaB: 'rgba(98, 64, 42, 0.45)',
      detalle: 'rgba(245, 198, 148, 0.28)'
    },
    rocaColores: ['#7c4d35', '#965d3f', '#5e3a29', '#b5744c'],
    rio: { base: '#0369a1', onda: '#38bdf8', espuma: 'rgba(254, 243, 199, 0.85)', emisivo: 0x0c4a6e },
    nubeColor: 0xffcbb0,
    nubeOpacidad: 0.88,
    arbolColores: [0x65a30d, 0x4d7c0f, 0x854d0e],
    arbolNevado: false,
    tipoVegetacion: 'andino',
    conFaroles: false,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [
      { zCentro: -245, largo: 16, alto: 1.05 },
      { zCentro: -468, largo: 16, alto: 1.15 }
    ],
    barrerasMoviles: [],
    crucesTren: [],
    peligrosEspeciales: [
      { id: 'desprendimiento-1', tipo: 'desprendimiento', z: -52, offsetX: -1.6, periodo: 5.2, fase: 0.2 },
      { id: 'desprendimiento-2', tipo: 'desprendimiento', z: -258, offsetX: 1.7, periodo: 4.8, fase: 2.1 },
      { id: 'desprendimiento-3', tipo: 'desprendimiento', z: -478, offsetX: -1.3, periodo: 5.1, fase: 1.1 },
      { id: 'desprendimiento-4', tipo: 'desprendimiento', z: -640, offsetX: -1.2, periodo: 5.5, fase: 3.4 }
    ],
    traficoVivo: [
      { id: 'auto-abismo-1', tipo: 'auto-lento', categoria: 'vehiculo', z: -345, carril: 1.6, velocidad: 4.8, sentido: -1, zMin: -412, zMax: -308 },
      { id: 'llama-abismo-1', tipo: 'llama', categoria: 'fauna', z: -232, modo: 'cruce', velocidad: 1.8, fase: 1.2, amplitud: 4.6 },
      { id: 'llama-abismo-2', tipo: 'llama', categoria: 'fauna', z: -612, modo: 'cruce', velocidad: 1.9, fase: 0.5, amplitud: 4.4 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: 1, z: -185, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: -1, z: -535, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: 1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'roca', offsetX: 2.0, z: -36 },
      { tipo: 'barril', offsetX: -1.9, z: -102 },
      { tipo: 'roca', offsetX: 1.8, z: -148 },
      { tipo: 'barril', offsetX: -1.8, z: -328 },
      { tipo: 'barril', offsetX: 1.9, z: -362 },
      { tipo: 'roca', offsetX: -1.7, z: -396 },
      { tipo: 'tronco', offsetX: 1.5, z: -454, rotacionY: 0.12 },
      { tipo: 'roca', offsetX: -2.0, z: -598 },
      { tipo: 'barril', offsetX: 1.9, z: -672 },
      { tipo: 'roca', offsetX: -1.8, z: -746 }
    ]
  },
  {
    id: 'nevado-huascaran',
    nombre: 'Nevado Huascarán',
    subtitulo: 'Crepúsculo Helado · Hielo y Quitanieves',
    clima: 'helado',
    tipoClimaParticulas: 'nieve',
    intensidadClima: 0.95,
    vientoBase: 1.6,
    temaMusical: 'crepuculo-helado',
    dificultad: 'Media',
    descripcion: 'Placas de hielo de baja fricción, camiones quitanieves en circulación, bolas de nieve rodando y rampas heladas.',
    semilla: 211,
    puente: { zInicio: -325, zFin: -385, ancho: ANCHO_CARRETERA - 0.6, tipo: 'metalico' },
    amplitudPre: 2.9,
    frecuenciaPre: 2.0,
    amplitudPost: 3.4,
    frecuenciaPost: 2.4,
    fasePost: 1.1,
    curvasEspecificas: [
      { tipo: 'ese', zInicio: -50, zFin: -155, amplitud: 9.5, direccion: 1, ciclos: 1.5 },
      { tipo: 'horquilla', zInicio: -415, zFin: -482, amplitud: 13.0, direccion: 1 },
      { tipo: 'ese', zInicio: -565, zFin: -675, amplitud: 10.5, direccion: -1, ciclos: 1.5 }
    ],
    perfilElevacion: [
      { zInicio: -45, zFin: -162, alto: 13.5, perfil: 'colina' },
      { zInicio: -410, zFin: -485, alto: 15.0, perfil: 'meseta' },
      { zInicio: -555, zFin: -680, alto: 16.0, perfil: 'doble-cresta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-nevado-1', zInicio: -420, zFin: -478, lado: -1, profundidad: 15 }
    ],
    zonasBaches: [
      { id: 'baches-nevado-1', zInicio: -102, zFin: -148, intensidad: 0.74, frecuencia: 2.3 },
      { id: 'baches-nevado-2', zInicio: -575, zFin: -628, intensidad: 0.82, frecuencia: 2.6 }
    ],
    atajos: [
      { id: 'atajo-nevado-1', nombre: 'Desvío Glaciar', zInicio: -232, zFin: -292, lado: 1, desvioMax: 11.0, ancho: 5.2, superficie: 'hielo' },
      { id: 'atajo-nevado-2', nombre: 'Paso de la Morrena', zInicio: -560, zFin: -655, lado: 1, desvioMax: 11.5, ancho: 5.0, superficie: 'piedra' }
    ],
    velocidadViento: 1.45,
    nieblaColor: 0xcfe2f5,
    nieblaDensidad: 0.0032,
    fondoColor: 0xa7c7e7,
    cielo: {
      cenit: '#3b3c7c',
      medio: '#c76c7d',
      horizonte: '#ffba6b',
      sueloCielo: '#e2edf7'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0xcfe7ff,
      hemiTierra: 0x8da6c2,
      hemiIntensidad: 1.15,
      solColor: 0xffd09c,
      solIntensidad: 2.15,
      solPos: [-110, 62, -45]
    },
    asfalto: {
      base: '#465164',
      granoClaro: 'rgba(226,242,255,0.1)',
      granoOscuro: 'rgba(15,23,42,0.16)',
      huella: 'rgba(30,41,59,0.22)',
      borde: '#e2f1ff',
      lineaCentral: '#fbbf24',
      escarcha: true
    },
    terreno: {
      base: '#e2edf7',
      manchaA: 'rgba(255, 255, 255, 0.62)',
      manchaB: 'rgba(173, 206, 238, 0.35)',
      detalle: 'rgba(255, 232, 204, 0.3)'
    },
    rocaColores: ['#64748b', '#7c8aa0', '#536275', '#94a3b8'],
    rio: { base: '#0284c7', onda: '#7dd3fc', espuma: 'rgba(248, 250, 252, 0.92)', emisivo: 0x075985 },
    nubeColor: 0xffe4c4,
    nubeOpacidad: 0.9,
    arbolColores: [0x15803d, 0x0f766e, 0x166534],
    arbolNevado: true,
    tipoVegetacion: 'andino',
    conFaroles: false,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [
      { zInicio: -42, zFin: -95 },
      { zInicio: -235, zFin: -290 },
      { zInicio: -415, zFin: -475 },
      { zInicio: -570, zFin: -665 }
    ],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [
      { zCentro: -260, largo: 16, alto: 1.15 },
      { zCentro: -600, largo: 16, alto: 1.25 }
    ],
    barrerasMoviles: [],
    crucesTren: [],
    peligrosEspeciales: [
      { id: 'bola-nieve-1', tipo: 'bola-nieve', z: -68, amplitud: 6.2, velocidad: 1.55, fase: 0.4 },
      { id: 'bola-nieve-2', tipo: 'bola-nieve', z: -274, amplitud: 6.2, velocidad: 1.65, fase: 1.3 },
      { id: 'bola-nieve-3', tipo: 'bola-nieve', z: -448, amplitud: 6.4, velocidad: 1.75, fase: 2.1 },
      { id: 'bola-nieve-4', tipo: 'bola-nieve', z: -638, amplitud: 6.4, velocidad: 1.85, fase: 0.9 }
    ],
    traficoVivo: [
      { id: 'quitanieves-1', tipo: 'quitanieves', categoria: 'vehiculo', z: -85, carril: -1.7, velocidad: 5.5, sentido: 1, zMin: -295, zMax: -24 },
      { id: 'quitanieves-2', tipo: 'quitanieves', categoria: 'vehiculo', z: -590, carril: 1.7, velocidad: 5.2, sentido: -1, zMin: -682, zMax: -410 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: -1, z: -195, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: 1, z: -515, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: -1, z: -712, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'roca', offsetX: 2.2, z: -34 },
      { tipo: 'barril', offsetX: -2.1, z: -84 },
      { tipo: 'roca', offsetX: 2.0, z: -140 },
      { tipo: 'barril', offsetX: -2.0, z: -242 },
      { tipo: 'roca', offsetX: 1.9, z: -294 },
      { tipo: 'barril', offsetX: 1.6, z: -342 },
      { tipo: 'roca', offsetX: -1.6, z: -368 },
      { tipo: 'roca', offsetX: 2.2, z: -428 },
      { tipo: 'barril', offsetX: -2.3, z: -472 },
      { tipo: 'tronco', offsetX: 1.5, z: -564, rotacionY: 0.12 },
      { tipo: 'roca', offsetX: -2.1, z: -658 },
      { tipo: 'barril', offsetX: 2.0, z: -744 }
    ]
  },
  {
    id: 'canon-de-los-faroles',
    nombre: 'Cañón de los Faroles',
    subtitulo: 'Noche Clara · Faroles y Tráfico Contrario',
    clima: 'nocturno',
    tipoClimaParticulas: 'ninguno',
    intensidadClima: 0,
    vientoBase: 0,
    temaMusical: 'tension-nocturna',
    dificultad: 'Difícil',
    descripcion: 'Iluminación cálida de faroles bajo estrellas, autos imprudentes en sentido contrario y barreras móviles.',
    semilla: 317,
    puente: { zInicio: -330, zFin: -380, ancho: ANCHO_CARRETERA + 1.2, tipo: 'piedra' },
    amplitudPre: 4.2,
    frecuenciaPre: 3.0,
    amplitudPost: 4.5,
    frecuenciaPost: 3.0,
    fasePost: 0.6,
    curvasEspecificas: [
      { tipo: 'horquilla', zInicio: -48, zFin: -112, amplitud: 13.5, direccion: 1 },
      { tipo: 'horquilla', zInicio: -115, zFin: -165, amplitud: 12.5, direccion: -1 },
      { tipo: 'ese', zInicio: -410, zFin: -488, amplitud: 11.5, direccion: 1, ciclos: 2 },
      { tipo: 'horquilla', zInicio: -565, zFin: -668, amplitud: 14.0, direccion: -1 }
    ],
    perfilElevacion: [
      { zInicio: -42, zFin: -162, alto: 11.0, perfil: 'doble-cresta' },
      { zInicio: -410, zFin: -490, alto: 12.5, perfil: 'colina' },
      { zInicio: -560, zFin: -680, alto: 13.5, perfil: 'meseta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-canon-1', zInicio: -60, zFin: -145, lado: -1, profundidad: 15 },
      { id: 'precipicio-canon-2', zInicio: -575, zFin: -665, lado: 1, profundidad: 15 }
    ],
    zonasBaches: [
      { id: 'baches-canon-1', zInicio: -232, zFin: -282, intensidad: 0.8, frecuencia: 2.6 },
      { id: 'baches-canon-2', zInicio: -425, zFin: -472, intensidad: 0.85, frecuencia: 2.8 }
    ],
    atajos: [
      { id: 'atajo-canon-1', nombre: 'Callejón de los Faroles', zInicio: -228, zFin: -298, lado: -1, desvioMax: 11.5, ancho: 5.0, superficie: 'piedra' }
    ],
    velocidadViento: 0.85,
    nieblaColor: 0x1b2440,
    nieblaDensidad: 0.0038,
    fondoColor: 0x111930,
    cielo: {
      cenit: '#070b1a',
      medio: '#131d3b',
      horizonte: '#2c355c',
      sueloCielo: '#1c2033'
    },
    estrellas: true,
    luces: {
      hemiCielo: 0x627cc2,
      hemiTierra: 0x5c3c28,
      hemiIntensidad: 0.9,
      solColor: 0xbdd5ff,
      solIntensidad: 1.15,
      solPos: [65, 95, -50]
    },
    asfalto: {
      base: '#2b3140',
      granoClaro: 'rgba(255,235,190,0.06)',
      granoOscuro: 'rgba(7,10,18,0.2)',
      huella: 'rgba(15,20,32,0.25)',
      borde: '#fde68a',
      lineaCentral: '#f59e0b',
      escarcha: false
    },
    terreno: {
      base: '#5a4334',
      manchaA: 'rgba(120, 82, 58, 0.45)',
      manchaB: 'rgba(66, 46, 36, 0.45)',
      detalle: 'rgba(176, 126, 86, 0.25)'
    },
    rocaColores: ['#7c4a32', '#945a3d', '#5c3828', '#a86b47'],
    rio: { base: '#1d4ed8', onda: '#60a5fa', espuma: 'rgba(191, 219, 254, 0.72)', emisivo: 0x1e3a8a },
    nubeColor: 0x4b5c8a,
    nubeOpacidad: 0.62,
    arbolColores: [0x15803d, 0x3f6212, 0x166534],
    arbolNevado: false,
    tipoVegetacion: 'andino',
    conFaroles: true,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [],
    barrerasMoviles: [
      { id: 'barrera #1', z: -76, amplitud: 2.1, velocidad: 1.55, fase: 0 },
      { id: 'barrera #2', z: -258, amplitud: 2.15, velocidad: 1.8, fase: 1.7 },
      { id: 'barrera #3', z: -455, amplitud: 2.15, velocidad: 1.95, fase: 2.4 },
      { id: 'barrera #4', z: -622, amplitud: 2.1, velocidad: 2.05, fase: 3.1 }
    ],
    crucesTren: [],
    peligrosEspeciales: [],
    traficoVivo: [
      { id: 'auto-contrario-1', tipo: 'auto-contrario', categoria: 'vehiculo', z: -135, carril: -1.8, velocidad: 9.8, sentido: 1, zMin: -302, zMax: -24 },
      { id: 'auto-contrario-2', tipo: 'auto-contrario', categoria: 'vehiculo', z: -596, carril: 1.8, velocidad: 10.2, sentido: 1, zMin: -684, zMax: -412 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: 1, z: -195, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: -1, z: -520, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: 1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'barril', offsetX: -2.2, z: -36 },
      { tipo: 'roca', offsetX: 2.0, z: -102 },
      { tipo: 'tronco', offsetX: -1.5, z: -152, rotacionY: -0.15 },
      { tipo: 'barril', offsetX: 2.1, z: -236 },
      { tipo: 'roca', offsetX: -2.0, z: -292 },
      { tipo: 'roca', offsetX: -1.8, z: -346 },
      { tipo: 'barril', offsetX: 1.9, z: -368 },
      { tipo: 'roca', offsetX: 2.2, z: -420 },
      { tipo: 'barril', offsetX: -2.1, z: -482 },
      { tipo: 'roca', offsetX: 1.9, z: -576 },
      { tipo: 'barril', offsetX: -2.0, z: -662 },
      { tipo: 'tronco', offsetX: -1.5, z: -746, rotacionY: 0.1 }
    ]
  },
  {
    id: 'ceja-de-selva',
    nombre: 'Ceja de Selva',
    subtitulo: 'Lluvia Tropical · Aquaplaning y Lodo',
    clima: 'lluvia',
    tipoClimaParticulas: 'lluvia',
    intensidadClima: 1.0,
    vientoBase: 1.1,
    temaMusical: 'selva-percusion',
    dificultad: 'Media',
    descripcion: 'Lluvia 3D constante, charcos con aquaplaning, lodo en bordes, vegetación tropical densa y fauna cruzando la vía.',
    semilla: 409,
    puente: { zInicio: -325, zFin: -375, ancho: ANCHO_CARRETERA + 1.8, tipo: 'colgante' },
    amplitudPre: 2.8,
    frecuenciaPre: 2.2,
    amplitudPost: 3.6,
    frecuenciaPost: 2.4,
    fasePost: 0.5,
    curvasEspecificas: [
      { tipo: 'ese', zInicio: -72, zFin: -162, amplitud: 10.5, direccion: -1, ciclos: 1.5 },
      { tipo: 'horquilla', zInicio: -408, zFin: -480, amplitud: 12.0, direccion: 1 },
      { tipo: 'ese', zInicio: -560, zFin: -672, amplitud: 11.0, direccion: -1, ciclos: 2 }
    ],
    perfilElevacion: [
      { zInicio: -72, zFin: -162, alto: 9.5, perfil: 'colina' },
      { zInicio: -408, zFin: -482, alto: 11.0, perfil: 'meseta' },
      { zInicio: -555, zFin: -678, alto: 12.0, perfil: 'doble-cresta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-selva-1', zInicio: -415, zFin: -475, lado: -1, profundidad: 14 }
    ],
    zonasBaches: [
      { id: 'baches-selva-1', zInicio: -95, zFin: -145, intensidad: 0.88, frecuencia: 2.8 },
      { id: 'baches-selva-2', zInicio: -232, zFin: -282, intensidad: 0.9, frecuencia: 3.0 },
      { id: 'baches-selva-3', zInicio: -578, zFin: -642, intensidad: 0.92, frecuencia: 2.9 }
    ],
    atajos: [
      { id: 'atajo-selva-1', nombre: 'Trocha del Helecho', zInicio: -228, zFin: -294, lado: -1, desvioMax: 11.0, ancho: 5.2, superficie: 'trocha' },
      { id: 'atajo-selva-2', nombre: 'Vado de la Quebrada', zInicio: -555, zFin: -655, lado: 1, desvioMax: 11.5, ancho: 5.2, superficie: 'trocha' }
    ],
    velocidadViento: 1.35,
    nieblaColor: 0x3b635a,
    nieblaDensidad: 0.0044,
    fondoColor: 0x2f534c,
    cielo: {
      cenit: '#1d3b38',
      medio: '#325d57',
      horizonte: '#5b8275',
      sueloCielo: '#2c4c40'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0x86c5b8,
      hemiTierra: 0x3f4e2a,
      hemiIntensidad: 1.05,
      solColor: 0xd9f2e6,
      solIntensidad: 1.45,
      solPos: [-50, 95, 30]
    },
    asfalto: {
      base: '#2b3338',
      granoClaro: 'rgba(186,230,253,0.1)',
      granoOscuro: 'rgba(10,18,22,0.22)',
      huella: 'rgba(15,28,34,0.32)',
      borde: '#a7f3d0',
      lineaCentral: '#fde047',
      escarcha: false
    },
    terreno: {
      base: '#2d5a27',
      manchaA: 'rgba(34, 139, 34, 0.52)',
      manchaB: 'rgba(85, 62, 36, 0.48)',
      detalle: 'rgba(110, 231, 183, 0.2)'
    },
    rocaColores: ['#4b5842', '#5b664f', '#3d4838', '#687059'],
    rio: { base: '#0f766e', onda: '#2dd4bf', espuma: 'rgba(204, 251, 241, 0.85)', emisivo: 0x115e59 },
    nubeColor: 0x64748b,
    nubeOpacidad: 0.92,
    arbolColores: [0x15803d, 0x166534, 0x047857, 0x4d7c0f],
    arbolNevado: false,
    tipoVegetacion: 'tropical',
    conFaroles: false,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [
      { zInicio: -32, zFin: -64 },
      { zInicio: -240, zFin: -280 },
      { zInicio: -420, zFin: -468 },
      { zInicio: -585, zFin: -638 }
    ],
    tramosBarro: [
      { zInicio: -22, zFin: -315 },
      { zInicio: -385, zFin: -740 }
    ],
    tramosTunel: [],
    rampas: [],
    barrerasMoviles: [],
    crucesTren: [],
    peligrosEspeciales: [],
    traficoVivo: [
      { id: 'fauna-selva-1', tipo: 'llama', categoria: 'fauna', z: -84, modo: 'cruce', velocidad: 2.1, fase: 0.2, amplitud: 4.9 },
      { id: 'perro-selva-1', tipo: 'perro', categoria: 'fauna', z: -260, modo: 'cruce', velocidad: 2.8, fase: 1.9, amplitud: 4.7 },
      { id: 'fauna-selva-2', tipo: 'llama', categoria: 'fauna', z: -454, modo: 'cruce', velocidad: 2.0, fase: 1.1, amplitud: 4.8 },
      { id: 'perro-selva-2', tipo: 'perro', categoria: 'fauna', z: -618, modo: 'cruce', velocidad: 2.6, fase: 0.7, amplitud: 4.6 },
      { id: 'auto-selva-1', tipo: 'auto-lento', categoria: 'vehiculo', z: -570, carril: 1.8, velocidad: 4.9, sentido: -1, zMin: -682, zMax: -412 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: 1, z: -195, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: -1, z: -515, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: 1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'tronco', offsetX: -1.7, z: -78, rotacionY: 0.16 },
      { tipo: 'roca', offsetX: 2.2, z: -124 },
      { tipo: 'barril', offsetX: -2.0, z: -242 },
      { tipo: 'roca', offsetX: 2.0, z: -292 },
      { tipo: 'tronco', offsetX: 1.6, z: -348, rotacionY: -0.14 },
      { tipo: 'roca', offsetX: -2.1, z: -424 },
      { tipo: 'tronco', offsetX: 1.7, z: -472, rotacionY: 0.12 },
      { tipo: 'barril', offsetX: -2.0, z: -572 },
      { tipo: 'roca', offsetX: 2.1, z: -626 },
      { tipo: 'tronco', offsetX: -1.7, z: -672, rotacionY: -0.12 },
      { tipo: 'roca', offsetX: 1.9, z: -746 }
    ]
  },
  {
    id: 'dunas-costeras',
    nombre: 'Dunas Costeras',
    subtitulo: 'Mediodía Dorado · Arena, Palmeras y Rampas',
    clima: 'dorado',
    tipoClimaParticulas: 'polvo',
    intensidadClima: 0.85,
    vientoBase: 2.6,
    temaMusical: 'costa-sol',
    dificultad: 'Normal',
    descripcion: 'Curvas peraltadas sobre arena dorada, palmeras costeras, viento con polvo dorado y rampas naturales de salto.',
    semilla: 523,
    puente: { zInicio: -325, zFin: -375, ancho: ANCHO_CARRETERA + 2.2, tipo: 'piedra' },
    amplitudPre: 3.8,
    frecuenciaPre: 2.2,
    amplitudPost: 4.1,
    frecuenciaPost: 2.4,
    fasePost: 0.9,
    curvasEspecificas: [
      { tipo: 'peraltada', zInicio: -45, zFin: -158, amplitud: 13.0, direccion: 1 },
      { tipo: 'ese', zInicio: -230, zFin: -298, amplitud: 9.5, direccion: -1, ciclos: 1 },
      { tipo: 'peraltada', zInicio: -405, zFin: -482, amplitud: 14.0, direccion: -1 },
      { tipo: 'horquilla', zInicio: -558, zFin: -670, amplitud: 12.5, direccion: 1 }
    ],
    perfilElevacion: [
      { zInicio: -45, zFin: -162, alto: 10.5, perfil: 'doble-cresta' },
      { zInicio: -405, zFin: -485, alto: 11.5, perfil: 'colina' },
      { zInicio: -555, zFin: -680, alto: 13.0, perfil: 'doble-cresta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-dunas-1', zInicio: -568, zFin: -658, lado: -1, profundidad: 14 }
    ],
    zonasBaches: [
      { id: 'baches-dunas-1', zInicio: -85, zFin: -138, intensidad: 0.72, frecuencia: 2.5 },
      { id: 'baches-dunas-2', zInicio: -425, zFin: -472, intensidad: 0.78, frecuencia: 2.7 }
    ],
    atajos: [
      { id: 'atajo-dunas-1', nombre: 'Cresta de la Duna', zInicio: -228, zFin: -295, lado: 1, desvioMax: 12.0, ancho: 5.6, superficie: 'arena' },
      { id: 'atajo-dunas-2', nombre: 'Atajo del Oasis', zInicio: -555, zFin: -650, lado: 1, desvioMax: 12.0, ancho: 5.6, superficie: 'arena' }
    ],
    velocidadViento: 1.85,
    nieblaColor: 0xf9db9c,
    nieblaDensidad: 0.0026,
    fondoColor: 0xf4c46e,
    cielo: {
      cenit: '#0284c7',
      medio: '#38bdf8',
      horizonte: '#fde68a',
      sueloCielo: '#eab308'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0xfff3c4,
      hemiTierra: 0xd97706,
      hemiIntensidad: 1.25,
      solColor: 0xfffbeb,
      solIntensidad: 2.45,
      solPos: [30, 128, 40]
    },
    asfalto: {
      base: '#7a6345',
      granoClaro: 'rgba(254,240,138,0.16)',
      granoOscuro: 'rgba(120,53,15,0.16)',
      huella: 'rgba(92,64,34,0.22)',
      borde: '#fef3c7',
      lineaCentral: '#f59e0b',
      escarcha: false
    },
    terreno: {
      base: '#e3b96c',
      manchaA: 'rgba(248, 214, 134, 0.58)',
      manchaB: 'rgba(196, 144, 72, 0.42)',
      detalle: 'rgba(255, 248, 214, 0.35)'
    },
    rocaColores: ['#c28f52', '#d4a366', '#a8763e', '#e0b77c'],
    rio: { base: '#0284c7', onda: '#22d3ee', espuma: 'rgba(255, 255, 255, 0.92)', emisivo: 0x0369a1 },
    nubeColor: 0xfffbeb,
    nubeOpacidad: 0.85,
    arbolColores: [0x22c55e, 0x16a34a, 0x65a30d],
    arbolNevado: false,
    tipoVegetacion: 'palmera',
    conFaroles: false,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [
      { zCentro: -102, largo: 16, alto: 1.25 },
      { zCentro: -262, largo: 16, alto: 1.35 },
      { zCentro: -450, largo: 16, alto: 1.3 },
      { zCentro: -620, largo: 16, alto: 1.25 }
    ],
    barrerasMoviles: [],
    crucesTren: [],
    peligrosEspeciales: [],
    traficoVivo: [
      { id: 'auto-dunas-1', tipo: 'auto-lento', categoria: 'vehiculo', z: -130, carril: 1.8, velocidad: 6.2, sentido: -1, zMin: -298, zMax: -24 },
      { id: 'perro-dunas-1', tipo: 'perro', categoria: 'fauna', z: -432, modo: 'cruce', velocidad: 2.5, fase: 0.7, amplitud: 4.6 },
      { id: 'auto-dunas-2', tipo: 'auto-lento', categoria: 'vehiculo', z: -580, carril: -1.8, velocidad: 6.0, sentido: 1, zMin: -680, zMax: -412 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: -1, z: -195, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: 1, z: -515, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: -1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'barril', offsetX: 2.1, z: -38 },
      { tipo: 'roca', offsetX: -2.0, z: -144 },
      { tipo: 'barril', offsetX: 2.0, z: -236 },
      { tipo: 'barril', offsetX: 1.8, z: -348 },
      { tipo: 'roca', offsetX: -2.1, z: -422 },
      { tipo: 'barril', offsetX: 2.2, z: -478 },
      { tipo: 'roca', offsetX: -1.9, z: -574 },
      { tipo: 'barril', offsetX: 2.0, z: -662 },
      { tipo: 'roca', offsetX: -1.8, z: -746 }
    ]
  },
  {
    id: 'mina-subterranea',
    nombre: 'Mina Subterránea',
    subtitulo: 'Caverna con Antorchas · Cristales y Vagonetas',
    clima: 'caverna',
    tipoClimaParticulas: 'polvo',
    intensidadClima: 0.45,
    vientoBase: 0,
    temaMusical: 'eco-caverna',
    dificultad: 'Difícil',
    descripcion: 'Tramos techados con vigas de madera, antorchas cálidas, cristales brillantes y vagonetas cruzando sobre rieles.',
    semilla: 619,
    puente: { zInicio: -330, zFin: -374, ancho: ANCHO_CARRETERA + 0.8, tipo: 'metalico' },
    amplitudPre: 2.7,
    frecuenciaPre: 2.2,
    amplitudPost: 3.0,
    frecuenciaPost: 2.2,
    fasePost: 0.4,
    curvasEspecificas: [
      { tipo: 'ese', zInicio: -52, zFin: -130, amplitud: 7.5, direccion: 1, ciclos: 1 },
      { tipo: 'horquilla', zInicio: -400, zFin: -462, amplitud: 11.0, direccion: -1 },
      { tipo: 'ese', zInicio: -545, zFin: -658, amplitud: 8.5, direccion: 1, ciclos: 1.5 }
    ],
    perfilElevacion: [
      { zInicio: -136, zFin: -188, alto: 9.0, perfil: 'colina' },
      { zInicio: -394, zFin: -462, alto: 11.5, perfil: 'meseta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-mina-1', zInicio: -404, zFin: -458, lado: 1, profundidad: 15 }
    ],
    zonasBaches: [
      { id: 'baches-mina-1', zInicio: -68, zFin: -115, intensidad: 0.82, frecuencia: 2.6 },
      { id: 'baches-mina-2', zInicio: -555, zFin: -625, intensidad: 0.88, frecuencia: 2.9 }
    ],
    atajos: [
      { id: 'atajo-mina-1', nombre: 'Galería de Cuarzo', zInicio: -136, zFin: -186, lado: -1, desvioMax: 10.0, ancho: 5.0, superficie: 'roca' }
    ],
    velocidadViento: 0.4,
    nieblaColor: 0x1c1724,
    nieblaDensidad: 0.0052,
    fondoColor: 0x120f18,
    cielo: {
      cenit: '#0c0912',
      medio: '#1b1426',
      horizonte: '#2d2038',
      sueloCielo: '#18121f'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0x7e6aa8,
      hemiTierra: 0x5c3a21,
      hemiIntensidad: 0.88,
      solColor: 0xffb366,
      solIntensidad: 1.15,
      solPos: [0, 75, -120]
    },
    asfalto: {
      base: '#342e38',
      granoClaro: 'rgba(167,139,250,0.08)',
      granoOscuro: 'rgba(10,8,16,0.28)',
      huella: 'rgba(20,16,24,0.32)',
      borde: '#fbbf24',
      lineaCentral: '#f59e0b',
      escarcha: false
    },
    terreno: {
      base: '#3b3036',
      manchaA: 'rgba(72, 54, 66, 0.5)',
      manchaB: 'rgba(42, 32, 38, 0.55)',
      detalle: 'rgba(192, 132, 252, 0.25)'
    },
    rocaColores: ['#453b4a', '#594b5e', '#332b38', '#685970'],
    rio: { base: '#4c1d95', onda: '#a855f7', espuma: 'rgba(233, 213, 255, 0.78)', emisivo: 0x581c87 },
    nubeColor: 0x2d2638,
    nubeOpacidad: 0.42,
    arbolColores: [0x6d28d9, 0x7c3aed, 0x4c1d95],
    arbolNevado: false,
    tipoVegetacion: 'ninguno',
    conFaroles: false,
    conFeria: false,
    conAntorchas: true,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [
      { zInicio: -40, zFin: -132 },
      { zInicio: -252, zFin: -294 },
      { zInicio: -530, zFin: -664 }
    ],
    rampas: [],
    barrerasMoviles: [],
    crucesTren: [],
    peligrosEspeciales: [
      { id: 'vagoneta-1', tipo: 'vagoneta', z: -82, amplitud: 5.4, velocidad: 1.85, fase: 0.3 },
      { id: 'vagoneta-2', tipo: 'vagoneta', z: -272, amplitud: 5.4, velocidad: 1.95, fase: 1.1 },
      { id: 'vagoneta-3', tipo: 'vagoneta', z: -578, amplitud: 5.4, velocidad: 2.05, fase: 1.7 },
      { id: 'vagoneta-4', tipo: 'vagoneta', z: -642, amplitud: 5.4, velocidad: 2.25, fase: 3.0 }
    ],
    traficoVivo: [
      { id: 'peaton-minero-1', tipo: 'peaton', categoria: 'peaton', z: -158, modo: 'cruce', velocidad: 1.45, fase: 0.6, amplitud: 3.6 },
      { id: 'peaton-minero-2', tipo: 'peaton', categoria: 'peaton', z: -432, modo: 'cruce', velocidad: 1.55, fase: 1.8, amplitud: 3.6 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: 1, z: -215, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: -1, z: -490, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: 1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'barril', offsetX: -2.0, z: -62 },
      { tipo: 'roca', offsetX: 2.1, z: -108 },
      { tipo: 'barril', offsetX: -1.9, z: -162 },
      { tipo: 'roca', offsetX: 1.9, z: -276 },
      { tipo: 'barril', offsetX: -1.9, z: -346 },
      { tipo: 'roca', offsetX: 1.9, z: -362 },
      { tipo: 'barril', offsetX: 2.1, z: -424 },
      { tipo: 'roca', offsetX: -2.0, z: -562 },
      { tipo: 'barril', offsetX: 2.0, z: -618 },
      { tipo: 'roca', offsetX: -1.9, z: -744 }
    ]
  },
  {
    id: 'pueblo-en-fiesta',
    nombre: 'Pueblo en Fiesta',
    subtitulo: 'Tarde Festiva · Arcos de Aguayo y Comparsas',
    clima: 'festivo',
    tipoClimaParticulas: 'ninguno',
    intensidadClima: 0,
    vientoBase: 0.5,
    temaMusical: 'carnaval-andino',
    dificultad: 'Media',
    descripcion: 'Calles empedradas con arcos de aguayo, guirnaldas de colores y peatones bailando que saltan a la acera con la bocina H.',
    semilla: 733,
    puente: { zInicio: -325, zFin: -375, ancho: ANCHO_CARRETERA + 2.0, tipo: 'piedra' },
    amplitudPre: 2.6,
    frecuenciaPre: 2.2,
    amplitudPost: 3.2,
    frecuenciaPost: 2.4,
    fasePost: 0.25,
    curvasEspecificas: [
      { tipo: 'ese', zInicio: -64, zFin: -162, amplitud: 9.0, direccion: 1, ciclos: 1.5 },
      { tipo: 'horquilla', zInicio: -408, zFin: -480, amplitud: 11.5, direccion: -1 },
      { tipo: 'ese', zInicio: -555, zFin: -670, amplitud: 10.0, direccion: 1, ciclos: 2 }
    ],
    perfilElevacion: [
      { zInicio: -65, zFin: -162, alto: 8.5, perfil: 'colina' },
      { zInicio: -405, zFin: -482, alto: 10.0, perfil: 'meseta' },
      { zInicio: -552, zFin: -675, alto: 10.5, perfil: 'doble-cresta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-fiesta-1', zInicio: -415, zFin: -475, lado: 1, profundidad: 14 }
    ],
    zonasBaches: [
      { id: 'baches-fiesta-1', zInicio: -92, zFin: -142, intensidad: 0.7, frecuencia: 2.8 },
      { id: 'baches-fiesta-2', zInicio: -575, zFin: -638, intensidad: 0.76, frecuencia: 3.0 }
    ],
    atajos: [
      { id: 'atajo-fiesta-1', nombre: 'Pasaje de las Comparsas', zInicio: -228, zFin: -292, lado: -1, desvioMax: 10.0, ancho: 5.2, superficie: 'piedra' },
      { id: 'atajo-fiesta-2', nombre: 'Alameda del Carnaval', zInicio: -555, zFin: -650, lado: 1, desvioMax: 10.5, ancho: 5.2, superficie: 'piedra' }
    ],
    velocidadViento: 1.1,
    nieblaColor: 0xfad3a5,
    nieblaDensidad: 0.0024,
    fondoColor: 0xf4a86e,
    cielo: {
      cenit: '#2563eb',
      medio: '#f97316',
      horizonte: '#fde047',
      sueloCielo: '#fed7aa'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0xffe4b5,
      hemiTierra: 0xa16207,
      hemiIntensidad: 1.2,
      solColor: 0xffd27d,
      solIntensidad: 2.25,
      solPos: [-90, 74, 40]
    },
    asfalto: {
      base: '#5c534c',
      granoClaro: 'rgba(254,243,199,0.14)',
      granoOscuro: 'rgba(41,37,36,0.24)',
      huella: 'rgba(68,64,60,0.22)',
      borde: '#fef08a',
      lineaCentral: '#f43f5e',
      escarcha: false
    },
    terreno: {
      base: '#8a9a5b',
      manchaA: 'rgba(180, 145, 92, 0.42)',
      manchaB: 'rgba(104, 134, 72, 0.4)',
      detalle: 'rgba(255, 226, 152, 0.3)'
    },
    rocaColores: ['#a87654', '#c28b65', '#875c42', '#d4a373'],
    rio: { base: '#0ea5e9', onda: '#38bdf8', espuma: 'rgba(255, 247, 237, 0.9)', emisivo: 0x0284c7 },
    nubeColor: 0xfff3d6,
    nubeOpacidad: 0.92,
    arbolColores: [0x22c55e, 0x84cc16, 0x16a34a],
    arbolNevado: false,
    tipoVegetacion: 'andino',
    conFaroles: true,
    conFeria: true,
    conAntorchas: false,
    conGuirnaldas: true,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [],
    barrerasMoviles: [],
    crucesTren: [],
    peligrosEspeciales: [],
    traficoVivo: [
      { id: 'bailarin-1', tipo: 'peaton', categoria: 'peaton', z: -42, modo: 'baile', velocidad: 2.4, fase: 0.2, amplitud: 2.8 },
      { id: 'bailarin-2', tipo: 'peaton', categoria: 'peaton', z: -112, modo: 'baile', velocidad: 2.6, fase: 1.3, amplitud: 2.9 },
      { id: 'bailarin-3', tipo: 'peaton', categoria: 'peaton', z: -260, modo: 'baile', velocidad: 2.2, fase: 2.4, amplitud: 3.1 },
      { id: 'bailarin-4', tipo: 'peaton', categoria: 'peaton', z: -446, modo: 'baile', velocidad: 2.5, fase: 0.8, amplitud: 3.0 },
      { id: 'bailarin-5', tipo: 'peaton', categoria: 'peaton', z: -612, modo: 'baile', velocidad: 2.7, fase: 1.9, amplitud: 2.8 },
      { id: 'perro-fiesta-1', tipo: 'perro', categoria: 'fauna', z: -662, modo: 'cruce', velocidad: 2.5, fase: 0.5, amplitud: 4.5 },
      { id: 'auto-fiesta-1', tipo: 'auto-lento', categoria: 'vehiculo', z: -575, carril: 1.7, velocidad: 4.5, sentido: -1, zMin: -680, zMax: -412 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: 1, z: -195, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: -1, z: -515, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: 1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'barril', offsetX: -2.2, z: -28 },
      { tipo: 'barril', offsetX: 2.2, z: -96 },
      { tipo: 'roca', offsetX: -2.0, z: -152 },
      { tipo: 'barril', offsetX: 2.1, z: -244 },
      { tipo: 'roca', offsetX: -1.9, z: -350 },
      { tipo: 'barril', offsetX: 2.1, z: -426 },
      { tipo: 'barril', offsetX: -2.0, z: -574 },
      { tipo: 'roca', offsetX: 1.9, z: -658 },
      { tipo: 'barril', offsetX: -1.9, z: -746 }
    ]
  },
  {
    id: 'ruta-del-tren',
    nombre: 'Ruta del Tren',
    subtitulo: 'Valle Industrial · Dos Cruces Ferroviarios',
    clima: 'industrial',
    tipoClimaParticulas: 'polvo',
    intensidadClima: 0.4,
    vientoBase: 0.8,
    temaMusical: 'ritmo-ferroviario',
    dificultad: 'Difícil',
    descripcion: 'Dos cruces ferroviarios con barreras animadas, semáforos y un tren 3D que atraviesa periódicamente la vía.',
    semilla: 827,
    puente: { zInicio: -332, zFin: -376, ancho: ANCHO_CARRETERA + 1.4, tipo: 'metalico' },
    amplitudPre: 2.4,
    frecuenciaPre: 2.0,
    amplitudPost: 2.9,
    frecuenciaPost: 2.2,
    fasePost: 0.5,
    curvasEspecificas: [
      { tipo: 'ese', zInicio: -135, zFin: -195, amplitud: 8.5, direccion: -1, ciclos: 1 },
      { tipo: 'horquilla', zInicio: -400, zFin: -458, amplitud: 11.5, direccion: 1 },
      { tipo: 'ese', zInicio: -615, zFin: -682, amplitud: 9.5, direccion: -1, ciclos: 1 }
    ],
    perfilElevacion: [
      { zInicio: -132, zFin: -198, alto: 9.5, perfil: 'colina' },
      { zInicio: -398, zFin: -460, alto: 11.5, perfil: 'meseta' },
      { zInicio: -612, zFin: -686, alto: 10.5, perfil: 'colina' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-tren-1', zInicio: -405, zFin: -456, lado: -1, profundidad: 14 }
    ],
    zonasBaches: [
      { id: 'baches-tren-1', zInicio: -45, zFin: -86, intensidad: 0.78, frecuencia: 2.5 },
      { id: 'baches-tren-2', zInicio: -252, zFin: -298, intensidad: 0.84, frecuencia: 2.7 },
      { id: 'baches-tren-3', zInicio: -518, zFin: -562, intensidad: 0.8, frecuencia: 2.6 }
    ],
    atajos: [
      { id: 'atajo-tren-1', nombre: 'Desvío de Maestranza', zInicio: -252, zFin: -300, lado: 1, desvioMax: 10.5, ancho: 5.2, superficie: 'trocha' },
      { id: 'atajo-tren-2', nombre: 'Trocha de los Durmientes', zInicio: -514, zFin: -560, lado: -1, desvioMax: 10.5, ancho: 5.2, superficie: 'trocha' }
    ],
    velocidadViento: 1.25,
    nieblaColor: 0xb8c4cf,
    nieblaDensidad: 0.003,
    fondoColor: 0x94a3b8,
    cielo: {
      cenit: '#334155',
      medio: '#64748b',
      horizonte: '#cbd5e1',
      sueloCielo: '#94a3b8'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0xdbeafe,
      hemiTierra: 0x78716c,
      hemiIntensidad: 1.12,
      solColor: 0xfff1d6,
      solIntensidad: 2.0,
      solPos: [-70, 96, 35]
    },
    asfalto: {
      base: '#333a45',
      granoClaro: 'rgba(226,232,240,0.08)',
      granoOscuro: 'rgba(15,23,42,0.2)',
      huella: 'rgba(20,24,32,0.26)',
      borde: '#f8fafc',
      lineaCentral: '#facc15',
      escarcha: false
    },
    terreno: {
      base: '#7c7465',
      manchaA: 'rgba(148, 134, 114, 0.45)',
      manchaB: 'rgba(92, 86, 78, 0.42)',
      detalle: 'rgba(203, 213, 225, 0.22)'
    },
    rocaColores: ['#64748b', '#78716c', '#475569', '#94a3b8'],
    rio: { base: '#0369a1', onda: '#38bdf8', espuma: 'rgba(226, 232, 240, 0.85)', emisivo: 0x0c4a6e },
    nubeColor: 0xe2e8f0,
    nubeOpacidad: 0.86,
    arbolColores: [0x4d7c0f, 0x3f6212, 0x65a30d],
    arbolNevado: false,
    tipoVegetacion: 'andino',
    conFaroles: true,
    conFeria: false,
    conAntorchas: false,
    conGuirnaldas: false,
    conLava: false,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [],
    barrerasMoviles: [],
    crucesTren: [
      { id: 'tren-cruce-1', z: -112, periodo: 12.0, fase: 1.5, velocidad: 26, sentido: 1 },
      { id: 'tren-cruce-2', z: -592, periodo: 11.0, fase: 6.0, velocidad: 28, sentido: -1 }
    ],
    peligrosEspeciales: [],
    traficoVivo: [
      { id: 'auto-tren-1', tipo: 'auto-lento', categoria: 'vehiculo', z: -64, carril: 1.8, velocidad: 5.6, sentido: -1, zMin: -94, zMax: -24 },
      { id: 'auto-tren-2', tipo: 'auto-lento', categoria: 'vehiculo', z: -432, carril: -1.8, velocidad: 5.8, sentido: 1, zMin: -564, zMax: -404 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: -1, z: -225, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: 1, z: -485, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: -1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'barril', offsetX: 2.1, z: -38 },
      { tipo: 'roca', offsetX: -2.0, z: -162 },
      { tipo: 'barril', offsetX: 1.9, z: -276 },
      { tipo: 'barril', offsetX: 1.7, z: -354 },
      { tipo: 'tronco', offsetX: -1.6, z: -434, rotacionY: 0.14 },
      { tipo: 'roca', offsetX: 2.0, z: -538 },
      { tipo: 'barril', offsetX: -2.0, z: -652 },
      { tipo: 'roca', offsetX: 1.8, z: -746 }
    ]
  },
  {
    id: 'cumbre-volcanica',
    nombre: 'Cumbre Volcánica',
    subtitulo: 'Clímax Final · Lava, Ceniza y Rocas Incandescentes',
    clima: 'volcanico',
    tipoClimaParticulas: 'ceniza',
    intensidadClima: 1.0,
    vientoBase: 2.4,
    temaMusical: 'climax-volcan',
    dificultad: 'Extrema',
    descripcion: 'Nubes de ceniza, grietas con brillo de lava, rocas incandescentes y el reto técnico definitivo de la cordillera.',
    semilla: 997,
    puente: { zInicio: -328, zFin: -384, ancho: ANCHO_CARRETERA - 0.5, tipo: 'metalico' },
    amplitudPre: 4.2,
    frecuenciaPre: 3.0,
    amplitudPost: 4.6,
    frecuenciaPost: 3.2,
    fasePost: 0.85,
    curvasEspecificas: [
      { tipo: 'horquilla', zInicio: -48, zFin: -108, amplitud: 14.0, direccion: -1 },
      { tipo: 'horquilla', zInicio: -112, zFin: -165, amplitud: 13.5, direccion: 1 },
      { tipo: 'ese', zInicio: -410, zFin: -485, amplitud: 12.5, direccion: -1, ciclos: 2 },
      { tipo: 'horquilla', zInicio: -558, zFin: -672, amplitud: 14.5, direccion: 1 }
    ],
    perfilElevacion: [
      { zInicio: -45, zFin: -164, alto: 15.0, perfil: 'doble-cresta' },
      { zInicio: -408, zFin: -486, alto: 17.5, perfil: 'meseta' },
      { zInicio: -552, zFin: -682, alto: 18.0, perfil: 'doble-cresta' }
    ],
    tramosPrecipicio: [
      { id: 'precipicio-volcan-1', zInicio: -58, zFin: -148, lado: 1, profundidad: 16 },
      { id: 'precipicio-volcan-2', zInicio: -416, zFin: -480, lado: -1, profundidad: 16 }
    ],
    zonasBaches: [
      { id: 'baches-volcan-1', zInicio: -228, zFin: -282, intensidad: 0.92, frecuencia: 3.0 },
      { id: 'baches-volcan-2', zInicio: -422, zFin: -474, intensidad: 0.95, frecuencia: 3.1 },
      { id: 'baches-volcan-3', zInicio: -575, zFin: -648, intensidad: 0.96, frecuencia: 3.2 }
    ],
    atajos: [
      { id: 'atajo-volcan-1', nombre: 'Grieta de Obsidiana', zInicio: -226, zFin: -294, lado: -1, desvioMax: 11.5, ancho: 5.0, superficie: 'roca' },
      { id: 'atajo-volcan-2', nombre: 'Borde del Cráter', zInicio: -556, zFin: -658, lado: -1, desvioMax: 12.0, ancho: 5.0, superficie: 'roca' }
    ],
    velocidadViento: 2.1,
    nieblaColor: 0x3b1812,
    nieblaDensidad: 0.0042,
    fondoColor: 0x260d0a,
    cielo: {
      cenit: '#1c0a0a',
      medio: '#5c1810',
      horizonte: '#dc2626',
      sueloCielo: '#7c2d12'
    },
    estrellas: false,
    luces: {
      hemiCielo: 0xfca5a5,
      hemiTierra: 0x991b1b,
      hemiIntensidad: 1.05,
      solColor: 0xff6b35,
      solIntensidad: 1.85,
      solPos: [-65, 82, -70]
    },
    asfalto: {
      base: '#262124',
      granoClaro: 'rgba(251,146,60,0.12)',
      granoOscuro: 'rgba(12,8,8,0.32)',
      huella: 'rgba(20,14,14,0.34)',
      borde: '#fb923c',
      lineaCentral: '#ef4444',
      escarcha: false
    },
    terreno: {
      base: '#2b2020',
      manchaA: 'rgba(185, 28, 28, 0.35)',
      manchaB: 'rgba(24, 18, 18, 0.62)',
      detalle: 'rgba(251, 146, 60, 0.28)'
    },
    rocaColores: ['#292020', '#3f2824', '#1c1515', '#522920'],
    rio: { base: '#dc2626', onda: '#f97316', espuma: 'rgba(254, 240, 138, 0.95)', emisivo: 0xea580c },
    nubeColor: 0x4b3b3b,
    nubeOpacidad: 0.88,
    arbolColores: [0x44403c, 0x57534e, 0x292524],
    arbolNevado: false,
    tipoVegetacion: 'ninguno',
    conFaroles: false,
    conFeria: false,
    conAntorchas: true,
    conGuirnaldas: false,
    conLava: true,
    tramosHielo: [],
    tramosCharcos: [],
    tramosBarro: [],
    tramosTunel: [],
    rampas: [
      { zCentro: -260, largo: 16, alto: 1.2 },
      { zCentro: -612, largo: 16, alto: 1.35 }
    ],
    barrerasMoviles: [
      { id: 'barrera-volcan-1', z: -452, amplitud: 2.2, velocidad: 2.1, fase: 0.8 }
    ],
    crucesTren: [],
    peligrosEspeciales: [
      { id: 'roca-volcanica-1', tipo: 'roca-volcanica', z: -78, offsetX: -1.5, periodo: 4.4, fase: 0.4 },
      { id: 'roca-volcanica-2', tipo: 'roca-volcanica', z: -245, offsetX: 1.5, periodo: 4.2, fase: 1.2 },
      { id: 'roca-volcanica-3', tipo: 'roca-volcanica', z: -432, offsetX: 1.6, periodo: 4.1, fase: 1.9 },
      { id: 'roca-volcanica-4', tipo: 'roca-volcanica', z: -590, offsetX: -1.4, periodo: 4.5, fase: 2.6 },
      { id: 'roca-volcanica-5', tipo: 'roca-volcanica', z: -660, offsetX: 1.4, periodo: 4.6, fase: 3.1 }
    ],
    traficoVivo: [
      { id: 'auto-volcan-1', tipo: 'auto-contrario', categoria: 'vehiculo', z: -135, carril: -1.8, velocidad: 10.5, sentido: 1, zMin: -298, zMax: -26 },
      { id: 'auto-volcan-2', tipo: 'auto-contrario', categoria: 'vehiculo', z: -582, carril: 1.8, velocidad: 10.8, sentido: 1, zMin: -680, zMax: -412 }
    ],
    puestosBase: [
      { id: 1, nombre: 'PUESTO 1', lado: 1, z: -195, radio: 4.8 },
      { id: 2, nombre: 'PUESTO 2', lado: -1, z: -515, radio: 4.8 },
      { id: 3, nombre: 'PUESTO 3', lado: 1, z: -714, radio: 4.8 }
    ],
    obstaculos: [
      { tipo: 'roca', offsetX: 2.0, z: -36 },
      { tipo: 'barril', offsetX: -2.0, z: -112 },
      { tipo: 'roca', offsetX: 1.9, z: -158 },
      { tipo: 'barril', offsetX: -2.0, z: -236 },
      { tipo: 'roca', offsetX: -1.6, z: -344 },
      { tipo: 'barril', offsetX: 1.6, z: -368 },
      { tipo: 'roca', offsetX: 2.1, z: -420 },
      { tipo: 'barril', offsetX: -2.1, z: -478 },
      { tipo: 'roca', offsetX: 1.9, z: -568 },
      { tipo: 'barril', offsetX: -1.9, z: -644 },
      { tipo: 'barril', offsetX: -1.8, z: -746 }
    ]
  }
];

export const MAPAS_DISPONIBLES = DEFINICIONES_MAPAS.map(mapa => ({
  id: mapa.id,
  nombre: mapa.nombre,
  subtitulo: mapa.subtitulo,
  clima: mapa.clima,
  tipoClimaParticulas: mapa.tipoClimaParticulas || 'ninguno',
  vientoBase: mapa.vientoBase || 0,
  temaMusical: mapa.temaMusical || 'quena-alegre',
  dificultad: mapa.dificultad,
  descripcion: mapa.descripcion,
  largoCarretera: LARGO_CARRETERA,
  puente: { ...mapa.puente },
  puestos: construirPuestosDeMapa(mapa),
  atajos: (mapa.atajos || []).map(a => {
    const inicio = calcularCentroAtajo(mapa, a, a.zInicio);
    return {
      ...a,
      x: Number(inicio.x.toFixed(2)),
      z: a.zInicio
    };
  }),
  tramosPrecipicio: (mapa.tramosPrecipicio || []).map(p => ({ ...p })),
  zonasBaches: (mapa.zonasBaches || []).map(b => ({ ...b }))
}));

export const BIOMAS_TEMATICOS = MAPAS_DISPONIBLES;

export const PUESTOS = MAPAS_DISPONIBLES[0].puestos.map(puesto => ({ ...puesto }));

export function generarSegmentoInfinito(semilla = 1337, indiceSegmento = 0) {
  const semillaNum = Math.abs(Math.floor(Number(semilla) || 1337)) >>> 0;
  const indice = Math.max(0, Math.floor(Number(indiceSegmento) || 0));
  const hash = (semillaNum ^ Math.imul(indice + 1, 2654435761)) >>> 0;
  const azar = crearAzar(hash || 1);
  const indiceBioma = (Math.floor(semillaNum % DEFINICIONES_MAPAS.length) + indice + Math.floor(azar() * 2)) % DEFINICIONES_MAPAS.length;
  const bioma = DEFINICIONES_MAPAS[indiceBioma];
  const tiposTramo = ['recta', 'curva', 'puente', 'rampa', 'tunel', 'cruce-tren'];
  const tipoTramo = indice === 0 ? 'recta' : tiposTramo[Math.floor(azar() * tiposTramo.length)];

  const zInicio = -indice * LARGO_SEGMENTO_INFINITO;
  const zFin = -(indice + 1) * LARGO_SEGMENTO_INFINITO;
  const zCentro = (zInicio + zFin) * 0.5;
  const tienePuente = tipoTramo === 'puente';
  const tieneRampa = tipoTramo === 'rampa' || (bioma.rampas && bioma.rampas.length > 0 && azar() > 0.55);
  const tieneTunel = tipoTramo === 'tunel' || bioma.id === 'mina-subterranea';
  const tieneCruceTren = tipoTramo === 'cruce-tren' || bioma.id === 'ruta-del-tren';
  const tieneHielo = bioma.id === 'nevado-huascaran';
  const tieneCharcos = bioma.id === 'ceja-de-selva';
  const amplitudCurva = tienePuente ? 0 : tipoTramo === 'curva' ? Number((2.2 + azar() * 2.1).toFixed(2)) : Number((0.9 + azar() * 1.4).toFixed(2));
  const frecuenciaCurva = tipoTramo === 'curva' ? 2 : 1;
  const faseCurva = Number((azar() * Math.PI * 2).toFixed(2));

  const puenteSegmento = tienePuente
    ? {
        zInicio: zInicio - 22,
        zFin: zFin + 22,
        ancho: bioma.puente.ancho,
        tipo: bioma.puente.tipo
      }
    : null;

  const ladoPuesto = azar() > 0.5 ? 1 : -1;
  const zPuesto = zFin + 18;
  const cxPuesto = tienePuente ? 0 : Math.pow(Math.sin(((zInicio - zPuesto) / LARGO_SEGMENTO_INFINITO) * Math.PI), 2) * amplitudCurva * Math.sin(((zInicio - zPuesto) / LARGO_SEGMENTO_INFINITO) * Math.PI * frecuenciaCurva + faseCurva);
  const puesto = {
    id: indice + 1,
    nombre: `PUESTO ${indice + 1}`,
    lado: ladoPuesto,
    x: Number(limitar(cxPuesto + ladoPuesto * (ANCHO_CARRETERA * 0.5 + 3.4), -11.4, 11.4).toFixed(2)),
    z: zPuesto,
    radio: 4.6
  };

  const obstaculosSeg = [];
  const tiposObs = ['roca', 'barril', 'tronco'];
  const cantidadObs = 2 + Math.floor(azar() * 3);
  for (let i = 0; i < cantidadObs; i++) {
    const tipo = tiposObs[Math.floor(azar() * tiposObs.length)];
    const zObs = Number((zInicio - 18 - i * 16 - azar() * 6).toFixed(2));
    if (Math.abs(zObs - zPuesto) < 9 || (tieneCruceTren && Math.abs(zObs - zCentro) < 12)) {
      continue;
    }
    const offsetX = Number(((azar() > 0.5 ? 1 : -1) * (1.6 + azar() * 0.9)).toFixed(2));
    obstaculosSeg.push({
      id: `inf-seg-${indice}-obs-${i + 1}`,
      tipo,
      offsetX,
      z: zObs,
      rotacionY: tipo === 'tronco' ? Number(((azar() - 0.5) * 0.3).toFixed(2)) : 0
    });
  }

  const traficoSeg = [];
  const especiesTrafico = [
    { tipo: 'llama', categoria: 'fauna', modo: 'cruce', velocidad: 1.9 },
    { tipo: 'perro', categoria: 'fauna', modo: 'cruce', velocidad: 2.5 },
    { tipo: 'peaton', categoria: 'peaton', modo: bioma.id === 'pueblo-en-fiesta' ? 'baile' : 'cruce', velocidad: 2.1 },
    { tipo: 'auto-lento', categoria: 'vehiculo', modo: 'carril', velocidad: 5.4 }
  ];
  const elegido = especiesTrafico[Math.floor(azar() * especiesTrafico.length)];
  const zTrafico = Number((zCentro + 10).toFixed(2));
  if (!tienePuente && !(tieneCruceTren && Math.abs(zTrafico - zCentro) < 10)) {
    traficoSeg.push({
      id: `inf-seg-${indice}-${elegido.tipo}`,
      tipo: elegido.tipo,
      categoria: elegido.categoria,
      z: zTrafico,
      modo: elegido.modo,
      velocidad: elegido.velocidad,
      fase: Number((azar() * Math.PI * 2).toFixed(2)),
      amplitud: 4.5,
      carril: azar() > 0.5 ? 1.8 : -1.8,
      sentido: -1,
      zMin: zFin + 10,
      zMax: zInicio - 10
    });
  }

  return {
    indice,
    semilla: semillaNum,
    biomaId: bioma.id,
    biomaNombre: bioma.nombre,
    clima: bioma.clima,
    tipoClimaParticulas: bioma.tipoClimaParticulas || 'ninguno',
    vientoBase: bioma.vientoBase || 0,
    tipoTramo,
    zInicio,
    zFin,
    zCentro,
    amplitudCurva,
    frecuenciaCurva,
    faseCurva,
    tienePuente,
    puente: puenteSegmento,
    tieneRampa,
    rampa: tieneRampa ? { zCentro: zCentro + 12, largo: 14, alto: 1.1 } : null,
    tieneTunel,
    tunel: tieneTunel ? { zInicio: zInicio - 12, zFin: zFin + 12 } : null,
    tieneCruceTren,
    cruceTren: tieneCruceTren
      ? { id: `inf-tren-${indice}`, z: zCentro, periodo: 11.5, fase: Number((azar() * 6).toFixed(2)), velocidad: 26, sentido: azar() > 0.5 ? 1 : -1 }
      : null,
    tieneHielo,
    tieneCharcos,
    puesto,
    obstaculos: obstaculosSeg,
    traficoVivo: traficoSeg
  };
}

export function crearGeneradorTurnoInfinito(semilla = 1337, opciones = {}) {
  const semillaNum = Math.abs(Math.floor(Number(semilla) || 1337)) >>> 0;
  const tiempoInicial = typeof opciones.tiempoInicial === 'number' && Number.isFinite(opciones.tiempoInicial) && opciones.tiempoInicial > 0 ? opciones.tiempoInicial : 45;
  const segmentos = [];
  let entregas = 0;
  let tiempoRestante = tiempoInicial;
  let multiplicador = 1.0;

  function generarSiguiente() {
    const seg = generarSegmentoInfinito(semillaNum, segmentos.length);
    segmentos.push(seg);
    return seg;
  }

  function asegurarSegmentosHasta(zJugador, anticipacion = 3) {
    const nuevos = [];
    const indiceActual = Math.max(0, Math.floor(-Math.min(0, Number(zJugador) || 0) / LARGO_SEGMENTO_INFINITO));
    const objetivoCantidad = indiceActual + Math.max(1, anticipacion);
    while (segmentos.length < objetivoCantidad) {
      nuevos.push(generarSiguiente());
    }
    return nuevos;
  }

  function registrarEntregaInfinita() {
    entregas += 1;
    tiempoRestante = Number((tiempoRestante + BONO_TIEMPO_INFINITO).toFixed(2));
    multiplicador = Number((1 + entregas * PASO_MULTIPLICADOR_INFINITO).toFixed(1));
    return {
      entregas,
      tiempoRestante,
      bonoTiempo: BONO_TIEMPO_INFINITO,
      multiplicador
    };
  }

  function actualizarTiempo(dt) {
    const paso = typeof dt === 'number' && Number.isFinite(dt) && dt > 0 ? dt : 0;
    tiempoRestante = Math.max(0, Number((tiempoRestante - paso).toFixed(3)));
    return tiempoRestante;
  }

  function obtenerSegmentoEnZ(z) {
    const indice = Math.max(0, Math.floor(-Math.min(0, Number(z) || 0) / LARGO_SEGMENTO_INFINITO));
    if (indice >= segmentos.length) {
      asegurarSegmentosHasta(z, 2);
    }
    return segmentos[indice] || segmentos[segmentos.length - 1] || null;
  }

  function obtenerEstado() {
    const ultimo = segmentos[segmentos.length - 1] || null;
    return {
      activo: true,
      semilla: semillaNum,
      segmentosGenerados: segmentos.length,
      entregas,
      tiempoRestante,
      multiplicador,
      bonoTiempoPorEntrega: BONO_TIEMPO_INFINITO,
      biomaActual: ultimo ? ultimo.biomaId : DEFINICIONES_MAPAS[0].id
    };
  }

  return {
    obtenerSemilla: () => semillaNum,
    generarSiguiente,
    asegurarSegmentosHasta,
    registrarEntregaInfinita,
    actualizarTiempo,
    obtenerSegmentoEnZ,
    obtenerSegmentos: () => segmentos.slice(),
    obtenerEstado
  };
}

let instanciaActiva = null;

function crearGeometriaCintaCarretera(mapa, ancho, zInicio, zFin, pasos, yOffset, usarAlturaRampa) {
  const posiciones = [];
  const uvs = [];
  const indices = [];
  const mitad = ancho * 0.5;
  let distanciaAcumulada = 0;
  let prevX = calcularCentroCarreteraMapa(mapa, zInicio);
  let prevZ = zInicio;

  for (let i = 0; i <= pasos; i++) {
    const t = i / pasos;
    const z = zInicio + (zFin - zInicio) * t;
    const cx = calcularCentroCarreteraMapa(mapa, z);
    const yBase = calcularElevacionBaseMapa(mapa, z);
    const yRampa = usarAlturaRampa ? calcularAlturaRampaMapa(mapa, cx, z).altura : 0;
    const y = yBase + yRampa + yOffset;
    if (i > 0) {
      distanciaAcumulada += Math.hypot(cx - prevX, z - prevZ);
      prevX = cx;
      prevZ = z;
    }
    const v = distanciaAcumulada / 10;
    posiciones.push(cx - mitad, y, z, cx + mitad, y, z);
    uvs.push(0, v, 1, v);
    if (i < pasos) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

function crearGeometriaTaludCarretera(mapa, ancho, zInicio, zFin, pasos) {
  const posiciones = [];
  const uvs = [];
  const indices = [];
  const mitad = ancho * 0.5;

  for (const lado of [-1, 1]) {
    const inicioVertice = posiciones.length / 3;
    let dist = 0;
    let prevX = calcularCentroCarreteraMapa(mapa, zInicio);
    let prevZ = zInicio;
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos;
      const z = zInicio + (zFin - zInicio) * t;
      const cx = calcularCentroCarreteraMapa(mapa, z);
      const ySup = calcularElevacionBaseMapa(mapa, z) + 0.04;
      const prec = obtenerPrecipicioEn(mapa, z);
      const esPrecipicioLado = Boolean(prec && prec.lado === lado);
      const anchoTalud = esPrecipicioLado ? 2.4 : 4.2 + ySup * 0.55;
      const yInf = esPrecipicioLado ? -(prec.profundidad || 14) : -0.35;
      if (i > 0) {
        dist += Math.hypot(cx - prevX, z - prevZ);
        prevX = cx;
        prevZ = z;
      }
      const xBorde = cx + lado * mitad;
      const xBase = cx + lado * (mitad + anchoTalud);
      const v = dist / 12;
      if (lado > 0) {
        posiciones.push(xBorde, ySup, z, xBase, yInf, z);
      } else {
        posiciones.push(xBase, yInf, z, xBorde, ySup, z);
      }
      uvs.push(0, v, 1, v);
      if (i < pasos) {
        const base = inicioVertice + i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

function crearGeometriaCintaAtajo(mapa, atajo, pasos = 36, yOffset = 0.055) {
  const posiciones = [];
  const uvs = [];
  const indices = [];
  const mitad = (atajo.ancho || 5.2) * 0.5;
  let dist = 0;
  let prev = calcularCentroAtajo(mapa, atajo, atajo.zInicio);
  let prevZ = atajo.zInicio;

  for (let i = 0; i <= pasos; i++) {
    const t = i / pasos;
    const z = atajo.zInicio + (atajo.zFin - atajo.zInicio) * t;
    const pt = calcularCentroAtajo(mapa, atajo, z);
    if (i > 0) {
      dist += Math.hypot(pt.x - prev.x, z - prevZ);
      prev = pt;
      prevZ = z;
    }
    const y = pt.y + yOffset;
    const v = dist / 8;
    posiciones.push(pt.x - mitad, y, z, pt.x + mitad, y, z);
    uvs.push(0, v, 1, v);
    if (i < pasos) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

function calcularCajaRotada(x, z, ancho, largo, alto, rotacionY = 0, yBase = 0) {
  const c = Math.abs(Math.cos(rotacionY));
  const s = Math.abs(Math.sin(rotacionY));
  const anchoEnv = c * ancho + s * largo;
  const largoEnv = s * ancho + c * largo;
  return crearCajaAABB(x, z, anchoEnv, largoEnv, alto, yBase);
}

function crearLlamaToyBox(materiales, escala, rotY) {
  const llama = new THREE.Group();

  const cuerpo = new THREE.Mesh(materiales.geoCuerpo, materiales.lana);
  cuerpo.position.set(0, 0.92, 0);
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.castShadow = true;
  llama.add(cuerpo);

  const manta = new THREE.Mesh(materiales.geoManta, materiales.aguayo);
  manta.position.set(0, 0.98, 0);
  manta.castShadow = true;
  llama.add(manta);

  const cuelloGrupo = new THREE.Group();
  cuelloGrupo.position.set(0.42, 1.15, 0);

  const cuello = new THREE.Mesh(materiales.geoCuello, materiales.lana);
  cuello.position.set(0.08, 0.42, 0);
  cuello.rotation.z = -0.18;
  cuello.castShadow = true;
  cuelloGrupo.add(cuello);

  const cabeza = new THREE.Mesh(materiales.geoCabeza, materiales.lana);
  cabeza.position.set(0.24, 0.88, 0);
  cabeza.castShadow = true;
  cuelloGrupo.add(cabeza);

  const hocico = new THREE.Mesh(materiales.geoHocico, materiales.hocico);
  hocico.position.set(0.46, 0.83, 0);
  cuelloGrupo.add(hocico);

  for (const dz of [-0.1, 0.1]) {
    const oreja = new THREE.Mesh(materiales.geoOreja, materiales.lana);
    oreja.position.set(0.14, 1.14, dz);
    oreja.rotation.x = dz * 1.4;
    cuelloGrupo.add(oreja);

    const ojo = new THREE.Mesh(materiales.geoOjo, materiales.ojo);
    ojo.position.set(0.35, 0.92, dz * 1.45);
    cuelloGrupo.add(ojo);
  }
  llama.add(cuelloGrupo);

  for (const dx of [-0.36, 0.36]) {
    for (const dz of [-0.18, 0.18]) {
      const pata = new THREE.Mesh(materiales.geoPata, materiales.lana);
      pata.position.set(dx, 0.36, dz);
      pata.castShadow = true;
      llama.add(pata);
    }
  }

  const cola = new THREE.Mesh(materiales.geoCola, materiales.lana);
  cola.position.set(-0.58, 1.06, 0);
  llama.add(cola);

  llama.scale.setScalar(escala);
  llama.rotation.y = rotY;
  return { grupo: llama, cuello: cuelloGrupo };
}

function crearSistemaConfeti(x, z, registrar) {
  const grupo = new THREE.Group();
  grupo.position.set(x, 0.5, z);
  const particulas = [];
  const geo = new THREE.BoxGeometry(0.24, 0.06, 0.24);
  registrar(geo);
  const materiales = COLORES_CONFETI.map(color => {
    const mat = GoldSrcMaterialFactory.crearMaterialDifuso({ color });
    registrar(mat);
    return mat;
  });

  for (let i = 0; i < 26; i++) {
    const mesh = new THREE.Mesh(geo, materiales[i % materiales.length]);
    mesh.visible = false;
    grupo.add(mesh);
    particulas.push({
      mesh,
      vx: 0,
      vy: 0,
      vz: 0,
      rx: 0,
      rz: 0,
      vida: 0
    });
  }

  return {
    grupo,
    disparar() {
      for (let i = 0; i < particulas.length; i++) {
        const angulo = (i / particulas.length) * Math.PI * 2 + (i % 3) * 0.22;
        const empuje = 2.2 + (i % 5) * 0.7;
        const p = particulas[i];
        p.mesh.position.set(Math.cos(angulo) * 0.5, 0.4, Math.sin(angulo) * 0.5);
        p.mesh.visible = true;
        p.vx = Math.cos(angulo) * empuje;
        p.vy = 6.5 + (i % 4) * 1.4;
        p.vz = Math.sin(angulo) * empuje;
        p.rx = 4 + (i % 5);
        p.rz = 3 + (i % 4);
        p.vida = 2.4 + (i % 3) * 0.35;
      }
    },
    reiniciar() {
      for (const p of particulas) {
        p.vida = 0;
        p.mesh.visible = false;
      }
    },
    actualizar(dt) {
      for (const p of particulas) {
        if (p.vida <= 0) {
          continue;
        }
        p.vida -= dt;
        p.vy -= 11.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.rx * dt;
        p.mesh.rotation.z += p.rz * dt;
        if (p.mesh.position.y < 0.08) {
          p.mesh.position.y = 0.08;
          p.vx *= 0.4;
          p.vz *= 0.4;
          p.vy = 0;
        }
        if (p.vida <= 0) {
          p.mesh.visible = false;
        }
      }
    }
  };
}

export const DURACION_CINEMATICA_INTRO = 27;

export const NIVELES_HUB_CASA = Object.freeze([
  Object.freeze({ nivel: 1, nombre: 'Choza de Adobe', costo: 0 }),
  Object.freeze({ nivel: 2, nombre: 'Casa de Ladrillo', costo: 600 }),
  Object.freeze({ nivel: 3, nombre: 'Casa Andina 2 Pisos', costo: 1600 }),
  Object.freeze({ nivel: 4, nombre: 'Mansión Andina', costo: 3500 })
]);

export const ACTOS_CINEMATICA_INTRO = Object.freeze([
  Object.freeze({
    acto: 1,
    inicio: 0,
    fin: 7,
    subtitulo: 'En lo alto de la cordillera, tu humilde choza de adobe y una fogata marcan el inicio del viaje.'
  }),
  Object.freeze({
    acto: 2,
    inicio: 7,
    fin: 14,
    subtitulo: 'El viento arrastra un cartel hasta tu puerta: «SE BUSCA REPARTIDOR — PAGO AL DÍA».'
  }),
  Object.freeze({
    acto: 3,
    inicio: 14,
    fin: 21,
    subtitulo: 'Te colocas tu sombrero andino y subes a La Chatita prestada por Don Rogelio.'
  }),
  Object.freeze({
    acto: 4,
    inicio: 21,
    fin: 27,
    subtitulo: 'Con S/ 50 en el bolsillo arrancas tu carrera: de choza a mansión en la cordillera.'
  })
]);

function crearTexturaAdobe(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9c7858';
  ctx.fillRect(0, 0, 256, 256);
  const azar = crearAzar(612);
  const filas = 8;
  const cols = 4;
  const h = 256 / filas;
  const w = 256 / cols;
  const tonos = ['#a6815e', '#94704f', '#b28c68', '#8b6849'];
  for (let r = 0; r < filas; r++) {
    const desp = (r % 2) * (w * 0.5);
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = tonos[(r * 3 + c + 4) % tonos.length];
      ctx.fillRect(c * w + desp + 2, r * h + 2, w - 4, h - 4);
    }
  }
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = azar() > 0.5 ? 'rgba(60, 40, 22, 0.16)' : 'rgba(255, 240, 210, 0.1)';
    ctx.fillRect(azar() * 256, azar() * 256, 2 + azar() * 5, 2 + azar() * 3);
  }
  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 2, 2);
  registrar(textura);
  return textura;
}

function crearTexturaLadrillo(registrar) {
  const canvas = crearCanvas(256, 256);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e2d7c5';
  ctx.fillRect(0, 0, 256, 256);
  const tonos = ['#c45d3e', '#b55235', '#cf6848', '#a84a2f'];
  const filas = 10;
  const cols = 5;
  const h = 256 / filas;
  const w = 256 / cols;
  for (let r = 0; r < filas; r++) {
    const desp = (r % 2) * (w * 0.5);
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = tonos[(r * 2 + c + 6) % tonos.length];
      ctx.fillRect(c * w + desp + 2, r * h + 2, w - 4, h - 4);
    }
  }
  ctx.fillStyle = 'rgba(254, 243, 199, 0.42)';
  ctx.fillRect(0, 188, 256, 68);
  const textura = configurarTextura(new THREE.CanvasTexture(canvas), 2, 2);
  registrar(textura);
  return textura;
}

function crearTexturaCartelSeBusca(registrar) {
  const canvas = crearCanvas(512, 320);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f3dfc1';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, 480, 288);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(36, 36, 440, 66);
  ctx.fillStyle = '#fff7ed';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SE BUSCA REPARTIDOR', 256, 70);
  ctx.fillStyle = '#451a03';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('PAGO AL DÍA', 256, 160);
  ctx.fillStyle = '#92400e';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('RUTA ANDINA · DON ROGELIO', 256, 224);
  ctx.fillStyle = '#15803d';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('INICIO CON S/ 50 + LA CHATITA', 256, 268);
  const textura = new THREE.CanvasTexture(canvas);
  GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true });
  registrar(textura);
  return textura;
}

function crearVehiculoExhibicionHub(tipo, registrar) {
  const veh = new THREE.Group();
  const matRueda = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1e293b })),
    'neumaticoBanda',
    { repetirX: 2, repetirY: 1 }
  );
  const matRin = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xcbd5e1 }));
  const matVidrio = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xbae6fd }));
  const matFaro = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.25 }));

  const colores = {
    chatita: { cuerpo: 0xc2410c, detalle: 0x7c2d12, largo: 4.1, ancho: 1.9 },
    toro: { cuerpo: 0x0284c7, detalle: 0xf8fafc, largo: 4.5, ancho: 2.0 },
    condor: { cuerpo: 0xeab308, detalle: 0x1e293b, largo: 3.8, ancho: 2.1 },
    titan: { cuerpo: 0x15803d, detalle: 0xf59e0b, largo: 5.4, ancho: 2.35 }
  };
  const cfg = colores[tipo] || colores.chatita;
  const matCuerpo = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: cfg.cuerpo })),
    'metalVehiculo',
    { repetirX: 1, repetirY: 1 }
  );
  const matDetalle = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: cfg.detalle })),
    'maderaTolva',
    { repetirX: 1, repetirY: 1 }
  );

  const chasis = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho, 0.68, cfg.largo)), matCuerpo);
  chasis.position.y = 0.72;
  chasis.castShadow = true;
  chasis.receiveShadow = true;
  veh.add(chasis);

  if (tipo === 'toro') {
    const furgon = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho * 0.96, 1.32, cfg.largo * 0.78)), matDetalle);
    furgon.position.set(0, 1.52, -0.15);
    furgon.castShadow = true;
    veh.add(furgon);
  } else if (tipo === 'condor') {
    const jaula = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho * 0.76, 0.82, 1.65)), matDetalle);
    jaula.position.set(0, 1.38, 0.15);
    jaula.castShadow = true;
    veh.add(jaula);
  } else if (tipo === 'titan') {
    const cabina = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho * 0.92, 1.35, 1.65)), matCuerpo);
    cabina.position.set(0, 1.62, 1.45);
    cabina.castShadow = true;
    veh.add(cabina);
    const tolva = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho * 0.94, 0.95, 2.95)), matDetalle);
    tolva.position.set(0, 1.42, -0.95);
    tolva.castShadow = true;
    veh.add(tolva);
  } else {
    const cabina = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho * 0.88, 0.92, 1.45)), matCuerpo);
    cabina.position.set(0, 1.46, 0.62);
    cabina.castShadow = true;
    veh.add(cabina);
    const baranda = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho * 0.9, 0.42, 1.95)), matDetalle);
    baranda.position.set(0, 1.18, -1.0);
    baranda.castShadow = true;
    veh.add(baranda);
  }

  const parabrisas = new THREE.Mesh(registrar(new THREE.BoxGeometry(cfg.ancho * 0.76, 0.48, 0.12)), matVidrio);
  parabrisas.position.set(0, tipo === 'titan' ? 1.72 : 1.5, tipo === 'titan' ? 2.26 : 1.34);
  veh.add(parabrisas);

  const ejesZ = tipo === 'titan' ? [1.7, -0.45, -1.75] : [1.25, -1.25];
  const geoRueda = registrar(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 14));
  const geoRin = registrar(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 10));
  for (const ez of ejesZ) {
    for (const lado of [-1, 1]) {
      const rueda = new THREE.Mesh(geoRueda, matRueda);
      rueda.rotation.z = Math.PI / 2;
      rueda.position.set(lado * (cfg.ancho * 0.5 + 0.04), 0.42, ez);
      rueda.castShadow = true;
      veh.add(rueda);

      const rin = new THREE.Mesh(geoRin, matRin);
      rin.rotation.z = Math.PI / 2;
      rin.position.set(lado * (cfg.ancho * 0.5 + 0.04), 0.42, ez);
      veh.add(rin);
    }
  }

  const faros = [];
  const geoFaro = registrar(new THREE.BoxGeometry(0.32, 0.2, 0.12));
  for (const lado of [-1, 1]) {
    const faro = new THREE.Mesh(geoFaro, matFaro);
    faro.position.set(lado * (cfg.ancho * 0.32), 0.76, cfg.largo * 0.5 + 0.02);
    veh.add(faro);
    faros.push(faro);
  }

  return { grupo: veh, materialFaro: matFaro, faros };
}

function crearRepartidorIntro(registrar) {
  const persona = new THREE.Group();
  const matSombrero = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f }));
  const matCinta = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf59e0b }));

  const rigBundle = crearRigRepartidorProcedural({
    modo: 'peaton',
    nombre: 'rig_repartidor_intro',
    colorChaleco: 0xb91c1c,
    colorPantalon: 0x1e293b,
    colorPiel: 0xe6b89c,
    registrar
  });
  persona.add(rigBundle.raiz);

  const sombrero = new THREE.Group();
  const ala = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.48, 0.5, 0.07, 14)), matSombrero);
  sombrero.add(ala);
  const copa = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.24, 0.28, 0.26, 12)), matSombrero);
  copa.position.y = 0.14;
  sombrero.add(copa);
  const cinta = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.265, 0.275, 0.07, 12)), matCinta);
  cinta.position.y = 0.06;
  sombrero.add(cinta);
  sombrero.position.set(0.42, 1.12, 0.16);
  sombrero.rotation.z = -0.65;
  persona.add(sombrero);

  return {
    grupo: persona,
    sombrero,
    sombreroAcoplado: false,
    rig: rigBundle.controlador,
    sockets: rigBundle.sockets,
    rigBundle
  };
}

function crearPerroToyBox(registrar, colorPelaje = 0x92400e) {
  const perro = new THREE.Group();
  const matPelaje = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: colorPelaje }));
  const matHocico = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x292524 }));
  const matCollar = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe11d48 }));

  const cuerpo = new THREE.Mesh(registrar(new THREE.BoxGeometry(0.46, 0.34, 0.82)), matPelaje);
  cuerpo.position.set(0, 0.44, 0);
  cuerpo.castShadow = true;
  perro.add(cuerpo);

  const cabeza = new THREE.Mesh(registrar(new THREE.BoxGeometry(0.32, 0.28, 0.34)), matPelaje);
  cabeza.position.set(0, 0.66, 0.42);
  cabeza.castShadow = true;
  perro.add(cabeza);

  const hocico = new THREE.Mesh(registrar(new THREE.BoxGeometry(0.16, 0.12, 0.18)), matHocico);
  hocico.position.set(0, 0.61, 0.62);
  perro.add(hocico);

  const collar = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 8)), matCollar);
  collar.position.set(0, 0.56, 0.26);
  perro.add(collar);

  const geoOreja = registrar(new THREE.BoxGeometry(0.08, 0.16, 0.1));
  for (const dx of [-0.14, 0.14]) {
    const oreja = new THREE.Mesh(geoOreja, matHocico);
    oreja.position.set(dx, 0.72, 0.36);
    perro.add(oreja);
  }

  const patas = [];
  const geoPata = registrar(new THREE.CylinderGeometry(0.055, 0.05, 0.32, 6));
  for (const dx of [-0.14, 0.14]) {
    for (const dz of [-0.28, 0.28]) {
      const pata = new THREE.Mesh(geoPata, matPelaje);
      pata.position.set(dx, 0.16, dz);
      pata.castShadow = true;
      perro.add(pata);
      patas.push(pata);
    }
  }

  const cola = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.04, 0.05, 0.34, 6)), matPelaje);
  cola.position.set(0, 0.62, -0.46);
  cola.rotation.x = -0.65;
  perro.add(cola);

  return { grupo: perro, cola, patas };
}

function crearPeatonToyBox(registrar, colorPoncho = 0xe11d48, colorSombrero = 0xf59e0b) {
  const persona = new THREE.Group();
  const matSombrero = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: colorSombrero }));

  const rigBundle = crearRigRepartidorProcedural({
    modo: 'peaton',
    nombre: 'rig_peaton_andino',
    colorChaleco: colorPoncho,
    colorPantalon: 0x1e293b,
    colorPiel: 0xe6b89c,
    registrar
  });
  persona.add(rigBundle.raiz);

  const sombreroGrupo = new THREE.Group();
  const ala = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.42, 0.44, 0.06, 12)), matSombrero);
  sombreroGrupo.add(ala);
  const copa = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 10)), matSombrero);
  copa.position.y = 0.12;
  sombreroGrupo.add(copa);
  rigBundle.sockets.acoplarObjeto('sombrero', sombreroGrupo);

  const brazos = new THREE.Group();
  persona.add(brazos);

  return {
    grupo: persona,
    brazos,
    rig: rigBundle.controlador,
    sockets: rigBundle.sockets,
    rigBundle
  };
}

function crearVehiculoTrafico3D(tipo, registrar) {
  const veh = new THREE.Group();
  const esQuitanieves = tipo === 'quitanieves';
  const esContrario = tipo === 'auto-contrario';
  const colorCarroceria = esQuitanieves ? 0xf59e0b : esContrario ? 0xef4444 : 0x3b82f6;
  const largo = esQuitanieves ? 4.9 : 3.9;
  const ancho = esQuitanieves ? 2.25 : 1.9;
  const altoBase = esQuitanieves ? 0.95 : 0.65;

  const matCarroceria = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: colorCarroceria })),
    'metalVehiculo',
    { repetirX: 1, repetirY: 1 }
  );
  const matCabina = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: esQuitanieves ? 0x1e293b : 0xf8fafc }));
  const matRueda = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x111827 })),
    'neumaticoBanda',
    { repetirX: 2, repetirY: 1 }
  );
  const matFaro = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: esContrario ? 2.6 : 1.2
  }));
  const matFreno = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.4
  }));

  const chasis = new THREE.Mesh(registrar(new THREE.BoxGeometry(ancho, altoBase, largo)), matCarroceria);
  chasis.position.y = 0.42 + altoBase * 0.5;
  chasis.castShadow = true;
  chasis.receiveShadow = true;
  veh.add(chasis);

  const cabina = new THREE.Mesh(registrar(new THREE.BoxGeometry(ancho * 0.84, esQuitanieves ? 0.92 : 0.68, largo * 0.48)), matCabina);
  cabina.position.set(0, 0.42 + altoBase + (esQuitanieves ? 0.42 : 0.3), esQuitanieves ? 0.45 : -0.1);
  cabina.castShadow = true;
  veh.add(cabina);

  if (esQuitanieves) {
    const matPala = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfacc15 }));
    const pala = new THREE.Mesh(registrar(new THREE.BoxGeometry(ancho + 0.65, 0.82, 0.28)), matPala);
    pala.position.set(0, 0.52, largo * 0.5 + 0.35);
    pala.rotation.y = 0.22;
    pala.castShadow = true;
    veh.add(pala);

    const baliza = new THREE.Mesh(
      registrar(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 8)),
      registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 2.2 }))
    );
    baliza.position.set(0, 2.38, 0.45);
    veh.add(baliza);
  }

  const geoRueda = registrar(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12));
  for (const ez of [-largo * 0.32, largo * 0.32]) {
    for (const lado of [-1, 1]) {
      const rueda = new THREE.Mesh(geoRueda, matRueda);
      rueda.rotation.z = Math.PI / 2;
      rueda.position.set(lado * (ancho * 0.5 + 0.04), 0.38, ez);
      rueda.castShadow = true;
      veh.add(rueda);
    }
  }

  const geoFaro = registrar(new THREE.BoxGeometry(0.28, 0.18, 0.12));
  for (const lado of [-1, 1]) {
    const faro = new THREE.Mesh(geoFaro, matFaro);
    faro.position.set(lado * (ancho * 0.32), 0.72, largo * 0.5 + 0.03);
    veh.add(faro);

    const luzTras = new THREE.Mesh(geoFaro, matFreno);
    luzTras.position.set(lado * (ancho * 0.32), 0.72, -largo * 0.5 - 0.03);
    veh.add(luzTras);
  }

  return { grupo: veh };
}

function crearTrenAndino3D(registrar) {
  const tren = new THREE.Group();
  const matLoco = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb91c1c })),
    'metalVehiculo',
    { repetirX: 2, repetirY: 1 }
  );
  const matVagon = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1d4ed8 })),
    'metalVehiculo',
    { repetirX: 2, repetirY: 1 }
  );
  const matTecho = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x334155 }));
  const matAmarillo = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfacc15 }));
  const matFoco = registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 3.0 }));
  const matRueda = vincularTexturaGoldSrc(
    registrar(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x0f172a })),
    'neumaticoBanda',
    { repetirX: 1, repetirY: 1 }
  );

  const loco = new THREE.Mesh(registrar(new THREE.BoxGeometry(5.6, 2.7, 2.8)), matLoco);
  loco.position.set(6.2, 1.85, 0);
  loco.castShadow = true;
  tren.add(loco);

  const nariz = new THREE.Mesh(registrar(new THREE.BoxGeometry(1.4, 1.8, 2.6)), matAmarillo);
  nariz.position.set(9.4, 1.35, 0);
  tren.add(nariz);

  const chimenea = new THREE.Mesh(registrar(new THREE.CylinderGeometry(0.28, 0.36, 1.1, 10)), matTecho);
  chimenea.position.set(8.2, 3.65, 0);
  tren.add(chimenea);

  const foco = new THREE.Mesh(registrar(new THREE.SphereGeometry(0.35, 10, 8)), matFoco);
  foco.position.set(10.1, 2.1, 0);
  tren.add(foco);

  for (let v = 0; v < 2; v++) {
    const vx = 0.2 - v * 6.2;
    const vagon = new THREE.Mesh(registrar(new THREE.BoxGeometry(5.6, 2.5, 2.75)), v % 2 === 0 ? matVagon : matAmarillo);
    vagon.position.set(vx, 1.75, 0);
    vagon.castShadow = true;
    tren.add(vagon);

    const techo = new THREE.Mesh(registrar(new THREE.BoxGeometry(5.8, 0.26, 2.85)), matTecho);
    techo.position.set(vx, 3.12, 0);
    tren.add(techo);
  }

  const geoRueda = registrar(new THREE.CylinderGeometry(0.45, 0.45, 0.32, 10));
  for (let rx = -8; rx <= 8; rx += 3.2) {
    for (const dz of [-1.25, 1.25]) {
      const rueda = new THREE.Mesh(geoRueda, matRueda);
      rueda.rotation.x = Math.PI / 2;
      rueda.position.set(rx, 0.45, dz);
      tren.add(rueda);
    }
  }

  return { grupo: tren };
}

function resolverDefinicionMapa(idMapa) {
  if (!idMapa) {
    return DEFINICIONES_MAPAS[0];
  }
  return DEFINICIONES_MAPAS.find(item => item.id === idMapa) || DEFINICIONES_MAPAS[0];
}

export function crearEscenario(scene, idMapa = DEFINICIONES_MAPAS[0].id, opcionesEscenario = {}) {
  const catalogoEscenario = (opcionesEscenario && opcionesEscenario.catalogoAssets) || catalogoAssets;
  const grupo = new THREE.Group();
  if (scene && typeof scene.add === 'function') {
    scene.add(grupo);
  }

  const puestos = [];
  const obstaculos = [];
  const puenteActual = { zInicio: PUENTE.zInicio, zFin: PUENTE.zFin, ancho: ANCHO_CARRETERA + 2.4, tipo: 'colgante' };

  let mapaActual = resolverDefinicionMapa(idMapa);
  let recursosDescartables = [];
  let nubes = [];
  let llamas = [];
  let banderines = [];
  let barrerasAnimadas = [];
  let traficoVivoActores = [];
  let crucesFerroviariosActivos = [];
  let peligrosEspecialesActivos = [];
  let particulasClima = [];
  let ondasBocinaActivas = [];
  let animitasActivas = [];
  let grietasLavaAnimadas = [];
  let rafagasPuenteActivas = [];
  let ondasCharcosActivas = [];
  let grupoEventosDinamicos = null;
  let eventoDinamico3D = null;
  let climaDinamicoOverride = null;
  let nieblaDensidadActual = mapaActual.nieblaDensidad || 0.0028;
  let generadorInfinito = null;
  let segmentosInfinitosRenderizados = new Set();
  let vientoLateralActual = 0;
  let rafagaActivaActual = false;
  let humoFogata = [];
  let mascotaPatio = null;
  let perroHubPatio = null;
  let trofeosGiratorios = [];
  let actoresCinematica = null;
  let modoEscenario = 'ruta';
  let nivelCasaHub = 1;
  let orbitaHubAngulo = 0.55;
  let cinematicaEstado = {
    activa: false,
    tiempo: 0,
    duracion: DURACION_CINEMATICA_INTRO,
    progreso: 0,
    acto: 1,
    subtitulo: ACTOS_CINEMATICA_INTRO[0].subtitulo,
    terminada: false
  };
  let texturaRioActiva = null;
  let materialRioActivo = null;
  let tiempoInterno = 0;
  let generacionEscena = 0;
  let rigsGLBActivos = [];
  const alActivarCruceTren =
    opcionesEscenario && typeof opcionesEscenario.alActivarCruceTren === 'function'
      ? opcionesEscenario.alActivarCruceTren
      : null;
  function crearEstadoModelosGLBVacio() {
    return {
      hub: {},
      obstaculos: 0,
      llamas: 0,
      perros: 0,
      peatones: 0,
      trenes: 0,
      barrerasTren: 0,
      autosTrafico: 0,
      vagonetas: 0,
      puestosEntrega: 0,
      arcosAguayo: 0,
      faroles: 0,
      puentesModulo: 0,
      tunelesModulo: 0,
      arboles: 0,
      animitas: 0
    };
  }
  let modelosGLBCargados = crearEstadoModelosGLBVacio();
  let promesasGLBActivas = [];

  function registrarRecurso(recurso) {
    if (recurso && typeof recurso.dispose === 'function') {
      recursosDescartables.push(recurso);
    }
    return recurso;
  }

  function registrarPromesaGLB(promesa) {
    if (!promesa || typeof promesa.then !== 'function') {
      return promesa;
    }
    promesasGLBActivas.push(promesa);
    const limpiar = () => {
      const idx = promesasGLBActivas.indexOf(promesa);
      if (idx >= 0) {
        promesasGLBActivas.splice(idx, 1);
      }
    };
    promesa.then(limpiar, limpiar);
    return promesa;
  }

  function hidratarObstaculoPackGLB(contenedor, meshFallback, nombreNodo, escala, gen) {
    if (!catalogoEscenario || typeof catalogoEscenario.obtenerSubmodeloPackGLB !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .obtenerSubmodeloPackGLB('obstaculosPack', nombreNodo)
        .then((sub) => {
          if (gen !== generacionEscena || !sub || !sub.escena || !contenedor) {
            return null;
          }
          const modelo = sub.escena;
          modelo.name = `${nombreNodo}_glb`;
          if (escala) {
            modelo.scale.set(escala.x, escala.y, escala.z);
          }
          GltfModelNormalizer.normalizarMatricesLocales(modelo);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(modelo);
          if (meshFallback) {
            meshFallback.visible = false;
          }
          contenedor.add(modelo);
          modelosGLBCargados.obstaculos += 1;
          return modelo;
        })
        .catch(() => null)
    );
  }

  function hidratarLlamaGLB(llamaObj, gen, clipInicial = 'Walk') {
    if (!llamaObj || !llamaObj.grupo || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('llamaAndina')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'llama_andina_glb';
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          for (const hijo of llamaObj.grupo.children) {
            hijo.visible = false;
          }
          llamaObj.grupo.add(glb);
          const rigLlama = new SkeletonRigController({
            raiz: glb,
            modo: 'peaton',
            animaciones: res.animaciones || []
          });
          rigLlama.reproducirClip(clipInicial);
          llamaObj.rigGLB = rigLlama;
          rigsGLBActivos.push(rigLlama);
          modelosGLBCargados.llamas += 1;
          return { glb, rig: rigLlama };
        })
        .catch(() => null)
    );
  }

  function hidratarVehiculoExhibicionGLB(vehObj, claveModelo, gen) {
    if (!vehObj || !vehObj.grupo || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc(claveModelo)
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = `${claveModelo}_hub_glb`;
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          for (const hijo of vehObj.grupo.children) {
            hijo.visible = false;
          }
          vehObj.grupo.add(glb);
          vehObj.modeloGLB = glb;
          return glb;
        })
        .catch(() => null)
    );
  }

  function hidratarPerroPastorGLB(perroObj, gen, clipInicial = 'Walk') {
    if (!perroObj || !perroObj.grupo || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('perroPastor')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'perro_pastor_glb';
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          for (const hijo of perroObj.grupo.children) {
            hijo.visible = false;
          }
          perroObj.grupo.add(glb);
          const rigPerro = new SkeletonRigController({
            raiz: glb,
            modo: 'peaton',
            animaciones: res.animaciones || []
          });
          rigPerro.reproducirClip(clipInicial);
          perroObj.rigGLB = rigPerro;
          perroObj.modeloGLB = glb;
          rigsGLBActivos.push(rigPerro);
          modelosGLBCargados.perros += 1;
          return { glb, rig: rigPerro };
        })
        .catch(() => null)
    );
  }

  function hidratarPeatonAndinoGLB(peatonObj, gen, clipInicial = 'Walk') {
    if (!peatonObj || !peatonObj.grupo || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('peatonAndino')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'peaton_andino_glb';
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          for (const hijo of peatonObj.grupo.children) {
            hijo.visible = false;
          }
          peatonObj.grupo.add(glb);
          const rigPeaton = new SkeletonRigController({
            raiz: glb,
            modo: 'peaton',
            animaciones: res.animaciones || []
          });
          rigPeaton.reproducirClip(clipInicial);
          peatonObj.rigGLB = rigPeaton;
          peatonObj.modeloGLB = glb;
          rigsGLBActivos.push(rigPeaton);
          modelosGLBCargados.peatones += 1;
          return { glb, rig: rigPeaton };
        })
        .catch(() => null)
    );
  }

  function hidratarAutoTraficoGLB(vehObj, tipoTrafico, gen) {
    if (!vehObj || !vehObj.grupo || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    const colorTipo = tipoTrafico === 'quitanieves' ? 0xf59e0b : tipoTrafico === 'auto-contrario' ? 0xef4444 : 0x3b82f6;
    const escalaTipo = tipoTrafico === 'quitanieves' ? 1.18 : 1.0;
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('autoTrafico')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = `auto_trafico_${tipoTrafico}_glb`;
          glb.scale.setScalar(escalaTipo);
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          glb.traverse((nodo) => {
            if (nodo && nodo.material && !Array.isArray(nodo.material) && nodo.material.name === 'carroceria' && nodo.material.color && typeof nodo.material.color.setHex === 'function') {
              nodo.material.color.setHex(colorTipo);
              nodo.material.needsUpdate = true;
            }
          });
          const ruedas = ['rueda_fl', 'rueda_fr', 'rueda_rl', 'rueda_rr']
            .map((nombre) => (typeof glb.getObjectByName === 'function' ? glb.getObjectByName(nombre) : null))
            .filter(Boolean);
          for (const hijo of vehObj.grupo.children) {
            hijo.visible = false;
          }
          vehObj.grupo.add(glb);
          vehObj.modeloGLB = glb;
          vehObj.ruedasGLB = ruedas;
          modelosGLBCargados.autosTrafico += 1;
          return { glb, ruedas };
        })
        .catch(() => null)
    );
  }

  function hidratarTrenAndinoGLB(trenObj, gen) {
    if (!trenObj || !trenObj.grupo || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('trenAndino')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'tren_andino_glb';
          glb.rotation.y = Math.PI * 0.5;
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          for (const hijo of trenObj.grupo.children) {
            hijo.visible = false;
          }
          trenObj.grupo.add(glb);
          trenObj.modeloGLB = glb;
          modelosGLBCargados.trenes += 1;
          return glb;
        })
        .catch(() => null)
    );
  }

  function hidratarBarreraCruceTrenGLB(contenedor, fallbackNodos, cruceRegistro, gen) {
    if (!contenedor || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('barreraCruceTren')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'barrera_cruce_tren_glb';
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          const brazoNodo = typeof glb.getObjectByName === 'function' ? glb.getObjectByName('brazo_barrera') : null;
          if (brazoNodo) {
            brazoNodo.scale.x = 1.5;
            if (cruceRegistro && Array.isArray(cruceRegistro.brazosBarrera)) {
              cruceRegistro.brazosBarrera.push(brazoNodo);
            }
            if (cruceRegistro && Array.isArray(cruceRegistro.brazosBarreraGLB)) {
              cruceRegistro.brazosBarreraGLB.push(brazoNodo);
            }
          }
          for (const nodoFb of fallbackNodos || []) {
            if (nodoFb) {
              nodoFb.visible = false;
            }
          }
          contenedor.add(glb);
          modelosGLBCargados.barrerasTren += 1;
          return { glb, brazo: brazoNodo };
        })
        .catch(() => null)
    );
  }

  function hidratarVagonetaMinaGLB(vagCont, fallbackNodos, gen) {
    if (!vagCont || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('vagonetaMina')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'vagoneta_mina_glb';
          glb.rotation.y = Math.PI * 0.5;
          glb.scale.setScalar(1.15);
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          for (const nodoFb of fallbackNodos || []) {
            if (nodoFb) {
              nodoFb.visible = false;
            }
          }
          vagCont.add(glb);
          modelosGLBCargados.vagonetas += 1;
          return glb;
        })
        .catch(() => null)
    );
  }

  function hidratarPuestoEntregaGLB(cabinaCont, fallbackNodos, materialAguayo, indice, gen) {
    if (!cabinaCont || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('puestoEntrega')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = `puesto_entrega_${indice}_glb`;
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          const socketBanderin =
            (res.sockets && res.sockets.socket_banderin) ||
            (typeof glb.getObjectByName === 'function' ? glb.getObjectByName('socket_banderin') : null);
          if (socketBanderin && materialAguayo) {
            const banderinPuesto = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(0.95, 0.56)), materialAguayo);
            banderinPuesto.position.set(0.45, 0, 0);
            socketBanderin.add(banderinPuesto);
            banderines.push({ mesh: banderinPuesto, baseRot: 0, fase: indice * 1.7 + 0.4 });
          }
          for (const nodoFb of fallbackNodos || []) {
            if (nodoFb) {
              nodoFb.visible = false;
            }
          }
          cabinaCont.add(glb);
          modelosGLBCargados.puestosEntrega += 1;
          return { glb, socketBanderin };
        })
        .catch(() => null)
    );
  }

  function hidratarArcoAguayoGLB(arcoCont, fallbackNodos, opcionesEscala, gen) {
    if (!arcoCont || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('arcoAguayo')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'arco_aguayo_glb';
          if (opcionesEscala) {
            if (typeof opcionesEscala.rotY === 'number') {
              glb.rotation.y = opcionesEscala.rotY;
            }
            glb.scale.set(opcionesEscala.sx || 1, opcionesEscala.sy || 1, opcionesEscala.sz || 1);
          }
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          for (const nodoFb of fallbackNodos || []) {
            if (nodoFb) {
              nodoFb.visible = false;
            }
          }
          arcoCont.add(glb);
          modelosGLBCargados.arcosAguayo += 1;
          return glb;
        })
        .catch(() => null)
    );
  }

  function hidratarFarolAndinoGLB(farolCont, fallbackNodos, luzOpcional, gen) {
    if (!farolCont || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('farolAndino')
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const glb = res.escena;
          glb.name = 'farol_andino_glb';
          glb.scale.setScalar(1.35);
          GltfModelNormalizer.normalizarMatricesLocales(glb);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(glb);
          const socketLuz =
            (res.sockets && res.sockets.socket_luz_farol) ||
            (typeof glb.getObjectByName === 'function' ? glb.getObjectByName('socket_luz_farol') : null);
          if (luzOpcional && socketLuz && typeof socketLuz.add === 'function') {
            if (luzOpcional.parent && typeof luzOpcional.parent.remove === 'function') {
              luzOpcional.parent.remove(luzOpcional);
            }
            luzOpcional.position.set(0, 0, 0);
            socketLuz.add(luzOpcional);
          }
          for (const nodoFb of fallbackNodos || []) {
            if (nodoFb) {
              nodoFb.visible = false;
            }
          }
          farolCont.add(glb);
          modelosGLBCargados.faroles += 1;
          return { glb, socketLuz };
        })
        .catch(() => null)
    );
  }

  function hidratarPuenteColganteGLB(puenteCont, fallbackNodos, ancho, largoCanon, zCanon, gen) {
    if (!puenteCont || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('puenteModulo', { clonar: false })
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const largoBase = 12.0;
          const anchoBase = 9.2;
          const cantidad = Math.max(1, Math.round((largoCanon + 2) / largoBase));
          const escalaX = ancho / anchoBase;
          const escalaZ = (largoCanon + 2) / (cantidad * largoBase);
          const grupoPuente = new THREE.Group();
          grupoPuente.name = 'puente_colgante_modulos_glb';
          for (let k = 0; k < cantidad; k += 1) {
            const zMod = zCanon - (largoCanon + 2) * 0.5 + (k + 0.5) * (largoBase * escalaZ);
            const clon = typeof res.escena.clone === 'function' ? res.escena.clone(true) : res.escena;
            clon.position.set(0, 0, zMod);
            clon.scale.set(escalaX, 1, escalaZ);
            GltfModelNormalizer.normalizarMatricesLocales(clon);
            GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
            grupoPuente.add(clon);
          }
          for (const nodoFb of fallbackNodos || []) {
            if (nodoFb) {
              nodoFb.visible = false;
            }
          }
          puenteCont.add(grupoPuente);
          modelosGLBCargados.puentesModulo += cantidad;
          return grupoPuente;
        })
        .catch(() => null)
    );
  }

  function hidratarTunelMinaGLB(tunelCont, fallbackNodos, definicion, tunel, gen) {
    if (!tunelCont || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('tunelMinaModulo', { clonar: false })
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          const largoTunel = Math.abs(tunel.zInicio - tunel.zFin);
          const largoBase = 12.0;
          const cantidad = Math.max(1, Math.round(largoTunel / largoBase));
          const pasoZ = largoTunel / cantidad;
          const escalaZ = pasoZ / largoBase;
          const grupoTunel = new THREE.Group();
          grupoTunel.name = 'tunel_mina_modulos_glb';
          for (let k = 0; k < cantidad; k += 1) {
            const zMod = tunel.zInicio - (k + 0.5) * pasoZ;
            const cxMod = calcularCentroCarreteraMapa(definicion, zMod);
            const clon = typeof res.escena.clone === 'function' ? res.escena.clone(true) : res.escena;
            clon.position.set(cxMod, 0, zMod);
            clon.scale.set(1.05, 1.05, escalaZ);
            GltfModelNormalizer.normalizarMatricesLocales(clon);
            GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
            grupoTunel.add(clon);
          }
          for (const nodoFb of fallbackNodos || []) {
            if (nodoFb) {
              nodoFb.visible = false;
            }
          }
          tunelCont.add(grupoTunel);
          modelosGLBCargados.tunelesModulo += cantidad;
          return grupoTunel;
        })
        .catch(() => null)
    );
  }

  function hidratarArbolesPackGLB(entradasArbol, gen) {
    if (!Array.isArray(entradasArbol) || entradasArbol.length === 0 || !catalogoEscenario || typeof catalogoEscenario.obtenerSubmodeloPackGLB !== 'function') {
      return Promise.resolve(null);
    }
    const submodelosUnicos = Array.from(new Set(entradasArbol.map((e) => e.submodelo)));
    return registrarPromesaGLB(
      Promise.allSettled(
        submodelosUnicos.map(async (nombreNodo) => {
          const res = await catalogoEscenario.obtenerSubmodeloPackGLB('arbolAndinoPack', nombreNodo);
          return [nombreNodo, res && res.escena ? res.escena : null];
        })
      ).then((resultados) => {
        if (gen !== generacionEscena) {
          return null;
        }
        const prototipos = new Map();
        for (const r of resultados) {
          if (r.status === 'fulfilled' && r.value && r.value[1]) {
            prototipos.set(r.value[0], r.value[1]);
          }
        }
        if (prototipos.size === 0) {
          return null;
        }
        let hidratados = 0;
        for (const entrada of entradasArbol) {
          const proto = prototipos.get(entrada.submodelo);
          if (!proto || !entrada.contenedor) {
            continue;
          }
          const clon = typeof proto.clone === 'function' ? proto.clone(true) : proto;
          clon.name = `${entrada.submodelo}_glb`;
          if (clon.position && typeof clon.position.set === 'function') {
            clon.position.set(0, 0, 0);
          }
          GltfModelNormalizer.normalizarMatricesLocales(clon);
          GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
          for (const hijo of entrada.contenedor.children) {
            hijo.visible = false;
          }
          entrada.contenedor.add(clon);
          hidratados += 1;
        }
        modelosGLBCargados.arboles += hidratados;
        return hidratados;
      })
    );
  }

  function hidratarAnimitasPrecipicioGLB(entradasAnimita, gen) {
    if (!Array.isArray(entradasAnimita) || entradasAnimita.length === 0 || !catalogoEscenario || typeof catalogoEscenario.cargarModeloGLBGoldSrc !== 'function') {
      return Promise.resolve(null);
    }
    return registrarPromesaGLB(
      catalogoEscenario
        .cargarModeloGLBGoldSrc('animitaAndina', { clonar: false })
        .then((res) => {
          if (gen !== generacionEscena || !res || !res.escena) {
            return null;
          }
          for (const item of entradasAnimita) {
            const clon = typeof res.escena.clone === 'function' ? res.escena.clone(true) : res.escena;
            clon.scale.setScalar(1.05);
            GltfModelNormalizer.normalizarMatricesLocales(clon);
            GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
            for (const fb of item.fallback || []) {
              if (fb) {
                fb.visible = false;
              }
            }
            item.contenedor.add(clon);
            modelosGLBCargados.animitas += 1;
          }
          return true;
        })
        .catch(() => null)
    );
  }

  const normalizadorGltfEscenario = new GltfModelNormalizer();

  function limpiarEscenarioActual() {
    generacionEscena += 1;
    for (const rigGlb of rigsGLBActivos) {
      if (rigGlb && typeof rigGlb.destruir === 'function') {
        rigGlb.destruir();
      }
    }
    rigsGLBActivos = [];
    modelosGLBCargados = crearEstadoModelosGLBVacio();
    perroHubPatio = null;
    for (const actor of traficoVivoActores) {
      if (actor && actor.modelo && actor.modelo.rigBundle && typeof actor.modelo.rigBundle.destruir === 'function') {
        actor.modelo.rigBundle.destruir();
      }
    }
    if (actoresCinematica && actoresCinematica.repartidor && actoresCinematica.repartidor.rigBundle && typeof actoresCinematica.repartidor.rigBundle.destruir === 'function') {
      actoresCinematica.repartidor.rigBundle.destruir();
    }
    while (grupo.children.length > 0) {
      grupo.remove(grupo.children[0]);
    }
    for (const recurso of recursosDescartables) {
      try {
        if (recurso && recurso.isMaterial) {
          recurso.userData = { ...(recurso.userData || {}), descartado: true };
        }
        recurso.dispose();
      } catch {
      }
    }
    recursosDescartables = [];
    nubes = [];
    llamas = [];
    banderines = [];
    barrerasAnimadas = [];
    traficoVivoActores = [];
    crucesFerroviariosActivos = [];
    peligrosEspecialesActivos = [];
    particulasClima = [];
    ondasBocinaActivas = [];
    animitasActivas = [];
    grietasLavaAnimadas = [];
    rafagasPuenteActivas = [];
    ondasCharcosActivas = [];
    limpiarEventoDinamico3D();
    grupoEventosDinamicos = null;
    segmentosInfinitosRenderizados = new Set();
    vientoLateralActual = 0;
    rafagaActivaActual = false;
    humoFogata = [];
    mascotaPatio = null;
    trofeosGiratorios = [];
    actoresCinematica = null;
    texturaRioActiva = null;
    materialRioActivo = null;
    puestos.length = 0;
    obstaculos.length = 0;
  }

  function crearPasosConstruccionMapa(definicion) {
    let azar = null;
    let largoCanon = 0;
    let zCanon = 0;
    let texturaRoca = null;
    let materialAguayo = null;

    const clavesBioma = resolverClavesTexturaBioma(definicion);

    return [
      {
        porcentaje: 18,
        etapa: 'Generando cielo y atmósfera del bioma...',
        ejecutar: () => {
          limpiarEscenarioActual();
          modoEscenario = 'ruta';
          cinematicaEstado.activa = false;
          mapaActual = definicion;
          puenteActual.zInicio = definicion.puente.zInicio;
          puenteActual.zFin = definicion.puente.zFin;
          puenteActual.ancho = definicion.puente.ancho;
          puenteActual.tipo = definicion.puente.tipo;
          azar = crearAzar(definicion.semilla);

          if (scene) {
            scene.background = new THREE.Color(definicion.fondoColor);
            scene.fog = new THREE.FogExp2(definicion.nieblaColor, definicion.nieblaDensidad);
          }

          const texturaCielo = crearTexturaCielo(definicion.cielo, definicion.estrellas, registrarRecurso);
          const materialCielo = vincularTexturaGoldSrc(
            registrarRecurso(
              new THREE.MeshBasicMaterial({
                map: texturaCielo || null,
                color: texturaCielo ? 0xffffff : definicion.fondoColor,
                side: THREE.BackSide,
                fog: false,
                depthWrite: false
              })
            ),
            clavesBioma.cielo,
            { repetir: false }
          );
          const domoCielo = new THREE.Mesh(
            registrarRecurso(new THREE.SphereGeometry(980, 24, 16)),
            materialCielo
          );
          domoCielo.position.set(0, 35, -LARGO_CARRETERA * 0.5);
          grupo.add(domoCielo);

          const luzHemi = new THREE.HemisphereLight(
            definicion.luces.hemiCielo,
            definicion.luces.hemiTierra,
            definicion.luces.hemiIntensidad
          );
          grupo.add(luzHemi);

          const sol = new THREE.DirectionalLight(definicion.luces.solColor, definicion.luces.solIntensidad);
          sol.position.set(...definicion.luces.solPos);
          sol.castShadow = true;
          sol.shadow.mapSize.set(2048, 2048);
          sol.shadow.camera.near = 15;
          sol.shadow.camera.far = 960;
          sol.shadow.camera.left = -180;
          sol.shadow.camera.right = 180;
          sol.shadow.camera.top = 460;
          sol.shadow.camera.bottom = -460;
          sol.shadow.bias = -0.0004;
          grupo.add(sol);
        }
      },
      {
        porcentaje: 38,
        etapa: 'Pintando terreno, cañón y río andino...',
        ejecutar: () => {
          const texturaTerreno = crearTexturaTerreno(definicion.terreno, registrarRecurso);
          const materialSuelo = vincularTexturaGoldSrc(
            registrarRecurso(
              GoldSrcMaterialFactory.crearMaterialDifuso({
                map: texturaTerreno || null,
                color: texturaTerreno ? 0xffffff : definicion.terreno.base
              })
            ),
            clavesBioma.terreno,
            { repetirX: 18, repetirY: 18 }
          );

          function agregarPlanoSuelo(zA, zB) {
            const largo = Math.abs(zB - zA);
            const plano = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(680, largo)), materialSuelo);
            plano.rotation.x = -Math.PI / 2;
            plano.position.set(0, 0, (zA + zB) * 0.5);
            plano.receiveShadow = true;
            grupo.add(plano);
          }

          agregarPlanoSuelo(55, puenteActual.zInicio);
          agregarPlanoSuelo(puenteActual.zFin, -LARGO_CARRETERA - 140);

          largoCanon = puenteActual.zInicio - puenteActual.zFin;
          zCanon = (puenteActual.zInicio + puenteActual.zFin) * 0.5;
          texturaRoca = crearTexturaRocaAndina(definicion.rocaColores, registrarRecurso);
          const materialRocaPared = vincularTexturaGoldSrc(
            registrarRecurso(
              GoldSrcMaterialFactory.crearMaterialDifuso({
                map: texturaRoca || null,
                color: texturaRoca ? 0xffffff : definicion.rocaColores[0],
                side: THREE.DoubleSide
              })
            ),
            clavesBioma.roca,
            { repetirX: 6, repetirY: 2 }
          );

          const fondoCanon = new THREE.Mesh(
            registrarRecurso(new THREE.PlaneGeometry(680, largoCanon)),
            registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x26211c }))
          );
          fondoCanon.rotation.x = -Math.PI / 2;
          fondoCanon.position.set(0, -14.2, zCanon);
          fondoCanon.receiveShadow = true;
          grupo.add(fondoCanon);

          for (const zPared of [puenteActual.zInicio, puenteActual.zFin]) {
            const pared = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(680, 14.5)), materialRocaPared);
            pared.position.set(0, -7.1, zPared);
            grupo.add(pared);
          }

          texturaRioActiva = crearTexturaRio(definicion.rio, registrarRecurso);
          materialRioActivo = vincularTexturaGoldSrc(
            registrarRecurso(
              GoldSrcMaterialFactory.crearMaterialDifuso({
                map: texturaRioActiva || null,
                color: texturaRioActiva ? 0xffffff : definicion.rio.base,
                emissive: definicion.rio.emisivo,
                emissiveIntensity: 0.35
              })
            ),
            clavesBioma.rio,
            {
              repetirX: 10,
              repetirY: 2,
              alCargar: (tex) => {
                texturaRioActiva = tex;
              }
            }
          );
          const rio = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(680, largoCanon * 0.7)), materialRioActivo);
          rio.rotation.x = -Math.PI / 2;
          rio.position.set(0, -13.4, zCanon);
          grupo.add(rio);
        }
      },
      {
        porcentaje: 60,
        etapa: 'Trazando carretera, rampas y puente...',
        ejecutar: () => {
          const texturaAsfalto = crearTexturaAsfalto(definicion.asfalto, registrarRecurso);
          const materialAsfalto = vincularTexturaGoldSrc(
            registrarRecurso(
              GoldSrcMaterialFactory.crearMaterialDifuso({
                map: texturaAsfalto || null,
                color: texturaAsfalto ? 0xffffff : definicion.asfalto.base
              })
            ),
            clavesBioma.asfalto,
            { repetirX: 1, repetirY: 1 }
          );
          const materialTalud = vincularTexturaGoldSrc(
            registrarRecurso(
              GoldSrcMaterialFactory.crearMaterialDifuso({
                map: texturaRoca || null,
                color: texturaRoca ? 0xffffff : definicion.rocaColores[0],
                side: THREE.DoubleSide
              })
            ),
            clavesBioma.roca,
            { repetirX: 2, repetirY: 2 }
          );

          const pasosPre = Math.max(96, Math.round(Math.abs(12 - puenteActual.zInicio) / 2.4));
          const tramoPrevio = new THREE.Mesh(
            registrarRecurso(crearGeometriaCintaCarretera(definicion, ANCHO_CARRETERA, 12, puenteActual.zInicio, pasosPre, 0.06, false)),
            materialAsfalto
          );
          tramoPrevio.receiveShadow = true;
          grupo.add(tramoPrevio);

          const taludPrevio = new THREE.Mesh(
            registrarRecurso(crearGeometriaTaludCarretera(definicion, ANCHO_CARRETERA, 12, puenteActual.zInicio, pasosPre)),
            materialTalud
          );
          taludPrevio.receiveShadow = true;
          grupo.add(taludPrevio);

          const pasosPost = Math.max(110, Math.round(Math.abs(puenteActual.zFin - (-LARGO_CARRETERA - 8)) / 2.4));
          const tramoPosterior = new THREE.Mesh(
            registrarRecurso(crearGeometriaCintaCarretera(definicion, ANCHO_CARRETERA, puenteActual.zFin, -LARGO_CARRETERA - 8, pasosPost, 0.06, false)),
            materialAsfalto
          );
          tramoPosterior.receiveShadow = true;
          grupo.add(tramoPosterior);

          const taludPosterior = new THREE.Mesh(
            registrarRecurso(crearGeometriaTaludCarretera(definicion, ANCHO_CARRETERA, puenteActual.zFin, -LARGO_CARRETERA - 8, pasosPost)),
            materialTalud
          );
          taludPosterior.receiveShadow = true;
          grupo.add(taludPosterior);

          const texturaHielo = definicion.tramosHielo.length > 0 ? crearTexturaHielo(registrarRecurso) : null;
          if (texturaHielo) {
            const materialHielo = vincularTexturaGoldSrc(
              registrarRecurso(
                GoldSrcMaterialFactory.crearMaterialDifuso({
                  map: texturaHielo,
                  transparent: true,
                  opacity: 0.82
                })
              ),
              'hieloGrietas',
              { repetirX: 1, repetirY: 5 }
            );
            for (const tramo of definicion.tramosHielo) {
              const hielo = new THREE.Mesh(
                registrarRecurso(crearGeometriaCintaCarretera(definicion, ANCHO_CARRETERA - 0.5, tramo.zInicio, tramo.zFin, 24, 0.095, false)),
                materialHielo
              );
              hielo.receiveShadow = true;
              grupo.add(hielo);
            }
          }

          if (definicion.rampas.length > 0) {
            const texturaRampa = crearTexturaRampa(registrarRecurso);
            const materialRampa = vincularTexturaGoldSrc(
              registrarRecurso(
                GoldSrcMaterialFactory.crearMaterialDifuso({
                  map: texturaRampa || null,
                  color: texturaRampa ? 0xffffff : 0xd97706
                })
              ),
              'rampaPeligro',
              { repetirX: 1, repetirY: 2 }
            );
            const materialSoporteRampa = registrarRecurso(
              GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f })
            );
            for (const rampa of definicion.rampas) {
              const zInicio = rampa.zCentro + rampa.largo * 0.5;
              const zFin = rampa.zCentro - rampa.largo * 0.5;
              const superficieRampa = new THREE.Mesh(
                registrarRecurso(crearGeometriaCintaCarretera(definicion, ANCHO_CARRETERA - 0.8, zInicio, zFin, 20, 0.11, true)),
                materialRampa
              );
              superficieRampa.castShadow = true;
              superficieRampa.receiveShadow = true;
              grupo.add(superficieRampa);

              const cx = calcularCentroCarreteraMapa(definicion, rampa.zCentro);
              const yBaseRampa = calcularElevacionBaseMapa(definicion, rampa.zCentro);
              const baseSoporte = new THREE.Mesh(
                registrarRecurso(new THREE.BoxGeometry(ANCHO_CARRETERA - 1.1, rampa.alto * 0.85, rampa.largo * 0.42)),
                materialSoporteRampa
              );
              baseSoporte.position.set(cx, yBaseRampa + rampa.alto * 0.42, rampa.zCentro - rampa.largo * 0.1);
              baseSoporte.castShadow = true;
              baseSoporte.receiveShadow = true;
              grupo.add(baseSoporte);
            }
          }

          const texturaAguayo = crearTexturaAguayo(registrarRecurso);
          materialAguayo = vincularTexturaGoldSrc(
            registrarRecurso(
              GoldSrcMaterialFactory.crearMaterialDifuso({
                map: texturaAguayo || null,
                color: texturaAguayo ? 0xffffff : 0xe11d48,
                side: THREE.DoubleSide
              })
            ),
            'aguayo',
            { repetirX: 1, repetirY: 1 }
          );

          construirPuente(definicion, largoCanon, zCanon, materialAguayo);

          const geoBolardo = registrarRecurso(new THREE.CylinderGeometry(0.14, 0.18, 0.95, 8));
          const geoTapaBolardo = registrarRecurso(new THREE.SphereGeometry(0.16, 8, 8));
          const matBolardo = vincularTexturaGoldSrc(
            registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf1f5f9 })),
            'senalTransito',
            { repetirX: 1, repetirY: 1 }
          );
          const matTapaBolardo = registrarRecurso(
            GoldSrcMaterialFactory.crearMaterialDifuso({
              color: definicion.conFaroles ? 0xfbbf24 : 0xf97316,
              emissive: definicion.conFaroles ? 0xf59e0b : 0x000000,
              emissiveIntensity: definicion.conFaroles ? 0.7 : 0
            })
          );
          for (let z = 4; z >= -LARGO_CARRETERA; z -= 22) {
            if (z <= puenteActual.zInicio + 4 && z >= puenteActual.zFin - 4) {
              continue;
            }
            if (estaEnExclusionEstructura(definicion, z, 8)) {
              continue;
            }
            const cx = calcularCentroCarreteraMapa(definicion, z);
            const yBase = calcularElevacionBaseMapa(definicion, z);
            const precipicio = obtenerPrecipicioEn(definicion, z);
            for (const lado of [-1, 1]) {
              if (precipicio && precipicio.lado === lado) {
                continue;
              }
              const puestoCerca = definicion.puestosBase.some(p => Math.abs(z - p.z) < ZONA_EXCLUSION_PUESTO_M && p.lado === lado);
              if (puestoCerca) {
                continue;
              }
              const atajoCerca = (definicion.atajos || []).some(
                a => a.lado === lado && z <= a.zInicio + 8 && z >= a.zFin - 8
              );
              if (atajoCerca) {
                continue;
              }
              const bx = cx + lado * (ANCHO_CARRETERA * 0.5 + 0.75);
              const poste = new THREE.Mesh(geoBolardo, matBolardo);
              poste.position.set(bx, yBase + 0.48, z);
              poste.castShadow = true;
              grupo.add(poste);
              const tapa = new THREE.Mesh(geoTapaBolardo, matTapaBolardo);
              tapa.position.set(bx, yBase + 0.98, z);
              grupo.add(tapa);
            }
          }
          construirAtajos(definicion, materialTalud);
          construirZonasBaches(definicion);
          construirAnimitasPrecipicio(definicion);
        }
      },
      {
        porcentaje: 82,
        etapa: 'Levantando cordillera, bioma y clima dinámico...',
        ejecutar: () => {
          construirMontanas(definicion, texturaRoca, azar);
          construirArboles(definicion, azar);
          construirLlamas(definicion, materialAguayo, azar);
          construirNubes(definicion, azar);
          if (definicion.conFaroles) {
            construirFarolesNocturnos(definicion);
          }
          construirPropsBioma(definicion, materialAguayo, azar);
          construirClima3D(definicion, azar);
        }
      },
      {
        porcentaje: 100,
        etapa: 'Calibrando puestos, tráfico vivo, trenes y OBB al 85%...',
        ejecutar: () => {
          construirPuestosEntrega(definicion, materialAguayo);
          construirObstaculos(definicion, texturaRoca);
          construirBarrerasMoviles(definicion);
          construirCrucesFerroviarios(definicion);
          construirPeligrosEspeciales(definicion, texturaRoca);
          construirTraficoVivo(definicion, materialAguayo, azar);
        }
      }
    ];
  }

  function construirMapa(definicion, alProgreso = null) {
    const pasos = crearPasosConstruccionMapa(definicion);
    for (const paso of pasos) {
      paso.ejecutar();
      if (typeof alProgreso === 'function') {
        alProgreso(paso.porcentaje, paso.etapa);
      }
    }
  }

  async function construirMapaProgresivo(definicion, alProgreso = null) {
    const clavesBioma = resolverClavesTexturaBioma(definicion);
    const clavesPreload = [
      clavesBioma.cielo,
      clavesBioma.terreno,
      clavesBioma.roca,
      clavesBioma.rio,
      clavesBioma.asfalto,
      clavesBioma.puente,
      'aguayo',
      'barrilPeligro',
      'cajaFragil',
      'follajeAndino',
      'nieve'
    ];
    await Promise.allSettled(
      clavesPreload.map((clave) => catalogoAssets.cargarTexturaGoldSrc(clave, { repetir: clave !== clavesBioma.cielo }))
    );
    const pasos = crearPasosConstruccionMapa(definicion);
    const esperarFrame = () =>
      typeof requestAnimationFrame === 'function'
        ? new Promise(resolve => requestAnimationFrame(() => resolve()))
        : Promise.resolve();
    for (const paso of pasos) {
      paso.ejecutar();
      if (typeof alProgreso === 'function') {
        alProgreso(paso.porcentaje, paso.etapa);
      }
      await esperarFrame();
    }
  }

  function construirAtajos(definicion, materialTalud) {
    if (!definicion || !Array.isArray(definicion.atajos) || definicion.atajos.length === 0) {
      return;
    }
    const matPoste = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f }));
    const matFlecha = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.35
      })
    );
    const geoPoste = registrarRecurso(new THREE.CylinderGeometry(0.11, 0.14, 2.2, 6));
    const geoFlecha = registrarRecurso(new THREE.BoxGeometry(1.3, 0.45, 0.14));

    for (const atajo of definicion.atajos) {
      const claveTex =
        atajo.superficie === 'hielo'
          ? 'hieloGrietas'
          : atajo.superficie === 'arena'
            ? 'terrenoArena'
            : atajo.superficie === 'roca' || atajo.superficie === 'piedra'
              ? 'rocaAndina'
              : 'trocha';
      const colorBase =
        atajo.superficie === 'hielo'
          ? 0xdbeafe
          : atajo.superficie === 'arena'
            ? 0xeab308
            : atajo.superficie === 'roca' || atajo.superficie === 'piedra'
              ? 0x78716c
              : 0x8c6239;
      const matAtajo = vincularTexturaGoldSrc(
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: colorBase, side: THREE.DoubleSide })),
        claveTex,
        { repetirX: 1, repetirY: 6 }
      );
      const pasos = 28;
      const posiciones = [];
      const uvs = [];
      const indices = [];
      let dist = 0;
      let prevPt = calcularCentroAtajo(definicion, atajo, atajo.zInicio);
      let prevZ = atajo.zInicio;
      for (let i = 0; i <= pasos; i++) {
        const t = i / pasos;
        const z = atajo.zInicio + (atajo.zFin - atajo.zInicio) * t;
        const pt = calcularCentroAtajo(definicion, atajo, z);
        const mitad = pt.ancho * 0.5;
        if (i > 0) {
          dist += Math.hypot(pt.x - prevPt.x, z - prevZ);
          prevPt = pt;
          prevZ = z;
        }
        const v = dist / 8;
        posiciones.push(pt.x - mitad, pt.y + 0.08, z, pt.x + mitad, pt.y + 0.08, z);
        uvs.push(0, v, 1, v);
        if (i < pasos) {
          const base = i * 2;
          indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
      }
      const geoAtajo = registrarRecurso(new THREE.BufferGeometry());
      geoAtajo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
      geoAtajo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geoAtajo.setIndex(indices);
      geoAtajo.computeVertexNormals();
      const cinta = new THREE.Mesh(geoAtajo, matAtajo);
      cinta.receiveShadow = true;
      grupo.add(cinta);

      const ptEntrada = calcularCentroAtajo(definicion, atajo, atajo.zInicio - 2);
      const poste = new THREE.Mesh(geoPoste, matPoste);
      poste.position.set(ptEntrada.x + (atajo.lado || 1) * (ptEntrada.ancho * 0.5 + 0.6), ptEntrada.y + 1.1, atajo.zInicio - 2);
      grupo.add(poste);
      const flecha = new THREE.Mesh(geoFlecha, matFlecha);
      flecha.position.set(poste.position.x, ptEntrada.y + 2.05, poste.position.z);
      flecha.rotation.y = (atajo.lado || 1) * 0.35;
      grupo.add(flecha);
      if (materialTalud && ptEntrada.y > 1.2) {
        const baseSoporte = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(ptEntrada.ancho, ptEntrada.y, 4)), materialTalud);
        baseSoporte.position.set(ptEntrada.x, ptEntrada.y * 0.5, atajo.zInicio - 2);
        grupo.add(baseSoporte);
      }
    }
  }

  function construirZonasBaches(definicion) {
    if (!definicion || !Array.isArray(definicion.zonasBaches) || definicion.zonasBaches.length === 0) {
      return;
    }
    const matBache = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({
        color: 0x26211c,
        side: THREE.DoubleSide
      })
    );
    const geoBache = registrarRecurso(new THREE.CylinderGeometry(0.68, 0.52, 0.06, 7));
    for (const zona of definicion.zonasBaches) {
      for (let z = zona.zInicio - 3; z >= zona.zFin + 3; z -= 6.5) {
        const cx = calcularCentroCarreteraMapa(definicion, z);
        const yBase = calcularElevacionBaseMapa(definicion, z);
        const desvio = Math.sin(z * 0.55) * (ANCHO_CARRETERA * 0.32);
        const parche = new THREE.Mesh(geoBache, matBache);
        parche.position.set(cx + desvio, yBase + 0.075, z);
        parche.scale.set(1.2, 1, 0.9);
        grupo.add(parche);
      }
    }
  }

  function construirAnimitasPrecipicio(definicion) {
    if (!definicion || !Array.isArray(definicion.tramosPrecipicio) || definicion.tramosPrecipicio.length === 0) {
      return;
    }
    const matPiedra = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x94a3b8 }));
    const matTecho = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb91c1c }));
    const matVela = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
    );
    const geoBase = registrarRecurso(new THREE.BoxGeometry(0.65, 0.95, 0.55));
    const geoTecho = registrarRecurso(new THREE.ConeGeometry(0.55, 0.45, 4));
    const geoVela = registrarRecurso(new THREE.CylinderGeometry(0.05, 0.06, 0.25, 6));
    const entradasAnimita = [];
    for (const prec of definicion.tramosPrecipicio) {
      const zMed = (prec.zInicio + prec.zFin) * 0.5;
      const cx = calcularCentroCarreteraMapa(definicion, zMed);
      const yBase = calcularElevacionBaseMapa(definicion, zMed);
      const ax = cx + prec.lado * (ANCHO_CARRETERA * 0.5 + 0.95);
      const cont = new THREE.Group();
      cont.position.set(ax, yBase, zMed);
      const base = new THREE.Mesh(geoBase, matPiedra);
      base.position.y = 0.48;
      cont.add(base);
      const techo = new THREE.Mesh(geoTecho, matTecho);
      techo.position.y = 1.15;
      techo.rotation.y = Math.PI / 4;
      cont.add(techo);
      const vela = new THREE.Mesh(geoVela, matVela);
      vela.position.set(0, 0.65, 0.34);
      cont.add(vela);
      grupo.add(cont);
      animitasActivas.push({ contenedor: cont, z: zMed, lado: prec.lado });
      entradasAnimita.push({ contenedor: cont, fallback: [base, techo, vela] });
    }
    if (entradasAnimita.length > 0) {
      hidratarAnimitasPrecipicioGLB(entradasAnimita, generacionEscena);
    }
  }

  function construirPuente(definicion, largoCanon, zCanon, materialAguayo) {
    const tipo = definicion.puente.tipo;
    const ancho = definicion.puente.ancho;

    if (tipo === 'colgante') {
      const texMadera = crearTexturaMadera(registrarRecurso);
      const matMadera = vincularTexturaGoldSrc(
        registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({
            map: texMadera || null,
            color: texMadera ? 0xffffff : 0x9c6639
          })
        ),
        'maderaTolva',
        { repetirX: 1, repetirY: 6 }
      );
      const matTorre = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb45309 }));
      const matCable = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x334155 }));

      const cubierta = new THREE.Mesh(
        registrarRecurso(new THREE.BoxGeometry(ancho, 0.65, largoCanon + 2)),
        matMadera
      );
      cubierta.position.set(0, -0.26, zCanon);
      cubierta.castShadow = true;
      cubierta.receiveShadow = true;
      const puenteFallback = new THREE.Group();
      puenteFallback.name = 'puente_colgante_fallback';
      puenteFallback.add(cubierta);
      const puenteContenedor = new THREE.Group();
      puenteContenedor.name = 'puente_colgante_contenedor';
      puenteContenedor.add(puenteFallback);
      grupo.add(puenteContenedor);

      const geoBaranda = registrarRecurso(new THREE.BoxGeometry(0.24, 0.95, largoCanon + 1));
      const geoTorre = registrarRecurso(new THREE.BoxGeometry(0.8, 9.2, 0.8));
      const geoTravesano = registrarRecurso(new THREE.BoxGeometry(ancho + 1.4, 0.65, 0.65));
      const geoPilar = registrarRecurso(new THREE.CylinderGeometry(0.75, 0.95, 14.5, 10));

      for (const zTorre of [puenteActual.zInicio - 4, puenteActual.zFin + 4]) {
        const travesano = new THREE.Mesh(geoTravesano, matTorre);
        travesano.position.set(0, 8.2, zTorre);
        travesano.castShadow = true;
        puenteFallback.add(travesano);
      }

      for (const lado of [-1, 1]) {
        const xBorde = lado * (ancho * 0.5 - 0.15);
        const baranda = new THREE.Mesh(geoBaranda, matTorre);
        baranda.position.set(xBorde, 0.55, zCanon);
        baranda.castShadow = true;
        puenteFallback.add(baranda);

        for (const zTorre of [puenteActual.zInicio - 4, puenteActual.zFin + 4]) {
          const torre = new THREE.Mesh(geoTorre, matTorre);
          torre.position.set(xBorde, 4.4, zTorre);
          torre.castShadow = true;
          puenteFallback.add(torre);

          const pilar = new THREE.Mesh(geoPilar, matTorre);
          pilar.position.set(xBorde * 0.85, -7.2, zTorre);
          puenteFallback.add(pilar);
        }

        const puntosCable = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const z = puenteActual.zInicio - 4 + (puenteActual.zFin + 4 - (puenteActual.zInicio - 4)) * t;
          const sag = Math.sin(t * Math.PI) * 4.4;
          puntosCable.push(new THREE.Vector3(xBorde, 8.2 - sag, z));
        }
        const curva = new THREE.CatmullRomCurve3(puntosCable);
        const cable = new THREE.Mesh(registrarRecurso(new THREE.TubeGeometry(curva, 24, 0.12, 6, false)), matCable);
        puenteFallback.add(cable);

        for (let i = 2; i <= 12; i += 2) {
          const pt = puntosCable[i];
          const altoTensor = pt.y - 0.5;
          const tensor = new THREE.Mesh(registrarRecurso(new THREE.CylinderGeometry(0.05, 0.05, altoTensor, 6)), matCable);
          tensor.position.set(pt.x, 0.5 + altoTensor * 0.5, pt.z);
          puenteFallback.add(tensor);

          const banderin = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(0.95, 0.65)), materialAguayo);
          banderin.position.set(pt.x, pt.y - 0.55, pt.z);
          banderin.rotation.y = Math.PI / 2;
          grupo.add(banderin);
          banderines.push({ mesh: banderin, baseRot: Math.PI / 2, fase: i * 0.7 + lado });
        }
      }
      hidratarPuenteColganteGLB(puenteContenedor, [puenteFallback], ancho, largoCanon, zCanon, generacionEscena);
      return;
    }

    if (tipo === 'metalico') {
      const texMetal = crearTexturaMetal(registrarRecurso);
      const matCubierta = vincularTexturaGoldSrc(
        registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({
            map: texMetal || null,
            color: texMetal ? 0xffffff : 0x64748b
          })
        ),
        'metalVehiculo',
        { repetirX: 1, repetirY: 10 }
      );
      const matAcero = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xd97706 })
      );
      const matPilar = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x475569 })
      );

      const cubierta = new THREE.Mesh(
        registrarRecurso(new THREE.BoxGeometry(ancho, 0.65, largoCanon + 2)),
        matCubierta
      );
      cubierta.position.set(0, -0.26, zCanon);
      cubierta.castShadow = true;
      cubierta.receiveShadow = true;
      grupo.add(cubierta);

      const tramos = 6;
      const paso = largoCanon / tramos;
      const geoVigaVert = registrarRecurso(new THREE.BoxGeometry(0.32, 4.6, 0.32));
      const geoVigaSup = registrarRecurso(new THREE.BoxGeometry(0.32, 0.32, largoCanon));
      const geoCruz = registrarRecurso(new THREE.BoxGeometry(ancho + 0.4, 0.28, 0.28));

      for (const lado of [-1, 1]) {
        const xBorde = lado * (ancho * 0.5 - 0.1);
        const vigaSuperior = new THREE.Mesh(geoVigaSup, matAcero);
        vigaSuperior.position.set(xBorde, 4.6, zCanon);
        grupo.add(vigaSuperior);

        const baranda = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(0.22, 0.9, largoCanon)), matAcero);
        baranda.position.set(xBorde, 0.55, zCanon);
        grupo.add(baranda);

        for (let i = 0; i <= tramos; i++) {
          const z = puenteActual.zInicio - i * paso;
          const viga = new THREE.Mesh(geoVigaVert, matAcero);
          viga.position.set(xBorde, 2.3, z);
          viga.castShadow = true;
          grupo.add(viga);

          if (i % 2 === 1) {
            const pilar = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(1.4, 14.4, 1.4)), matPilar);
            pilar.position.set(xBorde * 0.82, -7.2, z);
            grupo.add(pilar);
          }
        }
      }

      for (let i = 0; i <= tramos; i++) {
        const z = puenteActual.zInicio - i * paso;
        const travesano = new THREE.Mesh(geoCruz, matAcero);
        travesano.position.set(0, 4.65, z);
        grupo.add(travesano);
      }
      return;
    }

    const texPiedra = crearTexturaPiedraPuente(registrarRecurso);
    const matPiedra = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          map: texPiedra || null,
          color: texPiedra ? 0xffffff : 0x6b5f52
        })
      ),
      'piedraInca',
      { repetirX: 2, repetirY: 10 }
    );
    const matFarol = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.8
      })
    );

    const cubierta = new THREE.Mesh(
      registrarRecurso(new THREE.BoxGeometry(ancho, 0.8, largoCanon + 2)),
      matPiedra
    );
    cubierta.position.set(0, -0.34, zCanon);
    cubierta.castShadow = true;
    cubierta.receiveShadow = true;
    grupo.add(cubierta);

    for (const lado of [-1, 1]) {
      const xBorde = lado * (ancho * 0.5 - 0.2);
      const parapeto = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(0.45, 1.05, largoCanon + 1)), matPiedra);
      parapeto.position.set(xBorde, 0.58, zCanon);
      parapeto.castShadow = true;
      grupo.add(parapeto);

      for (const dz of [-12, 0, 12]) {
        const pilar = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(2.0, 14.5, 2.2)), matPiedra);
        pilar.position.set(xBorde * 0.78, -7.2, zCanon + dz);
        grupo.add(pilar);

        const farol = new THREE.Mesh(registrarRecurso(new THREE.SphereGeometry(0.32, 10, 10)), matFarol);
        farol.position.set(xBorde, 1.55, zCanon + dz);
        grupo.add(farol);
      }
    }
  }

  function construirMontanas(definicion, texturaRoca, azar) {
    const claveRocaMont = definicion.clima === 'caverna' ? 'rocaMinaCristal' : 'rocaCanon';
    const texturaNieve = crearTexturaNieve(registrarRecurso);
    const matNieve = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          map: texturaNieve || null,
          color: texturaNieve ? 0xffffff : 0xf8fafc
        })
      ),
      'nieve',
      { repetirX: 3, repetirY: 3 }
    );
    const materialesMont = definicion.rocaColores.map(hex =>
      vincularTexturaGoldSrc(
        registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({
            map: texturaRoca || null,
            color: hex
          })
        ),
        claveRocaMont,
        { repetirX: 2, repetirY: 2 }
      )
    );

    const geoBase = registrarRecurso(new THREE.CylinderGeometry(0.68, 1.0, 0.45, 9));
    const geoMedio = registrarRecurso(new THREE.CylinderGeometry(0.38, 0.72, 0.38, 9));
    const geoCumbre = registrarRecurso(new THREE.SphereGeometry(0.42, 10, 8));

    function agregarMontanaEscalonada(x, z, radio, alto, conCumbreNevada) {
      const mont = new THREE.Group();
      const mat = materialesMont[Math.floor(azar() * materialesMont.length)];

      const nivel1 = new THREE.Mesh(geoBase, mat);
      nivel1.scale.set(radio, alto, radio);
      nivel1.position.y = alto * 0.22;
      mont.add(nivel1);

      const nivel2 = new THREE.Mesh(geoMedio, mat);
      nivel2.scale.set(radio * 0.92, alto * 0.95, radio * 0.92);
      nivel2.position.y = alto * 0.56;
      mont.add(nivel2);

      const cumbre = new THREE.Mesh(geoCumbre, conCumbreNevada ? matNieve : mat);
      cumbre.scale.set(radio * 0.88, alto * 0.42, radio * 0.88);
      cumbre.position.y = alto * 0.78;
      mont.add(cumbre);

      mont.position.set(x, 0, z);
      mont.rotation.y = azar() * Math.PI * 2;
      grupo.add(mont);
    }

    for (const lado of [-1, 1]) {
      for (let i = 0; i < 32; i++) {
        const z = 34 - azar() * 386;
        if (z < puenteActual.zInicio + 24 && z > puenteActual.zFin - 24) {
          continue;
        }
        const radio = 13 + azar() * 19;
        const alto = 24 + azar() * 36;
        const x = lado * (radio + 24 + azar() * 48);
        const nevada = definicion.clima === 'atardecer' || alto > 38;
        agregarMontanaEscalonada(x, z, radio, alto, nevada);
      }
    }

    for (let i = 0; i < 8; i++) {
      const x = -140 + i * 40 + (azar() - 0.5) * 18;
      agregarMontanaEscalonada(x, -382, 26 + azar() * 12, 48 + azar() * 24, true);
    }
  }

  function construirArboles(definicion, azar) {
    if (definicion.tipoVegetacion === 'ninguno') {
      return;
    }
    const esPalmera = definicion.tipoVegetacion === 'palmera';
    const esTropical = definicion.tipoVegetacion === 'tropical';
    const matTronco = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: esPalmera ? 0x9a6b3f : 0x6b4423 })
    );
    const matCopas = definicion.arbolColores.map(hex =>
      vincularTexturaGoldSrc(
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: hex })),
        'follajeAndino',
        { repetirX: 1, repetirY: 1 }
      )
    );
    const matNieveCopa = definicion.arbolNevado
      ? registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf1f5f9 }))
      : null;

    const geoTronco = registrarRecurso(new THREE.CylinderGeometry(esPalmera ? 0.18 : 0.26, 0.38, esPalmera ? 5.2 : 2.3, 8));
    const geoEsfera = registrarRecurso(new THREE.SphereGeometry(1.35, 10, 8));
    const geoCapsula = registrarRecurso(new THREE.CapsuleGeometry(0.95, 1.35, 6, 10));
    const geoHojaPalma = esPalmera ? registrarRecurso(new THREE.BoxGeometry(0.55, 0.12, 2.6)) : null;

    const cantidadPorLado = esTropical ? 44 : 28;
    const entradasArbolGLB = [];
    for (const lado of [-1, 1]) {
      for (let i = 0; i < cantidadPorLado; i++) {
        const z = 22 - azar() * 344;
        if (z < puenteActual.zInicio + 9 && z > puenteActual.zFin - 9) {
          continue;
        }
        const cx = calcularCentroCarreteraMapa(definicion, z);
        const distanciaMin = esTropical ? 11.8 : 15.5;
        const x = cx + lado * (distanciaMin + azar() * 24);
        const escala = (esTropical ? 1.05 : 0.85) + azar() * 0.7;
        const arbol = new THREE.Group();

        const tronco = new THREE.Mesh(geoTronco, matTronco);
        tronco.position.y = esPalmera ? 2.6 : 1.15;
        if (esPalmera) {
          tronco.rotation.z = -lado * (0.08 + azar() * 0.14);
        }
        tronco.castShadow = true;
        arbol.add(tronco);

        const matCopa = matCopas[Math.floor(azar() * matCopas.length)];
        if (esPalmera && geoHojaPalma) {
          for (let h = 0; h < 6; h++) {
            const hoja = new THREE.Mesh(geoHojaPalma, matCopa);
            const ang = (h / 6) * Math.PI * 2;
            hoja.position.set(Math.cos(ang) * 1.1, 5.1, Math.sin(ang) * 1.1);
            hoja.rotation.y = -ang + Math.PI * 0.5;
            hoja.rotation.x = 0.35;
            hoja.castShadow = true;
            arbol.add(hoja);
          }
        } else if (i % 2 === 0) {
          const copaA = new THREE.Mesh(geoEsfera, matCopa);
          copaA.position.set(0, 3.0, 0);
          copaA.scale.set(esTropical ? 1.45 : 1.15, 0.95, esTropical ? 1.45 : 1.15);
          copaA.castShadow = true;
          arbol.add(copaA);

          const copaB = new THREE.Mesh(geoEsfera, matCopas[(i + 1) % matCopas.length]);
          copaB.position.set(0.6, 3.65, 0.3);
          copaB.scale.set(0.78, 0.75, 0.78);
          copaB.castShadow = true;
          arbol.add(copaB);

          const copaC = new THREE.Mesh(geoEsfera, matCopa);
          copaC.position.set(-0.55, 3.5, -0.35);
          copaC.scale.set(0.72, 0.7, 0.72);
          arbol.add(copaC);
        } else {
          const copaCap = new THREE.Mesh(geoCapsula, matCopa);
          copaCap.position.y = 3.55;
          copaCap.castShadow = true;
          arbol.add(copaCap);
        }

        if (matNieveCopa) {
          const gorroNieve = new THREE.Mesh(geoEsfera, matNieveCopa);
          gorroNieve.position.set(0, 4.45, 0);
          gorroNieve.scale.set(0.68, 0.36, 0.68);
          arbol.add(gorroNieve);
        }

        arbol.scale.setScalar(escala);
        arbol.position.set(x, 0, z);
        grupo.add(arbol);
        const submodeloArbol = esPalmera
          ? (i % 4 === 0 ? 'cactus_sierra' : 'palmera_dunas')
          : esTropical
            ? (i % 3 === 0 ? 'palmera_dunas' : 'pino_andino')
            : i % 5 === 0
              ? 'cactus_sierra'
              : i % 3 === 0
                ? 'ichu_mato'
                : 'pino_andino';
        entradasArbolGLB.push({ contenedor: arbol, submodelo: submodeloArbol });
      }
    }
    hidratarArbolesPackGLB(entradasArbolGLB, generacionEscena);
  }

  function construirLlamas(definicion, materialAguayo, azar) {
    const tonosLana = [0xfef3c7, 0xfde68a, 0xd6b08c, 0xf8fafc];
    const materialesBase = {
      geoCuerpo: registrarRecurso(new THREE.CapsuleGeometry(0.36, 0.66, 6, 10)),
      geoManta: registrarRecurso(new THREE.BoxGeometry(0.58, 0.36, 0.78)),
      geoCuello: registrarRecurso(new THREE.CylinderGeometry(0.14, 0.2, 0.85, 8)),
      geoCabeza: registrarRecurso(new THREE.SphereGeometry(0.24, 10, 8)),
      geoHocico: registrarRecurso(new THREE.BoxGeometry(0.26, 0.16, 0.2)),
      geoOreja: registrarRecurso(new THREE.ConeGeometry(0.06, 0.24, 6)),
      geoOjo: registrarRecurso(new THREE.SphereGeometry(0.04, 6, 6)),
      geoPata: registrarRecurso(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 6)),
      geoCola: registrarRecurso(new THREE.SphereGeometry(0.14, 6, 6)),
      hocico: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x9a7b64 })),
      ojo: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x111827 })),
      aguayo: materialAguayo
    };
    const materialesLana = tonosLana.map(hex =>
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: hex }))
    );

    const ubicacionesZ = [-22, -52, -96, -180, -238, -278];
    ubicacionesZ.forEach((z, idx) => {
      const lado = idx % 2 === 0 ? -1 : 1;
      const cx = calcularCentroCarreteraMapa(definicion, z);
      const x = cx + lado * (12.8 + azar() * 3.5);
      const rotY = lado > 0 ? Math.PI * 0.85 : Math.PI * 0.15;
      const llamaObj = crearLlamaToyBox(
        { ...materialesBase, lana: materialesLana[idx % materialesLana.length] },
        0.95 + azar() * 0.22,
        rotY
      );
      llamaObj.grupo.position.set(x, 0, z);
      grupo.add(llamaObj.grupo);
      const entradaLlama = { ...llamaObj, fase: idx * 1.1 };
      llamas.push(entradaLlama);
      hidratarLlamaGLB(entradaLlama, generacionEscena, 'Walk');
    });
  }

  function construirNubes(definicion, azar) {
    const matNube = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          color: definicion.nubeColor,
          transparent: true,
          opacity: definicion.nubeOpacidad
        })
      ),
      'neblinaParticula',
      { repetir: false }
    );
    const geoEsfera = registrarRecurso(new THREE.SphereGeometry(1, 12, 10));

    for (let i = 0; i < 16; i++) {
      const nube = new THREE.Group();
      const bolitas = 4 + (i % 3);
      for (let j = 0; j < bolitas; j++) {
        const radio = 2.8 + azar() * 2.6;
        const esfera = new THREE.Mesh(geoEsfera, matNube);
        esfera.scale.set(radio * 1.25, radio * 0.72, radio);
        esfera.position.set((j - (bolitas - 1) * 0.5) * 3.6, (azar() - 0.5) * 1.2, (azar() - 0.5) * 2.2);
        nube.add(esfera);
      }
      nube.position.set(-165 + azar() * 330, 44 + azar() * 22, 24 - azar() * 380);
      grupo.add(nube);
      nubes.push({ grupo: nube, velocidad: (1.1 + azar() * 1.4) * definicion.velocidadViento });
    }
  }

  function construirFarolesNocturnos(definicion) {
    const matPoste = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1e293b }));
    const matVidrio = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({
        color: 0xfef3c7,
        emissive: 0xf59e0b,
        emissiveIntensity: 2.2
      })
    );
    const geoPoste = registrarRecurso(new THREE.CylinderGeometry(0.11, 0.16, 5.4, 8));
    const geoBrazo = registrarRecurso(new THREE.BoxGeometry(1.1, 0.14, 0.14));
    const geoLinterna = registrarRecurso(new THREE.CylinderGeometry(0.28, 0.22, 0.58, 6));

    let lado = 1;
    let contadorLuces = 0;
    for (let z = -18; z > -LARGO_CARRETERA; z -= 26) {
      if (z <= puenteActual.zInicio + 2 && z >= puenteActual.zFin - 2) {
        continue;
      }
      const cx = calcularCentroCarreteraMapa(definicion, z);
      const x = cx + lado * (ANCHO_CARRETERA * 0.5 + 1.15);

      const farolCont = new THREE.Group();
      farolCont.position.set(x, 0, z);
      farolCont.rotation.y = lado > 0 ? Math.PI : 0;

      const poste = new THREE.Mesh(geoPoste, matPoste);
      poste.position.set(0, 2.7, 0);
      farolCont.add(poste);

      const brazo = new THREE.Mesh(geoBrazo, matPoste);
      brazo.position.set(0.5, 5.25, 0);
      farolCont.add(brazo);

      const linterna = new THREE.Mesh(geoLinterna, matVidrio);
      linterna.position.set(0.95, 4.95, 0);
      farolCont.add(linterna);

      let luzFarol = null;
      if (contadorLuces < 8 && contadorLuces % 2 === 0) {
        luzFarol = new THREE.PointLight(0xffcb77, 85, 42, 1.8);
        luzFarol.position.set(0.95, 4.8, 0);
        farolCont.add(luzFarol);
      }
      grupo.add(farolCont);
      hidratarFarolAndinoGLB(farolCont, [poste, brazo, linterna], luzFarol, generacionEscena);
      contadorLuces += 1;
      lado = -lado;
    }
  }

  function construirPuestosEntrega(definicion, materialAguayo) {
    const puestosMapa = construirPuestosDeMapa(definicion);
    const matPosteArco = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb45309 }));
    const matCabina = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef3c7 })),
      'adobe',
      { repetirX: 2, repetirY: 2 }
    );
    const matTechoCabina = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xdc2626 })),
      'calamina',
      { repetirX: 2, repetirY: 2 }
    );
    const matCajaPuesto = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf3e8d2 })),
      'cajaFragil',
      { repetirX: 1, repetirY: 1 }
    );
    const geoCajaPuesto = registrarRecurso(new THREE.BoxGeometry(0.75, 0.65, 0.75));
    const matVentana = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: definicion.conFaroles ? 1.4 : 0.35
      })
    );
    const matBahia = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x475569 }));

    puestosMapa.forEach((datos, indice) => {
      const cx = calcularCentroCarreteraMapa(definicion, datos.z);

      const accesoAncho = Math.abs(datos.x - cx) + datos.radio * 0.6;
      const acceso = new THREE.Mesh(
        registrarRecurso(new THREE.PlaneGeometry(accesoAncho, datos.radio * 2.2)),
        matBahia
      );
      acceso.rotation.x = -Math.PI / 2;
      acceso.position.set((cx + datos.x) * 0.5, 0.045, datos.z);
      acceso.receiveShadow = true;
      grupo.add(acceso);

      const materialBase = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          color: COLOR_PENDIENTE,
          emissive: COLOR_PENDIENTE,
          emissiveIntensity: 0.38
        })
      );
      const base = new THREE.Mesh(registrarRecurso(new THREE.CircleGeometry(datos.radio, 32)), materialBase);
      base.rotation.x = -Math.PI / 2;
      base.position.set(datos.x, 0.12, datos.z);
      base.receiveShadow = true;
      grupo.add(base);

      const materialAnillo = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          color: 0xffffff,
          emissive: COLOR_PENDIENTE,
          emissiveIntensity: 0.9
        })
      );
      const anillo = new THREE.Mesh(
        registrarRecurso(new THREE.RingGeometry(datos.radio - 0.45, datos.radio, 36)),
        materialAnillo
      );
      anillo.rotation.x = -Math.PI / 2;
      anillo.position.set(datos.x, 0.17, datos.z);
      grupo.add(anillo);

      const materialFaro = registrarRecurso(
        new THREE.MeshBasicMaterial({
          color: COLOR_PENDIENTE,
          transparent: true,
          opacity: 0.36,
          depthWrite: false
        })
      );
      const faro = new THREE.Mesh(
        registrarRecurso(new THREE.CylinderGeometry(datos.radio * 0.26, datos.radio * 0.38, 13, 16, 1, true)),
        materialFaro
      );
      faro.position.set(datos.x, 6.5, datos.z);
      grupo.add(faro);

      const arco = new THREE.Group();
      arco.position.set(datos.x, 0, datos.z);
      const arcoFallback = [];
      const geoPilarArco = registrarRecurso(new THREE.CylinderGeometry(0.22, 0.26, 6.4, 10));
      for (const dz of [-datos.radio * 0.85, datos.radio * 0.85]) {
        const pilar = new THREE.Mesh(geoPilarArco, matPosteArco);
        pilar.position.set(0, 3.2, dz);
        pilar.castShadow = true;
        arco.add(pilar);
        arcoFallback.push(pilar);
      }
      const viga = new THREE.Mesh(
        registrarRecurso(new THREE.BoxGeometry(0.38, 0.42, datos.radio * 1.85)),
        matPosteArco
      );
      viga.position.set(0, 6.3, 0);
      viga.castShadow = true;
      arco.add(viga);
      arcoFallback.push(viga);

      for (let b = -3; b <= 3; b++) {
        const banderin = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(0.9, 0.72)), materialAguayo);
        banderin.position.set(0, 5.65 - Math.abs(b) * 0.06, b * 1.02);
        banderin.rotation.y = Math.PI / 2;
        arco.add(banderin);
        banderines.push({ mesh: banderin, baseRot: Math.PI / 2, fase: indice * 2 + b * 0.5 });
      }
      grupo.add(arco);
      hidratarArcoAguayoGLB(
        arco,
        arcoFallback,
        { rotY: Math.PI * 0.5, sx: (datos.radio * 1.82) / 11.72, sy: 1, sz: 1 },
        generacionEscena
      );

      const xCabina = datos.x + datos.lado * (datos.radio + 2.3);
      const cabinaCont = new THREE.Group();
      cabinaCont.position.set(xCabina, 0, datos.z);
      cabinaCont.rotation.y = datos.lado > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      const cabina = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(3.2, 2.5, 3.2)), matCabina);
      cabina.position.set(0, 1.25, 0);
      cabina.castShadow = true;
      cabina.receiveShadow = true;
      cabinaCont.add(cabina);

      const ventana = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(1.2, 0.9, 0.12)), matVentana);
      ventana.position.set(0, 1.4, 1.6);
      cabinaCont.add(ventana);

      const techo = new THREE.Mesh(registrarRecurso(new THREE.ConeGeometry(2.8, 1.6, 4)), matTechoCabina);
      techo.position.set(0, 3.3, 0);
      techo.rotation.y = Math.PI / 4;
      techo.castShadow = true;
      cabinaCont.add(techo);

      const cajaPuesto = new THREE.Mesh(geoCajaPuesto, matCajaPuesto);
      cajaPuesto.position.set(1.15, 0.34, 1.9);
      cajaPuesto.castShadow = true;
      cabinaCont.add(cajaPuesto);
      grupo.add(cabinaCont);
      hidratarPuestoEntregaGLB(cabinaCont, [cabina, ventana, techo], materialAguayo, indice, generacionEscena);

      const cartel = crearCartelInteractivo(datos.nombre, registrarRecurso);
      cartel.sprite.position.set(datos.x, 8.6, datos.z);
      grupo.add(cartel.sprite);

      const confeti = crearSistemaConfeti(datos.x, datos.z, registrarRecurso);
      grupo.add(confeti.grupo);

      puestos.push({
        id: datos.id,
        nombre: datos.nombre,
        color: COLOR_PENDIENTE,
        x: datos.x,
        z: datos.z,
        posicion: { x: datos.x, y: 0, z: datos.z },
        radio: datos.radio,
        materialBase,
        materialAnillo,
        materialFaro,
        faro,
        cartel,
        confeti,
        completado: false,
        entregado: false
      });
    });
  }

  function construirObstaculos(definicion, texturaRoca) {
    const texBarril = crearTexturaBarril(registrarRecurso);
    const matRoca = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          map: texturaRoca || null,
          color: texturaRoca ? 0xffffff : 0x78716c,
          flatShading: true
        })
      ),
      definicion.clima === 'caverna' ? 'rocaMinaCristal' : 'rocaCanon',
      { repetirX: 1, repetirY: 1 }
    );
    const matBarril = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          map: texBarril || null,
          color: texBarril ? 0xffffff : 0xea580c
        })
      ),
      'barrilPeligro',
      { repetirX: 1, repetirY: 1 }
    );
    const matTronco = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78492a })),
      'maderaTolva',
      { repetirX: 2, repetirY: 1 }
    );

    const geoRoca = registrarRecurso(new THREE.DodecahedronGeometry(1.05, 0));
    const geoBarril = registrarRecurso(new THREE.CylinderGeometry(0.49, 0.5, 1.18, 14));
    const geoTronco = registrarRecurso(new THREE.CylinderGeometry(0.46, 0.48, 3.6, 12));

    definicion.obstaculos.forEach((datos, indice) => {
      const dims = DIMENSIONES_OBSTACULO[datos.tipo];
      const cx = calcularCentroCarreteraMapa(definicion, datos.z);
      const x = Number((cx + datos.offsetX).toFixed(2));
      const z = datos.z;
      const rotacionY = datos.rotacionY || 0;
      const yBase = calcularAlturaRampaMapa(definicion, x, z).altura;

      let mesh;
      if (datos.tipo === 'roca') {
        const contRoca = new THREE.Group();
        contRoca.position.set(x, yBase, z);
        contRoca.rotation.y = rotacionY + indice * 0.6;
        const rocaFallback = new THREE.Mesh(geoRoca, matRoca);
        rocaFallback.scale.set(1.02, 0.78, 1.02);
        rocaFallback.position.set(0, 0.72, 0);
        rocaFallback.castShadow = true;
        rocaFallback.receiveShadow = true;
        contRoca.add(rocaFallback);
        mesh = contRoca;
        hidratarObstaculoPackGLB(contRoca, rocaFallback, 'roca_andina', { x: 1.3, y: 1.55, z: 1.3 }, generacionEscena);
      } else if (datos.tipo === 'barril') {
        const contBarril = new THREE.Group();
        contBarril.position.set(x, yBase, z);
        const barrilFallback = new THREE.Mesh(geoBarril, matBarril);
        barrilFallback.position.set(0, 0.59, 0);
        barrilFallback.castShadow = true;
        barrilFallback.receiveShadow = true;
        contBarril.add(barrilFallback);
        mesh = contBarril;
        hidratarObstaculoPackGLB(contBarril, barrilFallback, 'barril_explosivo', { x: 1.25, y: 1.14, z: 1.25 }, generacionEscena);
      } else {
        mesh = new THREE.Mesh(geoTronco, matTronco);
        mesh.rotation.z = Math.PI / 2;
        mesh.rotation.y = rotacionY;
        mesh.position.set(x, yBase + 0.48, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }

      grupo.add(mesh);

      const halfExtents = { x: dims.ancho * 0.5, y: dims.alto * 0.5, z: dims.largo * 0.5 };
      obstaculos.push({
        id: `${datos.tipo} #${indice + 1}`,
        tipo: datos.tipo,
        x,
        z,
        posicion: { x, y: yBase, z },
        radio: dims.radio,
        halfExtents,
        rotacionY,
        dinamico: false,
        mesh,
        caja: calcularCajaRotada(x, z, dims.ancho, dims.largo, dims.alto, rotacionY, yBase)
      });
    });
  }

  function construirBarrerasMoviles(definicion) {
    if (!definicion.barrerasMoviles || definicion.barrerasMoviles.length === 0) {
      return;
    }
    const texBarrera = crearTexturaBarril(registrarRecurso);
    const matBarrera = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          map: texBarrera || null,
          color: texBarrera ? 0xffffff : 0xef4444
        })
      ),
      'barrilPeligro',
      { repetirX: 2, repetirY: 1 }
    );
    const matMarco = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x334155 }));
    const matLuz = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.9
      })
    );

    const dims = DIMENSIONES_OBSTACULO.barrera;
    const geoCuerpo = registrarRecurso(new THREE.BoxGeometry(dims.ancho, dims.alto * 0.72, dims.largo));
    const geoBaliza = registrarRecurso(new THREE.SphereGeometry(0.2, 8, 8));
    const geoPoste = registrarRecurso(new THREE.BoxGeometry(0.35, 1.8, 0.35));

    for (const cfg of definicion.barrerasMoviles) {
      const cx = calcularCentroCarreteraMapa(definicion, cfg.z);
      for (const lado of [-1, 1]) {
        const poste = new THREE.Mesh(geoPoste, matMarco);
        poste.position.set(cx + lado * (ANCHO_CARRETERA * 0.5 + 0.65), 0.9, cfg.z);
        poste.castShadow = true;
        grupo.add(poste);
      }

      const barreraGrupo = new THREE.Group();
      const viga = new THREE.Mesh(geoCuerpo, matBarrera);
      viga.position.y = 0.72;
      viga.castShadow = true;
      viga.receiveShadow = true;
      barreraGrupo.add(viga);

      const baliza = new THREE.Mesh(geoBaliza, matLuz);
      baliza.position.y = 1.24;
      barreraGrupo.add(baliza);

      const xInicial = cx + Math.sin(cfg.fase) * cfg.amplitud;
      barreraGrupo.position.set(xInicial, 0, cfg.z);
      grupo.add(barreraGrupo);

      const registro = {
        id: cfg.id,
        tipo: 'barrera',
        x: xInicial,
        z: cfg.z,
        posicion: { x: xInicial, y: 0, z: cfg.z },
        radio: dims.radio,
        halfExtents: { x: dims.ancho * 0.5, y: dims.alto * 0.5, z: dims.largo * 0.5 },
        rotacionY: 0,
        dinamico: true,
        mesh: barreraGrupo,
        caja: crearCajaAABB(xInicial, cfg.z, dims.ancho, dims.largo, dims.alto, 0)
      };
      obstaculos.push(registro);
      barrerasAnimadas.push({
        obstaculo: registro,
        baseX: cx,
        amplitud: cfg.amplitud,
        velocidad: cfg.velocidad,
        fase: cfg.fase,
        dims
      });
    }
  }

  function construirPropsBioma(definicion, materialAguayo, azar) {
    if (definicion.conFeria) {
      const matPoste = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f }));
      const coloresToldo = [0xe11d48, 0xf59e0b, 0x0ea5e9, 0x10b981, 0x8b5cf6];
      const geoPoste = registrarRecurso(new THREE.CylinderGeometry(0.1, 0.12, 2.8, 8));
      const geoToldo = registrarRecurso(new THREE.ConeGeometry(2.3, 1.1, 4));
      const geoMesa = registrarRecurso(new THREE.BoxGeometry(2.6, 0.9, 1.2));
      for (const zFeria of [-38, -104, -182, -264]) {
        const lado = zFeria % 4 === 0 ? 1 : -1;
        const cx = calcularCentroCarreteraMapa(definicion, zFeria);
        const fx = cx + lado * (ANCHO_CARRETERA * 0.5 + 4.4);
        const feria = new THREE.Group();
        const matToldo = registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({ color: coloresToldo[Math.abs(zFeria) % coloresToldo.length] })
        );
        const toldo = new THREE.Mesh(geoToldo, matToldo);
        toldo.position.y = 3.2;
        toldo.rotation.y = Math.PI / 4;
        toldo.castShadow = true;
        feria.add(toldo);
        const mesa = new THREE.Mesh(geoMesa, materialAguayo);
        mesa.position.y = 0.5;
        feria.add(mesa);
        for (const px of [-1.1, 1.1]) {
          for (const pz of [-1.1, 1.1]) {
            const p = new THREE.Mesh(geoPoste, matPoste);
            p.position.set(px, 1.4, pz);
            feria.add(p);
          }
        }
        feria.position.set(fx, 0, zFeria);
        grupo.add(feria);
      }
    }

    if (definicion.tramosCharcos && definicion.tramosCharcos.length > 0) {
      const matCharco = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          color: 0x0ea5e9,
          emissive: 0x0369a1,
          emissiveIntensity: 0.25,
          transparent: true,
          opacity: 0.72
        })
      );
      const matOndaCharco = registrarRecurso(
        new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      const geoOndaCharco = registrarRecurso(new THREE.RingGeometry(0.45, 0.72, 14));
      for (const tramo of definicion.tramosCharcos) {
        const charco = new THREE.Mesh(
          registrarRecurso(crearGeometriaCintaCarretera(definicion, ANCHO_CARRETERA - 0.6, tramo.zInicio, tramo.zFin, 18, 0.088, false)),
          matCharco
        );
        charco.receiveShadow = true;
        grupo.add(charco);
        for (let zOnda = tramo.zInicio - 4; zOnda >= tramo.zFin + 4; zOnda -= 9) {
          const cxOnda = calcularCentroCarreteraMapa(definicion, zOnda);
          const yOnda = calcularElevacionBaseMapa(definicion, zOnda);
          const ox = cxOnda + ((Math.abs(Math.round(zOnda)) % 3) - 1) * 2.1;
          const ondaMesh = new THREE.Mesh(geoOndaCharco, matOndaCharco);
          ondaMesh.rotation.x = -Math.PI / 2;
          ondaMesh.position.set(ox, yOnda + 0.105, zOnda);
          grupo.add(ondaMesh);
          ondasCharcosActivas.push({
            mesh: ondaMesh,
            fase: Math.abs(zOnda) * 0.27
          });
        }
      }
    }

    if (definicion.tramosBarro && definicion.tramosBarro.length > 0) {
      const matBarro = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x4b321c })
      );
      for (const tramo of definicion.tramosBarro) {
        const largo = Math.abs(tramo.zInicio - tramo.zFin);
        const zMid = (tramo.zInicio + tramo.zFin) * 0.5;
        const cx = calcularCentroCarreteraMapa(definicion, zMid);
        for (const lado of [-1, 1]) {
          const franja = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(3.2, largo)), matBarro);
          franja.rotation.x = -Math.PI / 2;
          franja.position.set(cx + lado * (ANCHO_CARRETERA * 0.5 + 1.8), 0.04, zMid);
          franja.receiveShadow = true;
          grupo.add(franja);
        }
      }
    }

    if (definicion.tramosTunel && definicion.tramosTunel.length > 0) {
      const matViga = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x5c3a21 }));
      const matTechoCaverna = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x2b2430, side: THREE.DoubleSide }));
      const matCristal = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x38bdf8, emissive: 0x7c3aed, emissiveIntensity: 1.65 })
      );
      const geoPilar = registrarRecurso(new THREE.BoxGeometry(0.48, 6.2, 0.48));
      const geoTravesano = registrarRecurso(new THREE.BoxGeometry(ANCHO_CARRETERA + 4.8, 0.52, 0.52));
      const geoCristal = registrarRecurso(new THREE.OctahedronGeometry(0.62, 0));

      for (const tunel of definicion.tramosTunel) {
        const largoTunel = Math.abs(tunel.zInicio - tunel.zFin);
        const zMed = (tunel.zInicio + tunel.zFin) * 0.5;
        const cxMed = calcularCentroCarreteraMapa(definicion, zMed);
        const tunelCont = new THREE.Group();
        const tunelFallback = new THREE.Group();
        const techo = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(ANCHO_CARRETERA + 8.5, 0.8, largoTunel)), matTechoCaverna);
        techo.position.set(cxMed, 6.45, zMed);
        tunelFallback.add(techo);

        for (let z = tunel.zInicio; z >= tunel.zFin; z -= 11) {
          const cx = calcularCentroCarreteraMapa(definicion, z);
          for (const lado of [-1, 1]) {
            const pilar = new THREE.Mesh(geoPilar, matViga);
            pilar.position.set(cx + lado * (ANCHO_CARRETERA * 0.5 + 1.9), 3.1, z);
            tunelFallback.add(pilar);

            const cristal = new THREE.Mesh(geoCristal, matCristal);
            cristal.position.set(cx + lado * (ANCHO_CARRETERA * 0.5 + 3.0), 1.4 + (Math.abs(z) % 3) * 0.7, z - 4);
            cristal.scale.set(0.85, 1.5, 0.85);
            tunelCont.add(cristal);
          }
          const vigaSup = new THREE.Mesh(geoTravesano, matViga);
          vigaSup.position.set(cx, 6.05, z);
          tunelFallback.add(vigaSup);
        }
        tunelCont.add(tunelFallback);
        grupo.add(tunelCont);
        hidratarTunelMinaGLB(tunelCont, [tunelFallback], definicion, tunel, generacionEscena);
      }
    }

    if (definicion.conAntorchas) {
      const matSoporte = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x451a03 }));
      const matLlama = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfde047, emissive: 0xf97316, emissiveIntensity: 2.5 })
      );
      const geoPalo = registrarRecurso(new THREE.CylinderGeometry(0.08, 0.1, 1.8, 6));
      const geoLlama = registrarRecurso(new THREE.ConeGeometry(0.24, 0.55, 6));
      let lucesAntorcha = 0;
      for (let z = -18; z > -LARGO_CARRETERA; z -= 24) {
        if (z <= puenteActual.zInicio + 2 && z >= puenteActual.zFin - 2) {
          continue;
        }
        const cx = calcularCentroCarreteraMapa(definicion, z);
        const lado = lucesAntorcha % 2 === 0 ? 1 : -1;
        const ax = cx + lado * (ANCHO_CARRETERA * 0.5 + 1.45);
        const palo = new THREE.Mesh(geoPalo, matSoporte);
        palo.position.set(ax, 1.5, z);
        grupo.add(palo);
        const llama = new THREE.Mesh(geoLlama, matLlama);
        llama.position.set(ax, 2.55, z);
        grupo.add(llama);
        if (lucesAntorcha < 8) {
          const luz = new THREE.PointLight(0xff7b29, 65, 34, 1.7);
          luz.position.set(ax, 2.75, z);
          grupo.add(luz);
        }
        lucesAntorcha += 1;
      }
    }

    if (definicion.conGuirnaldas) {
      const matPoste = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f }));
      const geoPoste = registrarRecurso(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 8));
      const geoBanderin = registrarRecurso(new THREE.PlaneGeometry(0.92, 0.72));
      const coloresFiesta = [0xff006e, 0xffbe0b, 0x3a86ff, 0x8338ec, 0x06d6a0];
      const matsFiesta = coloresFiesta.map(c =>
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: c, emissive: c, emissiveIntensity: 0.25, side: THREE.DoubleSide }))
      );
      for (let z = -26; z > -LARGO_CARRETERA + 16; z -= 34) {
        if (z <= puenteActual.zInicio + 4 && z >= puenteActual.zFin - 4) {
          continue;
        }
        const cx = calcularCentroCarreteraMapa(definicion, z);
        const arcoFiestaCont = new THREE.Group();
        arcoFiestaCont.position.set(cx, 0, z);
        const arcoFiestaFallback = [];
        for (const lado of [-1, 1]) {
          const poste = new THREE.Mesh(geoPoste, matPoste);
          poste.position.set(lado * (ANCHO_CARRETERA * 0.5 + 1.6), 3.1, 0);
          arcoFiestaCont.add(poste);
          arcoFiestaFallback.push(poste);
        }
        const arcoAguayo = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(ANCHO_CARRETERA + 3.4, 0.52, 0.32)), materialAguayo);
        arcoAguayo.position.set(0, 6.1, 0);
        arcoFiestaCont.add(arcoAguayo);
        arcoFiestaFallback.push(arcoAguayo);
        for (let b = -4; b <= 4; b++) {
          const banderin = new THREE.Mesh(geoBanderin, matsFiesta[Math.abs(b + Math.floor(Math.abs(z))) % matsFiesta.length]);
          banderin.position.set(b * 1.12, 5.45 - Math.abs(b) * 0.08, 0);
          arcoFiestaCont.add(banderin);
          banderines.push({ mesh: banderin, baseRot: 0, fase: z * 0.15 + b * 0.4 });
        }
        grupo.add(arcoFiestaCont);
        hidratarArcoAguayoGLB(arcoFiestaCont, arcoFiestaFallback, { sx: 1, sy: 1, sz: 1 }, generacionEscena);
      }
    }

    if (definicion.conLava) {
      const matLava = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          color: 0xf97316,
          emissive: 0xea580c,
          emissiveIntensity: 2.0
        })
      );
      for (let i = 0; i < 14; i++) {
        const zLava = -20 - i * 21;
        if (zLava <= puenteActual.zInicio + 4 && zLava >= puenteActual.zFin - 4) {
          continue;
        }
        const lado = i % 2 === 0 ? 1 : -1;
        const cx = calcularCentroCarreteraMapa(definicion, zLava);
        const grieta = new THREE.Mesh(
          registrarRecurso(new THREE.PlaneGeometry(2.6 + azar() * 2.4, 9 + azar() * 7)),
          matLava
        );
        grieta.rotation.x = -Math.PI / 2;
        grieta.rotation.z = (azar() - 0.5) * 0.65;
        grieta.position.set(cx + lado * (ANCHO_CARRETERA * 0.5 + 4.8 + azar() * 5), 0.05, zLava);
        grupo.add(grieta);
        grietasLavaAnimadas.push(matLava);
      }
    }
  }

  function construirClima3D(definicion, azar) {
    const tipo = definicion.tipoClimaParticulas || 'ninguno';
    const tieneVientoPuente = (definicion.vientoBase || 0) > 0 || definicion.id === 'puente-del-abismo';
    if (tieneVientoPuente) {
      const geoRafaga = registrarRecurso(new THREE.BoxGeometry(4.2, 0.09, 0.14));
      const matRafaga = registrarRecurso(
        new THREE.MeshBasicMaterial({
          color: definicion.id === 'puente-del-abismo' ? 0xfef3c7 : 0xe2e8f0,
          transparent: true,
          opacity: 0.52,
          depthWrite: false
        })
      );
      const largoPuente = Math.max(12, Math.abs(puenteActual.zInicio - puenteActual.zFin));
      const cantidadRafagas = definicion.id === 'puente-del-abismo' ? 24 : 14;
      for (let i = 0; i < cantidadRafagas; i++) {
        const zRaf = puenteActual.zInicio - (i / Math.max(1, cantidadRafagas - 1)) * largoPuente;
        const cxRaf = calcularCentroCarreteraMapa(definicion, zRaf);
        const yRaf = calcularElevacionBaseMapa(definicion, zRaf) + 0.8 + azar() * 3.8;
        const offsetX = (azar() - 0.5) * 18;
        const rMesh = new THREE.Mesh(geoRafaga, matRafaga);
        rMesh.position.set(cxRaf + offsetX, yRaf, zRaf);
        grupo.add(rMesh);
        rafagasPuenteActivas.push({
          mesh: rMesh,
          material: matRafaga,
          baseX: cxRaf,
          offsetX,
          y: yRaf,
          z: zRaf,
          velocidad: 0.8 + azar() * 0.75,
          fase: azar() * Math.PI * 2
        });
      }
    }
    if (tipo === 'ninguno') {
      return;
    }
    const cantidad = tipo === 'lluvia' ? 90 : tipo === 'viento' ? 56 : 70;
    let geo;
    let mat;
    if (tipo === 'lluvia') {
      geo = registrarRecurso(new THREE.BoxGeometry(0.05, 1.35, 0.05));
      mat = registrarRecurso(new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.68 }));
    } else if (tipo === 'nieve') {
      geo = registrarRecurso(new THREE.SphereGeometry(0.14, 6, 6));
      mat = registrarRecurso(new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.9 }));
    } else if (tipo === 'viento') {
      geo = registrarRecurso(new THREE.BoxGeometry(3.4, 0.07, 0.07));
      mat = registrarRecurso(new THREE.MeshBasicMaterial({ color: 0xffe4c4, transparent: true, opacity: 0.62 }));
    } else if (tipo === 'ceniza') {
      geo = registrarRecurso(new THREE.SphereGeometry(0.13, 6, 6));
      mat = registrarRecurso(new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 }));
    } else {
      geo = registrarRecurso(new THREE.SphereGeometry(0.15, 6, 6));
      mat = registrarRecurso(new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.55 }));
    }

    for (let i = 0; i < cantidad; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      const px = (azar() - 0.5) * 46;
      const py = 0.8 + azar() * 18;
      const pz = 10 - azar() * 120;
      mesh.position.set(px, py, pz);
      grupo.add(mesh);
      particulasClima.push({
        mesh,
        tipo,
        offsetX: px,
        offsetY: py,
        offsetZ: (azar() - 0.5) * 90,
        velocidad: 0.75 + azar() * 0.7,
        fase: azar() * Math.PI * 2
      });
    }
  }

  function construirUnCruceFerroviario(cfg, cx) {
    const matRiel = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xcbd5e1 })),
      'rielesTren',
      { repetirX: 16, repetirY: 1 }
    );
    const matDurmiente = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x5c3a21 })),
      'maderaTolva',
      { repetirX: 1, repetirY: 1 }
    );
    const matPoste = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1e293b }));
    const matBarrera = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xef4444 })),
      'senalTransito',
      { repetirX: 3, repetirY: 1 }
    );
    const matLuzA = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.2 }));
    const matLuzB = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.2 }));

    for (const dz of [-1.15, 1.15]) {
      const riel = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(120, 0.16, 0.18)), matRiel);
      riel.position.set(cx, 0.11, cfg.z + dz);
      grupo.add(riel);
    }
    const geoDurmiente = registrarRecurso(new THREE.BoxGeometry(0.42, 0.1, 3.1));
    for (let dx = -44; dx <= 44; dx += 2.6) {
      const durmiente = new THREE.Mesh(geoDurmiente, matDurmiente);
      durmiente.position.set(cx + dx, 0.07, cfg.z);
      grupo.add(durmiente);
    }

    const brazosBarrera = [];
    const brazosBarreraGLB = [];
    const barrerasParaHidratar = [];
    const geoBrazo = registrarRecurso(new THREE.BoxGeometry(7.2, 0.2, 0.22));
    for (const ladoZ of [-1, 1]) {
      const zSemaforo = cfg.z + ladoZ * 3.8;
      const barreraCont = new THREE.Group();
      barreraCont.position.set(cx - ANCHO_CARRETERA * 0.5 - 0.8, 0, zSemaforo);
      const poste = new THREE.Mesh(registrarRecurso(new THREE.CylinderGeometry(0.14, 0.18, 4.2, 8)), matPoste);
      poste.position.set(0, 2.1, 0);
      barreraCont.add(poste);

      const luzA = new THREE.Mesh(registrarRecurso(new THREE.SphereGeometry(0.24, 8, 8)), matLuzA);
      luzA.position.set(-0.28, 3.55, 0);
      barreraCont.add(luzA);
      const luzB = new THREE.Mesh(registrarRecurso(new THREE.SphereGeometry(0.24, 8, 8)), matLuzB);
      luzB.position.set(0.28, 3.55, 0);
      barreraCont.add(luzB);

      const pivote = new THREE.Group();
      pivote.position.set(0, 1.1, 0);
      const brazo = new THREE.Mesh(geoBrazo, matBarrera);
      brazo.position.x = 3.6;
      brazo.castShadow = true;
      pivote.add(brazo);
      barreraCont.add(pivote);
      grupo.add(barreraCont);
      brazosBarrera.push(pivote);
      barrerasParaHidratar.push({ contenedor: barreraCont, fallback: [poste, pivote] });
    }

    const trenObj = crearTrenAndino3D(registrarRecurso);
    const sentido = cfg.sentido >= 0 ? 1 : -1;
    const xInicialTren = cx - sentido * 52;
    trenObj.grupo.position.set(xInicialTren, 0, cfg.z);
    if (sentido < 0) {
      trenObj.grupo.rotation.y = Math.PI;
    }
    grupo.add(trenObj.grupo);
    hidratarTrenAndinoGLB(trenObj, generacionEscena);

    const dimsTren = DIMENSIONES_OBSTACULO.tren;
    const obsTren = {
      id: cfg.id,
      tipo: 'tren',
      categoria: 'tren',
      esTren: true,
      x: xInicialTren,
      z: cfg.z,
      posicion: { x: xInicialTren, y: 0, z: cfg.z },
      radio: dimsTren.radio,
      halfExtents: { x: dimsTren.ancho * 0.5, y: dimsTren.alto * 0.5, z: dimsTren.largo * 0.5 },
      rotacionY: 0,
      dinamico: true,
      mesh: trenObj.grupo,
      caja: crearCajaAABB(xInicialTren, cfg.z, dimsTren.ancho, dimsTren.largo, dimsTren.alto, 0)
    };
    obstaculos.push(obsTren);

    const dimsBarrera = DIMENSIONES_OBSTACULO['barrera-ferroviaria'];
    const obsBarrera = {
      id: `${cfg.id}-barrera`,
      tipo: 'barrera-ferroviaria',
      categoria: 'barrera-ferroviaria',
      x: cx,
      z: cfg.z + 3.8,
      posicion: { x: cx, y: 8, z: cfg.z + 3.8 },
      radio: dimsBarrera.radio,
      halfExtents: { x: dimsBarrera.ancho * 0.5, y: dimsBarrera.alto * 0.5, z: dimsBarrera.largo * 0.5 },
      rotacionY: 0,
      dinamico: true,
      activa: false,
      caja: crearCajaAABB(cx, cfg.z + 3.8, dimsBarrera.ancho, dimsBarrera.largo, dimsBarrera.alto, 8)
    };
    obstaculos.push(obsBarrera);

    const cruceRegistro = {
      id: cfg.id,
      z: cfg.z,
      baseX: cx,
      periodo: cfg.periodo || 12,
      fase: cfg.fase || 0,
      velocidad: cfg.velocidad || 26,
      sentido,
      brazosBarrera,
      brazosBarreraGLB,
      matLuzA,
      matLuzB,
      trenObj,
      obsTren,
      obsBarrera,
      alertaActiva: false,
      alertaPrevia: false,
      barreraAbajo: false,
      trenEnVia: false
    };
    crucesFerroviariosActivos.push(cruceRegistro);
    for (const itemBar of barrerasParaHidratar) {
      hidratarBarreraCruceTrenGLB(itemBar.contenedor, itemBar.fallback, cruceRegistro, generacionEscena);
    }
  }

  function construirCrucesFerroviarios(definicion) {
    if (!definicion.crucesTren || definicion.crucesTren.length === 0) {
      return;
    }
    for (const cfg of definicion.crucesTren) {
      const cx = calcularCentroCarreteraMapa(definicion, cfg.z);
      construirUnCruceFerroviario(cfg, cx);
    }
  }

  function construirPeligrosEspeciales(definicion, texturaRoca) {
    if (!definicion.peligrosEspeciales || definicion.peligrosEspeciales.length === 0) {
      return;
    }
    const matNieve = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf8fafc }));
    const matVagoneta = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x475569 }));
    const matMineral = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.6 }));
    const matVolcan = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({
        map: texturaRoca || null,
        color: 0x7c2d12,
        emissive: 0xf97316,
        emissiveIntensity: 1.5
      })
    );
    const matRocaDesp = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({ map: texturaRoca || null, color: 0x8c6244, flatShading: true })
    );
    const matAlerta = registrarRecurso(
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );

    for (const cfg of definicion.peligrosEspeciales) {
      const cx = calcularCentroCarreteraMapa(definicion, cfg.z);
      const dims = DIMENSIONES_OBSTACULO[cfg.tipo] || DIMENSIONES_OBSTACULO.roca;
      let mesh;
      let anilloAlerta = null;
      const xBase = cx + (cfg.offsetX || 0);

      if (cfg.tipo === 'bola-nieve') {
        mesh = new THREE.Mesh(registrarRecurso(new THREE.SphereGeometry(1.12, 12, 10)), matNieve);
        mesh.position.set(xBase, 1.12, cfg.z);
        mesh.castShadow = true;
      } else if (cfg.tipo === 'vagoneta') {
        const vag = new THREE.Group();
        const caja = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(1.75, 0.95, 1.35)), matVagoneta);
        caja.position.y = 0.68;
        caja.castShadow = true;
        vag.add(caja);
        const carga = new THREE.Mesh(registrarRecurso(new THREE.DodecahedronGeometry(0.55, 0)), matMineral);
        carga.position.y = 1.15;
        vag.add(carga);
        const riel = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(15, 0.1, 1.4)), matVagoneta);
        riel.position.set(cx, 0.05, cfg.z);
        grupo.add(riel);
        vag.position.set(xBase, 0, cfg.z);
        hidratarVagonetaMinaGLB(vag, [caja, carga], generacionEscena);
        mesh = vag;
      } else {
        const esVolcan = cfg.tipo === 'roca-volcanica';
        mesh = new THREE.Mesh(registrarRecurso(new THREE.DodecahedronGeometry(1.05, 0)), esVolcan ? matVolcan : matRocaDesp);
        mesh.position.set(xBase, 16, cfg.z);
        mesh.castShadow = true;
        anilloAlerta = new THREE.Mesh(registrarRecurso(new THREE.RingGeometry(1.1, 1.75, 24)), matAlerta);
        anilloAlerta.rotation.x = -Math.PI / 2;
        anilloAlerta.position.set(xBase, 0.14, cfg.z);
        grupo.add(anilloAlerta);
      }

      grupo.add(mesh);
      const obs = {
        id: cfg.id,
        tipo: cfg.tipo,
        x: xBase,
        z: cfg.z,
        posicion: { x: xBase, y: 0, z: cfg.z },
        radio: dims.radio,
        halfExtents: { x: dims.ancho * 0.5, y: dims.alto * 0.5, z: dims.largo * 0.5 },
        rotacionY: 0,
        dinamico: true,
        mesh,
        caja: crearCajaAABB(xBase, cfg.z, dims.ancho, dims.largo, dims.alto, 0)
      };
      obstaculos.push(obs);
      peligrosEspecialesActivos.push({
        cfg,
        baseX: cx,
        xBase,
        dims,
        obs,
        mesh,
        anilloAlerta
      });
    }
  }

  function agregarActorTraficoVivo(cfg, cx, materialAguayo) {
    const dims = DIMENSIONES_OBSTACULO[cfg.tipo] || DIMENSIONES_OBSTACULO.llama;
    let modelo;
    if (cfg.tipo === 'llama') {
      const matLlama = {
        geoCuerpo: registrarRecurso(new THREE.CapsuleGeometry(0.36, 0.66, 6, 10)),
        geoManta: registrarRecurso(new THREE.BoxGeometry(0.58, 0.36, 0.78)),
        geoCuello: registrarRecurso(new THREE.CylinderGeometry(0.14, 0.2, 0.85, 8)),
        geoCabeza: registrarRecurso(new THREE.SphereGeometry(0.24, 10, 8)),
        geoHocico: registrarRecurso(new THREE.BoxGeometry(0.26, 0.16, 0.2)),
        geoOreja: registrarRecurso(new THREE.ConeGeometry(0.06, 0.24, 6)),
        geoOjo: registrarRecurso(new THREE.SphereGeometry(0.04, 6, 6)),
        geoPata: registrarRecurso(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 6)),
        geoCola: registrarRecurso(new THREE.SphereGeometry(0.14, 6, 6)),
        lana: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef3c7 })),
        hocico: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x9a7b64 })),
        ojo: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x111827 })),
        aguayo: materialAguayo
      };
      modelo = crearLlamaToyBox(matLlama, 0.96, 0);
      hidratarLlamaGLB(modelo, generacionEscena, 'Walk');
    } else if (cfg.tipo === 'perro') {
      modelo = crearPerroToyBox(registrarRecurso, 0x92400e);
      hidratarPerroPastorGLB(modelo, generacionEscena, 'Walk');
    } else if (cfg.tipo === 'peaton') {
      const coloresPoncho = [0xe11d48, 0x2563eb, 0x9333ea, 0x16a34a, 0xf97316];
      const idxColor = Math.abs(Math.floor(cfg.z)) % coloresPoncho.length;
      modelo = crearPeatonToyBox(registrarRecurso, coloresPoncho[idxColor], 0xf59e0b);
      hidratarPeatonAndinoGLB(modelo, generacionEscena, 'Walk');
    } else {
      modelo = crearVehiculoTrafico3D(cfg.tipo, registrarRecurso);
      hidratarAutoTraficoGLB(modelo, cfg.tipo, generacionEscena);
    }

    const xInicial =
      cfg.categoria === 'vehiculo'
        ? cx + (cfg.carril || 1.8)
        : cx + Math.sin(cfg.fase || 0) * (cfg.amplitud || 4.2);
    modelo.grupo.position.set(xInicial, 0, cfg.z);
    grupo.add(modelo.grupo);

    const esFaunaPeaton = cfg.categoria === 'fauna' || cfg.categoria === 'peaton';
    const obs = {
      id: cfg.id,
      tipo: cfg.tipo,
      categoria: cfg.categoria,
      esTraficoVivo: true,
      esFaunaPeaton,
      x: xInicial,
      z: cfg.z,
      posicion: { x: xInicial, y: 0, z: cfg.z },
      radio: dims.radio,
      halfExtents: { x: dims.ancho * 0.5, y: dims.alto * 0.5, z: dims.largo * 0.5 },
      rotacionY: 0,
      dinamico: true,
      mesh: modelo.grupo,
      caja: crearCajaAABB(xInicial, cfg.z, dims.ancho, dims.largo, dims.alto, 0)
    };
    obstaculos.push(obs);

    traficoVivoActores.push({
      id: cfg.id,
      tipo: cfg.tipo,
      categoria: cfg.categoria,
      esFaunaPeaton,
      modo: cfg.modo || (cfg.categoria === 'vehiculo' ? 'carril' : 'cruce'),
      baseX: cx,
      x: xInicial,
      y: 0,
      z: cfg.z,
      carril: cfg.carril || 1.8,
      sentido: cfg.sentido || -1,
      zMin: typeof cfg.zMin === 'number' ? cfg.zMin : cfg.z - 45,
      zMax: typeof cfg.zMax === 'number' ? cfg.zMax : cfg.z + 45,
      amplitud: cfg.amplitud || 4.4,
      velocidad: cfg.velocidad || 2.0,
      fase: cfg.fase || 0,
      dims,
      modelo,
      obs,
      reaccionEstado: 'normal',
      reaccionTiempo: 0,
      reaccionDuracion: 0,
      reaccionObjetivoX: xInicial,
      reaccionInicioX: xInicial,
      vecesReaccionado: 0
    });
  }

  function construirTraficoVivo(definicion, materialAguayo) {
    if (!definicion.traficoVivo || definicion.traficoVivo.length === 0) {
      return;
    }
    for (const cfg of definicion.traficoVivo) {
      const cx = calcularCentroCarreteraMapa(definicion, cfg.z);
      agregarActorTraficoVivo(cfg, cx, materialAguayo);
    }
  }

  function calcularCentroSegmentoInfinito(segmento, z) {
    if (!segmento || segmento.tienePuente) {
      return 0;
    }
    const t = limitar((segmento.zInicio - z) / LARGO_SEGMENTO_INFINITO, 0, 1);
    const env = Math.pow(Math.sin(t * Math.PI), 2);
    return env * segmento.amplitudCurva * Math.sin(t * Math.PI * segmento.frecuenciaCurva + segmento.faseCurva);
  }

  function calcularAlturaRampaSegmentoInfinito(segmento, x, z) {
    if (!segmento || !segmento.rampa) {
      return { altura: 0, enRampa: false };
    }
    const cx = calcularCentroSegmentoInfinito(segmento, z);
    if (Math.abs(x - cx) > ANCHO_CARRETERA * 0.5 + 0.6) {
      return { altura: 0, enRampa: false };
    }
    const r = segmento.rampa;
    const zIni = r.zCentro + r.largo * 0.5;
    const zFin = r.zCentro - r.largo * 0.5;
    if (z <= zIni && z >= zFin) {
      const u = limitar((zIni - z) / r.largo, 0, 1);
      const altura = u <= 0.72
        ? r.alto * (0.5 - 0.5 * Math.cos((u / 0.72) * Math.PI))
        : r.alto * Math.cos(((u - 0.72) / 0.28) * Math.PI * 0.5);
      return { altura, enRampa: true };
    }
    return { altura: 0, enRampa: false };
  }

  function construirSegmentoInfinito3D(segmento) {
    if (!segmento || segmentosInfinitosRenderizados.has(segmento.indice)) {
      return false;
    }
    segmentosInfinitosRenderizados.add(segmento.indice);
    const bioma = resolverDefinicionMapa(segmento.biomaId);
    const texturaTerreno = crearTexturaTerreno(bioma.terreno, registrarRecurso);
    const matSuelo = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({ map: texturaTerreno || null, color: texturaTerreno ? 0xffffff : bioma.terreno.base })
    );
    const texturaAsfalto = crearTexturaAsfalto(bioma.asfalto, registrarRecurso);
    const matAsfalto = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({ map: texturaAsfalto || null, color: texturaAsfalto ? 0xffffff : bioma.asfalto.base })
    );
    const matAguayo = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({ map: crearTexturaAguayo(registrarRecurso) || null, color: 0xffffff, side: THREE.DoubleSide })
    );

    const zMid = (segmento.zInicio + segmento.zFin) * 0.5;
    if (!segmento.tienePuente) {
      const sueloSeg = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(420, LARGO_SEGMENTO_INFINITO)), matSuelo);
      sueloSeg.rotation.x = -Math.PI / 2;
      sueloSeg.position.set(0, 0, zMid);
      sueloSeg.receiveShadow = true;
      grupo.add(sueloSeg);
    } else {
      const p = segmento.puente;
      const sueloA = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(420, Math.abs(segmento.zInicio - p.zInicio))), matSuelo);
      sueloA.rotation.x = -Math.PI / 2;
      sueloA.position.set(0, 0, (segmento.zInicio + p.zInicio) * 0.5);
      grupo.add(sueloA);
      const sueloB = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(420, Math.abs(p.zFin - segmento.zFin))), matSuelo);
      sueloB.rotation.x = -Math.PI / 2;
      sueloB.position.set(0, 0, (p.zFin + segmento.zFin) * 0.5);
      grupo.add(sueloB);
      const cubierta = new THREE.Mesh(
        registrarRecurso(new THREE.BoxGeometry(p.ancho, 0.7, Math.abs(p.zInicio - p.zFin) + 2)),
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x9c6639 }))
      );
      cubierta.position.set(0, -0.28, (p.zInicio + p.zFin) * 0.5);
      cubierta.receiveShadow = true;
      grupo.add(cubierta);
    }

    const pasos = 28;
    const posiciones = [];
    const uvs = [];
    const indices = [];
    const mitad = ANCHO_CARRETERA * 0.5;
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos;
      const z = segmento.zInicio + (segmento.zFin - segmento.zInicio) * t;
      const cx = calcularCentroSegmentoInfinito(segmento, z);
      const y = calcularAlturaRampaSegmentoInfinito(segmento, cx, z).altura + 0.06;
      posiciones.push(cx - mitad, y, z, cx + mitad, y, z);
      uvs.push(0, t * 11, 1, t * 11);
      if (i < pasos) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geoCinta = registrarRecurso(new THREE.BufferGeometry());
    geoCinta.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
    geoCinta.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geoCinta.setIndex(indices);
    geoCinta.computeVertexNormals();
    const cintaMesh = new THREE.Mesh(geoCinta, matAsfalto);
    cintaMesh.receiveShadow = true;
    grupo.add(cintaMesh);

    if (segmento.tieneTunel && segmento.tunel) {
      const matTecho = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x2b2430 }));
      const largoT = Math.abs(segmento.tunel.zInicio - segmento.tunel.zFin);
      const techo = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(ANCHO_CARRETERA + 8, 0.75, largoT)), matTecho);
      techo.position.set(0, 6.4, (segmento.tunel.zInicio + segmento.tunel.zFin) * 0.5);
      grupo.add(techo);
    }

    if (segmento.tieneCruceTren && segmento.cruceTren) {
      const cxTren = calcularCentroSegmentoInfinito(segmento, segmento.cruceTren.z);
      construirUnCruceFerroviario(segmento.cruceTren, cxTren);
    }

    const datosPuesto = segmento.puesto;
    const matBaseP = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: COLOR_PENDIENTE, emissive: COLOR_PENDIENTE, emissiveIntensity: 0.38 }));
    const matAnilloP = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xffffff, emissive: COLOR_PENDIENTE, emissiveIntensity: 0.9 }));
    const matFaroP = registrarRecurso(new THREE.MeshBasicMaterial({ color: COLOR_PENDIENTE, transparent: true, opacity: 0.36, depthWrite: false }));
    const baseP = new THREE.Mesh(registrarRecurso(new THREE.CircleGeometry(datosPuesto.radio, 28)), matBaseP);
    baseP.rotation.x = -Math.PI / 2;
    baseP.position.set(datosPuesto.x, 0.12, datosPuesto.z);
    grupo.add(baseP);
    const anilloP = new THREE.Mesh(registrarRecurso(new THREE.RingGeometry(datosPuesto.radio - 0.45, datosPuesto.radio, 32)), matAnilloP);
    anilloP.rotation.x = -Math.PI / 2;
    anilloP.position.set(datosPuesto.x, 0.17, datosPuesto.z);
    grupo.add(anilloP);
    const faroP = new THREE.Mesh(registrarRecurso(new THREE.CylinderGeometry(datosPuesto.radio * 0.26, datosPuesto.radio * 0.38, 13, 14, 1, true)), matFaroP);
    faroP.position.set(datosPuesto.x, 6.5, datosPuesto.z);
    grupo.add(faroP);
    const cartelP = crearCartelInteractivo(datosPuesto.nombre, registrarRecurso);
    cartelP.sprite.position.set(datosPuesto.x, 8.2, datosPuesto.z);
    grupo.add(cartelP.sprite);
    const confetiP = crearSistemaConfeti(datosPuesto.x, datosPuesto.z, registrarRecurso);
    grupo.add(confetiP.grupo);
    puestos.push({
      id: datosPuesto.id,
      nombre: datosPuesto.nombre,
      color: COLOR_PENDIENTE,
      x: datosPuesto.x,
      z: datosPuesto.z,
      posicion: { x: datosPuesto.x, y: 0, z: datosPuesto.z },
      radio: datosPuesto.radio,
      materialBase: matBaseP,
      materialAnillo: matAnilloP,
      materialFaro: matFaroP,
      faro: faroP,
      cartel: cartelP,
      confeti: confetiP,
      completado: false,
      entregado: false
    });

    const matRoca = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78716c, flatShading: true }));
    const matBarril = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xea580c }));
    const matTronco = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78492a }));
    const geoRoca = registrarRecurso(new THREE.DodecahedronGeometry(1.05, 0));
    const geoBarril = registrarRecurso(new THREE.CylinderGeometry(0.49, 0.5, 1.18, 12));
    const geoTronco = registrarRecurso(new THREE.CylinderGeometry(0.46, 0.48, 3.6, 10));

    for (const obsDatos of segmento.obstaculos) {
      const dims = DIMENSIONES_OBSTACULO[obsDatos.tipo] || DIMENSIONES_OBSTACULO.roca;
      const cxObs = calcularCentroSegmentoInfinito(segmento, obsDatos.z);
      const xObs = Number((cxObs + obsDatos.offsetX).toFixed(2));
      const yObs = calcularAlturaRampaSegmentoInfinito(segmento, xObs, obsDatos.z).altura;
      let mesh;
      if (obsDatos.tipo === 'barril') {
        const contBarril = new THREE.Group();
        contBarril.position.set(xObs, yObs, obsDatos.z);
        const barrilFallback = new THREE.Mesh(geoBarril, matBarril);
        barrilFallback.position.set(0, 0.59, 0);
        barrilFallback.castShadow = true;
        contBarril.add(barrilFallback);
        mesh = contBarril;
        hidratarObstaculoPackGLB(contBarril, barrilFallback, 'barril_explosivo', { x: 1.25, y: 1.14, z: 1.25 }, generacionEscena);
      } else if (obsDatos.tipo === 'tronco') {
        mesh = new THREE.Mesh(geoTronco, matTronco);
        mesh.rotation.z = Math.PI / 2;
        mesh.rotation.y = obsDatos.rotacionY || 0;
        mesh.position.set(xObs, yObs + 0.48, obsDatos.z);
        mesh.castShadow = true;
      } else {
        const contRoca = new THREE.Group();
        contRoca.position.set(xObs, yObs, obsDatos.z);
        const rocaFallback = new THREE.Mesh(geoRoca, matRoca);
        rocaFallback.scale.set(1.02, 0.78, 1.02);
        rocaFallback.position.set(0, 0.72, 0);
        rocaFallback.castShadow = true;
        contRoca.add(rocaFallback);
        mesh = contRoca;
        hidratarObstaculoPackGLB(contRoca, rocaFallback, 'roca_andina', { x: 1.3, y: 1.55, z: 1.3 }, generacionEscena);
      }
      grupo.add(mesh);
      obstaculos.push({
        id: obsDatos.id,
        tipo: obsDatos.tipo,
        x: xObs,
        z: obsDatos.z,
        posicion: { x: xObs, y: yObs, z: obsDatos.z },
        radio: dims.radio,
        halfExtents: { x: dims.ancho * 0.5, y: dims.alto * 0.5, z: dims.largo * 0.5 },
        rotacionY: obsDatos.rotacionY || 0,
        dinamico: false,
        mesh,
        caja: calcularCajaRotada(xObs, obsDatos.z, dims.ancho, dims.largo, dims.alto, obsDatos.rotacionY || 0, yObs)
      });
    }

    for (const cfgTrafico of segmento.traficoVivo) {
      const cxT = calcularCentroSegmentoInfinito(segmento, cfgTrafico.z);
      agregarActorTraficoVivo(cfgTrafico, cxT, matAguayo);
    }

    return true;
  }

  function iniciarTurnoInfinitoInstancia(semilla = 1337, opciones = {}) {
    limpiarEscenarioActual();
    modoEscenario = 'infinito';
    cinematicaEstado.activa = false;
    generadorInfinito = crearGeneradorTurnoInfinito(semilla, opciones);
    const iniciales = generadorInfinito.asegurarSegmentosHasta(0, 3);
    const primerBioma = resolverDefinicionMapa(iniciales[0]?.biomaId || DEFINICIONES_MAPAS[0].id);
    mapaActual = primerBioma;
    const azar = crearAzar(generadorInfinito.obtenerSemilla());

    if (scene) {
      scene.background = new THREE.Color(primerBioma.fondoColor);
      scene.fog = new THREE.FogExp2(primerBioma.nieblaColor, primerBioma.nieblaDensidad);
    }
    const luzHemi = new THREE.HemisphereLight(primerBioma.luces.hemiCielo, primerBioma.luces.hemiTierra, primerBioma.luces.hemiIntensidad);
    grupo.add(luzHemi);
    const sol = new THREE.DirectionalLight(primerBioma.luces.solColor, primerBioma.luces.solIntensidad);
    sol.position.set(...primerBioma.luces.solPos);
    grupo.add(sol);

    construirNubes(primerBioma, azar);
    construirClima3D(primerBioma, azar);

    for (const seg of iniciales) {
      construirSegmentoInfinito3D(seg);
    }
    return generadorInfinito.obtenerEstado();
  }

  function actualizarTurnoInfinitoInstancia(posicionJugador = null) {
    if (modoEscenario !== 'infinito' || !generadorInfinito) {
      return null;
    }
    const zJugador = posicionJugador && typeof posicionJugador.z === 'number' ? posicionJugador.z : 0;
    const nuevos = generadorInfinito.asegurarSegmentosHasta(zJugador, 3);
    for (const seg of nuevos) {
      construirSegmentoInfinito3D(seg);
    }
    const segActual = generadorInfinito.obtenerSegmentoEnZ(zJugador);
    if (segActual && segActual.biomaId !== mapaActual.id) {
      mapaActual = resolverDefinicionMapa(segActual.biomaId);
      if (scene) {
        scene.background = new THREE.Color(mapaActual.fondoColor);
        scene.fog = new THREE.FogExp2(mapaActual.nieblaColor, mapaActual.nieblaDensidad);
      }
    }
    return generadorInfinito.obtenerEstado();
  }

  function aplicarBocinaInstancia(origen = null, radio = RADIO_BOCINA_BASE) {
    const ox = origen && typeof origen.x === 'number' ? origen.x : 0;
    const oy = origen && typeof origen.y === 'number' ? origen.y : 0.9;
    const oz = origen && typeof origen.z === 'number' ? origen.z : 0;
    const radioEfectivo = typeof radio === 'number' && Number.isFinite(radio) && radio > 0 ? radio : RADIO_BOCINA_BASE;

    const matOnda = registrarRecurso(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    const meshOnda = new THREE.Mesh(registrarRecurso(new THREE.RingGeometry(0.65, 1.0, 28)), matOnda);
    meshOnda.rotation.x = -Math.PI / 2;
    meshOnda.position.set(ox, oy + 0.55, oz);
    grupo.add(meshOnda);
    ondasBocinaActivas.push({
      mesh: meshOnda,
      material: matOnda,
      edad: 0,
      duracion: 0.55,
      radioMax: radioEfectivo
    });

    const detalles = [];
    for (const actor of traficoVivoActores) {
      const dist = Math.hypot(actor.x - ox, actor.z - oz);
      if (dist > radioEfectivo) {
        continue;
      }
      const ladoEscape = actor.x >= actor.baseX ? 1 : -1;
      actor.reaccionInicioX = actor.x;
      actor.reaccionTiempo = 0;
      actor.vecesReaccionado += 1;

      if (actor.categoria === 'peaton') {
        actor.reaccionEstado = 'saltando-acera';
        actor.reaccionDuracion = 1.6;
        actor.reaccionObjetivoX = actor.baseX + ladoEscape * (ANCHO_CARRETERA * 0.5 + 2.5);
      } else if (actor.categoria === 'fauna') {
        actor.reaccionEstado = 'asustado';
        actor.reaccionDuracion = 2.4;
        actor.reaccionObjetivoX = actor.baseX + ladoEscape * (ANCHO_CARRETERA * 0.5 + 4.4);
      } else if (actor.tipo === 'auto-lento') {
        actor.reaccionEstado = 'orillado';
        actor.reaccionDuracion = 3.2;
        actor.reaccionObjetivoX = actor.baseX + ladoEscape * (ANCHO_CARRETERA * 0.5 + 0.45);
      } else {
        continue;
      }
      detalles.push({
        id: actor.id,
        tipo: actor.tipo,
        categoria: actor.categoria,
        reaccion: actor.reaccionEstado,
        distancia: Number(dist.toFixed(2))
      });
    }

    if (eventoDinamico3D && eventoDinamico3D.tipo === 'cruce_alpacas' && Array.isArray(eventoDinamico3D.alpacas)) {
      for (const alp of eventoDinamico3D.alpacas) {
        if (alp.espantada) continue;
        const dist = Math.hypot(alp.x - ox, alp.z - oz);
        if (dist <= radioEfectivo + 6) {
          alp.espantada = true;
          alp.ladoEscape = alp.x >= alp.baseX ? 1 : -1;
          detalles.push({
            id: alp.id,
            tipo: 'llama',
            categoria: 'fauna',
            reaccion: 'asustado',
            distancia: Number(dist.toFixed(2))
          });
        }
      }
    }

    return {
      afectados: detalles.length,
      detalles,
      radio: radioEfectivo,
      origen: { x: ox, y: oy, z: oz }
    };
  }

  function asegurarGrupoEventosDinamicos() {
    if (!grupoEventosDinamicos) {
      grupoEventosDinamicos = new THREE.Group();
      grupoEventosDinamicos.name = 'grupo_eventos_dinamicos_3d';
      grupo.add(grupoEventosDinamicos);
    } else if (!grupoEventosDinamicos.parent) {
      grupo.add(grupoEventosDinamicos);
    }
    return grupoEventosDinamicos;
  }

  function limpiarEventoDinamico3D() {
    if (eventoDinamico3D && Array.isArray(eventoDinamico3D.recursosLocales)) {
      for (const rec of eventoDinamico3D.recursosLocales) {
        try {
          if (rec && rec.isMaterial) {
            rec.userData = { ...(rec.userData || {}), descartado: true };
          }
          if (rec && typeof rec.dispose === 'function') {
            rec.dispose();
          }
        } catch {
        }
      }
    }
    if (grupoEventosDinamicos) {
      while (grupoEventosDinamicos.children.length > 0) {
        grupoEventosDinamicos.remove(grupoEventosDinamicos.children[0]);
      }
    }
    for (let i = obstaculos.length - 1; i >= 0; i--) {
      if (obstaculos[i] && obstaculos[i].esEventoDinamico) {
        obstaculos.splice(i, 1);
      }
    }
    eventoDinamico3D = null;
  }

  function resolverZEventoSeguro(zBase, evitarPuente = true) {
    let zObj = limitar(zBase, -LARGO_CARRETERA + 34, -18);
    if (evitarPuente && zObj <= puenteActual.zInicio + 18 && zObj >= puenteActual.zFin - 18) {
      const distIni = Math.abs(zObj - (puenteActual.zInicio + 22));
      const distFin = Math.abs(zObj - (puenteActual.zFin - 22));
      zObj = distIni <= distFin ? puenteActual.zInicio + 22 : puenteActual.zFin - 22;
      zObj = limitar(zObj, -LARGO_CARRETERA + 34, -18);
    }
    return zObj;
  }

  function calcularDesvioParoEn(zonaParo, z) {
    const u = limitar((zonaParo.zInicio - z) / Math.max(1, zonaParo.zInicio - zonaParo.zFin), 0, 1);
    const cx = calcularCentroCarreteraMapa(mapaActual, z);
    const xDesvio = limitar(
      cx + zonaParo.ladoDesvio * zonaParo.desvioMax * Math.pow(Math.sin(u * Math.PI), 1.2),
      -29.5,
      29.5
    );
    const yBase = calcularElevacionBaseMapa(mapaActual, z);
    return { x: xDesvio, y: Math.max(0, yBase), u, ancho: zonaParo.anchoDesvio };
  }

  function evaluarDesvioParoEn(x, z) {
    if (!eventoDinamico3D || eventoDinamico3D.tipo !== 'paro_comunal' || !eventoDinamico3D.zonaParo) {
      return { enDesvioParo: false, centroX: 0, alturaY: 0 };
    }
    const zona = eventoDinamico3D.zonaParo;
    if (z <= zona.zInicio + 2 && z >= zona.zFin - 2) {
      const pt = calcularDesvioParoEn(zona, z);
      if (Math.abs(x - pt.x) <= pt.ancho * 0.5 + 1.0) {
        return { enDesvioParo: true, centroX: pt.x, alturaY: pt.y, zona };
      }
    }
    return { enDesvioParo: false, centroX: 0, alturaY: 0 };
  }

  function evaluarZonaHuaicoEn(x, z) {
    if (!eventoDinamico3D || eventoDinamico3D.tipo !== 'huaico' || !eventoDinamico3D.zonaHuaico) {
      return { enHuaico: false, friccion: 1, empujeLateral: 0, zona: null };
    }
    const zona = eventoDinamico3D.zonaHuaico;
    if (z <= zona.zInicio && z >= zona.zFin) {
      const cx = calcularCentroCarreteraMapa(mapaActual, z);
      if (Math.abs(x - cx) <= ANCHO_CARRETERA * 0.5 + 2.8) {
        return {
          enHuaico: true,
          friccion: zona.friccion,
          empujeLateral: zona.empujeLateral,
          zona
        };
      }
    }
    return { enHuaico: false, friccion: 1, empujeLateral: 0, zona: null };
  }

  function construirSismo3D(ev, posJugador) {
    const cont = asegurarGrupoEventosDinamicos();
    const recursosLocales = [];
    const regLocal = rec => {
      if (rec && typeof rec.dispose === 'function') recursosLocales.push(rec);
      return rec;
    };
    const zJugador = posJugador && typeof posJugador.z === 'number' ? posJugador.z : 0;
    const matRoca = regLocal(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x7c5c43 }));
    const matAnillo = regLocal(
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    const matDisco = regLocal(
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    const matPolvo = regLocal(
      new THREE.MeshBasicMaterial({
        color: 0xd6c3a5,
        transparent: true,
        opacity: 0.52,
        depthWrite: false
      })
    );
    const geoRoca = regLocal(new THREE.DodecahedronGeometry(1.08, 0));
    const geoAnillo = regLocal(new THREE.RingGeometry(1.1, 1.85, 20));
    const geoDisco = regLocal(new THREE.CircleGeometry(1.08, 16));
    const geoPolvo = regLocal(new THREE.SphereGeometry(0.68, 6, 5));
    const dimsRoca = DIMENSIONES_OBSTACULO['roca-sismo'];
    const offsetsZ = [-18, -32, -46, -60, -74];
    const offsetsX = [-2.4, 2.2, -0.4, 2.6, -2.0];
    const rocasSismo = [];

    for (let i = 0; i < offsetsZ.length; i++) {
      const zRoca = limitar(zJugador + offsetsZ[i], -LARGO_CARRETERA + 16, 4);
      const cx = calcularCentroCarreteraMapa(mapaActual, zRoca);
      const xRoca = cx + offsetsX[i] * (ev.direction >= 0 ? 1 : -1);
      const ySuelo = calcularAlturaSuperficieMapa(mapaActual, xRoca, zRoca).altura;

      const anilloAlerta = new THREE.Mesh(geoAnillo, matAnillo);
      anilloAlerta.rotation.x = -Math.PI / 2;
      anilloAlerta.position.set(xRoca, ySuelo + 0.16, zRoca);
      anilloAlerta.name = `sismo_circulo_alerta_${i + 1}`;
      cont.add(anilloAlerta);

      const discoAlerta = new THREE.Mesh(geoDisco, matDisco);
      discoAlerta.rotation.x = -Math.PI / 2;
      discoAlerta.position.set(xRoca, ySuelo + 0.14, zRoca);
      cont.add(discoAlerta);

      const meshRoca = new THREE.Mesh(geoRoca, matRoca);
      meshRoca.position.set(xRoca, ySuelo + 24, zRoca);
      meshRoca.castShadow = true;
      meshRoca.visible = false;
      meshRoca.name = `sismo_roca_${i + 1}`;
      cont.add(meshRoca);

      const obs = {
        id: `${ev.id}-roca-${i + 1}`,
        tipo: 'roca-sismo',
        categoria: 'evento-dinamico',
        esEventoDinamico: true,
        x: xRoca,
        z: zRoca,
        posicion: { x: xRoca, y: ySuelo + 24, z: zRoca },
        radio: dimsRoca.radio,
        halfExtents: { x: dimsRoca.ancho * 0.5, y: dimsRoca.alto * 0.5, z: dimsRoca.largo * 0.5 },
        rotacionY: 0,
        dinamico: true,
        mesh: meshRoca,
        caja: crearCajaAABB(xRoca, zRoca, dimsRoca.ancho, dimsRoca.largo, dimsRoca.alto, ySuelo + 24)
      };
      obstaculos.push(obs);
      rocasSismo.push({
        id: obs.id,
        x: xRoca,
        z: zRoca,
        ySuelo,
        yActual: ySuelo + 24,
        velY: 0,
        retrasoInicio: i * 0.45,
        tiempoAdvertencia: 2.0,
        edad: 0,
        estado: 'advertencia',
        impactoEmitido: false,
        meshRoca,
        anilloAlerta,
        discoAlerta,
        obs
      });
    }

    const polvoSismo = [];
    for (let p = 0; p < 28; p++) {
      const lado = p % 2 === 0 ? 1 : -1;
      const offsetZ = (p - 14) * 4.2;
      const meshPolvo = new THREE.Mesh(geoPolvo, matPolvo);
      meshPolvo.position.set(lado * (ANCHO_CARRETERA * 0.5 + 2.4), 0.6, zJugador + offsetZ);
      cont.add(meshPolvo);
      polvoSismo.push({
        mesh: meshPolvo,
        lado,
        offsetZ,
        desvioX: lado * (ANCHO_CARRETERA * 0.5 + 1.4 + (p % 4) * 1.15),
        fase: (p * 0.37) % 1,
        velocidad: 0.48 + (p % 5) * 0.12
      });
    }

    eventoDinamico3D = {
      id: ev.id,
      tipo: 'sismo',
      intensity: ev.intensity || 0.75,
      direction: ev.direction >= 0 ? 1 : -1,
      rocasSismo,
      polvoSismo,
      recursosLocales
    };
  }

  function construirHuaico3D(ev, posJugador) {
    const cont = asegurarGrupoEventosDinamicos();
    const recursosLocales = [];
    const regLocal = rec => {
      if (rec && typeof rec.dispose === 'function') recursosLocales.push(rec);
      return rec;
    };
    const zJugador = posJugador && typeof posJugador.z === 'number' ? posJugador.z : 0;
    const zCentro = resolverZEventoSeguro(zJugador - 24, true);
    const largo = 22;
    const zInicio = zCentro + largo * 0.5;
    const zFin = zCentro - largo * 0.5;
    const cx = calcularCentroCarreteraMapa(mapaActual, zCentro);
    const ySuelo = calcularElevacionBaseMapa(mapaActual, zCentro);
    const direccion = ev.direction >= 0 ? 1 : -1;
    const intensidad = limitar(Number(ev.intensity) || 0.8, 0.3, 1);

    const matLodoBase = regLocal(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x5c3a21, side: THREE.DoubleSide })
    );
    const matLodoOnda = regLocal(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78492a })
    );
    const matEscombro = regLocal(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x3f2e21 })
    );

    const lenguaPrincipal = new THREE.Mesh(
      regLocal(new THREE.BoxGeometry(ANCHO_CARRETERA + 6.4, 0.28, largo)),
      matLodoBase
    );
    lenguaPrincipal.position.set(cx, ySuelo + 0.14, zCentro);
    lenguaPrincipal.receiveShadow = true;
    lenguaPrincipal.name = 'huaico_lengua_lodo_3d';
    cont.add(lenguaPrincipal);

    const rampaTalud = new THREE.Mesh(
      regLocal(new THREE.BoxGeometry(11.5, 0.48, largo * 0.86)),
      matLodoBase
    );
    rampaTalud.position.set(cx - direccion * (ANCHO_CARRETERA * 0.5 + 5.2), ySuelo + 2.35, zCentro);
    rampaTalud.rotation.z = direccion * 0.42;
    cont.add(rampaTalud);

    const geoOnda = regLocal(new THREE.BoxGeometry(2.2, 0.32, largo * 0.88));
    const ondasLodo = [];
    for (let i = 0; i < 6; i++) {
      const onda = new THREE.Mesh(geoOnda, matLodoOnda);
      const offsetX = -ANCHO_CARRETERA * 0.5 + (i / 5) * ANCHO_CARRETERA;
      onda.position.set(cx + offsetX, ySuelo + 0.24, zCentro);
      cont.add(onda);
      ondasLodo.push({ mesh: onda, fase: i / 6 });
    }

    const geoEscombro = regLocal(new THREE.DodecahedronGeometry(0.45, 0));
    const escombrosLodo = [];
    for (let i = 0; i < 8; i++) {
      const rocaLodo = new THREE.Mesh(geoEscombro, matEscombro);
      const zOff = (i - 3.5) * 2.4;
      rocaLodo.position.set(cx, ySuelo + 0.42, zCentro + zOff);
      cont.add(rocaLodo);
      escombrosLodo.push({ mesh: rocaLodo, zOff, fase: (i * 0.19) % 1 });
    }

    const zonaHuaico = {
      id: ev.id,
      zCentro,
      zInicio,
      zFin,
      centroX: cx,
      ancho: ANCHO_CARRETERA + 6.4,
      direccion,
      intensidad,
      friccion: 0.35,
      empujeLateral: Number((direccion * (3.8 + intensidad * 1.4)).toFixed(3))
    };

    eventoDinamico3D = {
      id: ev.id,
      tipo: 'huaico',
      intensity: intensidad,
      direction: direccion,
      zonaHuaico,
      lenguaPrincipal,
      ondasLodo,
      escombrosLodo,
      recursosLocales
    };
  }

  function construirParoComunal3D(ev, posJugador) {
    const cont = asegurarGrupoEventosDinamicos();
    const recursosLocales = [];
    const regLocal = rec => {
      if (rec && typeof rec.dispose === 'function') recursosLocales.push(rec);
      return rec;
    };
    const zJugador = posJugador && typeof posJugador.z === 'number' ? posJugador.z : 0;
    const zCentro = resolverZEventoSeguro(zJugador - 34, true);
    const cx = calcularCentroCarreteraMapa(mapaActual, zCentro);
    const ySuelo = calcularElevacionBaseMapa(mapaActual, zCentro);
    const prec = obtenerPrecipicioEn(mapaActual, zCentro);
    const ladoDesvio = prec ? -prec.lado : (ev.direction >= 0 ? 1 : -1);
    const zInicio = zCentro + 18;
    const zFin = zCentro - 18;
    const zonaParo = {
      id: ev.id,
      zCentro,
      zInicio,
      zFin,
      centroX: cx,
      ladoDesvio,
      desvioMax: 9.5,
      anchoDesvio: 5.4
    };

    const matLlanta = vincularTexturaGoldSrc(
      regLocal(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1e293b })),
      'neumaticoBanda',
      { repetirX: 2, repetirY: 1 }
    );
    const matPiedra = regLocal(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78716c }));
    const matFuego = regLocal(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.8 })
    );
    const matHumo = regLocal(
      new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.62, depthWrite: false })
    );
    const matPancarta = regLocal(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.25, side: THREE.DoubleSide })
    );
    const matPoste = regLocal(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f }));
    const matSenalDesvio = regLocal(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.55 })
    );
    const matCono = regLocal(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.3 })
    );
    const matDesvio = vincularTexturaGoldSrc(
      regLocal(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x8c6239, side: THREE.DoubleSide })),
      'trocha',
      { repetirX: 1, repetirY: 6 }
    );

    const geoLlanta = regLocal(new THREE.TorusGeometry(0.46, 0.2, 7, 12));
    const geoPiedra = regLocal(new THREE.DodecahedronGeometry(0.72, 0));
    const geoFuego = regLocal(new THREE.ConeGeometry(0.28, 0.68, 6));
    const geoHumo = regLocal(new THREE.SphereGeometry(0.46, 6, 5));
    const humoBarricada = [];

    for (let i = 0; i < 6; i++) {
      const tx = cx - 3.6 + i * 1.44;
      const llanta = new THREE.Mesh(geoLlanta, matLlanta);
      llanta.rotation.x = Math.PI * 0.5;
      llanta.position.set(tx, ySuelo + 0.24, zCentro + (i % 2 === 0 ? 0.35 : -0.35));
      llanta.castShadow = true;
      llanta.name = `paro_llanta_${i + 1}`;
      cont.add(llanta);

      if (i % 2 === 0) {
        const llantaSup = new THREE.Mesh(geoLlanta, matLlanta);
        llantaSup.rotation.x = Math.PI * 0.5;
        llantaSup.position.set(tx, ySuelo + 0.62, zCentro + 0.25);
        cont.add(llantaSup);

        const llama = new THREE.Mesh(geoFuego, matFuego);
        llama.position.set(tx, ySuelo + 0.98, zCentro + 0.25);
        cont.add(llama);

        for (let h = 0; h < 3; h++) {
          const puff = new THREE.Mesh(geoHumo, matHumo);
          puff.position.set(tx, ySuelo + 1.4 + h * 0.8, zCentro + 0.25);
          cont.add(puff);
          humoBarricada.push({ mesh: puff, baseX: tx, baseY: ySuelo + 1.2, baseZ: zCentro + 0.25, fase: (i * 0.2 + h * 0.33) % 1 });
        }
      }
    }

    for (let i = 0; i < 5; i++) {
      const px = cx - 3.2 + i * 1.6;
      const piedra = new THREE.Mesh(geoPiedra, matPiedra);
      piedra.position.set(px, ySuelo + 0.52, zCentro - 0.65);
      piedra.scale.set(1.15, 0.85, 0.95);
      piedra.castShadow = true;
      piedra.name = `paro_piedra_${i + 1}`;
      cont.add(piedra);
    }

    const geoPoste = regLocal(new THREE.CylinderGeometry(0.11, 0.13, 2.8, 6));
    for (const sx of [-4.2, 4.2]) {
      const p = new THREE.Mesh(geoPoste, matPoste);
      p.position.set(cx + sx, ySuelo + 1.4, zCentro);
      cont.add(p);
    }
    const pancarta = new THREE.Mesh(regLocal(new THREE.BoxGeometry(8.4, 0.9, 0.14)), matPancarta);
    pancarta.position.set(cx, ySuelo + 2.25, zCentro);
    pancarta.name = 'paro_pancarta_barricada';
    cont.add(pancarta);

    const dimsBar = DIMENSIONES_OBSTACULO['barricada-paro'];
    for (const bx of [-3.0, 0, 3.0]) {
      const obsX = cx + bx;
      obstaculos.push({
        id: `${ev.id}-barricada-${bx}`,
        tipo: 'barricada-paro',
        categoria: 'evento-dinamico',
        esEventoDinamico: true,
        x: obsX,
        z: zCentro,
        posicion: { x: obsX, y: ySuelo, z: zCentro },
        radio: dimsBar.radio,
        halfExtents: { x: dimsBar.ancho * 0.5, y: dimsBar.alto * 0.5, z: dimsBar.largo * 0.5 },
        rotacionY: 0,
        dinamico: false,
        caja: crearCajaAABB(obsX, zCentro, dimsBar.ancho, dimsBar.largo, dimsBar.alto, ySuelo)
      });
    }

    const pasos = 22;
    const posiciones = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos;
      const z = zInicio + (zFin - zInicio) * t;
      const pt = calcularDesvioParoEn(zonaParo, z);
      const mitad = pt.ancho * 0.5;
      posiciones.push(pt.x - mitad, pt.y + 0.09, z, pt.x + mitad, pt.y + 0.09, z);
      uvs.push(0, t * 5, 1, t * 5);
      if (i < pasos) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
    const geoDesvio = regLocal(new THREE.BufferGeometry());
    geoDesvio.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
    geoDesvio.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geoDesvio.setIndex(indices);
    geoDesvio.computeVertexNormals();
    const cintaDesvio = new THREE.Mesh(geoDesvio, matDesvio);
    cintaDesvio.receiveShadow = true;
    cintaDesvio.name = 'paro_desvio_lateral_3d';
    cont.add(cintaDesvio);

    const geoCono = regLocal(new THREE.ConeGeometry(0.32, 0.85, 7));
    const geoCartel = regLocal(new THREE.BoxGeometry(2.1, 0.85, 0.14));
    for (const zSenal of [zInicio - 1, zCentro, zFin + 1]) {
      const pt = calcularDesvioParoEn(zonaParo, zSenal);
      const sx = pt.x + ladoDesvio * (pt.ancho * 0.5 + 0.7);
      const posteS = new THREE.Mesh(geoPoste, matPoste);
      posteS.position.set(sx, pt.y + 1.3, zSenal);
      cont.add(posteS);
      const cartel = new THREE.Mesh(geoCartel, matSenalDesvio);
      cartel.position.set(sx, pt.y + 2.35, zSenal);
      cartel.rotation.y = ladoDesvio * 0.3;
      cartel.name = `paro_senal_desvio_${Math.round(Math.abs(zSenal))}`;
      cont.add(cartel);
    }
    for (let c = 0; c < 8; c++) {
      const zCono = zInicio - c * ((zInicio - zFin) / 7);
      const pt = calcularDesvioParoEn(zonaParo, zCono);
      const cono = new THREE.Mesh(geoCono, matCono);
      cono.position.set(pt.x - ladoDesvio * (pt.ancho * 0.5 - 0.3), pt.y + 0.42, zCono);
      cont.add(cono);
    }

    eventoDinamico3D = {
      id: ev.id,
      tipo: 'paro_comunal',
      intensity: ev.intensity || 0.75,
      direction: ladoDesvio,
      zonaParo,
      cintaDesvio,
      humoBarricada,
      recursosLocales
    };
  }

  function construirCruceAlpacas3D(ev, posJugador) {
    const cont = asegurarGrupoEventosDinamicos();
    const recursosLocales = [];
    const regLocal = rec => {
      if (rec && typeof rec.dispose === 'function') recursosLocales.push(rec);
      return rec;
    };
    const zJugador = posJugador && typeof posJugador.z === 'number' ? posJugador.z : 0;
    const zCentro = resolverZEventoSeguro(zJugador - 24, true);
    const cx = calcularCentroCarreteraMapa(mapaActual, zCentro);
    const ySuelo = calcularElevacionBaseMapa(mapaActual, zCentro);
    const matLana = regLocal(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef3c7 }));
    const matManta = regLocal(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe11d48 }));
    const geoCuerpo = regLocal(new THREE.BoxGeometry(0.75, 0.72, 1.35));
    const geoCuello = regLocal(new THREE.BoxGeometry(0.32, 0.9, 0.32));
    const dimsLlama = DIMENSIONES_OBSTACULO.llama;
    const alpacas = [];

    for (let i = 0; i < 3; i++) {
      const zAlp = zCentro + (i - 1) * 2.8;
      const alpGrupo = new THREE.Group();
      const cuerpo = new THREE.Mesh(geoCuerpo, matLana);
      cuerpo.position.y = 0.85;
      alpGrupo.add(cuerpo);
      const manta = new THREE.Mesh(regLocal(new THREE.BoxGeometry(0.8, 0.35, 0.72)), matManta);
      manta.position.y = 0.95;
      alpGrupo.add(manta);
      const cuello = new THREE.Mesh(geoCuello, matLana);
      cuello.position.set(0, 1.48, 0.52);
      alpGrupo.add(cuello);
      const xIni = cx + (i - 1) * 2.1;
      alpGrupo.position.set(xIni, ySuelo, zAlp);
      cont.add(alpGrupo);

      const obs = {
        id: `${ev.id}-alpaca-${i + 1}`,
        tipo: 'llama',
        categoria: 'fauna',
        esFaunaPeaton: true,
        esEventoDinamico: true,
        x: xIni,
        z: zAlp,
        posicion: { x: xIni, y: ySuelo, z: zAlp },
        radio: dimsLlama.radio,
        halfExtents: { x: dimsLlama.ancho * 0.5, y: dimsLlama.alto * 0.5, z: dimsLlama.largo * 0.5 },
        rotacionY: 0,
        dinamico: true,
        mesh: alpGrupo,
        caja: crearCajaAABB(xIni, zAlp, dimsLlama.ancho, dimsLlama.largo, dimsLlama.alto, ySuelo)
      };
      obstaculos.push(obs);
      alpacas.push({
        id: obs.id,
        grupo: alpGrupo,
        baseX: cx,
        x: xIni,
        y: ySuelo,
        z: zAlp,
        fase: i * 1.4,
        espantada: false,
        ladoEscape: i % 2 === 0 ? 1 : -1,
        obs
      });
    }

    eventoDinamico3D = {
      id: ev.id,
      tipo: 'cruce_alpacas',
      intensity: ev.intensity || 0.6,
      direction: ev.direction >= 0 ? 1 : -1,
      alpacas,
      recursosLocales
    };
  }

  function aplicarEventoDinamicoInstancia(eventoEstado, posicionJugador = null) {
    const activo = Boolean(eventoEstado && (eventoEstado.active ? eventoEstado.activeEvent : eventoEstado.type));
    const ev = eventoEstado && eventoEstado.activeEvent ? eventoEstado.activeEvent : (activo ? eventoEstado : null);
    if (!activo || !ev || !ev.type) {
      if (eventoDinamico3D) {
        limpiarEventoDinamico3D();
      }
      return obtenerEstadoEvento3DInstancia();
    }
    const idEvento = ev.id || `${ev.type}_${ev.startedAtTick || 0}`;
    if (eventoDinamico3D && eventoDinamico3D.id === idEvento && eventoDinamico3D.tipo === ev.type) {
      return obtenerEstadoEvento3DInstancia();
    }
    limpiarEventoDinamico3D();
    const evNorm = { ...ev, id: idEvento };
    if (evNorm.type === 'sismo') {
      construirSismo3D(evNorm, posicionJugador);
    } else if (evNorm.type === 'huaico') {
      construirHuaico3D(evNorm, posicionJugador);
    } else if (evNorm.type === 'paro_comunal') {
      construirParoComunal3D(evNorm, posicionJugador);
    } else if (evNorm.type === 'cruce_alpacas') {
      construirCruceAlpacas3D(evNorm, posicionJugador);
    }
    return obtenerEstadoEvento3DInstancia();
  }

  function actualizarEventoDinamico3D(paso, t, posicionJugador) {
    if (!eventoDinamico3D) {
      return;
    }
    const zJugador = posicionJugador && typeof posicionJugador.z === 'number' ? posicionJugador.z : 0;

    if (eventoDinamico3D.tipo === 'sismo') {
      const dimsRoca = DIMENSIONES_OBSTACULO['roca-sismo'];
      for (const roca of eventoDinamico3D.rocasSismo) {
        roca.edad += paso;
        const tiempoLocal = roca.edad - roca.retrasoInicio;
        if (tiempoLocal < 0) {
          roca.estado = 'espera';
          roca.anilloAlerta.visible = false;
          roca.discoAlerta.visible = false;
          roca.meshRoca.visible = false;
          continue;
        }
        if (tiempoLocal < roca.tiempoAdvertencia) {
          roca.estado = 'advertencia';
          roca.anilloAlerta.visible = true;
          roca.discoAlerta.visible = true;
          roca.meshRoca.visible = false;
          const prog = tiempoLocal / roca.tiempoAdvertencia;
          const pulso = 0.85 + 0.35 * Math.sin(t * 16 + roca.z);
          roca.anilloAlerta.scale.setScalar(pulso);
          roca.discoAlerta.scale.setScalar(0.35 + prog * 0.65);
          roca.yActual = roca.ySuelo + 24;
        } else {
          roca.meshRoca.visible = true;
          if (roca.yActual > roca.ySuelo + 0.95) {
            roca.estado = 'cayendo';
            roca.velY += 28 * paso;
            roca.yActual = Math.max(roca.ySuelo + 0.95, roca.yActual - roca.velY * paso);
            roca.meshRoca.rotation.x += paso * 3.4;
            roca.meshRoca.rotation.z += paso * 2.1;
            roca.anilloAlerta.visible = true;
            roca.discoAlerta.visible = true;
          } else {
            roca.estado = 'impactada';
            roca.yActual = roca.ySuelo + 0.95;
            roca.anilloAlerta.visible = false;
            roca.discoAlerta.visible = false;
            roca.impactoEmitido = true;
          }
        }
        roca.meshRoca.position.set(roca.x, roca.yActual, roca.z);
        const yCaja = Math.max(roca.ySuelo, roca.yActual - 0.95);
        roca.obs.posicion.y = yCaja;
        roca.obs.caja = crearCajaAABB(roca.x, roca.z, dimsRoca.ancho, dimsRoca.largo, dimsRoca.alto, yCaja);
      }
      for (const puff of eventoDinamico3D.polvoSismo) {
        const ciclo = (puff.fase + t * puff.velocidad) % 1;
        const pz = zJugador + puff.offsetZ;
        const cxP = calcularCentroCarreteraMapa(mapaActual, pz);
        const yP = calcularElevacionBaseMapa(mapaActual, pz);
        puff.mesh.position.set(
          cxP + puff.desvioX + Math.sin(t * 5 + puff.fase * 10) * 0.9,
          yP + 0.45 + ciclo * 5.2,
          pz
        );
        puff.mesh.scale.setScalar(0.75 + ciclo * 1.9);
      }
    } else if (eventoDinamico3D.tipo === 'huaico') {
      const zH = eventoDinamico3D.zonaHuaico;
      for (const item of eventoDinamico3D.ondasLodo) {
        const prog = (item.fase + t * 0.55) % 1;
        const ox = zH.direccion * (-ANCHO_CARRETERA * 0.65 + prog * (ANCHO_CARRETERA * 1.3));
        item.mesh.position.x = zH.centroX + ox;
      }
      for (const esc of eventoDinamico3D.escombrosLodo) {
        const prog = (esc.fase + t * 0.42) % 1;
        const ox = zH.direccion * (-ANCHO_CARRETERA * 0.7 + prog * (ANCHO_CARRETERA * 1.4));
        esc.mesh.position.x = zH.centroX + ox;
        esc.mesh.rotation.z -= zH.direccion * paso * 4.5;
      }
    } else if (eventoDinamico3D.tipo === 'paro_comunal') {
      for (const puff of eventoDinamico3D.humoBarricada) {
        const ciclo = (puff.fase + t * 0.38) % 1;
        puff.mesh.position.set(
          puff.baseX + Math.sin(t * 2.1 + puff.fase * 8) * 0.45 * ciclo,
          puff.baseY + ciclo * 4.8,
          puff.baseZ + Math.cos(t * 1.7 + puff.fase * 6) * 0.35 * ciclo
        );
        puff.mesh.scale.setScalar(0.6 + ciclo * 1.65);
      }
    } else if (eventoDinamico3D.tipo === 'cruce_alpacas') {
      const dimsLlama = DIMENSIONES_OBSTACULO.llama;
      for (const alp of eventoDinamico3D.alpacas) {
        if (alp.espantada) {
          const objetivoX = alp.baseX + alp.ladoEscape * (ANCHO_CARRETERA * 0.5 + 5.2);
          alp.x += (objetivoX - alp.x) * Math.min(1, paso * 4.5);
        } else {
          alp.x = alp.baseX + Math.sin(t * 1.6 + alp.fase) * (ANCHO_CARRETERA * 0.38);
        }
        alp.grupo.position.set(alp.x, alp.y + Math.abs(Math.sin(t * 6 + alp.fase)) * 0.14, alp.z);
        alp.obs.x = alp.x;
        alp.obs.posicion.x = alp.x;
        alp.obs.caja = crearCajaAABB(alp.x, alp.z, dimsLlama.ancho, dimsLlama.largo, dimsLlama.alto, alp.y);
      }
    }
  }

  function establecerClimaDinamicoInstancia(modo = null) {
    if (!modo || modo === 'normal' || modo === 'bioma') {
      climaDinamicoOverride = null;
    } else if (typeof modo === 'string') {
      climaDinamicoOverride = { modo };
    } else if (typeof modo === 'object') {
      climaDinamicoOverride = { ...modo };
    }
    actualizarFogDinamico(tiempoInterno);
    return obtenerEstadoClimaInstancia();
  }

  function actualizarFogDinamico(t) {
    if (!scene) {
      return;
    }
    const baseDensidad = mapaActual.nieblaDensidad || 0.0028;
    const modoForzado = climaDinamicoOverride && climaDinamicoOverride.modo ? climaDinamicoOverride.modo : null;
    const esNeblina =
      modoForzado === 'neblina' ||
      mapaActual.clima === 'neblina' ||
      mapaActual.clima === 'lluvia' ||
      mapaActual.clima === 'caverna';
    let densidadObj = baseDensidad;
    let colorObj = mapaActual.nieblaColor || 0x9ed8f5;

    if (modoForzado === 'neblina') {
      densidadObj = Math.max(baseDensidad * 3.2, 0.0145) + Math.sin(t * 0.45) * 0.0018;
      colorObj = 0xcbd5e1;
    } else if (esNeblina) {
      densidadObj = baseDensidad * (1.15 + 0.18 * Math.sin(t * 0.4));
    }

    if (eventoDinamico3D && eventoDinamico3D.tipo === 'sismo') {
      densidadObj += 0.0038 * (eventoDinamico3D.intensity || 0.75);
      colorObj = 0xc2a88a;
    } else if (eventoDinamico3D && eventoDinamico3D.tipo === 'huaico') {
      densidadObj += 0.0028 * (eventoDinamico3D.intensity || 0.75);
    }

    nieblaDensidadActual = Number(densidadObj.toFixed(5));
    if (!scene.fog) {
      scene.fog = new THREE.FogExp2(colorObj, nieblaDensidadActual);
    } else {
      if (typeof scene.fog.density === 'number') {
        scene.fog.density = nieblaDensidadActual;
      } else {
        scene.fog.d = nieblaDensidadActual;
      }
      if (scene.fog.color && typeof scene.fog.color.setHex === 'function') {
        scene.fog.color.setHex(colorObj);
      } else if ('c' in scene.fog) {
        scene.fog.c = colorObj;
      }
    }
  }

  function obtenerEstadoEvento3DInstancia() {
    if (!eventoDinamico3D) {
      return {
        activo: false,
        id: null,
        tipo: null,
        rocasSismo: [],
        polvoSismo: 0,
        zonaHuaico: null,
        zonaParo: null,
        alpacas: 0,
        obstaculosEvento: 0
      };
    }
    return {
      activo: true,
      id: eventoDinamico3D.id,
      tipo: eventoDinamico3D.tipo,
      rocasSismo: Array.isArray(eventoDinamico3D.rocasSismo)
        ? eventoDinamico3D.rocasSismo.map(r => ({
            id: r.id,
            x: r.x,
            z: r.z,
            yActual: Number(r.yActual.toFixed(2)),
            tiempoAdvertencia: r.tiempoAdvertencia,
            estado: r.estado,
            alertaVisible: Boolean(r.anilloAlerta && r.anilloAlerta.visible)
          }))
        : [],
      polvoSismo: Array.isArray(eventoDinamico3D.polvoSismo) ? eventoDinamico3D.polvoSismo.length : 0,
      zonaHuaico: eventoDinamico3D.zonaHuaico ? { ...eventoDinamico3D.zonaHuaico } : null,
      zonaParo: eventoDinamico3D.zonaParo ? { ...eventoDinamico3D.zonaParo } : null,
      alpacas: Array.isArray(eventoDinamico3D.alpacas) ? eventoDinamico3D.alpacas.length : 0,
      obstaculosEvento: obstaculos.filter(o => o && o.esEventoDinamico).length
    };
  }

  function construirHubCasa(nivel = 1, opciones = {}) {
    limpiarEscenarioActual();
    const nivelSeguro = limitar(Math.round(Number(nivel) || 1), 1, 4);
    nivelCasaHub = nivelSeguro;
    const esCinematica = Boolean(opciones.esCinematica);
    modoEscenario = esCinematica ? 'cinematica' : 'hub';

    const defBase = DEFINICIONES_MAPAS[0];
    const azar = crearAzar(808 + nivelSeguro * 41);

    if (scene) {
      scene.background = new THREE.Color(esCinematica ? 0xee9b72 : 0x7bc7f0);
      scene.fog = new THREE.FogExp2(esCinematica ? 0xf4b68c : 0x9ed8f5, 0.0042);
    }

    const paletaCielo = esCinematica
      ? { cenit: '#2c3e78', medio: '#cf7474', horizonte: '#ffc278', sueloCielo: '#f3d1aa' }
      : defBase.cielo;
    const texturaCielo = crearTexturaCielo(paletaCielo, false, registrarRecurso);
    const matCieloHub = vincularTexturaGoldSrc(
      registrarRecurso(
        new THREE.MeshBasicMaterial({
          map: texturaCielo || null,
          color: texturaCielo ? 0xffffff : 0x7bc7f0,
          side: THREE.BackSide,
          fog: false,
          depthWrite: false
        })
      ),
      'cieloAndino',
      { repetir: false }
    );
    const domoCielo = new THREE.Mesh(
      registrarRecurso(new THREE.SphereGeometry(360, 24, 16)),
      matCieloHub
    );
    domoCielo.position.set(0, 18, 0);
    grupo.add(domoCielo);

    const luzHemi = new THREE.HemisphereLight(esCinematica ? 0xffd1a3 : 0xa5e2ff, 0x8c6239, 1.15);
    grupo.add(luzHemi);

    const sol = new THREE.DirectionalLight(esCinematica ? 0xffb870 : 0xfff1cc, 2.2);
    sol.position.set(-48, 66, 44);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.camera.near = 10;
    sol.shadow.camera.far = 220;
    sol.shadow.camera.left = -65;
    sol.shadow.camera.right = 65;
    sol.shadow.camera.top = 65;
    sol.shadow.camera.bottom = -65;
    grupo.add(sol);

    const texturaTerreno = crearTexturaTerreno(defBase.terreno, registrarRecurso);
    const matSuelo = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          map: texturaTerreno || null,
          color: texturaTerreno ? 0xffffff : 0x6da34d
        })
      ),
      'terrenoPasto',
      { repetirX: 14, repetirY: 14 }
    );
    const suelo = new THREE.Mesh(registrarRecurso(new THREE.CircleGeometry(180, 48)), matSuelo);
    suelo.rotation.x = -Math.PI / 2;
    suelo.receiveShadow = true;
    grupo.add(suelo);

    const matCamino = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x8b7355 })),
      'trocha',
      { repetirX: 1, repetirY: 8 }
    );
    const camino = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(5.6, 52)), matCamino);
    camino.rotation.x = -Math.PI / 2;
    camino.position.set(3.2, 0.03, 18);
    camino.receiveShadow = true;
    grupo.add(camino);

    const texturaRoca = crearTexturaRocaAndina(defBase.rocaColores, registrarRecurso);
    const texturaNieve = crearTexturaNieve(registrarRecurso);
    const matMont = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ map: texturaRoca || null, color: 0x8d6e58 })),
      'rocaCanon',
      { repetirX: 2, repetirY: 2 }
    );
    const matNieve = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ map: texturaNieve || null, color: 0xf8fafc })),
      'nieve',
      { repetirX: 2, repetirY: 2 }
    );
    const geoCono = registrarRecurso(new THREE.CylinderGeometry(0.4, 1.0, 1, 9));
    const geoPico = registrarRecurso(new THREE.SphereGeometry(0.45, 10, 8));
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const dist = 78 + azar() * 36;
      const radio = 14 + azar() * 14;
      const alto = 22 + azar() * 24;
      const m = new THREE.Group();
      const cuerpo = new THREE.Mesh(geoCono, matMont);
      cuerpo.scale.set(radio, alto, radio);
      cuerpo.position.y = alto * 0.5;
      m.add(cuerpo);
      if (alto > 30) {
        const pico = new THREE.Mesh(geoPico, matNieve);
        pico.scale.set(radio * 0.45, alto * 0.28, radio * 0.45);
        pico.position.y = alto * 0.95;
        m.add(pico);
      }
      m.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
      grupo.add(m);
    }

    construirNubes(defBase, azar);

    const matTronco = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x6b4423 }));
    const matCopa = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x22c55e }));
    const geoTronco = registrarRecurso(new THREE.CylinderGeometry(0.22, 0.34, 2.2, 8));
    const geoCopa = registrarRecurso(new THREE.SphereGeometry(1.3, 10, 8));
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + 0.15;
      if (Math.sin(ang) > 0.72 && Math.abs(Math.cos(ang)) < 0.45) {
        continue;
      }
      const dist = 19 + azar() * 16;
      const arbol = new THREE.Group();
      const tr = new THREE.Mesh(geoTronco, matTronco);
      tr.position.y = 1.1;
      tr.castShadow = true;
      arbol.add(tr);
      const cp = new THREE.Mesh(geoCopa, matCopa);
      cp.position.y = 2.9;
      cp.castShadow = true;
      arbol.add(cp);
      arbol.scale.setScalar(0.85 + azar() * 0.55);
      arbol.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
      grupo.add(arbol);
    }

    const matMadera = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x7c4a21 }));
    const matTeja = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb91c1c }));
    const matVentanaLuz = registrarRecurso(
      GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.95 })
    );
    const matAguayo = vincularTexturaGoldSrc(
      registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({
          map: crearTexturaAguayo(registrarRecurso) || null,
          color: 0xffffff,
          side: THREE.DoubleSide
        })
      ),
      'aguayo',
      { repetirX: 1, repetirY: 1 }
    );

    let camionetaPrincipal = null;
    const casaContenedor = new THREE.Group();
    casaContenedor.name = `hub_casa_nivel_${nivelSeguro}`;
    const casaFallback = new THREE.Group();
    casaFallback.name = `hub_casa_nivel_${nivelSeguro}_fallback`;
    casaContenedor.add(casaFallback);
    grupo.add(casaContenedor);
    const vehiculosHub = [];

    if (nivelSeguro === 1) {
      casaContenedor.position.set(-2.2, 0, -2.5);
      const texAdobe = crearTexturaAdobe(registrarRecurso);
      const matAdobe = vincularTexturaGoldSrc(
        registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({ map: texAdobe || null, color: texAdobe ? 0xffffff : 0x9c7858 })
        ),
        'adobe',
        { repetirX: 2, repetirY: 2 }
      );
      const matCalamina = vincularTexturaGoldSrc(
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x9a8c82 })),
        'calamina',
        { repetirX: 2, repetirY: 2 }
      );

      const choza = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(5.6, 3.1, 4.6)), matAdobe);
      choza.position.set(0, 1.55, 0);
      choza.castShadow = true;
      choza.receiveShadow = true;
      casaFallback.add(choza);

      const techo = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(6.4, 0.22, 5.4)), matCalamina);
      techo.position.set(0, 3.32, 0);
      techo.rotation.x = 0.14;
      techo.castShadow = true;
      casaFallback.add(techo);

      const puerta = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(1.15, 2.05, 0.16)), matMadera);
      puerta.position.set(0, 1.02, 2.32);
      casaFallback.add(puerta);

      const ventana = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(0.95, 0.85, 0.14)), matVentanaLuz);
      ventana.position.set(1.85, 1.7, 2.32);
      casaFallback.add(ventana);

      const fogataGrupo = new THREE.Group();
      fogataGrupo.position.set(-6.4, 0, 1.6);
      const geoLeno = registrarRecurso(new THREE.CylinderGeometry(0.12, 0.14, 1.3, 8));
      for (let i = 0; i < 4; i++) {
        const leno = new THREE.Mesh(geoLeno, matMadera);
        leno.position.y = 0.14;
        leno.rotation.z = Math.PI / 2;
        leno.rotation.y = (i / 4) * Math.PI;
        fogataGrupo.add(leno);
      }
      const brasa = new THREE.Mesh(
        registrarRecurso(new THREE.ConeGeometry(0.45, 0.9, 8)),
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf97316, emissive: 0xff5500, emissiveIntensity: 2.2 }))
      );
      brasa.position.y = 0.48;
      fogataGrupo.add(brasa);
      const luzFogata = new THREE.PointLight(0xff8c33, 28, 16, 1.8);
      luzFogata.position.y = 1.1;
      fogataGrupo.add(luzFogata);
      grupo.add(fogataGrupo);

      const matHumo = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xd1d5db, transparent: true, opacity: 0.52 })
      );
      const geoHumo = registrarRecurso(new THREE.SphereGeometry(0.32, 8, 8));
      for (let i = 0; i < 8; i++) {
        const nubeHumo = new THREE.Mesh(geoHumo, matHumo);
        const fase = i / 8;
        nubeHumo.position.set(-6.4, 0.9 + fase * 3.8, 1.6);
        grupo.add(nubeHumo);
        humoFogata.push({ mesh: nubeHumo, baseX: -6.4, baseZ: 1.6, fase });
      }

      camionetaPrincipal = crearVehiculoExhibicionHub('chatita', registrarRecurso);
      camionetaPrincipal.grupo.position.set(3.4, 0, 2.2);
      camionetaPrincipal.grupo.rotation.y = -0.18;
      grupo.add(camionetaPrincipal.grupo);
      vehiculosHub.push({ veh: camionetaPrincipal, clave: 'la-chatita' });
    } else if (nivelSeguro === 2) {
      casaContenedor.position.set(-2.5, 0, -2.8);
      const texLadrillo = crearTexturaLadrillo(registrarRecurso);
      const matLadrillo = vincularTexturaGoldSrc(
        registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({ map: texLadrillo || null, color: texLadrillo ? 0xffffff : 0xc45d3e })
        ),
        'ladrillo',
        { repetirX: 2, repetirY: 2 }
      );
      const casa = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(7.6, 3.8, 5.8)), matLadrillo);
      casa.position.set(0, 1.9, 0);
      casa.castShadow = true;
      casa.receiveShadow = true;
      casaFallback.add(casa);

      const techo = new THREE.Mesh(registrarRecurso(new THREE.ConeGeometry(5.8, 2.1, 4)), matTeja);
      techo.position.set(0, 4.85, 0);
      techo.rotation.y = Math.PI / 4;
      techo.castShadow = true;
      casaFallback.add(techo);

      const puerta = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(1.3, 2.3, 0.16)), matMadera);
      puerta.position.set(0, 1.15, 2.92);
      casaFallback.add(puerta);

      for (const vx of [-2.3, 2.3]) {
        const vent = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(1.2, 1.0, 0.14)), matVentanaLuz);
        vent.position.set(vx, 2.1, 2.92);
        casaFallback.add(vent);
      }

      const garajeTecho = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(4.8, 0.28, 6.2)), matMadera);
      garajeTecho.position.set(6.6, 3.25, 0.6);
      garajeTecho.castShadow = true;
      casaFallback.add(garajeTecho);
      const geoPosteG = registrarRecurso(new THREE.BoxGeometry(0.28, 3.25, 0.28));
      for (const px of [4.4, 8.8]) {
        for (const pz of [-2.2, 3.4]) {
          const poste = new THREE.Mesh(geoPosteG, matMadera);
          poste.position.set(px, 1.62, pz);
          poste.castShadow = true;
          casaFallback.add(poste);
        }
      }

      camionetaPrincipal = crearVehiculoExhibicionHub('chatita', registrarRecurso);
      camionetaPrincipal.grupo.position.set(4.1, 0, -2.0);
      grupo.add(camionetaPrincipal.grupo);
      vehiculosHub.push({ veh: camionetaPrincipal, clave: 'la-chatita' });

      const coloresFlor = [0xf43f5e, 0xfacc15, 0xa855f7, 0xf97316, 0x38bdf8];
      const geoFlor = registrarRecurso(new THREE.SphereGeometry(0.22, 8, 8));
      const geoTallo = registrarRecurso(new THREE.CylinderGeometry(0.04, 0.05, 0.45, 6));
      const matTallo = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x16a34a }));
      for (let i = 0; i < 18; i++) {
        const fx = -7.2 + (i % 9) * 0.85;
        const fz = 1.6 + Math.floor(i / 9) * 1.1;
        const tallo = new THREE.Mesh(geoTallo, matTallo);
        tallo.position.set(fx, 0.22, fz);
        grupo.add(tallo);
        const flor = new THREE.Mesh(
          geoFlor,
          registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: coloresFlor[i % coloresFlor.length] }))
        );
        flor.position.set(fx, 0.52, fz);
        grupo.add(flor);
      }
    } else if (nivelSeguro === 3) {
      casaContenedor.position.set(-2.6, 0, -3.2);
      const texLadrillo = crearTexturaLadrillo(registrarRecurso);
      const matPiso1 = vincularTexturaGoldSrc(
        registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({ map: texLadrillo || null, color: 0xfef3c7 })
        ),
        'ladrillo',
        { repetirX: 3, repetirY: 2 }
      );
      const matPiso2 = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf5deb3 }));

      const piso1 = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(9.2, 3.6, 6.4)), matPiso1);
      piso1.position.set(0, 1.8, 0);
      piso1.castShadow = true;
      piso1.receiveShadow = true;
      casaFallback.add(piso1);

      const piso2 = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(8.8, 3.2, 6.0)), matPiso2);
      piso2.position.set(0, 5.2, 0);
      piso2.castShadow = true;
      casaFallback.add(piso2);

      const balcon = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(6.6, 0.28, 1.7)), matMadera);
      balcon.position.set(0, 3.7, 3.85);
      balcon.castShadow = true;
      casaFallback.add(balcon);
      const barandaBalcon = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(6.6, 0.9, 0.16)), matMadera);
      barandaBalcon.position.set(0, 4.25, 4.62);
      casaFallback.add(barandaBalcon);

      const techo = new THREE.Mesh(registrarRecurso(new THREE.ConeGeometry(7.2, 2.6, 4)), matTeja);
      techo.position.set(0, 8.05, 0);
      techo.rotation.y = Math.PI / 4;
      techo.castShadow = true;
      casaFallback.add(techo);

      for (const vx of [-2.6, 0, 2.6]) {
        const ventSup = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(1.2, 1.15, 0.15)), matVentanaLuz);
        ventSup.position.set(vx, 5.3, 3.05);
        casaFallback.add(ventSup);
      }

      const taller = new THREE.Mesh(
        registrarRecurso(new THREE.BoxGeometry(6.0, 3.8, 6.4)),
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x334155 }))
      );
      taller.position.set(8.0, 1.9, 0);
      taller.castShadow = true;
      casaFallback.add(taller);
      const portonTaller = new THREE.Mesh(
        registrarRecurso(new THREE.BoxGeometry(4.2, 2.8, 0.2)),
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.35 }))
      );
      portonTaller.position.set(8.0, 1.4, 3.25);
      casaFallback.add(portonTaller);
      const luzTaller = new THREE.PointLight(0xfde68a, 34, 20, 1.7);
      luzTaller.position.set(5.4, 3.2, 1.8);
      grupo.add(luzTaller);

      camionetaPrincipal = crearVehiculoExhibicionHub('chatita', registrarRecurso);
      camionetaPrincipal.grupo.position.set(5.4, 0, 3.4);
      camionetaPrincipal.grupo.rotation.y = -0.25;
      grupo.add(camionetaPrincipal.grupo);
      vehiculosHub.push({ veh: camionetaPrincipal, clave: 'la-chatita' });
    } else {
      casaContenedor.position.set(0, 0, -5.5);
      const matPiedraTerraza = vincularTexturaGoldSrc(
        registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x94a3b8 })),
        'piedraInca',
        { repetirX: 4, repetirY: 2 }
      );
      const matMansion = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfff8eb }));
      const matDorado = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfbbf24 }));
      const matVidrioVitrina = registrarRecurso(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe0f2fe, transparent: true, opacity: 0.35 })
      );

      const terraza = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(19, 1.4, 12)), matPiedraTerraza);
      terraza.position.set(0, 0.7, 0);
      terraza.receiveShadow = true;
      terraza.castShadow = true;
      casaFallback.add(terraza);

      const cuerpoCentral = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(12.5, 6.8, 7.6)), matMansion);
      cuerpoCentral.position.set(0, 4.8, -0.7);
      cuerpoCentral.castShadow = true;
      cuerpoCentral.receiveShadow = true;
      casaFallback.add(cuerpoCentral);

      for (const lado of [-1, 1]) {
        const ala = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(4.6, 5.2, 6.2)), matMansion);
        ala.position.set(lado * 7.4, 4.0, -0.1);
        ala.castShadow = true;
        casaFallback.add(ala);

        const techoAla = new THREE.Mesh(registrarRecurso(new THREE.ConeGeometry(4.2, 2.0, 4)), matTeja);
        techoAla.position.set(lado * 7.4, 7.6, -0.1);
        techoAla.rotation.y = Math.PI / 4;
        techoAla.castShadow = true;
        casaFallback.add(techoAla);
      }

      const miradorBase = new THREE.Mesh(registrarRecurso(new THREE.CylinderGeometry(3.4, 3.6, 0.4, 16)), matDorado);
      miradorBase.position.set(0, 8.4, -0.7);
      casaFallback.add(miradorBase);
      const miradorCupula = new THREE.Mesh(registrarRecurso(new THREE.ConeGeometry(3.8, 2.2, 8)), matTeja);
      miradorCupula.position.set(0, 11.4, -0.7);
      miradorCupula.castShadow = true;
      casaFallback.add(miradorCupula);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const col = new THREE.Mesh(registrarRecurso(new THREE.CylinderGeometry(0.16, 0.18, 2.2, 8)), matMansion);
        col.position.set(Math.cos(a) * 2.8, 9.5, -0.7 + Math.sin(a) * 2.8);
        casaFallback.add(col);
      }

      const vitrina = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(4.6, 2.6, 2.0)), matVidrioVitrina);
      vitrina.position.set(0, 2.7, -0.9);
      grupo.add(vitrina);
      const geoCopaTrofeo = registrarRecurso(new THREE.CylinderGeometry(0.32, 0.14, 0.65, 10));
      for (let t = -1; t <= 1; t++) {
        const trofeo = new THREE.Mesh(geoCopaTrofeo, matDorado);
        trofeo.position.set(t * 1.25, 2.35, -0.9);
        trofeo.castShadow = true;
        grupo.add(trofeo);
        trofeosGiratorios.push(trofeo);
      }
      const luzVitrina = new THREE.PointLight(0xfde047, 36, 18, 1.6);
      luzVitrina.position.set(0, 4.4, -0.6);
      grupo.add(luzVitrina);

      const bandera = new THREE.Mesh(registrarRecurso(new THREE.PlaneGeometry(2.6, 1.3)), matAguayo);
      bandera.position.set(1.3, 12.6, -6.2);
      grupo.add(bandera);
      banderines.push({ mesh: bandera, baseRot: 0, fase: 0.4 });

      const flota = [
        { tipo: 'chatita', clave: 'la-chatita', x: -7.5, z: 4.5, rot: 0.25 },
        { tipo: 'toro', clave: 'el-toro', x: -2.6, z: 5.4, rot: 0.1 },
        { tipo: 'condor', clave: 'el-condor', x: 2.6, z: 5.4, rot: -0.1 },
        { tipo: 'titan', clave: 'el-titan', x: 7.8, z: 4.4, rot: -0.25 }
      ];
      for (const item of flota) {
        const veh = crearVehiculoExhibicionHub(item.tipo, registrarRecurso);
        veh.grupo.position.set(item.x, 0, item.z);
        veh.grupo.rotation.y = item.rot;
        grupo.add(veh.grupo);
        vehiculosHub.push({ veh, clave: item.clave });
        if (item.tipo === 'chatita') {
          camionetaPrincipal = veh;
        }
      }
    }

    const animitaContenedor = new THREE.Group();
    animitaContenedor.name = 'hub_animita_andina';
    animitaContenedor.position.set(-7.4, 0, 5.6);
    animitaContenedor.rotation.y = 0.42;
    const animitaFallback = new THREE.Group();
    const baseAnimita = new THREE.Mesh(
      registrarRecurso(new THREE.BoxGeometry(0.75, 0.78, 0.58)),
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xa47148 }))
    );
    baseAnimita.position.y = 0.39;
    const cruzAnimita = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(0.12, 0.45, 0.08)), matMadera);
    cruzAnimita.position.y = 0.94;
    animitaFallback.add(baseAnimita, cruzAnimita);
    animitaContenedor.add(animitaFallback);
    grupo.add(animitaContenedor);

    const matMascotaHub = {
      geoCuerpo: registrarRecurso(new THREE.CapsuleGeometry(0.36, 0.66, 6, 10)),
      geoManta: registrarRecurso(new THREE.BoxGeometry(0.58, 0.36, 0.78)),
      geoCuello: registrarRecurso(new THREE.CylinderGeometry(0.14, 0.2, 0.85, 8)),
      geoCabeza: registrarRecurso(new THREE.SphereGeometry(0.24, 10, 8)),
      geoHocico: registrarRecurso(new THREE.BoxGeometry(0.26, 0.16, 0.2)),
      geoOreja: registrarRecurso(new THREE.ConeGeometry(0.06, 0.24, 6)),
      geoOjo: registrarRecurso(new THREE.SphereGeometry(0.04, 6, 6)),
      geoPata: registrarRecurso(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 6)),
      geoCola: registrarRecurso(new THREE.SphereGeometry(0.14, 6, 6)),
      lana: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xfef3c7 })),
      hocico: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x9a7b64 })),
      ojo: registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x111827 })),
      aguayo: matAguayo
    };
    const llamaMascotaHub = crearLlamaToyBox(matMascotaHub, 0.92, 0);
    llamaMascotaHub.grupo.position.set(nivelSeguro === 3 ? -4.5 : -5.8, 0, nivelSeguro === 3 ? 5.2 : 6.4);
    grupo.add(llamaMascotaHub.grupo);
    mascotaPatio = {
      ...llamaMascotaHub,
      centroX: nivelSeguro === 3 ? -3.2 : -5.2,
      centroZ: nivelSeguro === 3 ? 5.5 : 6.4,
      radio: nivelSeguro === 3 ? 3.1 : 2.1,
      angulo: 0
    };

    const perroHubObj = crearPerroToyBox(registrarRecurso, 0x92400e);
    perroHubObj.grupo.position.set(4.1, 0, 5.2);
    grupo.add(perroHubObj.grupo);
    perroHubPatio = {
      ...perroHubObj,
      centroX: 4.1,
      centroZ: 5.2,
      radio: 1.8,
      angulo: 0,
      tiempoCiclo: 0,
      enMovimiento: false
    };

    let cartelContenedor = null;
    let cartelFallback = null;
    if (esCinematica) {
      const texCartel = crearTexturaCartelSeBusca(registrarRecurso);
      const matCartelSeBusca = vincularTexturaGoldSrc(
        registrarRecurso(
          GoldSrcMaterialFactory.crearMaterialDifuso({
            map: texCartel || null,
            color: 0xffffff,
            side: THREE.DoubleSide
          })
        ),
        'cartelSeBusca',
        { repetir: false }
      );
      cartelContenedor = new THREE.Group();
      cartelContenedor.name = 'cinematica_cartel_se_busca';
      cartelFallback = new THREE.Mesh(
        registrarRecurso(new THREE.PlaneGeometry(1.85, 1.15)),
        matCartelSeBusca
      );
      cartelFallback.castShadow = true;
      cartelContenedor.add(cartelFallback);
      cartelContenedor.position.set(-14, 5.5, 8);
      grupo.add(cartelContenedor);

      const repartidor = crearRepartidorIntro(registrarRecurso);
      repartidor.grupo.position.set(-2.2, 0, 0.5);
      repartidor.grupo.visible = false;
      grupo.add(repartidor.grupo);

      actoresCinematica = {
        cartel: cartelContenedor,
        repartidor,
        camioneta: camionetaPrincipal
      };
    }

    const genActual = generacionEscena;
    if (catalogoEscenario && typeof catalogoEscenario.cargarModeloGLBGoldSrc === 'function') {
      const claveCasa = `casaNivel${nivelSeguro}`;
      registrarPromesaGLB(
        catalogoEscenario
          .cargarModeloGLBGoldSrc(claveCasa)
          .then((res) => {
            if (genActual !== generacionEscena || !res || !res.escena) {
              return null;
            }
            const casaGlb = res.escena;
            casaGlb.name = `casa_nivel_${nivelSeguro}_glb`;
            GltfModelNormalizer.normalizarMatricesLocales(casaGlb);
            GoldSrcMaterialFactory.aplicarPoliticaEscena(casaGlb);
            casaFallback.visible = false;
            casaContenedor.add(casaGlb);
            modelosGLBCargados.hub.casa = claveCasa;
            return casaGlb;
          })
          .catch(() => null)
      );

      registrarPromesaGLB(
        catalogoEscenario
          .cargarModeloGLBGoldSrc('animitaAndina')
          .then((res) => {
            if (genActual !== generacionEscena || !res || !res.escena) {
              return null;
            }
            const animitaGlb = res.escena;
            animitaGlb.name = 'animita_andina_hub_glb';
            GltfModelNormalizer.normalizarMatricesLocales(animitaGlb);
            GoldSrcMaterialFactory.aplicarPoliticaEscena(animitaGlb);
            animitaFallback.visible = false;
            animitaContenedor.add(animitaGlb);
            modelosGLBCargados.hub.animita = 'animitaAndina';
            return animitaGlb;
          })
          .catch(() => null)
      );

      hidratarLlamaGLB(mascotaPatio, genActual, 'Walk').then((resLlama) => {
        if (resLlama && genActual === generacionEscena) {
          modelosGLBCargados.hub.llama = 'llamaAndina';
        }
      });

      hidratarPerroPastorGLB(perroHubPatio, genActual, 'Idle').then((resPerro) => {
        if (resPerro && genActual === generacionEscena) {
          modelosGLBCargados.hub.perro = 'perroPastor';
        }
      });

      for (const itemVeh of vehiculosHub) {
        hidratarVehiculoExhibicionGLB(itemVeh.veh, itemVeh.clave, genActual);
      }

      if (esCinematica && actoresCinematica) {
        registrarPromesaGLB(
          catalogoEscenario
            .cargarModeloGLBGoldSrc('cartelSeBusca')
            .then((res) => {
              if (genActual !== generacionEscena || !res || !res.escena || !cartelContenedor) {
                return null;
              }
              const cartelGlb = res.escena;
              cartelGlb.name = 'cartel_se_busca_glb';
              cartelGlb.scale.setScalar(1.65);
              GltfModelNormalizer.normalizarMatricesLocales(cartelGlb);
              GoldSrcMaterialFactory.aplicarPoliticaEscena(cartelGlb);
              if (cartelFallback) {
                cartelFallback.visible = false;
              }
              cartelContenedor.add(cartelGlb);
              modelosGLBCargados.hub.cartel = 'cartelSeBusca';
              return cartelGlb;
            })
            .catch(() => null)
        );

        registrarPromesaGLB(
          Promise.allSettled([
            catalogoEscenario.cargarModeloGLBGoldSrc('repartidor'),
            catalogoEscenario.cargarModeloGLBGoldSrc('sombreroAndino')
          ]).then(([resRep, resSomb]) => {
            if (genActual !== generacionEscena || !actoresCinematica || !actoresCinematica.repartidor) {
              return null;
            }
            const rep = actoresCinematica.repartidor;
            if (resRep.status === 'fulfilled' && resRep.value && resRep.value.escena) {
              const repGlb = resRep.value.escena;
              repGlb.name = 'repartidor_cinematica_glb';
              GltfModelNormalizer.normalizarMatricesLocales(repGlb);
              GoldSrcMaterialFactory.aplicarPoliticaEscena(repGlb);
              if (rep.rigBundle && rep.rigBundle.raiz) {
                rep.rigBundle.raiz.visible = false;
              }
              rep.grupo.add(repGlb);

              const socketsGlb = rep.sockets || new PivotSocketRegistry({ aplicarGoldSrc: true });
              socketsGlb.registrarSocketsDesdeEscena(repGlb, {
                alias: { socket_sombrero: 'sombrero' },
                limites: {
                  socket_sombrero: { minY: 0.1, maxY: 0.45 },
                  sombrero: { minY: 0.1, maxY: 0.45 }
                }
              });
              const rigRepGlb = new SkeletonRigController({
                raiz: repGlb,
                modo: 'peaton',
                animaciones: resRep.value.animaciones || [],
                sockets: socketsGlb
              });
              rigRepGlb.reproducirClip('Idle');
              rigsGLBActivos.push(rigRepGlb);
              rep.rig = rigRepGlb;
              rep.sockets = socketsGlb;
              rep.modeloGLB = repGlb;
              modelosGLBCargados.hub.repartidor = 'repartidor';

              if (resSomb.status === 'fulfilled' && resSomb.value && resSomb.value.escena) {
                const sombGlb = resSomb.value.escena;
                sombGlb.name = 'sombrero_andino_cinematica_glb';
                GltfModelNormalizer.normalizarMatricesLocales(sombGlb);
                GoldSrcMaterialFactory.aplicarPoliticaEscena(sombGlb);
                for (const hijo of rep.sombrero.children) {
                  hijo.visible = false;
                }
                rep.sombrero.add(sombGlb);
                if (rep.sombreroAcoplado && socketsGlb.tieneSocket('socket_sombrero')) {
                  socketsGlb.acoplarObjeto('socket_sombrero', rep.sombrero);
                }
                modelosGLBCargados.hub.sombrero = 'sombreroAndino';
              }
            }
            return modelosGLBCargados.hub;
          })
        );
      }
    }

    return { modo: modoEscenario, nivelCasa: nivelCasaHub };
  }

  function cargarHubCasaInstancia(nivel = nivelCasaHub, opciones = {}) {
    return construirHubCasa(nivel, opciones);
  }

  function establecerNivelCasaHubInstancia(nivel = 1) {
    nivelCasaHub = limitar(Math.round(Number(nivel) || 1), 1, 4);
    if (modoEscenario === 'hub') {
      construirHubCasa(nivelCasaHub, { esCinematica: false });
    }
    return nivelCasaHub;
  }

  function actualizarCamaraHubInstancia(camara, dt = 1 / 60) {
    if (!camara || !camara.position) {
      return false;
    }
    const paso = limitar(typeof dt === 'number' && Number.isFinite(dt) && dt > 0 ? dt : 1 / 60, 0.001, 0.1);
    orbitaHubAngulo += paso * 0.22;
    const radio = nivelCasaHub >= 4 ? 23.5 : nivelCasaHub === 3 ? 18.5 : 15.5;
    const altura = nivelCasaHub >= 4 ? 9.6 : nivelCasaHub === 3 ? 7.4 : 5.8;
    const objetivoY = nivelCasaHub >= 4 ? 4.0 : nivelCasaHub === 3 ? 3.2 : 2.1;
    const objetivoZ = nivelCasaHub >= 4 ? -1.5 : -0.8;

    camara.position.x = Math.sin(orbitaHubAngulo) * radio;
    camara.position.y = altura + Math.sin(orbitaHubAngulo * 0.7) * 0.7;
    camara.position.z = objetivoZ + Math.cos(orbitaHubAngulo) * radio;
    if (typeof camara.lookAt === 'function') {
      camara.lookAt(0, objetivoY, objetivoZ);
    }
    return true;
  }

  function resolverActoCinematica(tiempo) {
    for (const item of ACTOS_CINEMATICA_INTRO) {
      if (tiempo >= item.inicio && tiempo < item.fin) {
        return item;
      }
    }
    return ACTOS_CINEMATICA_INTRO[ACTOS_CINEMATICA_INTRO.length - 1];
  }

  function iniciarCinematicaIntroInstancia(duracion = DURACION_CINEMATICA_INTRO) {
    const durSegura = typeof duracion === 'number' && Number.isFinite(duracion) && duracion >= 5 ? duracion : DURACION_CINEMATICA_INTRO;
    construirHubCasa(1, { esCinematica: true });
    cinematicaEstado = {
      activa: true,
      tiempo: 0,
      duracion: durSegura,
      progreso: 0,
      acto: 1,
      subtitulo: ACTOS_CINEMATICA_INTRO[0].subtitulo,
      terminada: false
    };
    return { ...cinematicaEstado };
  }

  function saltarCinematicaIntroInstancia() {
    cinematicaEstado.activa = false;
    cinematicaEstado.tiempo = cinematicaEstado.duracion;
    cinematicaEstado.progreso = 1;
    cinematicaEstado.acto = 4;
    cinematicaEstado.terminada = true;
    return { ...cinematicaEstado };
  }

  function actualizarCinematicaIntroInstancia(camara, dt = 1 / 60) {
    if (!cinematicaEstado.activa) {
      return { ...cinematicaEstado };
    }
    const paso = limitar(typeof dt === 'number' && Number.isFinite(dt) && dt > 0 ? dt : 1 / 60, 0.001, 0.1);
    cinematicaEstado.tiempo = Math.min(cinematicaEstado.duracion, cinematicaEstado.tiempo + paso);
    const tNormalizado = (cinematicaEstado.tiempo / cinematicaEstado.duracion) * DURACION_CINEMATICA_INTRO;
    const actoInfo = resolverActoCinematica(tNormalizado);
    cinematicaEstado.acto = actoInfo.acto;
    cinematicaEstado.subtitulo = actoInfo.subtitulo;
    cinematicaEstado.progreso = limitar(cinematicaEstado.tiempo / cinematicaEstado.duracion, 0, 1);

    if (actoresCinematica) {
      const { cartel, repartidor, camioneta } = actoresCinematica;
      if (tNormalizado < 7) {
        cartel.position.set(-16, 6.5, 9);
        repartidor.grupo.visible = false;
      } else if (tNormalizado < 14) {
        const u = limitar((tNormalizado - 7) / 6.2, 0, 1);
        const suave = 1 - Math.pow(1 - u, 3);
        cartel.position.set(
          -14 + suave * 11.8,
          5.6 * (1 - suave) + 0.95 + Math.sin(u * Math.PI * 3) * 0.7 * (1 - u),
          8 - suave * 7.6
        );
        cartel.rotation.set(Math.sin(u * Math.PI * 2) * 0.5 * (1 - u), u * Math.PI * 2, Math.cos(u * Math.PI * 2) * 0.35 * (1 - u));
        repartidor.grupo.visible = false;
      } else if (tNormalizado < 21) {
        cartel.position.set(-2.2, 0.95, 0.4);
        cartel.rotation.set(0, 0, 0);
        repartidor.grupo.visible = true;
        const uSombrero = limitar((tNormalizado - 14) / 2.6, 0, 1);
        if (uSombrero >= 0.98 && repartidor.sockets && !repartidor.sombreroAcoplado) {
          const destinoSocket = repartidor.sockets.tieneSocket('socket_sombrero') ? 'socket_sombrero' : 'sombrero';
          repartidor.sockets.acoplarObjeto(destinoSocket, repartidor.sombrero);
          repartidor.sombreroAcoplado = true;
        } else if (!repartidor.sombreroAcoplado) {
          repartidor.sombrero.position.set(0.42 * (1 - uSombrero), 1.12 + uSombrero * 0.72, 0.16 * (1 - uSombrero));
          repartidor.sombrero.rotation.z = -0.65 * (1 - uSombrero);
        }
        const uCamina = limitar((tNormalizado - 16.6) / 4.0, 0, 1);
        repartidor.grupo.position.set(-2.2 + uCamina * 5.2, Math.abs(Math.sin(uCamina * Math.PI * 6)) * 0.08, 0.5 + uCamina * 1.6);
        repartidor.grupo.rotation.y = Math.PI * 0.35;
        if (repartidor.rig) {
          repartidor.rig.actualizarPeaton(paso, {
            modo: uSombrero < 1 ? ESTADOS_ANIMACION_RIG.COLOCANDO_SOMBRERO : ESTADOS_ANIMACION_RIG.CAMINANDO,
            progresoSombrero: uSombrero,
            velocidad: uCamina > 0 ? 2.4 : 1.2
          });
        }
      } else {
        repartidor.grupo.visible = false;
        const uArranque = limitar((tNormalizado - 21) / 6, 0, 1);
        if (camioneta) {
          camioneta.materialFaro.emissiveIntensity = 2.6;
          camioneta.grupo.position.set(3.4 + Math.sin(uArranque * 40) * 0.03, 0, 2.2 + uArranque * 14);
          camioneta.grupo.rotation.y = -0.18 * (1 - uArranque);
        }
      }
    }

    if (camara && camara.position) {
      let cx = 0;
      let cy = 6;
      let cz = 16;
      let lx = -2;
      let ly = 2;
      let lz = -1;

      if (tNormalizado < 7) {
        const u = tNormalizado / 7;
        cx = -14 + u * 8;
        cy = 10.5 - u * 4.5;
        cz = 19 - u * 6;
        lx = -2.4;
        ly = 1.8;
        lz = -1.6;
      } else if (tNormalizado < 14) {
        const u = (tNormalizado - 7) / 7;
        cx = -6 + u * 4.5;
        cy = 5.5 - u * 2.1;
        cz = 13 - u * 5.8;
        lx = -2.2;
        ly = 1.3;
        lz = 0.2;
      } else if (tNormalizado < 21) {
        const u = (tNormalizado - 14) / 7;
        cx = -1.5 + u * 8.5;
        cy = 3.2 + u * 0.8;
        cz = 7.2 + u * 2.4;
        lx = -1.2 + u * 4.4;
        ly = 1.5;
        lz = 1.4;
      } else {
        const u = (tNormalizado - 21) / 6;
        cx = 9.5 - u * 4.5;
        cy = 3.8 + u * 2.2;
        cz = 10 + u * 12;
        lx = 3.4;
        ly = 1.4;
        lz = 2.2 + u * 14;
      }

      camara.position.x = cx;
      camara.position.y = cy;
      camara.position.z = cz;
      if (typeof camara.lookAt === 'function') {
        camara.lookAt(lx, ly, lz);
      }
    }

    if (cinematicaEstado.tiempo >= cinematicaEstado.duracion) {
      cinematicaEstado.activa = false;
      cinematicaEstado.terminada = true;
    }

    return { ...cinematicaEstado };
  }

  function obtenerEstadoCinematicaInstancia() {
    return { ...cinematicaEstado };
  }

  function cargarMapaInstancia(nuevoIdMapa, alProgreso = null) {
    const definicion = resolverDefinicionMapa(nuevoIdMapa);
    construirMapa(definicion, alProgreso);
    return obtenerMapaActualInstancia();
  }

  async function cargarMapaProgresivoInstancia(nuevoIdMapa, alProgreso = null) {
    const definicion = resolverDefinicionMapa(nuevoIdMapa);
    await construirMapaProgresivo(definicion, alProgreso);
    return obtenerMapaActualInstancia();
  }

  function puestoEn(x, z) {
    for (const puesto of puestos) {
      if (Math.hypot(x - puesto.x, z - puesto.z) < puesto.radio) {
        return puesto;
      }
    }
    return null;
  }

  function estaEnPuente(z) {
    return z <= puenteActual.zInicio && z >= puenteActual.zFin;
  }

  function marcarPuestoEntregadoInstancia(puestoId) {
    const puesto = puestos.find(item => item.id === puestoId);
    if (!puesto) {
      return false;
    }
    puesto.entregado = true;
    puesto.completado = true;
    puesto.materialBase.color.setHex(COLOR_COMPLETADO);
    puesto.materialBase.emissive.setHex(COLOR_COMPLETADO);
    puesto.materialBase.emissiveIntensity = 0.45;
    puesto.materialAnillo.emissive.setHex(COLOR_COMPLETADO);
    puesto.materialFaro.color.setHex(COLOR_COMPLETADO);
    puesto.materialFaro.opacity = 0.16;
    puesto.faro.visible = false;
    puesto.cartel.actualizarEstado(true);
    puesto.confeti.disparar();
    return true;
  }

  function reiniciarPuestosInstancia() {
    for (const puesto of puestos) {
      puesto.entregado = false;
      puesto.completado = false;
      puesto.materialBase.color.setHex(COLOR_PENDIENTE);
      puesto.materialBase.emissive.setHex(COLOR_PENDIENTE);
      puesto.materialBase.emissiveIntensity = 0.38;
      puesto.materialAnillo.emissive.setHex(COLOR_PENDIENTE);
      puesto.materialFaro.color.setHex(COLOR_PENDIENTE);
      puesto.materialFaro.opacity = 0.36;
      puesto.faro.visible = true;
      puesto.cartel.actualizarEstado(false);
      puesto.confeti.reiniciar();
    }
  }

  function obtenerInfoTerrenoInstancia(x, z) {
    if (modoEscenario === 'infinito' && generadorInfinito) {
      const seg = generadorInfinito.obtenerSegmentoEnZ(z);
      const biomaSeg = resolverDefinicionMapa(seg ? seg.biomaId : mapaActual.id);
      const cx = calcularCentroSegmentoInfinito(seg, z);
      const dxAd = calcularCentroSegmentoInfinito(seg, z - 0.5) - calcularCentroSegmentoInfinito(seg, z + 0.5);
      const rotacionSeguraY = Math.atan2(-dxAd, 1);
      const enPuente = Boolean(seg && seg.puente && z <= seg.puente.zInicio && z >= seg.puente.zFin);
      const anchoPuenteMitad = enPuente ? seg.puente.ancho * 0.5 : ANCHO_CARRETERA * 0.5;
      const distCentro = Math.abs(x - cx);
      const enBahiaPuesto = puestos.some(p => Math.hypot(x - p.x, z - p.z) <= p.radio + 2.4);
      const enCarretera = (!enPuente && z <= 10 && distCentro <= ANCHO_CARRETERA * 0.5 + 0.75) || enBahiaPuesto;
      const sobrePuenteValido = enPuente && distCentro <= anchoPuenteMitad + 0.5;
      const rampaInfo = calcularAlturaRampaSegmentoInfinito(seg, x, z);
      const enHielo = Boolean(seg && seg.tieneHielo && !enPuente && distCentro <= ANCHO_CARRETERA * 0.5 + 0.75);
      const enCharco = Boolean(seg && seg.tieneCharcos && !enPuente && distCentro <= ANCHO_CARRETERA * 0.5 + 0.5);
      const enLluvia = biomaSeg.clima === 'lluvia';
      const enBarro = enLluvia && !enCarretera && !enPuente && distCentro <= ANCHO_CARRETERA * 0.5 + 4.2;
      const enTunel = Boolean(seg && seg.tunel && z <= seg.tunel.zInicio && z >= seg.tunel.zFin);

      let alturaY = rampaInfo.altura;
      if (enPuente && !sobrePuenteValido) {
        alturaY = -14;
      }
      let friccion = 0.74;
      if (enHielo) {
        friccion = 0.32;
      } else if (enCharco) {
        friccion = 0.42;
      } else if (enBarro) {
        friccion = 0.48;
      } else if (sobrePuenteValido) {
        friccion = 0.88;
      } else if (enCarretera) {
        friccion = enLluvia ? 0.84 : 1.0;
      }
      const zSeguro = Math.min(2, z);
      const segSeguro = generadorInfinito.obtenerSegmentoEnZ(zSeguro);
      const xSeguro = calcularCentroSegmentoInfinito(segSeguro, zSeguro);
      const ySeguro = calcularAlturaRampaSegmentoInfinito(segSeguro, xSeguro, zSeguro).altura;

      return {
        alturaY,
        friccion,
        enCarretera,
        enPuente: sobrePuenteValido,
        enHielo,
        enLluvia,
        enCharco,
        enBarro,
        enTunel,
        enRampa: rampaInfo.enRampa,
        vientoLateral: vientoLateralActual,
        clima: biomaSeg.clima,
        biomaId: biomaSeg.id,
        modoInfinito: true,
        limiteZMin: -Infinity,
        centroCarreteraX: cx,
        puntoSeguroCercano: { x: xSeguro, y: ySeguro, z: zSeguro, yaw: rotacionSeguraY },
        rotacionSeguraY,
        orientacionCarreteraY: rotacionSeguraY
      };
    }

    const cx = calcularCentroCarreteraMapa(mapaActual, z);
    const dxAdelante = calcularCentroCarreteraMapa(mapaActual, z - 0.5) - calcularCentroCarreteraMapa(mapaActual, z + 0.5);
    const rotacionSeguraY = Math.atan2(-dxAdelante, 1);

    const enPuente = estaEnPuente(z);
    const anchoPuenteMitad = puenteActual.ancho * 0.5;
    const distCentro = Math.abs(x - cx);
    const enBahiaPuesto = puestos.some(p => Math.hypot(x - p.x, z - p.z) <= p.radio + 2.4);
    const atajoInfo = evaluarAtajoEn(mapaActual, x, z);
    const desvioParoInfo = evaluarDesvioParoEn(x, z);
    const huaicoInfo = evaluarZonaHuaicoEn(x, z);
    const bacheInfo = calcularBacheEn(mapaActual, x, z);
    const enCarretera =
      (!enPuente && z <= 10 && z >= -LARGO_CARRETERA && distCentro <= ANCHO_CARRETERA * 0.5 + 0.75) ||
      enBahiaPuesto ||
      atajoInfo.enAtajo ||
      desvioParoInfo.enDesvioParo;

    const sobrePuenteValido = enPuente && distCentro <= anchoPuenteMitad + 0.5;
    const superficieInfo = calcularAlturaSuperficieMapa(mapaActual, x, z);
    const enHielo =
      !enPuente &&
      distCentro <= ANCHO_CARRETERA * 0.5 + 0.75 &&
      mapaActual.tramosHielo.some(tramo => z <= tramo.zInicio && z >= tramo.zFin);
    const enCharco =
      !enPuente &&
      distCentro <= ANCHO_CARRETERA * 0.5 + 0.5 &&
      Array.isArray(mapaActual.tramosCharcos) &&
      mapaActual.tramosCharcos.some(tramo => z <= tramo.zInicio && z >= tramo.zFin);
    const enLluvia = mapaActual.clima === 'lluvia';
    const enBarro =
      huaicoInfo.enHuaico ||
      (!enPuente &&
        !enCarretera &&
        distCentro <= ANCHO_CARRETERA * 0.5 + 4.4 &&
        Array.isArray(mapaActual.tramosBarro) &&
        mapaActual.tramosBarro.some(tramo => z <= tramo.zInicio && z >= tramo.zFin));
    const enTunel =
      Array.isArray(mapaActual.tramosTunel) &&
      mapaActual.tramosTunel.some(tramo => z <= tramo.zInicio && z >= tramo.zFin);

    let alturaY = desvioParoInfo.enDesvioParo
      ? desvioParoInfo.alturaY
      : atajoInfo.enAtajo
        ? atajoInfo.alturaY
        : superficieInfo.altura + (bacheInfo.enBache ? bacheInfo.desplazamientoBacheY : 0);
    if (enPuente && !sobrePuenteValido) {
      alturaY = -14;
    }

    let friccion = 0.74;
    if (huaicoInfo.enHuaico) {
      friccion = 0.35;
    } else if (enHielo) {
      friccion = 0.32;
    } else if (enCharco) {
      friccion = 0.36;
    } else if (desvioParoInfo.enDesvioParo) {
      friccion = 0.86;
    } else if (atajoInfo.enAtajo) {
      friccion = atajoInfo.friccion;
    } else if (enBarro) {
      friccion = 0.46;
    } else if (sobrePuenteValido) {
      friccion = puenteActual.tipo === 'metalico' ? 0.78 : 0.92;
    } else if (enCarretera) {
      friccion = enLluvia ? 0.84 : mapaActual.id === 'dunas-costeras' ? 0.88 : 1.0;
    }

    const vientoEfectivo = enTunel
      ? 0
      : sobrePuenteValido && Math.abs(vientoLateralActual) > 0.05
        ? vientoLateralActual * 1.35
        : vientoLateralActual;

    const zSeguro = limitar(z, -LARGO_CARRETERA + 8, 2);
    const xSeguro = calcularCentroCarreteraMapa(mapaActual, zSeguro);
    const ySeguro = calcularAlturaSuperficieMapa(mapaActual, xSeguro, zSeguro).altura;
    const dxSeguro =
      calcularCentroCarreteraMapa(mapaActual, zSeguro - 0.5) -
      calcularCentroCarreteraMapa(mapaActual, zSeguro + 0.5);
    const yawSeguro = Math.atan2(-dxSeguro, 1);

    return {
      alturaY,
      friccion,
      enCarretera,
      enPuente: sobrePuenteValido,
      enHielo,
      enLluvia,
      enCharco,
      enAquaplaning: enCharco,
      enBarro,
      enHuaico: huaicoInfo.enHuaico,
      empujeLateralHuaico: huaicoInfo.empujeLateral,
      enDesvioParo: desvioParoInfo.enDesvioParo,
      enAtajo: atajoInfo.enAtajo,
      enBache: bacheInfo.enBache,
      intensidadBache: bacheInfo.intensidadBache,
      enTunel,
      enRampa: superficieInfo.enRampa,
      pendienteRad: calcularPendienteMapa(mapaActual, z),
      vientoLateral: vientoEfectivo,
      clima: climaDinamicoOverride && climaDinamicoOverride.modo ? climaDinamicoOverride.modo : mapaActual.clima,
      biomaId: mapaActual.id,
      modoInfinito: false,
      limiteZMin: -LARGO_CARRETERA - 8,
      centroCarreteraX: cx,
      puntoSeguroCercano: { x: xSeguro, y: ySeguro, z: zSeguro, yaw: yawSeguro },
      rotacionSeguraY: yawSeguro,
      orientacionCarreteraY: rotacionSeguraY
    };
  }

  function estaFueraDeLimites(posicion) {
    if (!posicion) {
      return false;
    }
    const { x, y = 0, z } = posicion;
    if (y < -2.5) {
      return true;
    }
    if (modoEscenario === 'infinito' && generadorInfinito) {
      if (z > 12) {
        return true;
      }
      const seg = generadorInfinito.obtenerSegmentoEnZ(z);
      const cx = calcularCentroSegmentoInfinito(seg, z);
      if (seg && seg.puente && z <= seg.puente.zInicio && z >= seg.puente.zFin && Math.abs(x - cx) > seg.puente.ancho * 0.5 + 0.6) {
        return true;
      }
      return Math.abs(x - cx) > 15.5;
    }
    if (z < -LARGO_CARRETERA - 2 || z > 12) {
      return true;
    }
    if (evaluarAtajoEn(mapaActual, x, z).enAtajo || evaluarDesvioParoEn(x, z).enDesvioParo) {
      return false;
    }
    const cx = calcularCentroCarreteraMapa(mapaActual, z);
    if (estaEnPuente(z) && Math.abs(x - cx) > puenteActual.ancho * 0.5 + 0.6) {
      return true;
    }
    return Math.abs(x - cx) > 15.5;
  }

  function obtenerPuntoInicio() {
    return { x: 0, y: 0, z: 2, yaw: 0 };
  }

  function obtenerPuntoSeguroMasCercano(posicion) {
    if (!posicion) {
      return obtenerPuntoInicio();
    }
    return obtenerInfoTerrenoInstancia(posicion.x, posicion.z).puntoSeguroCercano;
  }

  function obtenerObstaculosInstancia() {
    return obstaculos;
  }

  function obtenerTraficoVivoInstancia() {
    return traficoVivoActores.map(a => ({
      id: a.id,
      tipo: a.tipo,
      categoria: a.categoria,
      esFaunaPeaton: a.esFaunaPeaton,
      x: a.x,
      y: a.y,
      z: a.z,
      reaccionEstado: a.reaccionEstado,
      vecesReaccionado: a.vecesReaccionado
    }));
  }

  function obtenerTrenesInstancia() {
    return crucesFerroviariosActivos.map(c => ({
      id: c.id,
      z: c.z,
      x: c.obsTren.x,
      alertaActiva: c.alertaActiva,
      barreraAbajo: c.barreraAbajo,
      trenEnVia: c.trenEnVia,
      brazosBarreraGLB: Array.isArray(c.brazosBarreraGLB) ? c.brazosBarreraGLB.length : 0,
      anguloBrazoBarrera: c.brazosBarrera && c.brazosBarrera[0] ? c.brazosBarrera[0].rotation.z : 0
    }));
  }

  function obtenerEstadoClimaInstancia() {
    return {
      clima: climaDinamicoOverride && climaDinamicoOverride.modo ? climaDinamicoOverride.modo : mapaActual.clima,
      tipoParticulas: mapaActual.tipoClimaParticulas || 'ninguno',
      intensidad: mapaActual.intensidadClima || 0,
      vientoLateral: Number(vientoLateralActual.toFixed(2)),
      rafagaActiva: rafagaActivaActual,
      rafagasPuenteActivas: rafagasPuenteActivas.length,
      ondasCharcosActivas: ondasCharcosActivas.length,
      nieblaDensidad: nieblaDensidadActual,
      tipoNiebla: 'FogExp2',
      particulasActivas: particulasClima.length,
      biomaId: mapaActual.id
    };
  }

  function obtenerEstadoTurnoInfinitoInstancia() {
    if (modoEscenario !== 'infinito' || !generadorInfinito) {
      return {
        activo: false,
        semilla: null,
        segmentosGenerados: 0,
        entregas: 0,
        tiempoRestante: 0,
        multiplicador: 1.0,
        bonoTiempoPorEntrega: BONO_TIEMPO_INFINITO,
        biomaActual: mapaActual.id
      };
    }
    return generadorInfinito.obtenerEstado();
  }

  function obtenerPuestosEntregaInstancia() {
    return puestos.map(p => ({
      id: p.id,
      nombre: p.nombre,
      posicion: { x: p.x, y: 0, z: p.z },
      x: p.x,
      z: p.z,
      radio: p.radio,
      completado: p.completado,
      entregado: p.entregado
    }));
  }

  function obtenerMapaActualInstancia() {
    return MAPAS_DISPONIBLES.find(item => item.id === mapaActual.id) || MAPAS_DISPONIBLES[0];
  }

  function actualizar(dt = 0, tiempo, posicionJugador = null, eventoEstado = undefined) {
    tiempoInterno = typeof tiempo === 'number' ? tiempo : tiempoInterno + dt;
    const t = tiempoInterno;
    const paso = typeof dt === 'number' && Number.isFinite(dt) && dt > 0 ? dt : 0;

    if (eventoEstado !== undefined) {
      aplicarEventoDinamicoInstancia(eventoEstado, posicionJugador);
    }

    if (modoEscenario === 'infinito' && generadorInfinito && posicionJugador) {
      actualizarTurnoInfinitoInstancia(posicionJugador);
    }

    const vientoBase = mapaActual.vientoBase || 0;
    if (vientoBase > 0) {
      const ondaRafaga = Math.sin(t * 0.85) * 0.65 + Math.sin(t * 1.9 + 0.7) * 0.35;
      rafagaActivaActual = Math.abs(ondaRafaga) > 0.55;
      vientoLateralActual = vientoBase * ondaRafaga;
    } else {
      rafagaActivaActual = false;
      vientoLateralActual = 0;
    }

    actualizarFogDinamico(t);
    actualizarEventoDinamico3D(paso, t, posicionJugador);

    for (const raf of rafagasPuenteActivas) {
      const dirV = vientoLateralActual >= 0 ? 1 : -1;
      const velV = 12 + Math.abs(vientoLateralActual) * 4.5;
      raf.offsetX += dirV * velV * raf.velocidad * paso;
      if (raf.offsetX > 14) {
        raf.offsetX = -14;
      } else if (raf.offsetX < -14) {
        raf.offsetX = 14;
      }
      raf.mesh.position.set(raf.baseX + raf.offsetX, raf.y + Math.sin(t * 3 + raf.fase) * 0.25, raf.z);
      raf.mesh.scale.x = rafagaActivaActual ? 1.45 : 0.9;
      if (raf.material) {
        raf.material.opacity = rafagaActivaActual ? 0.78 : 0.36;
      }
    }

    for (const ondaC of ondasCharcosActivas) {
      const ciclo = (t * 1.35 + ondaC.fase) % 1;
      ondaC.mesh.scale.setScalar(0.55 + ciclo * 1.45);
    }

    for (const nube of nubes) {
      nube.grupo.position.x += nube.velocidad * paso;
      if (nube.grupo.position.x > 175) {
        nube.grupo.position.x = -175;
      }
    }

    const centroZClima = posicionJugador && typeof posicionJugador.z === 'number' ? posicionJugador.z : -80;
    for (const p of particulasClima) {
      if (p.tipo === 'lluvia') {
        p.offsetY -= 26 * p.velocidad * paso;
        p.offsetX += vientoLateralActual * 0.8 * paso;
        if (p.offsetY < 0.2) {
          p.offsetY = 18;
        }
      } else if (p.tipo === 'nieve' || p.tipo === 'ceniza') {
        p.offsetY -= (p.tipo === 'nieve' ? 3.8 : 2.6) * p.velocidad * paso;
        p.offsetX += (Math.sin(t * 1.6 + p.fase) * 1.4 + vientoLateralActual * 0.6) * paso;
        if (p.offsetY < 0.2) {
          p.offsetY = 18;
        }
      } else if (p.tipo === 'viento') {
        const dirViento = vientoLateralActual >= 0 ? 1 : -1;
        p.offsetX += dirViento * (16 + Math.abs(vientoLateralActual) * 3.5) * p.velocidad * paso;
        if (p.offsetX > 24) {
          p.offsetX = -24;
        } else if (p.offsetX < -24) {
          p.offsetX = 24;
        }
      } else {
        p.offsetX += (2.5 + vientoLateralActual) * p.velocidad * paso;
        p.offsetY = 1.2 + Math.abs(Math.sin(t * 0.9 + p.fase)) * 6.5;
        if (p.offsetX > 24) {
          p.offsetX = -24;
        } else if (p.offsetX < -24) {
          p.offsetX = 24;
        }
      }
      p.mesh.position.set(p.offsetX, p.offsetY, centroZClima + p.offsetZ);
    }

    for (let i = ondasBocinaActivas.length - 1; i >= 0; i--) {
      const onda = ondasBocinaActivas[i];
      onda.edad += paso;
      const prog = limitar(onda.edad / onda.duracion, 0, 1);
      const escala = 0.8 + prog * onda.radioMax;
      onda.mesh.scale.set(escala, escala, 1);
      onda.material.opacity = (1 - prog) * 0.88;
      if (onda.edad >= onda.duracion) {
        grupo.remove(onda.mesh);
        ondasBocinaActivas.splice(i, 1);
      }
    }

    for (const bandera of banderines) {
      bandera.mesh.rotation.y =
        bandera.baseRot + Math.sin(t * 3.1 * mapaActual.velocidadViento + bandera.fase) * 0.24;
    }

    for (const llama of llamas) {
      llama.cuello.rotation.z = Math.sin(t * 1.9 + llama.fase) * 0.08;
    }

    for (const item of barrerasAnimadas) {
      const xActual = item.baseX + Math.sin(t * item.velocidad + item.fase) * item.amplitud;
      item.obstaculo.mesh.position.x = xActual;
      item.obstaculo.x = xActual;
      item.obstaculo.posicion.x = xActual;
      item.obstaculo.caja = crearCajaAABB(
        xActual,
        item.obstaculo.z,
        item.dims.ancho,
        item.dims.largo,
        item.dims.alto,
        0
      );
    }

    for (const cruce of crucesFerroviariosActivos) {
      const ciclo = ((t + cruce.fase) % cruce.periodo + cruce.periodo) % cruce.periodo;
      const inicioAlerta = cruce.periodo * 0.48;
      const inicioPaso = cruce.periodo * 0.62;
      const finPaso = cruce.periodo * 0.94;
      cruce.alertaActiva = ciclo >= inicioAlerta && ciclo <= finPaso;
      if (cruce.alertaActiva && !cruce.alertaPrevia && alActivarCruceTren) {
        alActivarCruceTren({ id: cruce.id, z: cruce.z, x: cruce.baseX });
      }
      cruce.alertaPrevia = cruce.alertaActiva;
      cruce.barreraAbajo = ciclo >= inicioAlerta + 0.65 && ciclo <= finPaso;
      cruce.trenEnVia = ciclo >= inicioPaso && ciclo <= finPaso;

      const anguloBarrera = cruce.barreraAbajo ? 0 : Math.PI * 0.46;
      for (const brazo of cruce.brazosBarrera) {
        brazo.rotation.z = anguloBarrera;
      }
      if (cruce.alertaActiva) {
        const parpadeo = Math.floor(t * 6) % 2 === 0;
        cruce.matLuzA.emissiveIntensity = parpadeo ? 3.0 : 0.15;
        cruce.matLuzB.emissiveIntensity = parpadeo ? 0.15 : 3.0;
      } else {
        cruce.matLuzA.emissiveIntensity = 0.15;
        cruce.matLuzB.emissiveIntensity = 0.15;
      }

      const xTren = cruce.trenEnVia
        ? cruce.baseX + cruce.sentido * (-52 + ((ciclo - inicioPaso) / Math.max(0.1, finPaso - inicioPaso)) * 104)
        : cruce.baseX - cruce.sentido * 58;
      cruce.trenObj.grupo.position.x = xTren;
      cruce.obsTren.x = xTren;
      cruce.obsTren.posicion.x = xTren;
      const dimsT = DIMENSIONES_OBSTACULO.tren;
      cruce.obsTren.caja = crearCajaAABB(xTren, cruce.z, dimsT.ancho, dimsT.largo, dimsT.alto, 0);

      const yBarrera = cruce.barreraAbajo ? 0 : 8;
      cruce.obsBarrera.activa = cruce.barreraAbajo;
      cruce.obsBarrera.posicion.y = yBarrera;
      const dimsB = DIMENSIONES_OBSTACULO['barrera-ferroviaria'];
      cruce.obsBarrera.caja = crearCajaAABB(cruce.baseX, cruce.z + 3.8, dimsB.ancho, dimsB.largo, dimsB.alto, yBarrera);
    }

    for (const pel of peligrosEspecialesActivos) {
      const cfg = pel.cfg;
      if (cfg.tipo === 'bola-nieve' || cfg.tipo === 'vagoneta') {
        const xActual = pel.baseX + Math.sin(t * (cfg.velocidad || 1.7) + (cfg.fase || 0)) * (cfg.amplitud || 5.4);
        pel.mesh.position.x = xActual;
        if (cfg.tipo === 'bola-nieve') {
          pel.mesh.rotation.z = -xActual * 0.9;
        }
        pel.obs.x = xActual;
        pel.obs.posicion.x = xActual;
        pel.obs.caja = crearCajaAABB(xActual, cfg.z, pel.dims.ancho, pel.dims.largo, pel.dims.alto, 0);
      } else {
        const periodo = cfg.periodo || 5.0;
        const faseCiclo = ((t + (cfg.fase || 0)) % periodo + periodo) % periodo;
        const u = faseCiclo / periodo;
        let yActual = 18;
        if (u < 0.45) {
          yActual = 18;
          if (pel.anilloAlerta) {
            pel.anilloAlerta.visible = true;
            const pulso = 0.8 + 0.35 * Math.sin(t * 14);
            pel.anilloAlerta.scale.setScalar(pulso);
          }
        } else if (u < 0.72) {
          const caida = (u - 0.45) / 0.27;
          yActual = 18 * (1 - caida * caida);
          if (pel.anilloAlerta) {
            pel.anilloAlerta.visible = true;
          }
        } else {
          yActual = 0.95;
          if (pel.anilloAlerta) {
            pel.anilloAlerta.visible = false;
          }
        }
        pel.mesh.position.set(pel.xBase, yActual, cfg.z);
        pel.mesh.rotation.x = t * 2.2;
        pel.obs.posicion.y = Math.max(0, yActual - 0.95);
        pel.obs.caja = crearCajaAABB(pel.xBase, cfg.z, pel.dims.ancho, pel.dims.largo, pel.dims.alto, Math.max(0, yActual - 0.95));
      }
    }

    for (const actor of traficoVivoActores) {
      if (actor.reaccionEstado !== 'normal') {
        actor.reaccionTiempo += paso;
        const prog = limitar(actor.reaccionTiempo / Math.max(0.2, actor.reaccionDuracion), 0, 1);
        const suave = 1 - Math.pow(1 - Math.min(1, prog * 2.2), 3);
        actor.x = actor.reaccionInicioX + (actor.reaccionObjetivoX - actor.reaccionInicioX) * suave;
        if (actor.reaccionEstado === 'saltando-acera') {
          const arcoSalto = prog < 0.45 ? Math.sin((prog / 0.45) * Math.PI) * 1.45 : 0;
          actor.y = arcoSalto;
          if (actor.modelo && actor.modelo.rig) {
            actor.modelo.rig.actualizarPeaton(paso, {
              modo: ESTADOS_ANIMACION_RIG.SALTANDO,
              velocidad: actor.velocidad,
              fase: actor.fase
            });
          }
        } else if (actor.reaccionEstado === 'asustado') {
          actor.y = Math.abs(Math.sin(t * 14)) * 0.28 * (1 - prog);
        } else {
          actor.y = 0;
        }
        if (actor.categoria === 'vehiculo') {
          actor.z += actor.sentido * actor.velocidad * 0.35 * paso;
          if (actor.z < actor.zMin) {
            actor.z = actor.zMax;
          } else if (actor.z > actor.zMax) {
            actor.z = actor.zMin;
          }
        }
        if (actor.reaccionTiempo >= actor.reaccionDuracion) {
          actor.reaccionEstado = 'normal';
          actor.y = 0;
        }
      } else if (actor.categoria === 'vehiculo') {
        actor.z += actor.sentido * actor.velocidad * paso;
        if (actor.z < actor.zMin) {
          actor.z = actor.zMax;
        } else if (actor.z > actor.zMax) {
          actor.z = actor.zMin;
        }
        const cxCar =
          modoEscenario === 'infinito' && generadorInfinito
            ? calcularCentroSegmentoInfinito(generadorInfinito.obtenerSegmentoEnZ(actor.z), actor.z)
            : calcularCentroCarreteraMapa(mapaActual, actor.z);
        actor.baseX = cxCar;
        actor.x = cxCar + actor.carril;
        actor.y = 0;
        actor.modelo.grupo.rotation.y = actor.sentido > 0 ? 0 : Math.PI;
        if (Array.isArray(actor.modelo.ruedasGLB) && actor.modelo.ruedasGLB.length > 0) {
          for (const rueda of actor.modelo.ruedasGLB) {
            rueda.rotation.x += actor.velocidad * paso * 2.2;
          }
        }
      } else {
        const desp = Math.sin(t * actor.velocidad + actor.fase) * actor.amplitud;
        const velDeriv = Math.cos(t * actor.velocidad + actor.fase);
        actor.x = actor.baseX + desp;
        actor.y = actor.modo === 'baile' ? Math.abs(Math.sin(t * 7.5 + actor.fase)) * 0.32 : Math.abs(Math.sin(t * 5.2 + actor.fase)) * 0.08;
        actor.modelo.grupo.rotation.y = velDeriv >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        if (actor.modelo.rig) {
          actor.modelo.rig.actualizarPeaton(paso, {
            modo: actor.modo === 'baile' ? ESTADOS_ANIMACION_RIG.BAILANDO : ESTADOS_ANIMACION_RIG.CAMINANDO,
            velocidad: actor.velocidad,
            fase: actor.fase
          });
        } else if (actor.modelo.brazos) {
          actor.modelo.brazos.rotation.z = Math.sin(t * 8 + actor.fase) * 0.35;
        }
        if (actor.modelo.cola) {
          actor.modelo.cola.rotation.z = Math.sin(t * 10 + actor.fase) * 0.4;
        }
      }

      actor.modelo.grupo.position.set(actor.x, actor.y, actor.z);
      actor.obs.x = actor.x;
      actor.obs.z = actor.z;
      actor.obs.posicion.x = actor.x;
      actor.obs.posicion.y = actor.y;
      actor.obs.posicion.z = actor.z;
      actor.obs.caja = crearCajaAABB(actor.x, actor.z, actor.dims.ancho, actor.dims.largo, actor.dims.alto, actor.y);
    }

    for (const matLava of grietasLavaAnimadas) {
      matLava.emissiveIntensity = 1.6 + 0.65 * Math.sin(t * 3.1);
    }

    for (let i = 0; i < puestos.length; i++) {
      const puesto = puestos[i];
      if (!puesto.completado && puesto.faro.visible) {
        const pulso = 0.5 + 0.5 * Math.sin(t * 3.4 + i * 1.1);
        puesto.materialFaro.opacity = 0.22 + pulso * 0.28;
        puesto.materialBase.emissiveIntensity = 0.28 + pulso * 0.28;
        puesto.materialAnillo.emissiveIntensity = 0.65 + pulso * 0.65;
      }
      puesto.confeti.actualizar(paso);
    }

    if (texturaRioActiva) {
      texturaRioActiva.offset.x = (t * 0.18) % 1;
      texturaRioActiva.offset.y = Math.sin(t * 0.9) * 0.04;
    }
    if (materialRioActivo) {
      materialRioActivo.emissiveIntensity = 0.3 + 0.14 * Math.sin(t * 2.2);
    }

    for (const puff of humoFogata) {
      const ciclo = (puff.fase + t * 0.28) % 1;
      puff.mesh.position.set(
        puff.baseX + Math.sin(t * 1.4 + puff.fase * 6) * 0.35 * ciclo,
        0.95 + ciclo * 4.2,
        puff.baseZ + Math.cos(t * 1.1 + puff.fase * 5) * 0.28 * ciclo
      );
      const escala = 0.55 + ciclo * 1.35;
      puff.mesh.scale.setScalar(escala);
    }

    if (mascotaPatio) {
      mascotaPatio.angulo += paso * 0.55;
      const mx = mascotaPatio.centroX + Math.cos(mascotaPatio.angulo) * mascotaPatio.radio;
      const mz = mascotaPatio.centroZ + Math.sin(mascotaPatio.angulo) * mascotaPatio.radio;
      mascotaPatio.grupo.position.set(mx, Math.abs(Math.sin(t * 6.5)) * 0.12, mz);
      mascotaPatio.grupo.rotation.y = -mascotaPatio.angulo + Math.PI * 0.5;
      if (mascotaPatio.cuello) {
        mascotaPatio.cuello.rotation.z = Math.sin(t * 3.2) * 0.12;
      }
    }

    if (perroHubPatio) {
      perroHubPatio.tiempoCiclo = (perroHubPatio.tiempoCiclo + paso) % 6.0;
      const caminando = perroHubPatio.tiempoCiclo >= 2.2;
      perroHubPatio.enMovimiento = caminando;
      if (caminando) {
        perroHubPatio.angulo += paso * 0.85;
        const px = perroHubPatio.centroX + Math.cos(perroHubPatio.angulo) * perroHubPatio.radio;
        const pz = perroHubPatio.centroZ + Math.sin(perroHubPatio.angulo) * perroHubPatio.radio;
        perroHubPatio.grupo.position.set(px, 0, pz);
        perroHubPatio.grupo.rotation.y = -perroHubPatio.angulo + Math.PI * 0.5;
      }
      if (perroHubPatio.rigGLB && typeof perroHubPatio.rigGLB.reproducirClip === 'function') {
        const clipDeseado = caminando ? 'Walk' : 'Idle';
        if (perroHubPatio.rigGLB.clipActivoNombre !== clipDeseado) {
          perroHubPatio.rigGLB.reproducirClip(clipDeseado);
        }
      }
      if (perroHubPatio.cola) {
        perroHubPatio.cola.rotation.z = Math.sin(t * 9.5) * 0.35;
      }
    }

    for (const rigGlb of rigsGLBActivos) {
      if (rigGlb && typeof rigGlb.actualizarMixer === 'function') {
        rigGlb.actualizarMixer(paso);
      }
    }

    for (const trofeo of trofeosGiratorios) {
      trofeo.rotation.y = t * 1.3;
    }
  }

  function obtenerRigsActivosInstancia() {
    const lista = [];
    for (const actor of traficoVivoActores) {
      if (actor && actor.modelo && actor.modelo.rig) {
        lista.push({
          id: actor.id,
          tipo: actor.tipo,
          rig: actor.modelo.rig,
          sockets: actor.modelo.sockets || null
        });
      }
    }
    if (actoresCinematica && actoresCinematica.repartidor && actoresCinematica.repartidor.rig) {
      lista.push({
        id: 'repartidor-intro',
        tipo: 'repartidor',
        rig: actoresCinematica.repartidor.rig,
        sockets: actoresCinematica.repartidor.sockets || null
      });
    }
    return lista;
  }

  async function cargarModeloActorGLTFInstancia(url, opcionesGltf = {}) {
    const res = await normalizadorGltfEscenario.cargarModelo(url, {
      alturaObjetivo: 1.85,
      aplicarGoldSrc: true,
      ...opcionesGltf,
      fallbackBuilder: () => {
        const proc = crearRigRepartidorProcedural({
          modo: 'peaton',
          registrar: registrarRecurso
        });
        return proc.raiz;
      }
    });
    const controlador = res.raiz
      ? new SkeletonRigController({
          raiz: res.raiz,
          modo: 'peaton',
          huesos: res.huesos,
          skinnedMeshes: res.skinnedMeshes,
          esqueletos: res.esqueletos,
          animaciones: res.animaciones
        })
      : null;
    return {
      ...res,
      controlador
    };
  }

  construirMapa(mapaActual);

  const api = {
    grupo,
    ANCHO_CARRETERA,
    LARGO_CARRETERA,
    PUENTE: puenteActual,
    MAPAS_DISPONIBLES,
    BIOMAS_TEMATICOS,
    NIVELES_HUB_CASA,
    puestos,
    obstaculos,
    obtenerRigsActivos: obtenerRigsActivosInstancia,
    cargarModeloActorGLTF: cargarModeloActorGLTFInstancia,
    esperarModelosGLB: () => Promise.allSettled(promesasGLBActivas.slice()),
    obtenerEstadoModelosGLB: () => ({
      ...modelosGLBCargados,
      hub: { ...modelosGLBCargados.hub },
      rigsGLB: rigsGLBActivos.length,
      perroHubClip: perroHubPatio && perroHubPatio.rigGLB ? perroHubPatio.rigGLB.clipActivoNombre : null
    }),
    cargarMapa: cargarMapaInstancia,
    cargarMapaProgresivo: cargarMapaProgresivoInstancia,
    cargarHubCasa: cargarHubCasaInstancia,
    establecerNivelCasaHub: establecerNivelCasaHubInstancia,
    obtenerNivelCasaHub: () => nivelCasaHub,
    obtenerModoEscenario: () => modoEscenario,
    actualizarCamaraHub: actualizarCamaraHubInstancia,
    iniciarCinematicaIntro: iniciarCinematicaIntroInstancia,
    actualizarCinematicaIntro: actualizarCinematicaIntroInstancia,
    saltarCinematicaIntro: saltarCinematicaIntroInstancia,
    obtenerEstadoCinematica: obtenerEstadoCinematicaInstancia,
    iniciarTurnoInfinito: iniciarTurnoInfinitoInstancia,
    actualizarTurnoInfinito: actualizarTurnoInfinitoInstancia,
    obtenerEstadoTurnoInfinito: obtenerEstadoTurnoInfinitoInstancia,
    aplicarBocina: aplicarBocinaInstancia,
    obtenerTraficoVivo: obtenerTraficoVivoInstancia,
    obtenerTrenes: obtenerTrenesInstancia,
    obtenerEstadoClima: obtenerEstadoClimaInstancia,
    establecerClimaDinamico: establecerClimaDinamicoInstancia,
    aplicarEventoDinamico: aplicarEventoDinamicoInstancia,
    obtenerEstadoEvento3D: obtenerEstadoEvento3DInstancia,
    puestoEn,
    estaEnPuente,
    marcarPuestoEntregado: marcarPuestoEntregadoInstancia,
    reiniciarPuestos: reiniciarPuestosInstancia,
    estaFueraDeLimites,
    obtenerPuntoInicio,
    obtenerPuntoSeguroMasCercano,
    obtenerObstaculos: obtenerObstaculosInstancia,
    obtenerPuestos: obtenerPuestosEntregaInstancia,
    obtenerPuestosEntrega: obtenerPuestosEntregaInstancia,
    obtenerInfoTerreno: obtenerInfoTerrenoInstancia,
    obtenerMapaActual: obtenerMapaActualInstancia,
    actualizar,
    actualizarEscenario: actualizar,
    destruir: limpiarEscenarioActual
  };

  instanciaActiva = api;
  return api;
}

export function cargarHubCasa(nivel = 1, opciones = {}) {
  return instanciaActiva ? instanciaActiva.cargarHubCasa(nivel, opciones) : { modo: 'hub', nivelCasa: limitar(nivel, 1, 4) };
}

export function establecerNivelCasaHub(nivel = 1) {
  return instanciaActiva ? instanciaActiva.establecerNivelCasaHub(nivel) : limitar(nivel, 1, 4);
}

export function obtenerNivelCasaHub() {
  return instanciaActiva ? instanciaActiva.obtenerNivelCasaHub() : 1;
}

export function obtenerModoEscenario() {
  return instanciaActiva ? instanciaActiva.obtenerModoEscenario() : 'ruta';
}

export function actualizarCamaraHub(camara, dt = 1 / 60) {
  return instanciaActiva ? instanciaActiva.actualizarCamaraHub(camara, dt) : false;
}

export function iniciarCinematicaIntro(duracion = DURACION_CINEMATICA_INTRO) {
  return instanciaActiva
    ? instanciaActiva.iniciarCinematicaIntro(duracion)
    : { activa: false, tiempo: 0, duracion, progreso: 0, acto: 1, subtitulo: ACTOS_CINEMATICA_INTRO[0].subtitulo, terminada: false };
}

export function actualizarCinematicaIntro(camara, dt = 1 / 60) {
  return instanciaActiva ? instanciaActiva.actualizarCinematicaIntro(camara, dt) : null;
}

export function saltarCinematicaIntro() {
  return instanciaActiva ? instanciaActiva.saltarCinematicaIntro() : null;
}

export function obtenerEstadoCinematica() {
  return instanciaActiva ? instanciaActiva.obtenerEstadoCinematica() : null;
}

export function cargarMapa(idMapa, alProgreso = null) {
  if (!instanciaActiva) {
    return MAPAS_DISPONIBLES.find(item => item.id === idMapa) || MAPAS_DISPONIBLES[0];
  }
  return instanciaActiva.cargarMapa(idMapa, alProgreso);
}

export async function cargarMapaProgresivo(idMapa, alProgreso = null) {
  if (!instanciaActiva) {
    if (typeof alProgreso === 'function') {
      alProgreso(100, 'Ruta lista');
    }
    return MAPAS_DISPONIBLES.find(item => item.id === idMapa) || MAPAS_DISPONIBLES[0];
  }
  return instanciaActiva.cargarMapaProgresivo(idMapa, alProgreso);
}

export function iniciarTurnoInfinito(semilla = 1337, opciones = {}) {
  return instanciaActiva
    ? instanciaActiva.iniciarTurnoInfinito(semilla, opciones)
    : crearGeneradorTurnoInfinito(semilla, opciones).obtenerEstado();
}

export function actualizarTurnoInfinito(posicionJugador = null) {
  return instanciaActiva ? instanciaActiva.actualizarTurnoInfinito(posicionJugador) : null;
}

export function obtenerEstadoTurnoInfinito() {
  return instanciaActiva
    ? instanciaActiva.obtenerEstadoTurnoInfinito()
    : {
        activo: false,
        semilla: null,
        segmentosGenerados: 0,
        entregas: 0,
        tiempoRestante: 0,
        multiplicador: 1.0,
        bonoTiempoPorEntrega: BONO_TIEMPO_INFINITO,
        biomaActual: MAPAS_DISPONIBLES[0].id
      };
}

export function aplicarBocina(origen = null, radio = RADIO_BOCINA_BASE) {
  return instanciaActiva
    ? instanciaActiva.aplicarBocina(origen, radio)
    : { afectados: 0, detalles: [], radio, origen: origen || { x: 0, y: 0, z: 0 } };
}

export function obtenerTraficoVivo() {
  return instanciaActiva ? instanciaActiva.obtenerTraficoVivo() : [];
}

export function obtenerTrenes() {
  return instanciaActiva ? instanciaActiva.obtenerTrenes() : [];
}

export function obtenerEstadoClima() {
  return instanciaActiva
    ? instanciaActiva.obtenerEstadoClima()
    : {
        clima: DEFINICIONES_MAPAS[0].clima,
        tipoParticulas: 'ninguno',
        intensidad: 0,
        vientoLateral: 0,
        rafagaActiva: false,
        particulasActivas: 0,
        biomaId: DEFINICIONES_MAPAS[0].id
      };
}

export function actualizarEscenario(dt = 0, tiempo, posicionJugador = null, eventoEstado = undefined) {
  if (instanciaActiva) {
    instanciaActiva.actualizar(dt, tiempo, posicionJugador, eventoEstado);
  }
}

export function aplicarEventoDinamicoEscenario(eventoEstado, posicionJugador = null) {
  return instanciaActiva ? instanciaActiva.aplicarEventoDinamico(eventoEstado, posicionJugador) : null;
}

export function obtenerEstadoEvento3D() {
  return instanciaActiva ? instanciaActiva.obtenerEstadoEvento3D() : { activo: false, id: null, tipo: null, rocasSismo: [], polvoSismo: 0, zonaHuaico: null, zonaParo: null, alpacas: 0, obstaculosEvento: 0 };
}

export function establecerClimaDinamico(modo = null) {
  return instanciaActiva ? instanciaActiva.establecerClimaDinamico(modo) : null;
}

export function obtenerObstaculos() {
  return instanciaActiva ? instanciaActiva.obtenerObstaculos() : [];
}

export function obtenerPuestosEntrega() {
  return instanciaActiva ? instanciaActiva.obtenerPuestosEntrega() : MAPAS_DISPONIBLES[0].puestos;
}

export function obtenerInfoTerreno(x, z) {
  if (instanciaActiva) {
    return instanciaActiva.obtenerInfoTerreno(x, z);
  }
  const mapa = DEFINICIONES_MAPAS[0];
  const cx = calcularCentroCarreteraMapa(mapa, z);
  const enPuente = z <= mapa.puente.zInicio && z >= mapa.puente.zFin;
  const dist = Math.abs(x - cx);
  const enCarretera = !enPuente && z <= 10 && z >= -LARGO_CARRETERA && dist <= ANCHO_CARRETERA * 0.5 + 0.75;
  const sobrePuente = enPuente && dist <= mapa.puente.ancho * 0.5 + 0.5;
  const zSeguro = limitar(z, -LARGO_CARRETERA + 8, 2);
  const xSeguro = calcularCentroCarreteraMapa(mapa, zSeguro);
  return {
    alturaY: enPuente && !sobrePuente ? -14 : 0,
    friccion: enCarretera ? 1.0 : sobrePuente ? 0.92 : 0.74,
    enCarretera,
    enPuente: sobrePuente,
    enHielo: false,
    enLluvia: false,
    enCharco: false,
    enBarro: false,
    enTunel: false,
    enRampa: false,
    vientoLateral: 0,
    clima: mapa.clima,
    biomaId: mapa.id,
    modoInfinito: false,
    limiteZMin: -LARGO_CARRETERA - 8,
    centroCarreteraX: cx,
    puntoSeguroCercano: { x: xSeguro, y: 0, z: zSeguro, yaw: 0 },
    rotacionSeguraY: 0,
    orientacionCarreteraY: 0
  };
}

export function obtenerMapaActual() {
  return instanciaActiva ? instanciaActiva.obtenerMapaActual() : MAPAS_DISPONIBLES[0];
}

export function marcarPuestoEntregado(puestoId) {
  return instanciaActiva ? instanciaActiva.marcarPuestoEntregado(puestoId) : false;
}

export function reiniciarPuestos() {
  if (instanciaActiva) {
    instanciaActiva.reiniciarPuestos();
  }
}
