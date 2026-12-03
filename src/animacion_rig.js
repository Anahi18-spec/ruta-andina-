import * as THREE from 'three';
import { GoldSrcMaterialFactory } from './goldsrc.js';

export const NOMBRES_HUESOS_REPARTIDOR = Object.freeze({
  RAIZ: 'Raiz',
  PELVIS: 'Pelvis',
  TORSO: 'Torso',
  CUELLO: 'Cuello',
  CABEZA: 'Cabeza',
  HOMBRO_IZQ: 'HombroIzq',
  BRAZO_IZQ: 'BrazoIzq',
  MANO_IZQ: 'ManoIzq',
  HOMBRO_DER: 'HombroDer',
  BRAZO_DER: 'BrazoDer',
  MANO_DER: 'ManoDer',
  PIERNA_IZQ: 'PiernaIzq',
  PIERNA_DER: 'PiernaDer'
});

export const ESTADOS_ANIMACION_RIG = Object.freeze({
  IDLE: 'idle',
  CONDUCIENDO: 'conduccion',
  IMPACTO: 'impacto',
  CAMINANDO: 'caminando',
  BAILANDO: 'bailando',
  SALTANDO: 'saltando',
  COLOCANDO_SOMBRERO: 'colocando_sombrero'
});

export const SOCKETS_ESTANDAR_REPARTIDOR = Object.freeze({
  sombrero: Object.freeze({
    id: 'sombrero',
    categoria: 'sombrero',
    hueso: NOMBRES_HUESOS_REPARTIDOR.CABEZA,
    offsetLocal: Object.freeze({ x: 0, y: 0.12, z: 0 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.05,
      maxX: 0.05,
      minY: 0.1,
      maxY: 0.28,
      minZ: -0.05,
      maxZ: 0.05,
      maxRotX: 0.3,
      maxRotZ: 0.32,
      holguraBase: 0.02
    })
  }),
  accesorio_pecho: Object.freeze({
    id: 'accesorio_pecho',
    categoria: 'accesorio',
    hueso: NOMBRES_HUESOS_REPARTIDOR.TORSO,
    offsetLocal: Object.freeze({ x: 0, y: 0.06, z: -0.21 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.14,
      maxX: 0.14,
      minY: -0.08,
      maxY: 0.18,
      minZ: -0.34,
      maxZ: -0.19,
      radioMinimoXZ: 0.19,
      holguraBase: 0.015
    })
  }),
  accesorio_espalda: Object.freeze({
    id: 'accesorio_espalda',
    categoria: 'accesorio',
    hueso: NOMBRES_HUESOS_REPARTIDOR.TORSO,
    offsetLocal: Object.freeze({ x: 0, y: 0.04, z: 0.22 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.18,
      maxX: 0.18,
      minY: -0.12,
      maxY: 0.2,
      minZ: 0.2,
      maxZ: 0.42,
      radioMinimoXZ: 0.2,
      holguraBase: 0.02
    })
  }),
  accesorio_cintura: Object.freeze({
    id: 'accesorio_cintura',
    categoria: 'accesorio',
    hueso: NOMBRES_HUESOS_REPARTIDOR.PELVIS,
    offsetLocal: Object.freeze({ x: 0.21, y: 0.02, z: -0.04 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.32,
      maxX: 0.32,
      minY: -0.08,
      maxY: 0.12,
      minZ: -0.24,
      maxZ: 0.24,
      radioMinimoXZ: 0.18,
      holguraBase: 0.015
    })
  }),
  carga: Object.freeze({
    id: 'carga',
    categoria: 'carga',
    hueso: NOMBRES_HUESOS_REPARTIDOR.TORSO,
    offsetLocal: Object.freeze({ x: 0, y: 0.05, z: -0.36 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.82,
      maxX: 0.82,
      minY: -0.05,
      maxY: 1.95,
      minZ: -0.6,
      maxZ: 1.65,
      holguraBase: 0.02
    })
  }),
  brazo_izquierdo: Object.freeze({
    id: 'brazo_izquierdo',
    categoria: 'extremidad',
    hueso: NOMBRES_HUESOS_REPARTIDOR.BRAZO_IZQ,
    offsetLocal: Object.freeze({ x: 0, y: -0.08, z: 0 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.2,
      maxX: 0.04,
      minY: -0.35,
      maxY: 0.12,
      minZ: -0.35,
      maxZ: 0.2
    })
  }),
  brazo_derecho: Object.freeze({
    id: 'brazo_derecho',
    categoria: 'extremidad',
    hueso: NOMBRES_HUESOS_REPARTIDOR.BRAZO_DER,
    offsetLocal: Object.freeze({ x: 0, y: -0.08, z: 0 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.04,
      maxX: 0.2,
      minY: -0.35,
      maxY: 0.12,
      minZ: -0.35,
      maxZ: 0.2
    })
  }),
  mano_izquierda: Object.freeze({
    id: 'mano_izquierda',
    categoria: 'extremidad',
    hueso: NOMBRES_HUESOS_REPARTIDOR.MANO_IZQ,
    offsetLocal: Object.freeze({ x: 0, y: -0.04, z: -0.04 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.15,
      maxX: 0.15,
      minY: -0.18,
      maxY: 0.12,
      minZ: -0.22,
      maxZ: 0.12
    })
  }),
  mano_derecha: Object.freeze({
    id: 'mano_derecha',
    categoria: 'extremidad',
    hueso: NOMBRES_HUESOS_REPARTIDOR.MANO_DER,
    offsetLocal: Object.freeze({ x: 0, y: -0.04, z: -0.04 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.15,
      maxX: 0.15,
      minY: -0.18,
      maxY: 0.12,
      minZ: -0.22,
      maxZ: 0.12
    })
  }),
  pierna_izquierda: Object.freeze({
    id: 'pierna_izquierda',
    categoria: 'extremidad',
    hueso: NOMBRES_HUESOS_REPARTIDOR.PIERNA_IZQ,
    offsetLocal: Object.freeze({ x: 0, y: -0.16, z: 0 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.18,
      maxX: 0.04,
      minY: -0.45,
      maxY: 0.08,
      minZ: -0.25,
      maxZ: 0.25
    })
  }),
  pierna_derecha: Object.freeze({
    id: 'pierna_derecha',
    categoria: 'extremidad',
    hueso: NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER,
    offsetLocal: Object.freeze({ x: 0, y: -0.16, z: 0 }),
    rotacionLocal: Object.freeze({ x: 0, y: 0, z: 0 }),
    limitesAntiClipping: Object.freeze({
      minX: -0.04,
      maxX: 0.18,
      minY: -0.45,
      maxY: 0.08,
      minZ: -0.25,
      maxZ: 0.25
    })
  })
});

export const PERFILES_RIG_VEHICULO = Object.freeze({
  'la-chatita': Object.freeze({
    asiento: Object.freeze({ x: -0.34, y: 1.18, z: -0.32 }),
    volante: Object.freeze({ x: -0.34, y: 1.38, z: -0.68 }),
    sombreroMinY: 0.11,
    sombreroMaxY: 0.2,
    pisoTolvaY: 0.94,
    limitesCarga: Object.freeze({ minX: -0.78, maxX: 0.78, minY: 0.95, maxY: 1.92, minZ: 0.42, maxZ: 1.62 })
  }),
  'el-toro': Object.freeze({
    asiento: Object.freeze({ x: -0.42, y: 1.24, z: -1.12 }),
    volante: Object.freeze({ x: -0.42, y: 1.44, z: -1.48 }),
    sombreroMinY: 0.11,
    sombreroMaxY: 0.22,
    pisoTolvaY: 0.94,
    limitesCarga: Object.freeze({ minX: -0.82, maxX: 0.82, minY: 0.95, maxY: 1.94, minZ: 0.35, maxZ: 1.65 })
  }),
  'el-condor': Object.freeze({
    asiento: Object.freeze({ x: -0.28, y: 1.06, z: -0.22 }),
    volante: Object.freeze({ x: -0.28, y: 1.28, z: -0.58 }),
    sombreroMinY: 0.11,
    sombreroMaxY: 0.24,
    pisoTolvaY: 0.96,
    limitesCarga: Object.freeze({ minX: -0.76, maxX: 0.76, minY: 0.96, maxY: 1.96, minZ: 0.42, maxZ: 1.58 })
  }),
  'el-titan': Object.freeze({
    asiento: Object.freeze({ x: -0.46, y: 1.56, z: -1.16 }),
    volante: Object.freeze({ x: -0.46, y: 1.76, z: -1.56 }),
    sombreroMinY: 0.11,
    sombreroMaxY: 0.22,
    pisoTolvaY: 1.0,
    limitesCarga: Object.freeze({ minX: -0.88, maxX: 0.88, minY: 0.98, maxY: 2.04, minZ: 0.25, maxZ: 1.95 })
  })
});

const ALIAS_HUESOS = Object.freeze({
  root: NOMBRES_HUESOS_REPARTIDOR.RAIZ,
  raiz: NOMBRES_HUESOS_REPARTIDOR.RAIZ,
  hips: NOMBRES_HUESOS_REPARTIDOR.PELVIS,
  pelvis: NOMBRES_HUESOS_REPARTIDOR.PELVIS,
  spine: NOMBRES_HUESOS_REPARTIDOR.TORSO,
  chest: NOMBRES_HUESOS_REPARTIDOR.TORSO,
  body: NOMBRES_HUESOS_REPARTIDOR.TORSO,
  torso: NOMBRES_HUESOS_REPARTIDOR.TORSO,
  neck: NOMBRES_HUESOS_REPARTIDOR.CUELLO,
  cuello: NOMBRES_HUESOS_REPARTIDOR.CUELLO,
  head: NOMBRES_HUESOS_REPARTIDOR.CABEZA,
  cabeza: NOMBRES_HUESOS_REPARTIDOR.CABEZA,
  leftshoulder: NOMBRES_HUESOS_REPARTIDOR.HOMBRO_IZQ,
  hombroizq: NOMBRES_HUESOS_REPARTIDOR.HOMBRO_IZQ,
  leftarm: NOMBRES_HUESOS_REPARTIDOR.BRAZO_IZQ,
  arml: NOMBRES_HUESOS_REPARTIDOR.BRAZO_IZQ,
  brazoizq: NOMBRES_HUESOS_REPARTIDOR.BRAZO_IZQ,
  lefthand: NOMBRES_HUESOS_REPARTIDOR.MANO_IZQ,
  manoizq: NOMBRES_HUESOS_REPARTIDOR.MANO_IZQ,
  rightshoulder: NOMBRES_HUESOS_REPARTIDOR.HOMBRO_DER,
  hombroder: NOMBRES_HUESOS_REPARTIDOR.HOMBRO_DER,
  rightarm: NOMBRES_HUESOS_REPARTIDOR.BRAZO_DER,
  armr: NOMBRES_HUESOS_REPARTIDOR.BRAZO_DER,
  brazoder: NOMBRES_HUESOS_REPARTIDOR.BRAZO_DER,
  righthand: NOMBRES_HUESOS_REPARTIDOR.MANO_DER,
  manoder: NOMBRES_HUESOS_REPARTIDOR.MANO_DER,
  leftleg: NOMBRES_HUESOS_REPARTIDOR.PIERNA_IZQ,
  legl: NOMBRES_HUESOS_REPARTIDOR.PIERNA_IZQ,
  legfl: NOMBRES_HUESOS_REPARTIDOR.PIERNA_IZQ,
  piernaizq: NOMBRES_HUESOS_REPARTIDOR.PIERNA_IZQ,
  rightleg: NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER,
  legr: NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER,
  legfr: NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER,
  piernader: NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER
});

function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

function numeroFinito(valor, defecto = 0) {
  return typeof valor === 'number' && Number.isFinite(valor) ? valor : defecto;
}

function normalizarClaveHueso(nombre) {
  return String(nombre || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function crearHuesoSeguro(nombre) {
  const hueso = typeof THREE.Bone === 'function' ? new THREE.Bone() : new THREE.Group();
  hueso.name = nombre;
  hueso.isBone = true;
  if (!hueso.userData) {
    hueso.userData = {};
  }
  return hueso;
}

function actualizarMatrizNodo(nodo) {
  if (!nodo) {
    return;
  }
  if (typeof nodo.updateMatrix === 'function') {
    nodo.updateMatrix();
  }
  if (typeof nodo.updateMatrixWorld === 'function') {
    nodo.updateMatrixWorld(true);
  }
}

function estimarLimitesLocales(objeto) {
  if (!objeto) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      tamano: { x: 0, y: 0, z: 0 },
      centro: { x: 0, y: 0, z: 0 },
      valido: false
    };
  }

  if (typeof THREE.Box3 === 'function') {
    try {
      const caja = new THREE.Box3().setFromObject(objeto);
      if (caja && typeof caja.isEmpty === 'function' && !caja.isEmpty()) {
        const tam = new THREE.Vector3();
        const cen = new THREE.Vector3();
        caja.getSize(tam);
        caja.getCenter(cen);
        if (
          Number.isFinite(tam.x) &&
          Number.isFinite(tam.y) &&
          Number.isFinite(tam.z) &&
          (tam.x > 0 || tam.y > 0 || tam.z > 0)
        ) {
          return {
            min: { x: caja.min.x, y: caja.min.y, z: caja.min.z },
            max: { x: caja.max.x, y: caja.max.y, z: caja.max.z },
            tamano: { x: tam.x, y: tam.y, z: tam.z },
            centro: { x: cen.x, y: cen.y, z: cen.z },
            valido: true
          };
        }
      }
    } catch {
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const recorrer = (nodo, ox, oy, oz, sx, sy, sz) => {
    if (!nodo) {
      return;
    }
    const px = ox + numeroFinito(nodo.position && nodo.position.x, 0) * sx;
    const py = oy + numeroFinito(nodo.position && nodo.position.y, 0) * sy;
    const pz = oz + numeroFinito(nodo.position && nodo.position.z, 0) * sz;
    const nsx = sx * Math.abs(numeroFinito(nodo.scale && nodo.scale.x, 1));
    const nsy = sy * Math.abs(numeroFinito(nodo.scale && nodo.scale.y, 1));
    const nsz = sz * Math.abs(numeroFinito(nodo.scale && nodo.scale.z, 1));

    if (nodo.isMesh || nodo.isSkinnedMesh) {
      const dims = (nodo.userData && nodo.userData.dimensiones) || (nodo.geometry && nodo.geometry.parameters) || null;
      let hx = 0.25 * nsx;
      let hy = 0.25 * nsy;
      let hz = 0.25 * nsz;
      if (dims) {
        if (typeof dims.width === 'number') hx = dims.width * 0.5 * nsx;
        if (typeof dims.height === 'number') hy = dims.height * 0.5 * nsy;
        if (typeof dims.depth === 'number') hz = dims.depth * 0.5 * nsz;
        if (typeof dims.radius === 'number') {
          hx = dims.radius * nsx;
          hz = dims.radius * nsz;
          hy = (typeof dims.length === 'number' ? dims.length * 0.5 + dims.radius : dims.radius) * nsy;
        } else if (typeof dims.radiusTop === 'number' || typeof dims.radiusBottom === 'number') {
          const r = Math.max(numeroFinito(dims.radiusTop, 0.2), numeroFinito(dims.radiusBottom, 0.2));
          hx = r * nsx;
          hz = r * nsz;
          hy = numeroFinito(dims.height, 0.4) * 0.5 * nsy;
        }
      }
      minX = Math.min(minX, px - hx);
      maxX = Math.max(maxX, px + hx);
      minY = Math.min(minY, py - hy);
      maxY = Math.max(maxY, py + hy);
      minZ = Math.min(minZ, pz - hz);
      maxZ = Math.max(maxZ, pz + hz);
    }

    if (Array.isArray(nodo.children)) {
      for (const hijo of nodo.children) {
        recorrer(hijo, px, py, pz, nsx, nsy, nsz);
      }
    }
  };

  recorrer(objeto, 0, 0, 0, 1, 1, 1);

  if (!Number.isFinite(minX) || !Number.isFinite(maxX)) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      tamano: { x: 0, y: 0, z: 0 },
      centro: { x: 0, y: 0, z: 0 },
      valido: false
    };
  }

  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
    tamano: { x: maxX - minX, y: maxY - minY, z: maxZ - minZ },
    centro: {
      x: (minX + maxX) * 0.5,
      y: (minY + maxY) * 0.5,
      z: (minZ + maxZ) * 0.5
    },
    valido: true
  };
}

function asignarSkinWeightsAGeometria(geometria, alturaMin, alturaMax, indicePelvis, indiceTorso, indiceCabeza) {
  if (!geometria || typeof geometria.setAttribute !== 'function') {
    return geometria;
  }
  const posAttr =
    (typeof geometria.getAttribute === 'function' ? geometria.getAttribute('position') : null) ||
    (geometria.attributes && geometria.attributes.position) ||
    null;
  const cantidad = posAttr && typeof posAttr.count === 'number' ? posAttr.count : 0;
  if (cantidad <= 0) {
    const indicesMin = new Uint16Array([indicePelvis, indiceTorso, 0, 0]);
    const pesosMin = new Float32Array([0.5, 0.5, 0, 0]);
    const AttrU16 = typeof THREE.Uint16BufferAttribute === 'function' ? THREE.Uint16BufferAttribute : THREE.Float32BufferAttribute;
    geometria.setAttribute('skinIndex', new AttrU16(indicesMin, 4));
    geometria.setAttribute('skinWeight', new THREE.Float32BufferAttribute(pesosMin, 4));
    return geometria;
  }

  const skinIndices = new Uint16Array(cantidad * 4);
  const skinWeights = new Float32Array(cantidad * 4);
  const rango = Math.max(0.001, alturaMax - alturaMin);

  for (let i = 0; i < cantidad; i++) {
    const y = typeof posAttr.getY === 'function' ? posAttr.getY(i) : posAttr.array[i * 3 + 1];
    const t = limitar((y - alturaMin) / rango, 0, 1);
    const base = i * 4;
    if (t < 0.45) {
      const wTorso = limitar(t / 0.45, 0, 1);
      const wPelvis = 1 - wTorso;
      skinIndices[base] = indicePelvis;
      skinIndices[base + 1] = indiceTorso;
      skinIndices[base + 2] = 0;
      skinIndices[base + 3] = 0;
      skinWeights[base] = wPelvis;
      skinWeights[base + 1] = wTorso;
      skinWeights[base + 2] = 0;
      skinWeights[base + 3] = 0;
    } else {
      const wCabeza = limitar(((t - 0.45) / 0.55) * 0.25, 0, 0.25);
      const wTorso = 1 - wCabeza;
      skinIndices[base] = indiceTorso;
      skinIndices[base + 1] = indiceCabeza;
      skinIndices[base + 2] = 0;
      skinIndices[base + 3] = 0;
      skinWeights[base] = wTorso;
      skinWeights[base + 1] = wCabeza;
      skinWeights[base + 2] = 0;
      skinWeights[base + 3] = 0;
    }
  }

  const AttrU16 = typeof THREE.Uint16BufferAttribute === 'function' ? THREE.Uint16BufferAttribute : THREE.Float32BufferAttribute;
  geometria.setAttribute('skinIndex', new AttrU16(skinIndices, 4));
  geometria.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  return geometria;
}

export class GltfModelNormalizer {
  constructor(opciones = {}) {
    this._loader = opciones.loader || null;
    this._cache = new Map();
    this._politicaGoldSrcDefecto = {
      liberarMapasPBR: false,
      liberarOriginales: true,
      ...(opciones.politicaGoldSrc || {})
    };
  }

  async _obtenerLoader() {
    if (this._loader) {
      return this._loader;
    }
    try {
      const modulo = await import('three/addons/loaders/GLTFLoader.js');
      if (modulo && typeof modulo.GLTFLoader === 'function') {
        this._loader = new modulo.GLTFLoader();
        return this._loader;
      }
    } catch {
      return null;
    }
    return null;
  }

  static normalizarMatricesLocales(raiz, opciones = {}) {
    if (!raiz || typeof raiz.traverse !== 'function') {
      return { nodosNormalizados: 0, matricesNormalizadas: 0, skinnedMeshes: [], huesos: [], esqueletos: [] };
    }

    const skinnedMeshes = [];
    const huesos = [];
    const esqueletosSet = new Set();
    let nodosNormalizados = 0;
    let matricesNormalizadas = 0;

    raiz.traverse(nodo => {
      if (!nodo) {
        return;
      }
      nodosNormalizados += 1;
      if (nodo.matrixAutoUpdate === false) {
        nodo.matrixAutoUpdate = true;
      }

      if (nodo.scale) {
        const sx = numeroFinito(nodo.scale.x, 1);
        const sy = numeroFinito(nodo.scale.y, 1);
        const sz = numeroFinito(nodo.scale.z, 1);
        const fijoX = Math.abs(sx) < 1e-4 ? 1 : sx;
        const fijoY = Math.abs(sy) < 1e-4 ? 1 : sy;
        const fijoZ = Math.abs(sz) < 1e-4 ? 1 : sz;
        if (fijoX !== nodo.scale.x || fijoY !== nodo.scale.y || fijoZ !== nodo.scale.z) {
          nodo.scale.set(fijoX, fijoY, fijoZ);
          matricesNormalizadas += 1;
        }
      }

      if (nodo.position) {
        const px = numeroFinito(nodo.position.x, 0);
        const py = numeroFinito(nodo.position.y, 0);
        const pz = numeroFinito(nodo.position.z, 0);
        if (px !== nodo.position.x || py !== nodo.position.y || pz !== nodo.position.z) {
          nodo.position.set(px, py, pz);
          matricesNormalizadas += 1;
        }
      }

      if (
        opciones.hornearMatricesEstaticas === true &&
        nodo.isMesh &&
        !nodo.isSkinnedMesh &&
        !nodo.isBone &&
        nodo.geometry &&
        typeof nodo.geometry.applyMatrix4 === 'function' &&
        typeof THREE.Matrix4 === 'function' &&
        nodo.scale &&
        (Math.abs(nodo.scale.x - 1) > 1e-4 || Math.abs(nodo.scale.y - 1) > 1e-4 || Math.abs(nodo.scale.z - 1) > 1e-4)
      ) {
        const matEscala = new THREE.Matrix4().makeScale(nodo.scale.x, nodo.scale.y, nodo.scale.z);
        nodo.geometry.applyMatrix4(matEscala);
        nodo.scale.set(1, 1, 1);
        if (typeof nodo.geometry.computeBoundingBox === 'function') {
          nodo.geometry.computeBoundingBox();
        }
        if (typeof nodo.geometry.computeBoundingSphere === 'function') {
          nodo.geometry.computeBoundingSphere();
        }
        matricesNormalizadas += 1;
      }

      if (nodo.isBone) {
        huesos.push(nodo);
      }

      if (nodo.isSkinnedMesh) {
        skinnedMeshes.push(nodo);
        nodo.frustumCulled = false;
        if (nodo.skeleton) {
          esqueletosSet.add(nodo.skeleton);
        }
      }

      if (typeof nodo.updateMatrix === 'function') {
        nodo.updateMatrix();
        matricesNormalizadas += 1;
      }
    });

    actualizarMatrizNodo(raiz);

    for (const sk of esqueletosSet) {
      if (typeof sk.update === 'function') {
        sk.update();
      }
    }

    return {
      nodosNormalizados,
      matricesNormalizadas,
      skinnedMeshes,
      huesos,
      esqueletos: Array.from(esqueletosSet)
    };
  }

  static normalizarModelo(entrada, opciones = {}) {
    const esGltf = Boolean(entrada && typeof entrada === 'object' && entrada.scene && !entrada.isObject3D);
    const modelo = esGltf ? entrada.scene : entrada;
    const animaciones = esGltf && Array.isArray(entrada.animations) ? entrada.animations.slice() : [];

    if (!modelo) {
      throw new Error('GltfModelNormalizer.normalizarModelo requiere un Object3D o escena GLTF valida');
    }

    const raiz = new THREE.Group();
    raiz.name = opciones.nombre || modelo.name || 'modelo_normalizado_goldsrc';
    raiz.userData = {
      ...(raiz.userData || {}),
      normalizadoRig: true,
      origenModelo: opciones.origen || (esGltf ? 'gltf' : 'object3d')
    };

    if (opciones.reiniciarTransformacionRaiz !== false) {
      if (modelo.position && typeof modelo.position.set === 'function') {
        modelo.position.set(0, 0, 0);
      }
      if (modelo.rotation && typeof modelo.rotation.set === 'function') {
        modelo.rotation.set(0, 0, 0);
      }
      if (modelo.scale && typeof modelo.scale.set === 'function' && opciones.reiniciarEscalaModelo === true) {
        modelo.scale.set(1, 1, 1);
      }
    }

    raiz.add(modelo);

    const resumenMatrices = GltfModelNormalizer.normalizarMatricesLocales(raiz, opciones);
    const limitesIniciales = estimarLimitesLocales(modelo);

    let escalaAplicada = 1;
    if (typeof opciones.escalaObjetivo === 'number' && Number.isFinite(opciones.escalaObjetivo) && opciones.escalaObjetivo > 0) {
      escalaAplicada = opciones.escalaObjetivo;
    } else if (
      typeof opciones.alturaObjetivo === 'number' &&
      Number.isFinite(opciones.alturaObjetivo) &&
      opciones.alturaObjetivo > 0 &&
      limitesIniciales.valido &&
      limitesIniciales.tamano.y > 1e-4
    ) {
      escalaAplicada = opciones.alturaObjetivo / limitesIniciales.tamano.y;
    }

    if (Math.abs(escalaAplicada - 1) > 1e-5 && modelo.scale && typeof modelo.scale.setScalar === 'function') {
      modelo.scale.set(
        numeroFinito(modelo.scale.x, 1) * escalaAplicada,
        numeroFinito(modelo.scale.y, 1) * escalaAplicada,
        numeroFinito(modelo.scale.z, 1) * escalaAplicada
      );
      actualizarMatrizNodo(raiz);
    }

    const limitesPostEscala = estimarLimitesLocales(modelo);
    const desplazamientoPivote = { x: 0, y: 0, z: 0 };

    if (limitesPostEscala.valido) {
      if (opciones.centrarXZ !== false) {
        desplazamientoPivote.x = -limitesPostEscala.centro.x;
        desplazamientoPivote.z = -limitesPostEscala.centro.z;
      }
      if (opciones.apoyarEnSuelo !== false) {
        desplazamientoPivote.y = -limitesPostEscala.min.y;
      }
      if (modelo.position && typeof modelo.position.set === 'function') {
        modelo.position.set(
          numeroFinito(modelo.position.x, 0) + desplazamientoPivote.x,
          numeroFinito(modelo.position.y, 0) + desplazamientoPivote.y,
          numeroFinito(modelo.position.z, 0) + desplazamientoPivote.z
        );
      }
      actualizarMatrizNodo(raiz);
    }

    let reporteGoldSrc = { mallasProcesadas: 0, materialesConvertidos: 0, texturasFiltradas: 0 };
    if (opciones.aplicarGoldSrc !== false) {
      reporteGoldSrc = GoldSrcMaterialFactory.aplicarPoliticaEscena(raiz, {
        liberarMapasPBR: Boolean(opciones.liberarMapasPBR),
        liberarOriginales: opciones.liberarOriginales !== false
      });
    }

    const limitesFinales = estimarLimitesLocales(raiz);

    return {
      ok: true,
      raiz,
      modelo,
      animaciones,
      skinnedMeshes: resumenMatrices.skinnedMeshes,
      huesos: resumenMatrices.huesos,
      esqueletos: resumenMatrices.esqueletos,
      reporteGoldSrc,
      metricasNormalizacion: {
        escalaAplicada: Number(escalaAplicada.toFixed(4)),
        desplazamientoPivote,
        nodosNormalizados: resumenMatrices.nodosNormalizados,
        matricesNormalizadas: resumenMatrices.matricesNormalizadas,
        alturaFinal: limitesFinales.valido ? Number(limitesFinales.tamano.y.toFixed(4)) : 0
      },
      origen: opciones.origen || (esGltf ? 'gltf' : 'object3d')
    };
  }

  async cargarModelo(url, opciones = {}) {
    const ruta = typeof url === 'string' ? url.trim() : '';
    const construirFallback = (motivo) => {
      if (typeof opciones.fallbackBuilder === 'function') {
        const construido = opciones.fallbackBuilder();
        const normalizado = GltfModelNormalizer.normalizarModelo(construido, {
          ...opciones,
          origen: 'fallback-procedural'
        });
        return {
          ...normalizado,
          esFallback: true,
          motivoFallback: motivo
        };
      }
      return {
        ok: false,
        esFallback: true,
        motivoFallback: motivo,
        raiz: null,
        modelo: null,
        animaciones: [],
        skinnedMeshes: [],
        huesos: [],
        esqueletos: [],
        reporteGoldSrc: { mallasProcesadas: 0, materialesConvertidos: 0, texturasFiltradas: 0 },
        metricasNormalizacion: null,
        origen: 'fallback-vacio'
      };
    };

    if (!ruta) {
      return construirFallback('url-vacia');
    }

    if (opciones.usarCache !== false && this._cache.has(ruta)) {
      return this._cache.get(ruta);
    }

    const loader = opciones.loader || (await this._obtenerLoader());
    if (!loader || typeof loader.loadAsync !== 'function' && typeof loader.load !== 'function') {
      return construirFallback('loader-no-disponible');
    }

    try {
      let gltf;
      if (typeof loader.loadAsync === 'function') {
        gltf = await loader.loadAsync(ruta, opciones.alProgreso || undefined);
      } else {
        gltf = await new Promise((resolve, reject) => {
          loader.load(ruta, resolve, opciones.alProgreso || undefined, reject);
        });
      }
      const normalizado = GltfModelNormalizer.normalizarModelo(gltf, {
        ...this._politicaGoldSrcDefecto,
        ...opciones,
        origen: 'gltf'
      });
      const resultado = { ...normalizado, esFallback: false, url: ruta };
      if (opciones.usarCache !== false) {
        this._cache.set(ruta, resultado);
      }
      return resultado;
    } catch (error) {
      return construirFallback(error && error.message ? error.message : 'error-carga-gltf');
    }
  }

  limpiarCache() {
    this._cache.clear();
  }
}

export class PivotSocketRegistry {
  constructor(opciones = {}) {
    this._sockets = new Map();
    this._aplicarGoldSrcAlAcoplar = opciones.aplicarGoldSrc !== false;
  }

  registrarSocket(id, config = {}) {
    const clave = String(id || '').trim();
    if (!clave) {
      throw new Error('PivotSocketRegistry.registrarSocket requiere un id valido');
    }

    const predef = SOCKETS_ESTANDAR_REPARTIDOR[clave] || null;
    const padre = config.padre || null;
    const pivote = config.pivote || new THREE.Group();
    pivote.name = pivote.name || `socket_${clave}`;
    if (!pivote.userData) {
      pivote.userData = {};
    }
    pivote.userData.socketId = clave;
    pivote.userData.socketCategoria = config.categoria || (predef ? predef.categoria : 'accesorio');

    const offset = config.preservarOffsetPivote === true && pivote.position
      ? {
          x: numeroFinito(pivote.position.x, 0),
          y: numeroFinito(pivote.position.y, 0),
          z: numeroFinito(pivote.position.z, 0)
        }
      : {
          x: numeroFinito(config.offsetLocal && config.offsetLocal.x, predef ? predef.offsetLocal.x : 0),
          y: numeroFinito(config.offsetLocal && config.offsetLocal.y, predef ? predef.offsetLocal.y : 0),
          z: numeroFinito(config.offsetLocal && config.offsetLocal.z, predef ? predef.offsetLocal.z : 0)
        };
    const rotacion = config.preservarOffsetPivote === true && pivote.rotation
      ? {
          x: numeroFinito(pivote.rotation.x, 0),
          y: numeroFinito(pivote.rotation.y, 0),
          z: numeroFinito(pivote.rotation.z, 0)
        }
      : {
          x: numeroFinito(config.rotacionLocal && config.rotacionLocal.x, predef ? predef.rotacionLocal.x : 0),
          y: numeroFinito(config.rotacionLocal && config.rotacionLocal.y, predef ? predef.rotacionLocal.y : 0),
          z: numeroFinito(config.rotacionLocal && config.rotacionLocal.z, predef ? predef.rotacionLocal.z : 0)
        };
    const escala = {
      x: numeroFinito(config.escalaLocal && config.escalaLocal.x, 1),
      y: numeroFinito(config.escalaLocal && config.escalaLocal.y, 1),
      z: numeroFinito(config.escalaLocal && config.escalaLocal.z, 1)
    };

    if (pivote.position && typeof pivote.position.set === 'function') {
      pivote.position.set(offset.x, offset.y, offset.z);
    }
    if (pivote.rotation && typeof pivote.rotation.set === 'function') {
      pivote.rotation.set(rotacion.x, rotacion.y, rotacion.z);
    }
    if (pivote.scale && typeof pivote.scale.set === 'function') {
      pivote.scale.set(escala.x, escala.y, escala.z);
    }

    if (padre && typeof padre.add === 'function' && pivote.parent !== padre) {
      padre.add(pivote);
    }

    const limites = {
      ...(predef && predef.limitesAntiClipping ? predef.limitesAntiClipping : {}),
      ...(config.limitesAntiClipping || {})
    };

    const registro = {
      id: clave,
      categoria: pivote.userData.socketCategoria,
      hueso: config.hueso || (predef ? predef.hueso : null),
      padre,
      pivote,
      offsetBase: { ...offset },
      rotacionBase: { ...rotacion },
      limitesAntiClipping: limites,
      acoplados: []
    };

    this._sockets.set(clave, registro);
    this._corregirPivote(registro);
    return registro;
  }

  registrarSocketsRepartidor(controladorRig, opciones = {}) {
    const perfiles = opciones.sockets || Object.values(SOCKETS_ESTANDAR_REPARTIDOR);
    const registrados = [];
    for (const def of perfiles) {
      const huesoObjetivo =
        (controladorRig && typeof controladorRig.obtenerHueso === 'function'
          ? controladorRig.obtenerHueso(def.hueso)
          : null) ||
        (controladorRig && controladorRig.raiz) ||
        opciones.padreDefecto ||
        null;
      const offsetPersonalizado =
        opciones.offsets && opciones.offsets[def.id] ? opciones.offsets[def.id] : def.offsetLocal;
      const limitesPersonalizados =
        opciones.limites && opciones.limites[def.id]
          ? { ...(def.limitesAntiClipping || {}), ...opciones.limites[def.id] }
          : def.limitesAntiClipping;
      const reg = this.registrarSocket(def.id, {
        categoria: def.categoria,
        hueso: def.hueso,
        padre: huesoObjetivo,
        offsetLocal: offsetPersonalizado,
        rotacionLocal: def.rotacionLocal,
        limitesAntiClipping: limitesPersonalizados
      });
      registrados.push(reg);
    }
    return registrados;
  }

  registrarSocketsDesdeEscena(raiz, opciones = {}) {
    const encontrados = {};
    if (!raiz || typeof raiz.traverse !== 'function') {
      return encontrados;
    }
    const aliasMapa = opciones.alias && typeof opciones.alias === 'object' ? opciones.alias : {};
    const categoriasMapa = opciones.categorias && typeof opciones.categorias === 'object' ? opciones.categorias : {};
    const limitesMapa = opciones.limites && typeof opciones.limites === 'object' ? opciones.limites : {};

    raiz.traverse((nodo) => {
      if (!nodo || typeof nodo.name !== 'string' || !nodo.name.startsWith('socket_')) {
        return;
      }
      const nombreSocket = nodo.name;
      const categoria = categoriasMapa[nombreSocket] || (
        nombreSocket.includes('sombrero')
          ? 'sombrero'
          : nombreSocket.includes('carga')
            ? 'carga'
            : 'accesorio'
      );
      const reg = this.registrarSocket(nombreSocket, {
        categoria,
        padre: nodo.parent || null,
        pivote: nodo,
        preservarOffsetPivote: true,
        limitesAntiClipping: limitesMapa[nombreSocket] || {}
      });
      encontrados[nombreSocket] = reg;
      const aliasId = aliasMapa[nombreSocket];
      if (aliasId && aliasId !== nombreSocket) {
        this.registrarSocket(aliasId, {
          categoria,
          padre: nodo.parent || null,
          pivote: nodo,
          preservarOffsetPivote: true,
          limitesAntiClipping: limitesMapa[aliasId] || limitesMapa[nombreSocket] || {}
        });
      }
    });
    return encontrados;
  }

  tieneSocket(id) {
    return this._sockets.has(id);
  }

  obtenerSocket(id) {
    return this._sockets.get(id) || null;
  }

  listarSockets(categoria = null) {
    const todos = Array.from(this._sockets.values());
    if (!categoria) {
      return todos;
    }
    return todos.filter(s => s.categoria === categoria);
  }

  actualizarLimites(id, nuevosLimites = {}) {
    const reg = this._sockets.get(id);
    if (!reg) {
      return false;
    }
    reg.limitesAntiClipping = {
      ...reg.limitesAntiClipping,
      ...(nuevosLimites || {})
    };
    this._corregirPivote(reg);
    for (const obj of reg.acoplados) {
      this.corregirAntiClipping(id, obj);
    }
    return true;
  }

  _corregirPivote(reg) {
    const lim = reg.limitesAntiClipping;
    const pos = reg.pivote && reg.pivote.position;
    const rot = reg.pivote && reg.pivote.rotation;
    let corregido = false;

    if (pos && lim) {
      if (typeof lim.minX === 'number' && pos.x < lim.minX) {
        pos.x = lim.minX;
        corregido = true;
      }
      if (typeof lim.maxX === 'number' && pos.x > lim.maxX) {
        pos.x = lim.maxX;
        corregido = true;
      }
      if (typeof lim.minY === 'number' && pos.y < lim.minY) {
        pos.y = lim.minY;
        corregido = true;
      }
      if (typeof lim.maxY === 'number' && pos.y > lim.maxY) {
        pos.y = lim.maxY;
        corregido = true;
      }
      if (typeof lim.minZ === 'number' && pos.z < lim.minZ) {
        pos.z = lim.minZ;
        corregido = true;
      }
      if (typeof lim.maxZ === 'number' && pos.z > lim.maxZ) {
        pos.z = lim.maxZ;
        corregido = true;
      }
      if (typeof lim.radioMinimoXZ === 'number' && lim.radioMinimoXZ > 0) {
        const dist = Math.hypot(pos.x, pos.z);
        if (dist < lim.radioMinimoXZ) {
          if (dist < 1e-5) {
            const signZ = reg.offsetBase.z < 0 ? -1 : 1;
            pos.z = signZ * lim.radioMinimoXZ;
          } else {
            const factor = lim.radioMinimoXZ / dist;
            pos.x *= factor;
            pos.z *= factor;
          }
          corregido = true;
        }
      }
    }

    if (rot && lim) {
      if (typeof lim.maxRotX === 'number') {
        const clampedX = limitar(rot.x, -lim.maxRotX, lim.maxRotX);
        if (clampedX !== rot.x) {
          rot.x = clampedX;
          corregido = true;
        }
      }
      if (typeof lim.maxRotZ === 'number') {
        const clampedZ = limitar(rot.z, -lim.maxRotZ, lim.maxRotZ);
        if (clampedZ !== rot.z) {
          rot.z = clampedZ;
          corregido = true;
        }
      }
    }

    return corregido;
  }

  corregirAntiClipping(socketId, objeto3D, opciones = {}) {
    const reg = this._sockets.get(socketId);
    if (!reg || !objeto3D) {
      return { corregido: false, ajuste: { x: 0, y: 0, z: 0 } };
    }

    this._corregirPivote(reg);
    const lim = reg.limitesAntiClipping || {};
    const ajuste = { x: 0, y: 0, z: 0 };
    let corregido = false;

    if (objeto3D.position) {
      if (typeof opciones.offsetX === 'number') objeto3D.position.x = opciones.offsetX;
      if (typeof opciones.offsetY === 'number') objeto3D.position.y = opciones.offsetY;
      if (typeof opciones.offsetZ === 'number') objeto3D.position.z = opciones.offsetZ;

      const holgura = numeroFinito(lim.holguraBase, 0);
      const limitesObj = estimarLimitesLocales(objeto3D);

      if (reg.categoria === 'sombrero') {
        const minYPermitido = -0.08 + holgura;
        if (limitesObj.valido && limitesObj.min.y < minYPermitido) {
          const deltaY = minYPermitido - limitesObj.min.y;
          objeto3D.position.y += deltaY;
          ajuste.y += deltaY;
          corregido = true;
        }
        const yMaxObjeto = Math.max(0.08, (typeof lim.maxY === 'number' ? lim.maxY - reg.pivote.position.y : 0.14));
        if (objeto3D.position.y > yMaxObjeto) {
          ajuste.y += yMaxObjeto - objeto3D.position.y;
          objeto3D.position.y = yMaxObjeto;
          corregido = true;
        }
      } else if (reg.categoria === 'accesorio') {
        if (typeof lim.radioMinimoXZ === 'number') {
          const totalX = reg.pivote.position.x + objeto3D.position.x;
          const totalZ = reg.pivote.position.z + objeto3D.position.z;
          const dist = Math.hypot(totalX, totalZ);
          if (dist < lim.radioMinimoXZ) {
            const dirX = dist > 1e-5 ? totalX / dist : 0;
            const dirZ = dist > 1e-5 ? totalZ / dist : (reg.offsetBase.z < 0 ? -1 : 1);
            const falta = lim.radioMinimoXZ - dist + holgura;
            objeto3D.position.x += dirX * falta;
            objeto3D.position.z += dirZ * falta;
            ajuste.x += dirX * falta;
            ajuste.z += dirZ * falta;
            corregido = true;
          }
        }
      } else if (reg.categoria === 'carga') {
        const yTotal = reg.pivote.position.y + objeto3D.position.y;
        if (typeof lim.minY === 'number' && yTotal < lim.minY) {
          const dy = lim.minY - yTotal;
          objeto3D.position.y += dy;
          ajuste.y += dy;
          corregido = true;
        }
        if (typeof lim.maxY === 'number' && yTotal > lim.maxY) {
          const dy = lim.maxY - yTotal;
          objeto3D.position.y += dy;
          ajuste.y += dy;
          corregido = true;
        }
        const xTotal = reg.pivote.position.x + objeto3D.position.x;
        if (typeof lim.minX === 'number' && xTotal < lim.minX) {
          const dx = lim.minX - xTotal;
          objeto3D.position.x += dx;
          ajuste.x += dx;
          corregido = true;
        } else if (typeof lim.maxX === 'number' && xTotal > lim.maxX) {
          const dx = lim.maxX - xTotal;
          objeto3D.position.x += dx;
          ajuste.x += dx;
          corregido = true;
        }
      }
    }

    return { corregido, ajuste };
  }

  acoplarObjeto(socketId, objeto3D, opciones = {}) {
    const reg = this._sockets.get(socketId);
    if (!reg || !objeto3D) {
      return { ok: false, motivo: !reg ? 'socket-no-encontrado' : 'objeto-invalido' };
    }

    if (opciones.reemplazar !== false) {
      this.desacoplarObjeto(socketId);
    }

    if (objeto3D.parent && typeof objeto3D.parent.remove === 'function') {
      objeto3D.parent.remove(objeto3D);
    }

    if (opciones.preservarTransformacion !== true) {
      if (objeto3D.position && typeof objeto3D.position.set === 'function') {
        objeto3D.position.set(
          numeroFinito(opciones.offset && opciones.offset.x, 0),
          numeroFinito(opciones.offset && opciones.offset.y, 0),
          numeroFinito(opciones.offset && opciones.offset.z, 0)
        );
      }
      if (objeto3D.rotation && typeof objeto3D.rotation.set === 'function') {
        objeto3D.rotation.set(
          numeroFinito(opciones.rotacion && opciones.rotacion.x, 0),
          numeroFinito(opciones.rotacion && opciones.rotacion.y, 0),
          numeroFinito(opciones.rotacion && opciones.rotacion.z, 0)
        );
      }
    }

    reg.pivote.add(objeto3D);
    if (!reg.acoplados.includes(objeto3D)) {
      reg.acoplados.push(objeto3D);
    }

    const correccion = this.corregirAntiClipping(socketId, objeto3D, opciones);

    if (opciones.aplicarGoldSrc !== false && this._aplicarGoldSrcAlAcoplar) {
      GoldSrcMaterialFactory.aplicarPoliticaEscena(objeto3D);
    }

    return {
      ok: true,
      socketId,
      pivote: reg.pivote,
      corregido: correccion.corregido,
      ajuste: correccion.ajuste
    };
  }

  desacoplarObjeto(socketId, objeto3D = null) {
    const reg = this._sockets.get(socketId);
    if (!reg) {
      return 0;
    }
    if (objeto3D) {
      const idx = reg.acoplados.indexOf(objeto3D);
      if (idx >= 0) {
        reg.acoplados.splice(idx, 1);
      }
      if (objeto3D.parent === reg.pivote && typeof reg.pivote.remove === 'function') {
        reg.pivote.remove(objeto3D);
      }
      return 1;
    }

    const cantidad = reg.acoplados.length;
    for (const item of reg.acoplados) {
      if (item && item.parent === reg.pivote && typeof reg.pivote.remove === 'function') {
        reg.pivote.remove(item);
      }
    }
    reg.acoplados.length = 0;
    return cantidad;
  }

  validarYCorregirSocket(socketId) {
    const reg = this._sockets.get(socketId);
    if (!reg) {
      return { ok: false, corregido: false };
    }
    let corregido = this._corregirPivote(reg);
    for (const obj of reg.acoplados) {
      const res = this.corregirAntiClipping(socketId, obj);
      if (res.corregido) {
        corregido = true;
      }
    }
    return { ok: true, corregido };
  }

  validarAntiClipping(socketId = null) {
    const lista = socketId ? (this._sockets.has(socketId) ? [this._sockets.get(socketId)] : []) : Array.from(this._sockets.values());
    const violaciones = [];

    for (const reg of lista) {
      const lim = reg.limitesAntiClipping || {};
      const pos = reg.pivote && reg.pivote.position;
      if (pos) {
        if (typeof lim.minY === 'number' && pos.y < lim.minY - 1e-4) {
          violaciones.push({ socketId: reg.id, tipo: 'minY', valor: pos.y, limite: lim.minY });
        }
        if (typeof lim.maxY === 'number' && pos.y > lim.maxY + 1e-4) {
          violaciones.push({ socketId: reg.id, tipo: 'maxY', valor: pos.y, limite: lim.maxY });
        }
        if (typeof lim.minX === 'number' && pos.x < lim.minX - 1e-4) {
          violaciones.push({ socketId: reg.id, tipo: 'minX', valor: pos.x, limite: lim.minX });
        }
        if (typeof lim.maxX === 'number' && pos.x > lim.maxX + 1e-4) {
          violaciones.push({ socketId: reg.id, tipo: 'maxX', valor: pos.x, limite: lim.maxX });
        }
        if (typeof lim.radioMinimoXZ === 'number') {
          const dist = Math.hypot(pos.x, pos.z);
          if (dist < lim.radioMinimoXZ - 1e-4) {
            violaciones.push({ socketId: reg.id, tipo: 'radioMinimoXZ', valor: dist, limite: lim.radioMinimoXZ });
          }
        }
      }
    }

    return {
      sinClipping: violaciones.length === 0,
      verificados: lista.length,
      violaciones
    };
  }

  sincronizar() {
    for (const reg of this._sockets.values()) {
      this._corregirPivote(reg);
    }
  }

  destruir() {
    for (const id of Array.from(this._sockets.keys())) {
      this.desacoplarObjeto(id);
    }
    this._sockets.clear();
  }
}

export class SkeletonRigController {
  constructor(opciones = {}) {
    this.raiz = opciones.raiz || new THREE.Group();
    this.modo = opciones.modo || 'conduccion';
    this.estadoActual = opciones.estadoInicial || (this.modo === 'conduccion' ? ESTADOS_ANIMACION_RIG.CONDUCIENDO : ESTADOS_ANIMACION_RIG.IDLE);
    this.skinnedMeshes = [];
    this.esqueletos = [];
    this.huesosPorNombre = new Map();
    this.posesBase = new Map();
    this.animaciones = Array.isArray(opciones.animaciones) ? opciones.animaciones.slice() : [];
    this.mixer = null;
    this.accionActiva = null;
    this.clipActivoNombre = null;
    this.tiempoFase = 0;
    this.sockets = opciones.sockets || null;

    this._indexarJerarquia(this.raiz, opciones.huesos, opciones.skinnedMeshes, opciones.esqueletos);

    if (this.animaciones.length > 0 && typeof THREE.AnimationMixer === 'function') {
      this.mixer = new THREE.AnimationMixer(this.raiz);
    }
  }

  _indexarJerarquia(raiz, huesosExplicitos, skinnedExplicitos, esqueletosExplicitos) {
    const esqueletosSet = new Set(Array.isArray(esqueletosExplicitos) ? esqueletosExplicitos : []);
    const registrarHueso = (hueso) => {
      if (!hueso) {
        return;
      }
      const nombre = hueso.name || `Hueso_${this.huesosPorNombre.size}`;
      this.huesosPorNombre.set(nombre, hueso);
      const clave = normalizarClaveHueso(nombre);
      if (clave && !this.huesosPorNombre.has(clave)) {
        this.huesosPorNombre.set(clave, hueso);
      }
      const canonico = ALIAS_HUESOS[clave];
      if (canonico && !this.huesosPorNombre.has(canonico)) {
        this.huesosPorNombre.set(canonico, hueso);
      }
      if (!this.posesBase.has(hueso)) {
        this.posesBase.set(hueso, {
          pos: {
            x: numeroFinito(hueso.position && hueso.position.x, 0),
            y: numeroFinito(hueso.position && hueso.position.y, 0),
            z: numeroFinito(hueso.position && hueso.position.z, 0)
          },
          rot: {
            x: numeroFinito(hueso.rotation && hueso.rotation.x, 0),
            y: numeroFinito(hueso.rotation && hueso.rotation.y, 0),
            z: numeroFinito(hueso.rotation && hueso.rotation.z, 0)
          }
        });
      }
    };

    if (Array.isArray(huesosExplicitos)) {
      for (const h of huesosExplicitos) {
        registrarHueso(h);
      }
    }
    if (Array.isArray(skinnedExplicitos)) {
      for (const sm of skinnedExplicitos) {
        if (sm && !this.skinnedMeshes.includes(sm)) {
          this.skinnedMeshes.push(sm);
          if (sm.skeleton) {
            esqueletosSet.add(sm.skeleton);
          }
        }
      }
    }

    if (raiz && typeof raiz.traverse === 'function') {
      raiz.traverse(nodo => {
        if (!nodo) {
          return;
        }
        if (nodo.isBone) {
          registrarHueso(nodo);
        }
        if (nodo.isSkinnedMesh) {
          if (!this.skinnedMeshes.includes(nodo)) {
            this.skinnedMeshes.push(nodo);
          }
          if (nodo.skeleton) {
            esqueletosSet.add(nodo.skeleton);
            if (Array.isArray(nodo.skeleton.bones)) {
              for (const b of nodo.skeleton.bones) {
                registrarHueso(b);
              }
            }
          }
        }
      });
    }

    this.esqueletos = Array.from(esqueletosSet);
  }

  obtenerHueso(nombre) {
    if (!nombre) {
      return null;
    }
    if (this.huesosPorNombre.has(nombre)) {
      return this.huesosPorNombre.get(nombre);
    }
    const clave = normalizarClaveHueso(nombre);
    if (this.huesosPorNombre.has(clave)) {
      return this.huesosPorNombre.get(clave);
    }
    const canonico = ALIAS_HUESOS[clave];
    if (canonico && this.huesosPorNombre.has(canonico)) {
      return this.huesosPorNombre.get(canonico);
    }
    return null;
  }

  listarHuesos() {
    const vistos = new Set();
    const nombres = [];
    for (const hueso of this.huesosPorNombre.values()) {
      if (hueso && !vistos.has(hueso)) {
        vistos.add(hueso);
        nombres.push(hueso.name);
      }
    }
    return nombres;
  }

  reproducirClip(nombreOIndice, opciones = {}) {
    if (!this.mixer || this.animaciones.length === 0) {
      return false;
    }
    let clip = null;
    if (typeof nombreOIndice === 'number') {
      clip = this.animaciones[nombreOIndice] || null;
    } else if (typeof nombreOIndice === 'string') {
      const buscado = nombreOIndice.toLowerCase();
      clip = this.animaciones.find(c => c && typeof c.name === 'string' && c.name.toLowerCase() === buscado) || null;
    }
    if (!clip) {
      return false;
    }
    const accion = this.mixer.clipAction(clip);
    if (!accion) {
      return false;
    }
    if (this.accionActiva && this.accionActiva !== accion && typeof this.accionActiva.fadeOut === 'function') {
      this.accionActiva.fadeOut(numeroFinito(opciones.fadeSeconds, 0.2));
    }
    if (typeof accion.reset === 'function') {
      accion.reset();
    }
    if (typeof accion.setEffectiveTimeScale === 'function' && typeof opciones.velocidad === 'number') {
      accion.setEffectiveTimeScale(opciones.velocidad);
    }
    if (typeof accion.play === 'function') {
      accion.play();
    }
    this.accionActiva = accion;
    this.clipActivoNombre = clip.name || String(nombreOIndice);
    return true;
  }

  reproducirClipPorEstado(estado, opciones = {}) {
    if (!this.mixer || this.animaciones.length === 0) {
      return false;
    }
    const candidatos = [];
    if (estado === ESTADOS_ANIMACION_RIG.IDLE || estado === ESTADOS_ANIMACION_RIG.COLOCANDO_SOMBRERO) {
      candidatos.push('Idle', 'idle');
    } else if (
      estado === ESTADOS_ANIMACION_RIG.CAMINANDO ||
      estado === ESTADOS_ANIMACION_RIG.BAILANDO ||
      estado === 'baile' ||
      estado === ESTADOS_ANIMACION_RIG.SALTANDO ||
      estado === 'saltando-acera'
    ) {
      candidatos.push('Walk', 'walk', 'Idle', 'idle');
    } else if (estado === ESTADOS_ANIMACION_RIG.CONDUCIENDO) {
      candidatos.push('Drive', 'Conducir', 'Idle', 'idle');
    } else if (typeof estado === 'string') {
      candidatos.push(estado);
    }
    for (const nombre of candidatos) {
      if (this.clipActivoNombre && this.clipActivoNombre.toLowerCase() === nombre.toLowerCase() && this.accionActiva) {
        return true;
      }
      if (this.reproducirClip(nombre, opciones)) {
        return true;
      }
    }
    return false;
  }

  actualizarMixer(dt = 0) {
    const paso = limitar(numeroFinito(dt, 0), 0, 0.1);
    if (this.mixer && paso > 0) {
      this.mixer.update(paso);
    }
    this._actualizarEsqueletos();
    return this.obtenerResumen();
  }

  establecerPose(estado, telemetria = {}) {
    this.estadoActual = estado || ESTADOS_ANIMACION_RIG.IDLE;
    if (this.estadoActual === ESTADOS_ANIMACION_RIG.CONDUCIENDO) {
      this.actualizarConduccion(0, telemetria);
    } else {
      this.actualizarPeaton(0, { ...telemetria, modo: this.estadoActual });
    }
    return this.estadoActual;
  }

  _actualizarEsqueletos() {
    for (const sk of this.esqueletos) {
      if (sk && typeof sk.update === 'function') {
        sk.update();
      }
    }
    if (this.sockets && typeof this.sockets.sincronizar === 'function') {
      this.sockets.sincronizar();
    }
  }

  actualizarConduccion(dt = 0, telemetria = {}) {
    const paso = limitar(numeroFinito(dt, 0), 0, 0.1);
    this.tiempoFase += paso * (4 + Math.abs(numeroFinito(telemetria.velocidad, 0)) * 0.25);
    this.estadoActual = ESTADOS_ANIMACION_RIG.CONDUCIENDO;

    if (this.mixer && paso > 0) {
      this.mixer.update(paso);
    }

    const angDir = limitar(numeroFinito(telemetria.anguloDireccion, 0), -0.7, 0.7);
    const pitch = limitar(numeroFinito(telemetria.pitchSuspension, 0), -0.35, 0.35);
    const roll = limitar(numeroFinito(telemetria.rollSuspension, 0), -0.35, 0.35);
    const heaveVel = numeroFinito(telemetria.heaveVel, 0);
    const frenando = Boolean(telemetria.frenando);
    const bocina = Boolean(telemetria.bocinaActiva);

    const torso = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.TORSO);
    const cuello = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.CUELLO);
    const cabeza = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.CABEZA);
    const hombroIzq = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_IZQ);
    const hombroDer = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_DER);
    const brazoIzq = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.BRAZO_IZQ);
    const brazoDer = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.BRAZO_DER);
    const piernaDer = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER);

    if (torso) {
      const baseTorso = this.posesBase.get(torso);
      torso.rotation.z = limitar(roll * 0.85, -0.22, 0.22);
      torso.rotation.x = limitar(-pitch * 0.65 + (frenando ? 0.08 : 0), -0.18, 0.22);
      if (baseTorso) {
        torso.position.y = baseTorso.pos.y + limitar(-heaveVel * 0.008, -0.02, 0.03);
      }
    }

    if (cuello) {
      cuello.rotation.y = limitar(angDir * 0.42, -0.32, 0.32);
    }

    if (cabeza) {
      cabeza.rotation.z = limitar(roll * 1.45, -0.3, 0.3);
      cabeza.rotation.x = limitar(-pitch * 1.15 + (bocina ? -0.12 : 0), -0.24, 0.24);
      cabeza.rotation.y = limitar(angDir * 0.38, -0.3, 0.3);
    }

    if (hombroIzq) {
      hombroIzq.rotation.x = -0.92 + limitar(angDir * 0.35, -0.24, 0.24);
      hombroIzq.rotation.z = 0.14 + limitar(angDir * 0.18, -0.14, 0.14);
    }
    if (hombroDer) {
      hombroDer.rotation.x = -0.92 - limitar(angDir * 0.35, -0.24, 0.24) + (bocina ? -0.22 : 0);
      hombroDer.rotation.z = -0.14 + limitar(angDir * 0.18, -0.14, 0.14);
    }
    if (brazoIzq) {
      brazoIzq.rotation.x = -0.34 + limitar(angDir * 0.2, -0.16, 0.16);
    }
    if (brazoDer) {
      brazoDer.rotation.x = -0.34 - limitar(angDir * 0.2, -0.16, 0.16);
    }
    if (piernaDer) {
      piernaDer.rotation.x = -1.2 + (frenando ? 0.18 : 0);
    }

    this._actualizarEsqueletos();
    return this.obtenerResumen();
  }

  actualizarPeaton(dt = 0, telemetria = {}) {
    const paso = limitar(numeroFinito(dt, 0), 0, 0.1);
    const velocidad = numeroFinito(telemetria.velocidad, 2.0);
    const modo = telemetria.modo || this.estadoActual || ESTADOS_ANIMACION_RIG.CAMINANDO;
    const faseExterna = typeof telemetria.fase === 'number' ? telemetria.fase : 0;
    this.tiempoFase += paso * Math.max(1.5, velocidad * 2.6);
    this.estadoActual = modo;

    if (this.mixer && this.animaciones.length > 0) {
      this.reproducirClipPorEstado(modo);
      if (paso > 0) {
        this.mixer.update(paso);
      }
      if (this.accionActiva && modo !== ESTADOS_ANIMACION_RIG.COLOCANDO_SOMBRERO) {
        this._actualizarEsqueletos();
        return this.obtenerResumen();
      }
    }

    const t = this.tiempoFase + faseExterna;
    const torso = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.TORSO);
    const cabeza = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.CABEZA);
    const hombroIzq = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_IZQ);
    const hombroDer = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_DER);
    const piernaIzq = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.PIERNA_IZQ);
    const piernaDer = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER);

    if (modo === ESTADOS_ANIMACION_RIG.COLOCANDO_SOMBRERO) {
      const u = limitar(numeroFinito(telemetria.progresoSombrero, 0), 0, 1);
      if (hombroDer) {
        hombroDer.rotation.x = -0.45 - u * 1.45;
        hombroDer.rotation.z = -0.22 - Math.sin(u * Math.PI) * 0.35;
      }
      if (hombroIzq) {
        hombroIzq.rotation.x = -0.12;
        hombroIzq.rotation.z = 0.14;
      }
      if (cabeza) {
        cabeza.rotation.x = -0.08 * Math.sin(u * Math.PI);
      }
      if (piernaIzq) piernaIzq.rotation.x = 0;
      if (piernaDer) piernaDer.rotation.x = 0;
    } else if (modo === ESTADOS_ANIMACION_RIG.SALTANDO || modo === 'saltando-acera') {
      if (hombroIzq) {
        hombroIzq.rotation.z = 2.35;
        hombroIzq.rotation.x = -0.25;
      }
      if (hombroDer) {
        hombroDer.rotation.z = -2.35;
        hombroDer.rotation.x = -0.25;
      }
      if (piernaIzq) piernaIzq.rotation.x = -0.45;
      if (piernaDer) piernaDer.rotation.x = 0.35;
      if (torso) torso.rotation.x = 0.12;
    } else if (modo === ESTADOS_ANIMACION_RIG.BAILANDO || modo === 'baile') {
      const ritmo = Math.sin(t * 2.4);
      if (hombroIzq) {
        hombroIzq.rotation.z = 0.85 + ritmo * 0.55;
        hombroIzq.rotation.x = -0.4 + Math.cos(t * 2.4) * 0.25;
      }
      if (hombroDer) {
        hombroDer.rotation.z = -0.85 + ritmo * 0.55;
        hombroDer.rotation.x = -0.4 - Math.cos(t * 2.4) * 0.25;
      }
      if (torso) {
        torso.rotation.z = ritmo * 0.14;
        torso.rotation.y = Math.cos(t * 1.2) * 0.18;
      }
      if (piernaIzq) piernaIzq.rotation.x = ritmo * 0.42;
      if (piernaDer) piernaDer.rotation.x = -ritmo * 0.42;
    } else if (modo === ESTADOS_ANIMACION_RIG.IDLE) {
      const resp = Math.sin(t * 0.7) * 0.03;
      if (torso) {
        torso.rotation.x = resp;
        torso.rotation.z = 0;
      }
      if (hombroIzq) {
        hombroIzq.rotation.x = 0;
        hombroIzq.rotation.z = 0.12;
      }
      if (hombroDer) {
        hombroDer.rotation.x = 0;
        hombroDer.rotation.z = -0.12;
      }
      if (piernaIzq) piernaIzq.rotation.x = 0;
      if (piernaDer) piernaDer.rotation.x = 0;
    } else {
      const pasoSin = Math.sin(t * 1.9);
      if (piernaIzq) piernaIzq.rotation.x = pasoSin * 0.52;
      if (piernaDer) piernaDer.rotation.x = -pasoSin * 0.52;
      if (hombroIzq) {
        hombroIzq.rotation.x = -pasoSin * 0.46;
        hombroIzq.rotation.z = 0.14;
      }
      if (hombroDer) {
        hombroDer.rotation.x = pasoSin * 0.46;
        hombroDer.rotation.z = -0.14;
      }
      if (torso) {
        torso.rotation.z = pasoSin * 0.06;
        torso.rotation.x = 0.04;
      }
      if (cabeza) {
        cabeza.rotation.y = pasoSin * 0.08;
      }
    }

    this._actualizarEsqueletos();
    return this.obtenerResumen();
  }

  actualizar(dt = 0, telemetria = {}) {
    if (this.modo === 'conduccion') {
      return this.actualizarConduccion(dt, telemetria);
    }
    return this.actualizarPeaton(dt, telemetria);
  }

  obtenerResumen() {
    const cabeza = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.CABEZA);
    const hombroIzq = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_IZQ);
    const hombroDer = this.obtenerHueso(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_DER);
    return {
      modo: this.modo,
      estadoActual: this.estadoActual,
      cantidadHuesos: this.listarHuesos().length,
      cantidadSkinnedMeshes: this.skinnedMeshes.length,
      cantidadEsqueletos: this.esqueletos.length,
      clipActivo: this.clipActivoNombre,
      rotacionCabeza: cabeza ? { x: cabeza.rotation.x, y: cabeza.rotation.y, z: cabeza.rotation.z } : null,
      rotacionBrazos: {
        izq: hombroIzq ? { x: hombroIzq.rotation.x, z: hombroIzq.rotation.z } : null,
        der: hombroDer ? { x: hombroDer.rotation.x, z: hombroDer.rotation.z } : null
      }
    };
  }

  destruir() {
    if (this.mixer && typeof this.mixer.stopAllAction === 'function') {
      this.mixer.stopAllAction();
    }
    for (const sk of this.esqueletos) {
      if (sk && typeof sk.dispose === 'function') {
        sk.dispose();
      }
    }
    this.esqueletos.length = 0;
    this.skinnedMeshes.length = 0;
    this.huesosPorNombre.clear();
    this.posesBase.clear();
  }
}

export function crearRigRepartidorProcedural(opciones = {}) {
  const modo = opciones.modo === 'peaton' ? 'peaton' : 'conduccion';
  const registrar = typeof opciones.registrar === 'function' ? opciones.registrar : r => r;
  const raiz = new THREE.Group();
  raiz.name = opciones.nombre || `rig_repartidor_${modo}`;

  const matChaleco = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({ color: opciones.colorChaleco ?? 0x0ea5e9 })
  );
  const matPantalon = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({ color: opciones.colorPantalon ?? 0x1e293b })
  );
  const matPiel = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({ color: opciones.colorPiel ?? 0xffd2ad })
  );
  const matOjo = registrar(
    GoldSrcMaterialFactory.crearMaterialDifuso({ color: opciones.colorOjo ?? 0x1e293b })
  );

  const esPeaton = modo === 'peaton';
  const huesoRaiz = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.RAIZ);
  const huesoPelvis = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.PELVIS);
  const huesoTorso = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.TORSO);
  const huesoCuello = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.CUELLO);
  const huesoCabeza = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.CABEZA);
  const huesoHombroIzq = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_IZQ);
  const huesoBrazoIzq = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.BRAZO_IZQ);
  const huesoManoIzq = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.MANO_IZQ);
  const huesoHombroDer = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.HOMBRO_DER);
  const huesoBrazoDer = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.BRAZO_DER);
  const huesoManoDer = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.MANO_DER);
  const huesoPiernaIzq = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.PIERNA_IZQ);
  const huesoPiernaDer = crearHuesoSeguro(NOMBRES_HUESOS_REPARTIDOR.PIERNA_DER);

  if (esPeaton) {
    huesoPelvis.position.set(0, 0.72, 0);
    huesoTorso.position.set(0, 0.28, 0);
    huesoCuello.position.set(0, 0.44, 0);
    huesoCabeza.position.set(0, 0.14, 0);
    huesoHombroIzq.position.set(-0.34, 0.24, 0);
    huesoBrazoIzq.position.set(0, -0.22, 0);
    huesoManoIzq.position.set(0, -0.22, 0);
    huesoHombroDer.position.set(0.34, 0.24, 0);
    huesoBrazoDer.position.set(0, -0.22, 0);
    huesoManoDer.position.set(0, -0.22, 0);
    huesoPiernaIzq.position.set(-0.12, 0, 0);
    huesoPiernaDer.position.set(0.12, 0, 0);
  } else {
    huesoPelvis.position.set(0, 0.06, 0);
    huesoTorso.position.set(0, 0.18, 0);
    huesoCuello.position.set(0, 0.2, 0);
    huesoCabeza.position.set(0, 0.08, 0);
    huesoHombroIzq.position.set(-0.21, 0.14, -0.02);
    huesoBrazoIzq.position.set(0, -0.15, 0);
    huesoManoIzq.position.set(0, -0.15, 0);
    huesoHombroDer.position.set(0.21, 0.14, -0.02);
    huesoBrazoDer.position.set(0, -0.15, 0);
    huesoManoDer.position.set(0, -0.15, 0);
    huesoPiernaIzq.position.set(-0.1, -0.02, -0.04);
    huesoPiernaDer.position.set(0.1, -0.02, -0.04);
  }

  huesoRaiz.add(huesoPelvis);
  huesoPelvis.add(huesoTorso);
  huesoTorso.add(huesoCuello);
  huesoCuello.add(huesoCabeza);
  huesoTorso.add(huesoHombroIzq);
  huesoHombroIzq.add(huesoBrazoIzq);
  huesoBrazoIzq.add(huesoManoIzq);
  huesoTorso.add(huesoHombroDer);
  huesoHombroDer.add(huesoBrazoDer);
  huesoBrazoDer.add(huesoManoDer);
  huesoPelvis.add(huesoPiernaIzq);
  huesoPelvis.add(huesoPiernaDer);

  const huesos = [
    huesoRaiz,
    huesoPelvis,
    huesoTorso,
    huesoCuello,
    huesoCabeza,
    huesoHombroIzq,
    huesoBrazoIzq,
    huesoManoIzq,
    huesoHombroDer,
    huesoBrazoDer,
    huesoManoDer,
    huesoPiernaIzq,
    huesoPiernaDer
  ];

  const geoTorsoSkinned = registrar(
    esPeaton
      ? new THREE.CylinderGeometry(0.16, 0.4, 0.84, 8, 4)
      : new THREE.CylinderGeometry(0.16, 0.19, 0.44, 8, 4)
  );
  if (typeof geoTorsoSkinned.translate === 'function') {
    geoTorsoSkinned.translate(0, esPeaton ? 1.0 : 0.24, 0);
  }
  asignarSkinWeightsAGeometria(
    geoTorsoSkinned,
    esPeaton ? 0.58 : 0.02,
    esPeaton ? 1.42 : 0.46,
    1,
    2,
    4
  );

  let mallaTorso;
  let esqueleto = null;
  if (typeof THREE.SkinnedMesh === 'function' && typeof THREE.Skeleton === 'function') {
    mallaTorso = new THREE.SkinnedMesh(geoTorsoSkinned, matChaleco);
    mallaTorso.name = 'torso_skinned_repartidor';
    mallaTorso.castShadow = true;
    mallaTorso.receiveShadow = true;
    mallaTorso.frustumCulled = false;
    mallaTorso.add(huesoRaiz);
    actualizarMatrizNodo(mallaTorso);
    esqueleto = new THREE.Skeleton(huesos);
    mallaTorso.bind(esqueleto);
    raiz.add(mallaTorso);
  } else {
    mallaTorso = new THREE.Mesh(geoTorsoSkinned, matChaleco);
    mallaTorso.name = 'torso_procedural_repartidor';
    mallaTorso.position.set(0, esPeaton ? 1.0 : 0.24, 0);
    raiz.add(mallaTorso);
    raiz.add(huesoRaiz);
  }

  const incluirCabeza = opciones.incluirCabeza !== false;
  let cabezaMesh = null;
  if (incluirCabeza) {
    const radioCabeza = esPeaton ? 0.24 : 0.18;
    cabezaMesh = new THREE.Mesh(registrar(new THREE.SphereGeometry(radioCabeza, 10, 8)), matPiel);
    cabezaMesh.name = 'cabeza_repartidor';
    cabezaMesh.castShadow = true;
    huesoCabeza.add(cabezaMesh);

    if (!esPeaton) {
      const geoOjo = registrar(new THREE.SphereGeometry(0.026, 8, 8));
      for (const ox of [-0.06, 0.06]) {
        const ojo = new THREE.Mesh(geoOjo, matOjo);
        ojo.position.set(ox, 0.03, -0.16);
        huesoCabeza.add(ojo);
      }
    }
  }

  const geoBrazoSup = registrar(
    esPeaton ? new THREE.BoxGeometry(0.13, 0.26, 0.13) : new THREE.BoxGeometry(0.095, 0.19, 0.095)
  );
  const geoAntebrazo = registrar(
    esPeaton ? new THREE.BoxGeometry(0.11, 0.22, 0.11) : new THREE.BoxGeometry(0.08, 0.17, 0.08)
  );
  const geoMano = registrar(new THREE.SphereGeometry(esPeaton ? 0.065 : 0.052, 8, 6));

  for (const par of [
    { hombro: huesoHombroIzq, brazo: huesoBrazoIzq, mano: huesoManoIzq },
    { hombro: huesoHombroDer, brazo: huesoBrazoDer, mano: huesoManoDer }
  ]) {
    const mSup = new THREE.Mesh(geoBrazoSup, matChaleco);
    mSup.position.set(0, esPeaton ? -0.11 : -0.08, 0);
    mSup.castShadow = true;
    par.hombro.add(mSup);

    const mAnt = new THREE.Mesh(geoAntebrazo, matPiel);
    mAnt.position.set(0, esPeaton ? -0.1 : -0.07, 0);
    mAnt.castShadow = true;
    par.brazo.add(mAnt);

    const mMano = new THREE.Mesh(geoMano, matPiel);
    par.mano.add(mMano);
  }

  if (esPeaton) {
    const geoPierna = registrar(new THREE.CylinderGeometry(0.095, 0.085, 0.72, 8));
    for (const pierna of [huesoPiernaIzq, huesoPiernaDer]) {
      const mPierna = new THREE.Mesh(geoPierna, matPantalon);
      mPierna.position.set(0, -0.36, 0);
      mPierna.castShadow = true;
      pierna.add(mPierna);
    }
  }

  const sockets = new PivotSocketRegistry({ aplicarGoldSrc: true });
  const controlador = new SkeletonRigController({
    raiz,
    modo,
    huesos,
    skinnedMeshes: mallaTorso && mallaTorso.isSkinnedMesh ? [mallaTorso] : [],
    esqueletos: esqueleto ? [esqueleto] : [],
    sockets
  });

  const offsetsPersonalizados = esPeaton
    ? {
        sombrero: { x: 0, y: 0.2, z: 0 },
        accesorio_espalda: { x: 0, y: 0.08, z: 0.28 },
        accesorio_pecho: { x: 0, y: 0.08, z: -0.26 }
      }
    : {
        sombrero: { x: 0, y: 0.12, z: 0 }
      };

  const limitesPersonalizados = esPeaton
    ? {
        sombrero: { minY: 0.16, maxY: 0.34, minX: -0.06, maxX: 0.06, minZ: -0.06, maxZ: 0.06 }
      }
    : undefined;

  sockets.registrarSocketsRepartidor(controlador, {
    offsets: offsetsPersonalizados,
    limites: limitesPersonalizados
  });

  controlador.actualizar(0, {});

  return {
    raiz,
    controlador,
    sockets,
    huesos,
    esqueleto,
    skinnedMesh: mallaTorso && mallaTorso.isSkinnedMesh ? mallaTorso : null,
    huesoCabeza,
    cabezaMesh,
    destruir() {
      sockets.destruir();
      controlador.destruir();
    }
  };
}
