import * as THREE from 'three';
import { GoldSrcMaterialFactory } from './goldsrc.js';
import { RUTAS_ASSETS_UI, catalogoAssets } from './catalogo_assets.js';
import {
  crearOBB,
  crearCajaAABB,
  normalizarOBB,
  intersectanOBB,
  detallarInterseccionOBB,
  ESCALA_HITBOX_OBB
} from './colisiones.js';

export const NODOS_OBSTACULOS_PACK_MODULAR = Object.freeze({
  BARRIL: 'barril_explosivo',
  CAJA: 'caja_carga',
  ROCA: 'roca_andina'
});

export const MODULOS_GLB_LOTE_4_MAPA = Object.freeze({
  PUENTE: 'puenteModulo',
  TUNEL: 'tunelMinaModulo',
  FAROL: 'farolAndino',
  PUESTO: 'puestoEntrega',
  ARCO: 'arcoAguayo',
  VAGONETA: 'vagonetaMina',
  ARBOL_PACK: 'arbolAndinoPack'
});

export const MAPA_TEXTURAS_GOLDSRC_MODULAR = Object.freeze({
  asfalto: 'asfalto',
  trocha: 'trocha',
  puente: 'maderaTolva',
  tunel: 'piedraInca',
  tunelMinero: 'rocaMinaCristal',
  mantenimiento: 'rampaPeligro',
  estacion: 'aguayo',
  metal: 'metalVehiculo',
  techo: 'calamina',
  caja: 'cajaFragil',
  rieles: 'rielesTren'
});

export const TIPOS_MODULO_MAPA = Object.freeze({
  TRAMO: 'tramo',
  PUENTE: 'puente',
  TUNEL: 'tunel',
  ZONA_MANTENIMIENTO: 'zona_mantenimiento',
  ESTACION: 'estacion'
});

const TIPOS_VALIDOS_SET = new Set(Object.values(TIPOS_MODULO_MAPA));

export const MAPAS_MODULARES_CATALOGO = Object.freeze({
  paso_andino: Object.freeze({
    id: 'paso_andino',
    nombre: 'Paso Andino de la Cordillera',
    tema: 'andino',
    ruta: './assets/maps/paso_andino.json'
  }),
  sector_minero: Object.freeze({
    id: 'sector_minero',
    nombre: 'Sector Minero Socavón Sur',
    tema: 'minero',
    ruta: './assets/maps/sector_minero.json'
  })
});

const BIOMAS_MINEROS = new Set([
  'mina-de-potosi',
  'mina_de_potosi',
  'ruta-del-tren',
  'cantera-industrial',
  'cumbre-volcanica',
  'sector_minero'
]);

const PALETA_DEFECTO = Object.freeze({
  asfalto: '#3f4652',
  borde: '#c2a878',
  muro: '#7c6552',
  roca: '#665243',
  madera: '#8c5a32',
  metal: '#5b6978',
  techo: '#9a3412',
  acento: '#f59e0b',
  estacion: '#b07d4f',
  luzEmisiva: '#fde047',
  baliza: '#fb923c'
});

function cederCicloAsincrono() {
  return new Promise(resolve => {
    setTimeout(resolve, 0);
  });
}

function numeroSeguro(valor, defecto = 0) {
  return typeof valor === 'number' && Number.isFinite(valor) ? valor : defecto;
}

function vector3DesdeArreglo(arr, defecto = [0, 0, 0]) {
  if (!Array.isArray(arr)) {
    return { x: defecto[0], y: defecto[1], z: defecto[2] };
  }
  return {
    x: numeroSeguro(arr[0], defecto[0]),
    y: numeroSeguro(arr[1], defecto[1]),
    z: numeroSeguro(arr[2], defecto[2])
  };
}

function crearCanvasSeguro(ancho, alto) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  return canvas;
}

function crearTexturaGoldSrcProcedural(tipo, paleta) {
  const canvas = crearCanvasSeguro(64, 64);
  if (!canvas) {
    return null;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  if (tipo === 'asfalto') {
    ctx.fillStyle = paleta.asfalto;
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 4) {
      for (let x = 0; x < 64; x += 4) {
        if ((x * 7 + y * 13) % 5 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(x, y, 2, 2);
        } else if ((x * 3 + y * 11) % 7 === 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.16)';
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
    ctx.fillStyle = paleta.borde;
    ctx.fillRect(0, 0, 4, 64);
    ctx.fillRect(60, 0, 4, 64);
    ctx.fillStyle = paleta.acento;
    ctx.fillRect(30, 8, 4, 20);
    ctx.fillRect(30, 38, 4, 20);
  } else if (tipo === 'puente') {
    ctx.fillStyle = paleta.madera;
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(0, y, 64, 6);
      ctx.fillStyle = 'rgba(20,12,8,0.45)';
      ctx.fillRect(0, y + 6, 64, 2);
    }
    ctx.fillStyle = paleta.metal;
    ctx.fillRect(2, 0, 4, 64);
    ctx.fillRect(58, 0, 4, 64);
  } else if (tipo === 'tunel') {
    ctx.fillStyle = paleta.roca;
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 16) {
      const desp = (y / 16) % 2 === 0 ? 0 : 8;
      for (let x = -8; x < 64; x += 16) {
        ctx.fillStyle = (x + y) % 32 === 0 ? paleta.muro : paleta.roca;
        ctx.fillRect(x + desp + 1, y + 1, 14, 14);
      }
    }
  } else if (tipo === 'mantenimiento') {
    ctx.fillStyle = '#262b33';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = paleta.acento;
    for (let i = -64; i < 128; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 8, 0);
      ctx.lineTo(i + 40, 64);
      ctx.lineTo(i + 32, 64);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(8, 8, 48, 48);
    ctx.strokeStyle = paleta.acento;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 44, 44);
  } else if (tipo === 'estacion') {
    ctx.fillStyle = paleta.estacion;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = paleta.acento;
    ctx.fillRect(0, 26, 64, 6);
    ctx.fillStyle = '#d90429';
    ctx.fillRect(0, 32, 64, 4);
    ctx.fillStyle = '#f8fafc';
    for (let x = 4; x < 64; x += 12) {
      ctx.fillRect(x, 28, 4, 2);
    }
  } else {
    ctx.fillStyle = paleta.metal;
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 60, 60);
    ctx.strokeRect(16, 16, 32, 32);
  }

  const textura = new THREE.CanvasTexture(canvas);
  textura.repeat.set(2, 2);
  GoldSrcMaterialFactory.GoldSrcTexturePolicy(textura, { esColor: true, repetir: true });
  return textura;
}

export function resolverMapaModularParaBioma(biomaId) {
  if (typeof biomaId === 'string') {
    const limpio = biomaId.trim().toLowerCase();
    if (limpio === 'paso_andino' || limpio === 'sector_minero') {
      return limpio;
    }
    if (BIOMAS_MINEROS.has(limpio)) {
      return 'sector_minero';
    }
  }
  return 'paso_andino';
}

export function validarEsquemaMapaModular(datos) {
  const errores = [];
  if (!datos || typeof datos !== 'object') {
    return { valido: false, errores: ['Definicion de mapa modular invalida o vacia.'] };
  }
  if (!datos.id || typeof datos.id !== 'string') {
    errores.push('Falta propiedad id de tipo string.');
  }
  if (!datos.nombre || typeof datos.nombre !== 'string') {
    errores.push('Falta propiedad nombre de tipo string.');
  }
  if (!Array.isArray(datos.nodos) || datos.nodos.length === 0) {
    errores.push('El mapa modular debe declarar al menos un nodo en nodos[].');
  } else {
    const idsVistos = new Set();
    for (let i = 0; i < datos.nodos.length; i += 1) {
      const nodo = datos.nodos[i];
      if (!nodo || typeof nodo !== 'object') {
        errores.push(`Nodo en indice ${i} no es un objeto valido.`);
        continue;
      }
      if (!nodo.id || typeof nodo.id !== 'string') {
        errores.push(`Nodo en indice ${i} carece de id.`);
      } else if (idsVistos.has(nodo.id)) {
        errores.push(`Id de nodo duplicado: ${nodo.id}`);
      } else {
        idsVistos.add(nodo.id);
      }
      if (!TIPOS_VALIDOS_SET.has(nodo.tipo)) {
        errores.push(`Tipo de nodo no soportado en ${nodo.id || i}: ${nodo.tipo}`);
      }
      if (!Array.isArray(nodo.posicion) || nodo.posicion.length < 3) {
        errores.push(`Nodo ${nodo.id || i} requiere posicion [x, y, z].`);
      }
    }
  }
  if (datos.triggers !== undefined && !Array.isArray(datos.triggers)) {
    errores.push('La propiedad triggers debe ser un arreglo cuando esta presente.');
  }
  return { valido: errores.length === 0, errores };
}

export function transformarColisionNodoAOBB(nodo, colSpec = {}, indice = 0) {
  const posNodo = vector3DesdeArreglo(nodo.posicion, [0, 0, 0]);
  const rotNodo = vector3DesdeArreglo(nodo.rotacion, [0, 0, 0]);
  const yawNodo = rotNodo.y;
  const cosY = Math.cos(yawNodo);
  const sinY = Math.sin(yawNodo);

  const offset = vector3DesdeArreglo(colSpec.offset, [0, 0, 0]);
  const dims = Array.isArray(colSpec.dimensiones)
    ? {
        x: Math.max(0.2, numeroSeguro(colSpec.dimensiones[0], 1)),
        y: Math.max(0.2, numeroSeguro(colSpec.dimensiones[1], 1.5)),
        z: Math.max(0.2, numeroSeguro(colSpec.dimensiones[2], 1))
      }
    : {
        x: Math.max(0.2, numeroSeguro(colSpec.ancho, 1)),
        y: Math.max(0.2, numeroSeguro(colSpec.alto, 1.5)),
        z: Math.max(0.2, numeroSeguro(colSpec.largo, 1))
      };

  const mundoX = posNodo.x + offset.x * cosY + offset.z * sinY;
  const mundoY = posNodo.y + offset.y;
  const mundoZ = posNodo.z - offset.x * sinY + offset.z * cosY;
  const rotacionFinalY = yawNodo + numeroSeguro(colSpec.rotacionY, 0);
  const escala = numeroSeguro(colSpec.escala, ESCALA_HITBOX_OBB);

  const obbCrudo = crearOBB(mundoX, mundoY, mundoZ, dims.x, dims.y, dims.z, rotacionFinalY, escala);
  const obb = normalizarOBB(obbCrudo, 0, escala);

  const absCos = Math.abs(Math.cos(rotacionFinalY));
  const absSin = Math.abs(Math.sin(rotacionFinalY));
  const aabbAncho = dims.x * absCos + dims.z * absSin;
  const aabbLargo = dims.x * absSin + dims.z * absCos;
  const caja = crearCajaAABB(mundoX, mundoZ, aabbAncho, aabbLargo, dims.y, mundoY);

  return {
    id: colSpec.id || `${nodo.id}_obb_${indice}`,
    nodoId: nodo.id,
    tipoNodo: nodo.tipo,
    tipo: colSpec.etiqueta || `modular_${nodo.tipo}`,
    categoria: 'estructura_modular',
    x: mundoX,
    y: mundoY,
    z: mundoZ,
    posicion: { x: mundoX, y: mundoY, z: mundoZ },
    centro: obb.centro,
    halfExtents: obb.halfExtents,
    rotacionY: rotacionFinalY,
    escala: obb.escala,
    escalaAplicada: true,
    ejeX: obb.ejeX,
    ejeZ: obb.ejeZ,
    cosY: obb.cosY,
    sinY: obb.sinY,
    radioXZ: obb.radioXZ,
    caja,
    obb
  };
}

export async function construirColisionesOBBAsincronas(definicion, opciones = {}) {
  const alProgreso = typeof opciones.alProgreso === 'function' ? opciones.alProgreso : null;
  const nodos = Array.isArray(definicion && definicion.nodos) ? definicion.nodos : [];
  const colisiones = [];
  const total = Math.max(1, nodos.length);

  for (let i = 0; i < nodos.length; i += 1) {
    const nodo = nodos[i];
    const listaCol = Array.isArray(nodo.colisiones) ? nodo.colisiones : [];
    for (let j = 0; j < listaCol.length; j += 1) {
      colisiones.push(transformarColisionNodoAOBB(nodo, listaCol[j], j));
    }
    if (alProgreso) {
      alProgreso((i + 1) / total, `Compilando OBBs para ${nodo.id}...`);
    }
    await cederCicloAsincrono();
  }

  return colisiones;
}

function obtenerOCrearTextura(contextoTexturas, clave, paleta) {
  if (!contextoTexturas || !contextoTexturas.cache) {
    return crearTexturaGoldSrcProcedural(clave, paleta);
  }
  const idCache = `${clave}_${paleta.asfalto}_${paleta.acento}`;
  if (!contextoTexturas.cache.has(idCache)) {
    const tex = crearTexturaGoldSrcProcedural(clave, paleta);
    contextoTexturas.cache.set(idCache, tex);
    if (tex && Array.isArray(contextoTexturas.lista)) {
      contextoTexturas.lista.push(tex);
    }
  }
  return contextoTexturas.cache.get(idCache);
}

function vincularTexturaGoldSrcModular(material, claveTextura, opciones = {}, contextoTexturas = null) {
  if (!material || !claveTextura || !RUTAS_ASSETS_UI.texturas3D[claveTextura]) {
    return material;
  }
  material.userData = {
    ...(material.userData || {}),
    texturaGoldSrcClave: claveTextura
  };
  const catalogo = (contextoTexturas && contextoTexturas.catalogo) || catalogoAssets;
  if (!catalogo || typeof catalogo.cargarTexturaGoldSrc !== 'function') {
    return material;
  }
  const repetirX = Number(opciones.repetirX) || 2;
  const repetirY = Number(opciones.repetirY) || 2;
  const aplicar = (tex) => {
    if (!tex || !material || (material.userData && material.userData.descartado)) {
      return;
    }
    GoldSrcMaterialFactory.GoldSrcTexturePolicy(tex, {
      esColor: true,
      repetir: opciones.repetir !== false
    });
    if (opciones.repetir !== false && tex.repeat && typeof tex.repeat.set === 'function') {
      tex.repeat.set(repetirX, repetirY);
    }
    material.map = tex;
    material.flatShading = true;
    material.needsUpdate = true;
  };
  const cacheada = typeof catalogo.obtenerTexturaCacheada === 'function'
    ? catalogo.obtenerTexturaCacheada(claveTextura, { repetirX, repetirY })
    : null;
  if (cacheada) {
    aplicar(cacheada);
    return material;
  }
  catalogo
    .cargarTexturaGoldSrc(claveTextura, {
      repetir: opciones.repetir !== false,
      repetirX,
      repetirY
    })
    .then(aplicar)
    .catch(() => {});
  return material;
}

function _construirTramo(nodo, paleta, contextoTexturas) {
  const grupo = new THREE.Group();
  const dims = nodo.dimensiones || {};
  const ancho = numeroSeguro(dims.ancho, 14);
  const largo = numeroSeguro(dims.largo, 36);
  const esMinero = (nodo.estilo || '').toLowerCase() === 'minero';

  const texAsfalto = obtenerOCrearTextura(contextoTexturas, 'asfalto', paleta);
  const matCalzada = GoldSrcMaterialFactory.crearMaterialDifuso({
    color: texAsfalto ? 0xffffff : paleta.asfalto,
    map: texAsfalto
  });
  vincularTexturaGoldSrcModular(matCalzada, esMinero ? 'trocha' : 'asfalto', { repetirX: 2, repetirY: 4 }, contextoTexturas);
  const matBorde = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.borde });
  const matMuro = GoldSrcMaterialFactory.crearMaterialDifuso({ color: esMinero ? paleta.metal : paleta.muro });
  vincularTexturaGoldSrcModular(matMuro, esMinero ? 'metalVehiculo' : 'piedraInca', { repetirX: 2, repetirY: 2 }, contextoTexturas);
  const matRiel = esMinero
    ? vincularTexturaGoldSrcModular(
        GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xdbe4ee }),
        'rielesTren',
        { repetirX: 1, repetirY: 6 },
        contextoTexturas
      )
    : matMuro;
  const matBaliza = GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: paleta.acento });

  const calzada = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.28, largo), matCalzada);
  calzada.position.set(0, -0.2, 0);
  calzada.name = `${nodo.id}_calzada`;
  grupo.add(calzada);

  const cantidadHitos = Math.max(3, Math.floor(largo / 9));
  for (const lado of [-1, 1]) {
    const berma = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, largo), matBorde);
    berma.position.set(lado * (ancho * 0.5 + 0.7), 0.05, 0);
    grupo.add(berma);

    const barrera = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, largo - 2), matMuro);
    barrera.position.set(lado * (ancho * 0.5 + 1.25), 0.55, 0);
    grupo.add(barrera);

    for (let i = 0; i < cantidadHitos; i += 1) {
      const zHito = -largo * 0.44 + (i / Math.max(1, cantidadHitos - 1)) * (largo * 0.88);
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.35, 6), matMuro);
      poste.position.set(lado * (ancho * 0.5 + 1.15), 0.72, zHito);
      grupo.add(poste);

      const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.26), matBaliza);
      reflector.position.set(lado * (ancho * 0.5 + 1.15), 1.45, zHito);
      grupo.add(reflector);
    }

    if (esMinero) {
      const riel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, largo), matRiel);
      riel.position.set(lado * (ancho * 0.5 + 0.35), 0.28, 0);
      grupo.add(riel);
    }

    const rocaCont = new THREE.Group();
    rocaCont.name = `${nodo.id}_roca_borde_${lado > 0 ? 'der' : 'izq'}`;
    rocaCont.position.set(lado * (ancho * 0.5 + 2.15), 0, lado * (largo * 0.24));
    rocaCont.userData = {
      obstaculoPackNodo: NODOS_OBSTACULOS_PACK_MODULAR.ROCA,
      escalaGLB: [1.15, 1.15, 1.15]
    };
    const rocaFallback = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), matMuro);
    rocaFallback.position.y = 0.52;
    rocaFallback.userData = { esFallbackObstaculoPack: true };
    rocaCont.add(rocaFallback);
    grupo.add(rocaCont);

    const farolCont = new THREE.Group();
    farolCont.name = `${nodo.id}_farol_${lado > 0 ? 'der' : 'izq'}`;
    farolCont.position.set(lado * (ancho * 0.5 + 1.55), 0, -lado * (largo * 0.18));
    farolCont.rotation.y = lado > 0 ? Math.PI : 0;
    farolCont.userData = {
      propLote4Clave: MODULOS_GLB_LOTE_4_MAPA.FAROL,
      escalaGLB: [1, 1, 1]
    };
    const farolFallback = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.6, 6), matMuro);
    farolFallback.position.y = 1.8;
    farolFallback.userData = { esFallbackPropLote4: true };
    farolCont.add(farolFallback);
    grupo.add(farolCont);

    if (!esMinero) {
      const arbolCont = new THREE.Group();
      arbolCont.name = `${nodo.id}_arbol_${lado > 0 ? 'der' : 'izq'}`;
      arbolCont.position.set(lado * (ancho * 0.5 + 3.4), 0, lado * (largo * 0.34));
      arbolCont.userData = {
        packLote4Clave: MODULOS_GLB_LOTE_4_MAPA.ARBOL_PACK,
        packLote4Nodo: lado > 0 ? 'pino_andino' : 'ichu_mato',
        escalaGLB: [1.1, 1.1, 1.1]
      };
      const arbolFallback = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.8, 6), matBorde);
      arbolFallback.position.y = 1.4;
      arbolFallback.userData = { esFallbackPropLote4: true };
      arbolCont.add(arbolFallback);
      grupo.add(arbolCont);
    }
  }

  return grupo;
}

function _construirPuente(nodo, paleta, contextoTexturas) {
  const grupo = new THREE.Group();
  const dims = nodo.dimensiones || {};
  const ancho = numeroSeguro(dims.ancho, 13.6);
  const largo = numeroSeguro(dims.largo, 42);
  const alto = numeroSeguro(dims.alto, 9.5);
  const esMinero = (nodo.estilo || '').toLowerCase() === 'minero';

  const fallbackPuente = new THREE.Group();
  fallbackPuente.name = `${nodo.id}_puente_fallback`;
  fallbackPuente.userData = { esFallbackModuloLote4: true };
  grupo.add(fallbackPuente);
  grupo.userData = {
    ...(grupo.userData || {}),
    moduloLote4Spec: {
      clave: MODULOS_GLB_LOTE_4_MAPA.PUENTE,
      ancho,
      largo,
      alto,
      largoBase: 12.0,
      anchoBase: 9.2
    }
  };

  const texPuente = obtenerOCrearTextura(contextoTexturas, 'puente', paleta);
  const matTablero = GoldSrcMaterialFactory.crearMaterialDifuso({
    color: texPuente ? 0xffffff : paleta.madera,
    map: texPuente
  });
  vincularTexturaGoldSrcModular(matTablero, esMinero ? 'metalVehiculo' : 'maderaTolva', { repetirX: 2, repetirY: 4 }, contextoTexturas);
  const matEstructura = GoldSrcMaterialFactory.crearMaterialDifuso({ color: esMinero ? paleta.metal : paleta.muro });
  vincularTexturaGoldSrcModular(matEstructura, esMinero ? 'metalVehiculo' : 'piedraInca', { repetirX: 2, repetirY: 2 }, contextoTexturas);
  const matViga = GoldSrcMaterialFactory.crearMaterialDifuso({ color: esMinero ? paleta.acento : paleta.madera });
  const matLuz = GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: paleta.baliza });

  const tablero = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.45, largo), matTablero);
  tablero.position.set(0, -0.28, 0);
  tablero.name = `${nodo.id}_tablero_puente`;
  fallbackPuente.add(tablero);

  const zTorres = [-largo * 0.36, largo * 0.36];
  for (const zTorre of zTorres) {
    for (const lado of [-1, 1]) {
      const torre = new THREE.Mesh(new THREE.BoxGeometry(0.95, alto, 0.95), matEstructura);
      torre.position.set(lado * (ancho * 0.5 + 0.45), alto * 0.5 - 0.3, zTorre);
      fallbackPuente.add(torre);

      const pilarInferior = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 11, 6), matEstructura);
      pilarInferior.position.set(lado * (ancho * 0.5 - 0.4), -5.8, zTorre);
      fallbackPuente.add(pilarInferior);

      const faroTorre = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 5), matLuz);
      faroTorre.position.set(lado * (ancho * 0.5 + 0.45), alto + 0.05, zTorre);
      faroTorre.name = 'baliza_animada';
      grupo.add(faroTorre);
    }

    const travesanoSuperior = new THREE.Mesh(new THREE.BoxGeometry(ancho + 1.6, 0.72, 0.85), matViga);
    travesanoSuperior.position.set(0, alto - 0.9, zTorre);
    fallbackPuente.add(travesanoSuperior);
  }

  for (const lado of [-1, 1]) {
    const baranda = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, largo), matEstructura);
    baranda.position.set(lado * (ancho * 0.5 + 0.5), 0.75, 0);
    fallbackPuente.add(baranda);

    const pasamano = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, largo), matViga);
    pasamano.position.set(lado * (ancho * 0.5 + 0.5), 1.65, 0);
    fallbackPuente.add(pasamano);

    const tensorSuperior = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, largo * 0.75), matViga);
    tensorSuperior.position.set(lado * (ancho * 0.5 + 0.45), alto - 1.2, 0);
    fallbackPuente.add(tensorSuperior);
  }

  return grupo;
}

function _construirTunel(nodo, paleta, contextoTexturas) {
  const grupo = new THREE.Group();
  const dims = nodo.dimensiones || {};
  const ancho = numeroSeguro(dims.ancho, 14.4);
  const largo = numeroSeguro(dims.largo, 36);
  const alto = numeroSeguro(dims.alto, 7.4);
  const props = nodo.propiedades || {};
  const cantidadArcos = Math.max(3, numeroSeguro(props.arcos, 5));
  const esMinero = (nodo.estilo || '').toLowerCase() === 'minero';

  const fallbackTunel = new THREE.Group();
  fallbackTunel.name = `${nodo.id}_tunel_fallback`;
  fallbackTunel.userData = { esFallbackModuloLote4: true };
  grupo.add(fallbackTunel);
  grupo.userData = {
    ...(grupo.userData || {}),
    moduloLote4Spec: {
      clave: MODULOS_GLB_LOTE_4_MAPA.TUNEL,
      ancho,
      largo,
      alto,
      largoBase: 12.0,
      anchoBase: 12.0
    }
  };

  const texTunel = obtenerOCrearTextura(contextoTexturas, 'tunel', paleta);
  const matRoca = GoldSrcMaterialFactory.crearMaterialDifuso({
    color: texTunel ? 0xffffff : paleta.roca,
    map: texTunel
  });
  vincularTexturaGoldSrcModular(matRoca, esMinero ? 'rocaMinaCristal' : 'piedraInca', { repetirX: 2, repetirY: 3 }, contextoTexturas);
  const matCostilla = GoldSrcMaterialFactory.crearMaterialDifuso({ color: esMinero ? paleta.metal : paleta.muro });
  vincularTexturaGoldSrcModular(matCostilla, esMinero ? 'metalVehiculo' : 'maderaTolva', { repetirX: 1, repetirY: 2 }, contextoTexturas);
  const matAsfalto = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.asfalto });
  vincularTexturaGoldSrcModular(matAsfalto, esMinero ? 'trocha' : 'asfalto', { repetirX: 2, repetirY: 4 }, contextoTexturas);
  const matLuz = GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: paleta.luzEmisiva });

  const piso = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.26, largo), matAsfalto);
  piso.position.set(0, -0.2, 0);
  piso.name = `${nodo.id}_piso_tunel`;
  grupo.add(piso);

  for (const lado of [-1, 1]) {
    const pared = new THREE.Mesh(new THREE.BoxGeometry(1.5, alto, largo), matRoca);
    pared.position.set(lado * (ancho * 0.5 + 0.85), alto * 0.5 - 0.1, 0);
    fallbackTunel.add(pared);

    const chaflan = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, largo), matRoca);
    chaflan.position.set(lado * (ancho * 0.5 - 0.25), alto - 0.55, 0);
    chaflan.rotation.z = lado * 0.42;
    fallbackTunel.add(chaflan);
  }

  const techo = new THREE.Mesh(new THREE.BoxGeometry(ancho + 2.4, 1.1, largo), matRoca);
  techo.position.set(0, alto + 0.25, 0);
  fallbackTunel.add(techo);

  for (let i = 0; i < cantidadArcos; i += 1) {
    const zArco = -largo * 0.46 + (i / Math.max(1, cantidadArcos - 1)) * (largo * 0.92);
    const vigaTecho = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.6, 0.55, 0.72), matCostilla);
    vigaTecho.position.set(0, alto - 0.35, zArco);
    fallbackTunel.add(vigaTecho);

    for (const lado of [-1, 1]) {
      const puntal = new THREE.Mesh(new THREE.BoxGeometry(0.55, alto, 0.68), matCostilla);
      puntal.position.set(lado * (ancho * 0.5 + 0.12), alto * 0.5 - 0.1, zArco);
      fallbackTunel.add(puntal);
    }

    const luminaria = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 0.45), matLuz);
    luminaria.position.set(0, alto - 0.7, zArco);
    fallbackTunel.add(luminaria);
  }

  for (const signo of [-1, 1]) {
    const dintelPortal = new THREE.Mesh(new THREE.BoxGeometry(ancho + 3.4, 1.5, 1.35), matCostilla);
    dintelPortal.position.set(0, alto + 0.2, signo * (largo * 0.5));
    fallbackTunel.add(dintelPortal);
  }

  return grupo;
}

function _construirZonaMantenimiento(nodo, paleta, contextoTexturas) {
  const grupo = new THREE.Group();
  const dims = nodo.dimensiones || {};
  const ancho = numeroSeguro(dims.ancho, 9);
  const largo = numeroSeguro(dims.largo, 24);
  const alto = numeroSeguro(dims.alto, 5.4);
  const props = nodo.propiedades || {};
  const ladoFondo = props.lado === 'derecho' ? 1 : -1;

  const texBahia = obtenerOCrearTextura(contextoTexturas, 'mantenimiento', paleta);
  const matPiso = GoldSrcMaterialFactory.crearMaterialDifuso({
    color: texBahia ? 0xffffff : paleta.asfalto,
    map: texBahia
  });
  vincularTexturaGoldSrcModular(matPiso, 'rampaPeligro', { repetirX: 2, repetirY: 3 }, contextoTexturas);
  const matEstructura = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.metal });
  vincularTexturaGoldSrcModular(matEstructura, 'metalVehiculo', { repetirX: 2, repetirY: 2 }, contextoTexturas);
  const matTecho = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.techo });
  vincularTexturaGoldSrcModular(matTecho, 'calamina', { repetirX: 2, repetirY: 2 }, contextoTexturas);
  const matAcento = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.acento });
  const matBaliza = GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: paleta.baliza });

  const losa = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.28, largo), matPiso);
  losa.position.set(0, -0.05, 0);
  losa.name = `${nodo.id}_losa_mantenimiento`;
  grupo.add(losa);

  const muroFondo = new THREE.Mesh(new THREE.BoxGeometry(0.85, alto - 0.6, largo - 1.5), matEstructura);
  muroFondo.position.set(ladoFondo * (ancho * 0.5 - 0.45), (alto - 0.6) * 0.5, 0);
  grupo.add(muroFondo);

  const techo = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.8, 0.45, largo + 0.6), matTecho);
  techo.position.set(0, alto - 0.25, 0);
  grupo.add(techo);

  const franjaTecho = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.9, 0.35, largo + 0.7), matAcento);
  franjaTecho.position.set(0, alto - 0.6, 0);
  grupo.add(franjaTecho);

  for (const zCol of [-largo * 0.44, 0, largo * 0.44]) {
    const columnaFrente = new THREE.Mesh(new THREE.BoxGeometry(0.65, alto - 0.4, 0.65), matEstructura);
    columnaFrente.position.set(-ladoFondo * (ancho * 0.5 - 0.65), (alto - 0.4) * 0.5, zCol);
    grupo.add(columnaFrente);
  }

  for (let i = 0; i < 3; i += 1) {
    const barrilCont = new THREE.Group();
    barrilCont.name = `${nodo.id}_barril_${i}`;
    barrilCont.position.set(ladoFondo * (ancho * 0.5 - 1.45), 0.08, -largo * 0.28 + i * 1.15);
    barrilCont.userData = {
      obstaculoPackNodo: NODOS_OBSTACULOS_PACK_MODULAR.BARRIL,
      escalaGLB: [1.08, 1.02, 1.08]
    };
    const tambor = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 8), matAcento);
    tambor.position.set(0, 0.52, 0);
    tambor.userData = { esFallbackObstaculoPack: true };
    barrilCont.add(tambor);
    grupo.add(barrilCont);
  }

  const bancoHerramientas = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 3.6), matTecho);
  bancoHerramientas.position.set(ladoFondo * (ancho * 0.5 - 1.5), 0.58, largo * 0.22);
  grupo.add(bancoHerramientas);

  if ((nodo.estilo || '').toLowerCase() === 'minero') {
    const vagCont = new THREE.Group();
    vagCont.name = `${nodo.id}_vagoneta_mina`;
    vagCont.position.set(ladoFondo * (ancho * 0.5 - 2.6), 0.1, largo * 0.15);
    vagCont.userData = {
      propLote4Clave: MODULOS_GLB_LOTE_4_MAPA.VAGONETA,
      escalaGLB: [1.1, 1.1, 1.1]
    };
    const vagFallback = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.6), matEstructura);
    vagFallback.position.y = 0.45;
    vagFallback.userData = { esFallbackPropLote4: true };
    vagCont.add(vagFallback);
    grupo.add(vagCont);
  }

  const baliza = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.42, 8), matBaliza);
  baliza.position.set(-ladoFondo * (ancho * 0.5 - 0.65), alto + 0.22, 0);
  baliza.name = 'baliza_animada';
  grupo.add(baliza);

  return grupo;
}

function _construirEstacion(nodo, paleta, contextoTexturas) {
  const grupo = new THREE.Group();
  const dims = nodo.dimensiones || {};
  const ancho = numeroSeguro(dims.ancho, 10);
  const largo = numeroSeguro(dims.largo, 28);
  const alto = numeroSeguro(dims.alto, 6.4);
  const props = nodo.propiedades || {};
  const ladoEdificio = props.lado === 'izquierdo' ? -1 : 1;
  const esMinero = (nodo.estilo || '').toLowerCase() === 'minero';

  const texEstacion = obtenerOCrearTextura(contextoTexturas, 'estacion', paleta);
  const matFachada = GoldSrcMaterialFactory.crearMaterialDifuso({
    color: texEstacion ? 0xffffff : paleta.estacion,
    map: texEstacion
  });
  vincularTexturaGoldSrcModular(matFachada, 'aguayo', { repetirX: 2, repetirY: 1 }, contextoTexturas);
  const matPlataforma = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.borde });
  vincularTexturaGoldSrcModular(matPlataforma, 'piedraInca', { repetirX: 2, repetirY: 3 }, contextoTexturas);
  const matTecho = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.techo });
  vincularTexturaGoldSrcModular(matTecho, 'calamina', { repetirX: 2, repetirY: 2 }, contextoTexturas);
  const matMetal = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.metal });
  vincularTexturaGoldSrcModular(matMetal, 'metalVehiculo', { repetirX: 1, repetirY: 2 }, contextoTexturas);
  const matCarga = GoldSrcMaterialFactory.crearMaterialDifuso({ color: paleta.madera });
  vincularTexturaGoldSrcModular(matCarga, 'cajaFragil', { repetirX: 1, repetirY: 1 }, contextoTexturas);
  const matLetrero = GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: paleta.luzEmisiva });

  const plataforma = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.36, largo), matPlataforma);
  plataforma.position.set(0, -0.02, 0);
  plataforma.name = `${nodo.id}_plataforma_estacion`;
  grupo.add(plataforma);

  const edificio = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.48, alto * 0.72, largo * 0.78), matFachada);
  edificio.position.set(ladoEdificio * (ancho * 0.24), alto * 0.36, 0);
  grupo.add(edificio);

  const puestoCont = new THREE.Group();
  puestoCont.name = `${nodo.id}_puesto_entrega`;
  puestoCont.position.set(-ladoEdificio * (ancho * 0.28), 0.16, largo * 0.28);
  puestoCont.rotation.y = ladoEdificio > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
  puestoCont.userData = {
    propLote4Clave: MODULOS_GLB_LOTE_4_MAPA.PUESTO,
    escalaGLB: [1, 1, 1]
  };
  const puestoFallback = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.0), matTecho);
  puestoFallback.position.y = 0.7;
  puestoFallback.userData = { esFallbackPropLote4: true };
  puestoCont.add(puestoFallback);
  grupo.add(puestoCont);

  const arcoCont = new THREE.Group();
  arcoCont.name = `${nodo.id}_arco_aguayo`;
  arcoCont.position.set(-ladoEdificio * (ancho * 0.45), 0.16, 0);
  arcoCont.rotation.y = Math.PI * 0.5;
  arcoCont.userData = {
    propLote4Clave: MODULOS_GLB_LOTE_4_MAPA.ARCO,
    escalaGLB: [Math.max(0.6, (largo * 0.55) / 11.72), 0.85, 1]
  };
  const arcoFallback = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), matFachada);
  arcoFallback.position.y = 4.6;
  arcoFallback.userData = { esFallbackPropLote4: true };
  arcoCont.add(arcoFallback);
  grupo.add(arcoCont);

  const cubierta = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.94, 0.42, largo * 0.84), matTecho);
  cubierta.position.set(0, alto * 0.76, 0);
  grupo.add(cubierta);

  const letrero = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.95, largo * 0.56), matLetrero);
  letrero.position.set(-ladoEdificio * (ancho * 0.47), alto * 0.82, 0);
  grupo.add(letrero);

  for (const zPilar of [-largo * 0.36, largo * 0.36]) {
    const pilar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, alto * 0.76, 6), matMetal);
    pilar.position.set(-ladoEdificio * (ancho * 0.42), alto * 0.38, zPilar);
    grupo.add(pilar);
  }

  for (let i = 0; i < 4; i += 1) {
    const cajaCont = new THREE.Group();
    cajaCont.name = `${nodo.id}_caja_${i}`;
    cajaCont.position.set(-ladoEdificio * (ancho * 0.14), 0.16, -largo * 0.24 + i * 1.65);
    cajaCont.userData = {
      obstaculoPackNodo: NODOS_OBSTACULOS_PACK_MODULAR.CAJA,
      escalaGLB: [1.28, 1.24, 1.28]
    };
    const caja = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.15), matCarga);
    caja.position.set(0, 0.52, 0);
    caja.userData = { esFallbackObstaculoPack: true };
    cajaCont.add(caja);
    grupo.add(cajaCont);
  }

  if (esMinero) {
    const tolva = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.1, 4), matMetal);
    tolva.rotation.x = Math.PI;
    tolva.rotation.y = Math.PI * 0.25;
    tolva.position.set(ladoEdificio * (ancho * 0.24), alto + 1.2, 0);
    grupo.add(tolva);
  } else {
    const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 6), matMetal);
    mastil.position.set(ladoEdificio * (ancho * 0.24), alto + 1.8, -largo * 0.2);
    grupo.add(mastil);

    const faro = new THREE.Mesh(new THREE.SphereGeometry(0.3, 6, 5), matLetrero);
    faro.position.set(ladoEdificio * (ancho * 0.24), alto + 3.9, -largo * 0.2);
    faro.name = 'baliza_animada';
    grupo.add(faro);
  }

  return grupo;
}

export function construirModuloTileset3D(nodo, paletaBase = {}, contextoTexturas = null) {
  const paleta = { ...PALETA_DEFECTO, ...(paletaBase || {}) };
  let grupoModulo;

  switch (nodo.tipo) {
    case TIPOS_MODULO_MAPA.TRAMO:
      grupoModulo = _construirTramo(nodo, paleta, contextoTexturas);
      break;
    case TIPOS_MODULO_MAPA.PUENTE:
      grupoModulo = _construirPuente(nodo, paleta, contextoTexturas);
      break;
    case TIPOS_MODULO_MAPA.TUNEL:
      grupoModulo = _construirTunel(nodo, paleta, contextoTexturas);
      break;
    case TIPOS_MODULO_MAPA.ZONA_MANTENIMIENTO:
      grupoModulo = _construirZonaMantenimiento(nodo, paleta, contextoTexturas);
      break;
    case TIPOS_MODULO_MAPA.ESTACION:
      grupoModulo = _construirEstacion(nodo, paleta, contextoTexturas);
      break;
    default:
      throw new Error(`Tipo de modulo 3D no reconocido: ${nodo.tipo}`);
  }

  const pos = vector3DesdeArreglo(nodo.posicion, [0, 0, 0]);
  const rot = vector3DesdeArreglo(nodo.rotacion, [0, 0, 0]);
  grupoModulo.name = `modulo_${nodo.tipo}_${nodo.id}`;
  grupoModulo.position.set(pos.x, pos.y, pos.z);
  grupoModulo.rotation.set(rot.x, rot.y, rot.z);
  grupoModulo.userData = {
    ...(grupoModulo.userData || {}),
    moduloId: nodo.id,
    tipoModulo: nodo.tipo,
    estilo: nodo.estilo || 'andino',
    goldSrcProcesado: true
  };

  const reporteGoldSrc = GoldSrcMaterialFactory.aplicarPoliticaEscena(grupoModulo);
  grupoModulo.userData.reporteGoldSrc = reporteGoldSrc;

  return {
    grupo: grupoModulo,
    reporteGoldSrc
  };
}

function crearVolumenTrigger(spec, indice = 0) {
  const pos = vector3DesdeArreglo(spec.posicion, [0, 0, 0]);
  const dims = vector3DesdeArreglo(spec.dimensiones, [6, 4, 6]);
  const rotacionY = numeroSeguro(spec.rotacionY, 0);
  const obbBase = crearOBB(pos.x, pos.y, pos.z, dims.x, dims.y, dims.z, rotacionY, 1.0);
  const obb = normalizarOBB(obbBase, 0, 1.0);

  return {
    id: spec.id || `trigger_${indice}`,
    tipo: spec.tipo || 'evento',
    evento: spec.evento || 'trigger_modular',
    nodoId: spec.nodoId || null,
    posicion: pos,
    dimensiones: dims,
    rotacionY,
    unaVez: Boolean(spec.unaVez),
    cooldown: Math.max(0, numeroSeguro(spec.cooldown, 2.0)),
    datos: spec.datos && typeof spec.datos === 'object' ? { ...spec.datos } : {},
    obb,
    activo: false,
    disparadoAlgunaVez: false,
    ultimoDisparo: -Infinity
  };
}

function normalizarSondaTrigger(posicionOVolumen) {
  if (!posicionOVolumen || typeof posicionOVolumen !== 'object') {
    return null;
  }
  if (posicionOVolumen.ejeX && posicionOVolumen.halfExtents) {
    return posicionOVolumen;
  }
  if (posicionOVolumen.halfExtents || (posicionOVolumen.min && posicionOVolumen.max)) {
    return normalizarOBB(posicionOVolumen, 0, 1.0);
  }
  const x = numeroSeguro(posicionOVolumen.x ?? posicionOVolumen.posicion?.x, NaN);
  const y = numeroSeguro(posicionOVolumen.y ?? posicionOVolumen.posicion?.y, 0.8);
  const z = numeroSeguro(posicionOVolumen.z ?? posicionOVolumen.posicion?.z, NaN);
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return null;
  }
  return normalizarOBB(crearOBB(x, y, z, 1.8, 1.8, 3.6, numeroSeguro(posicionOVolumen.yaw ?? posicionOVolumen.rotacionY, 0), 1.0), 0, 1.0);
}

export class CargadorMapasModulares {
  constructor(opciones = {}) {
    this.escena = opciones.escena || null;
    this._catalogoAssets = opciones.catalogoAssets || catalogoAssets;
    this._cargadorJSON = typeof opciones.cargadorJSON === 'function' ? opciones.cargadorJSON : null;
    this._suscriptoresTrigger = new Set();
    if (typeof opciones.alDispararTrigger === 'function') {
      this._suscriptoresTrigger.add(opciones.alDispararTrigger);
    }

    this.grupoRaiz = new THREE.Group();
    this.grupoRaiz.name = 'mapa_modular_raiz';
    this.grupoRaiz.userData = { sistema: 'mapas_modulares' };

    this._definicionActual = null;
    this._modulos = [];
    this._colisionesOBB = [];
    this._triggers = [];
    this._balizasAnimadas = [];
    this._texturasCreadas = [];
    this._cacheTexturas = new Map();
    this._obstaculosPackGLB = { barril_explosivo: 0, caja_carga: 0, roca_andina: 0 };
    this._modulosLote4GLB = {
      puenteModulo: 0,
      tunelMinaModulo: 0,
      farolAndino: 0,
      puestoEntrega: 0,
      arcoAguayo: 0,
      vagonetaMina: 0,
      arbolAndinoPack: 0
    };
    this._reporteGoldSrc = { mallasProcesadas: 0, materialesConvertidos: 0, texturasFiltradas: 0 };
  }

  async _hidratarModulosLote4GLB() {
    this._modulosLote4GLB = {
      puenteModulo: 0,
      tunelMinaModulo: 0,
      farolAndino: 0,
      puestoEntrega: 0,
      arcoAguayo: 0,
      vagonetaMina: 0,
      arbolAndinoPack: 0
    };
    if (!this._catalogoAssets || typeof this._catalogoAssets.cargarModeloGLBGoldSrc !== 'function') {
      return { ...this._modulosLote4GLB };
    }
    const modulosSpec = [];
    const propsSimples = [];
    const propsPack = [];
    this.grupoRaiz.traverse((nodo) => {
      if (!nodo || !nodo.userData) {
        return;
      }
      if (nodo.userData.moduloLote4Spec) {
        modulosSpec.push(nodo);
      }
      if (typeof nodo.userData.propLote4Clave === 'string') {
        propsSimples.push(nodo);
      }
      if (typeof nodo.userData.packLote4Clave === 'string' && typeof nodo.userData.packLote4Nodo === 'string') {
        propsPack.push(nodo);
      }
    });

    const clavesDirectas = new Set([
      ...modulosSpec.map((n) => n.userData.moduloLote4Spec.clave),
      ...propsSimples.map((n) => n.userData.propLote4Clave)
    ]);
    const prototipos = new Map();
    await Promise.allSettled(
      Array.from(clavesDirectas).map(async (clave) => {
        const res = await this._catalogoAssets.cargarModeloGLBGoldSrc(clave, { clonar: false });
        if (res && res.escena) {
          prototipos.set(clave, res.escena);
        }
      })
    );

    for (const cont of modulosSpec) {
      const spec = cont.userData.moduloLote4Spec;
      const proto = prototipos.get(spec.clave);
      if (!proto) {
        continue;
      }
      const largoBase = Math.max(1, Number(spec.largoBase) || 12.0);
      const anchoBase = Math.max(1, Number(spec.anchoBase) || 9.2);
      const cantidad = Math.max(1, Math.round((Number(spec.largo) || largoBase) / largoBase));
      const escalaX = (Number(spec.ancho) || anchoBase) / anchoBase;
      const escalaZ = (Number(spec.largo) || largoBase) / (cantidad * largoBase);
      const grupoMod = new THREE.Group();
      grupoMod.name = `${spec.clave}_modular_glb`;
      for (let k = 0; k < cantidad; k += 1) {
        const zCentro = -(Number(spec.largo) || largoBase) * 0.5 + (k + 0.5) * (largoBase * escalaZ);
        const clon = typeof proto.clone === 'function' ? proto.clone(true) : proto;
        clon.position.set(0, 0, zCentro);
        clon.scale.set(escalaX, 1, escalaZ);
        GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
        grupoMod.add(clon);
      }
      for (const hijo of cont.children) {
        if (hijo && hijo.userData && hijo.userData.esFallbackModuloLote4) {
          hijo.visible = false;
        }
      }
      cont.add(grupoMod);
      if (Object.prototype.hasOwnProperty.call(this._modulosLote4GLB, spec.clave)) {
        this._modulosLote4GLB[spec.clave] += cantidad;
      }
    }

    for (const cont of propsSimples) {
      const clave = cont.userData.propLote4Clave;
      const proto = prototipos.get(clave);
      if (!proto) {
        continue;
      }
      const clon = typeof proto.clone === 'function' ? proto.clone(true) : proto;
      clon.name = `${clave}_modular_glb`;
      if (clon.position && typeof clon.position.set === 'function') {
        clon.position.set(0, 0, 0);
      }
      const esc = Array.isArray(cont.userData.escalaGLB) ? cont.userData.escalaGLB : [1, 1, 1];
      if (clon.scale && typeof clon.scale.set === 'function') {
        clon.scale.set(esc[0], esc[1], esc[2]);
      }
      GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
      for (const hijo of cont.children) {
        if (hijo && hijo.userData && hijo.userData.esFallbackPropLote4) {
          hijo.visible = false;
        }
      }
      cont.add(clon);
      if (Object.prototype.hasOwnProperty.call(this._modulosLote4GLB, clave)) {
        this._modulosLote4GLB[clave] += 1;
      }
    }

    if (propsPack.length > 0 && typeof this._catalogoAssets.obtenerSubmodeloPackGLB === 'function') {
      const parejas = new Map();
      for (const p of propsPack) {
        parejas.set(`${p.userData.packLote4Clave}|${p.userData.packLote4Nodo}`, {
          pack: p.userData.packLote4Clave,
          nodo: p.userData.packLote4Nodo
        });
      }
      const subProtos = new Map();
      await Promise.allSettled(
        Array.from(parejas.entries()).map(async ([key, info]) => {
          const res = await this._catalogoAssets.obtenerSubmodeloPackGLB(info.pack, info.nodo);
          if (res && res.escena) {
            subProtos.set(key, res.escena);
          }
        })
      );
      for (const cont of propsPack) {
        const key = `${cont.userData.packLote4Clave}|${cont.userData.packLote4Nodo}`;
        const proto = subProtos.get(key);
        if (!proto) {
          continue;
        }
        const clon = typeof proto.clone === 'function' ? proto.clone(true) : proto;
        clon.name = `${cont.userData.packLote4Nodo}_modular_glb`;
        if (clon.position && typeof clon.position.set === 'function') {
          clon.position.set(0, 0, 0);
        }
        const esc = Array.isArray(cont.userData.escalaGLB) ? cont.userData.escalaGLB : [1, 1, 1];
        if (clon.scale && typeof clon.scale.set === 'function') {
          clon.scale.set(esc[0], esc[1], esc[2]);
        }
        GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
        for (const hijo of cont.children) {
          if (hijo && hijo.userData && hijo.userData.esFallbackPropLote4) {
            hijo.visible = false;
          }
        }
        cont.add(clon);
        if (Object.prototype.hasOwnProperty.call(this._modulosLote4GLB, cont.userData.packLote4Clave)) {
          this._modulosLote4GLB[cont.userData.packLote4Clave] += 1;
        }
      }
    }

    return { ...this._modulosLote4GLB };
  }

  async _hidratarObstaculosPackGLB() {
    this._obstaculosPackGLB = { barril_explosivo: 0, caja_carga: 0, roca_andina: 0 };
    if (!this._catalogoAssets || typeof this._catalogoAssets.obtenerSubmodeloPackGLB !== 'function') {
      return { ...this._obstaculosPackGLB };
    }
    const contenedores = [];
    this.grupoRaiz.traverse((nodo) => {
      if (nodo && nodo.userData && typeof nodo.userData.obstaculoPackNodo === 'string') {
        contenedores.push(nodo);
      }
    });
    if (contenedores.length === 0) {
      return { ...this._obstaculosPackGLB };
    }
    const nombresUnicos = [...new Set(contenedores.map((c) => c.userData.obstaculoPackNodo))];
    const prototipos = new Map();
    await Promise.allSettled(
      nombresUnicos.map(async (nombreNodo) => {
        const res = await this._catalogoAssets.obtenerSubmodeloPackGLB('obstaculosPack', nombreNodo);
        if (res && res.escena) {
          prototipos.set(nombreNodo, res.escena);
        }
      })
    );
    if (prototipos.size === 0) {
      return { ...this._obstaculosPackGLB };
    }
    for (const cont of contenedores) {
      const claveNodo = cont.userData.obstaculoPackNodo;
      const proto = prototipos.get(claveNodo);
      if (!proto) {
        continue;
      }
      const clon = typeof proto.clone === 'function' ? proto.clone(true) : proto;
      clon.name = `${claveNodo}_modular_glb`;
      if (clon.position && typeof clon.position.set === 'function') {
        clon.position.set(0, 0, 0);
      }
      const esc = Array.isArray(cont.userData.escalaGLB) ? cont.userData.escalaGLB : [1, 1, 1];
      if (clon.scale && typeof clon.scale.set === 'function') {
        clon.scale.set(esc[0], esc[1], esc[2]);
      }
      GoldSrcMaterialFactory.aplicarPoliticaEscena(clon);
      for (const hijo of cont.children) {
        if (hijo && hijo.userData && hijo.userData.esFallbackObstaculoPack) {
          hijo.visible = false;
        }
      }
      cont.add(clon);
      if (Object.prototype.hasOwnProperty.call(this._obstaculosPackGLB, claveNodo)) {
        this._obstaculosPackGLB[claveNodo] += 1;
      }
    }
    return { ...this._obstaculosPackGLB };
  }

  resolverRutaJSON(fuente) {
    if (typeof fuente !== 'string') {
      return null;
    }
    const clave = fuente.trim();
    if (Object.prototype.hasOwnProperty.call(MAPAS_MODULARES_CATALOGO, clave)) {
      return MAPAS_MODULARES_CATALOGO[clave].ruta;
    }
    return clave;
  }

  async cargarDefinicionJSON(fuente) {
    if (fuente && typeof fuente === 'object') {
      return fuente;
    }
    const ruta = this.resolverRutaJSON(fuente);
    if (!ruta) {
      throw new Error('Fuente de mapa modular no especificada.');
    }
    if (this._cargadorJSON) {
      return this._cargadorJSON(ruta);
    }

    const esEntornoNavegador = typeof window !== 'undefined' && typeof fetch === 'function';
    const rutaMinuscula = ruta.toLowerCase();
    const esUrlRemota = rutaMinuscula.startsWith('http://') || rutaMinuscula.startsWith('https://');

    if (esEntornoNavegador || esUrlRemota) {
      const respuesta = await fetch(ruta);
      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar mapa modular ${ruta} (HTTP ${respuesta.status})`);
      }
      return respuesta.json();
    }

    const { readFile } = await import('node:fs/promises');
    let rutaNormalizada = ruta;
    while (rutaNormalizada.startsWith('./')) {
      rutaNormalizada = rutaNormalizada.slice(2);
    }
    while (rutaNormalizada.startsWith('/')) {
      rutaNormalizada = rutaNormalizada.slice(1);
    }
    const archivoUrl = new URL(`../${rutaNormalizada}`, import.meta.url);
    const texto = await readFile(archivoUrl, 'utf8');
    return JSON.parse(texto);
  }

  async construirMapaAsincrono(definicion, opciones = {}) {
    const validacion = validarEsquemaMapaModular(definicion);
    if (!validacion.valido) {
      throw new Error(`Esquema de mapa modular invalido: ${validacion.errores.join(' ')}`);
    }

    const alProgreso = typeof opciones.alProgreso === 'function' ? opciones.alProgreso : null;
    const escenaDestino = opciones.escena || this.escena;
    if (escenaDestino) {
      this.escena = escenaDestino;
    }

    this.limpiar();

    const paleta = { ...PALETA_DEFECTO, ...(definicion.paleta || {}) };
    const contextoTexturas = {
      cache: this._cacheTexturas,
      lista: this._texturasCreadas,
      catalogo: this._catalogoAssets
    };
    const clavesPrecarga = [...new Set(Object.values(MAPA_TEXTURAS_GOLDSRC_MODULAR))];
    await Promise.allSettled(
      clavesPrecarga.map(clave => this._catalogoAssets.cargarTexturaGoldSrc(clave, { repetirX: 2, repetirY: 2 }))
    );
    const nodos = definicion.nodos;
    const totalNodos = Math.max(1, nodos.length);

    for (let i = 0; i < nodos.length; i += 1) {
      const nodo = nodos[i];
      const { grupo, reporteGoldSrc } = construirModuloTileset3D(nodo, paleta, contextoTexturas);
      this.grupoRaiz.add(grupo);
      this._modulos.push({
        id: nodo.id,
        tipo: nodo.tipo,
        estilo: nodo.estilo || definicion.tema || 'andino',
        grupo,
        reporteGoldSrc
      });

      grupo.traverse(hijo => {
        if (hijo && hijo.name === 'baliza_animada') {
          this._balizasAnimadas.push(hijo);
        }
      });

      if (alProgreso) {
        alProgreso(((i + 1) / totalNodos) * 0.65, `Ensamblando modulo ${nodo.tipo}: ${nodo.id}`);
      }
      await cederCicloAsincrono();
    }

    this._colisionesOBB = await construirColisionesOBBAsincronas(definicion, {
      alProgreso: (frac, msg) => {
        if (alProgreso) {
          alProgreso(0.65 + frac * 0.25, msg);
        }
      }
    });

    const listaTriggers = Array.isArray(definicion.triggers) ? definicion.triggers : [];
    for (let i = 0; i < listaTriggers.length; i += 1) {
      this._triggers.push(crearVolumenTrigger(listaTriggers[i], i));
    }

    await this._hidratarObstaculosPackGLB();
    await this._hidratarModulosLote4GLB();
    this._reporteGoldSrc = GoldSrcMaterialFactory.aplicarPoliticaEscena(this.grupoRaiz);
    this._definicionActual = definicion;

    if (this.escena && typeof this.escena.add === 'function' && this.grupoRaiz.parent !== this.escena) {
      this.escena.add(this.grupoRaiz);
    }

    if (alProgreso) {
      alProgreso(1, `Mapa modular ${definicion.nombre} listo`);
    }

    return this.obtenerResumenMapa();
  }

  async cargarMapaAsincrono(fuente, opciones = {}) {
    const definicion = await this.cargarDefinicionJSON(fuente);
    return this.construirMapaAsincrono(definicion, opciones);
  }

  crearTareasCargaModular(fuente, opciones = {}) {
    let definicionCargada = null;
    const etiquetaMapa = typeof fuente === 'string' ? fuente : (fuente && fuente.id) || 'mapa_modular';

    return [
      {
        etiqueta: `Leyendo esquema modular (${etiquetaMapa})...`,
        ejecutar: async reportar => {
          reportar(0.25, `Descargando JSON ${etiquetaMapa}...`);
          definicionCargada = await this.cargarDefinicionJSON(fuente);
          const validacion = validarEsquemaMapaModular(definicionCargada);
          if (!validacion.valido) {
            throw new Error(`Mapa modular invalido: ${validacion.errores.join(' ')}`);
          }
          reportar(1, `Esquema ${definicionCargada.nombre} validado`);
          return { mapaModularId: definicionCargada.id, nodos: definicionCargada.nodos.length };
        }
      },
      {
        etiqueta: `Ensamblando tileset 3D GoldSrc (${etiquetaMapa})...`,
        ejecutar: async (reportar, contexto) => {
          const escenaDestino = (opciones && opciones.escena) || this.escena || (contexto && contexto.scene) || null;
          if (escenaDestino) {
            this.escena = escenaDestino;
          }
          this.limpiar();

          const paleta = { ...PALETA_DEFECTO, ...(definicionCargada.paleta || {}) };
          const contextoTexturas = {
            cache: this._cacheTexturas,
            lista: this._texturasCreadas,
            catalogo: this._catalogoAssets
          };
          const clavesPrecarga = [...new Set(Object.values(MAPA_TEXTURAS_GOLDSRC_MODULAR))];
          await Promise.allSettled(
            clavesPrecarga.map(clave => this._catalogoAssets.cargarTexturaGoldSrc(clave, { repetirX: 2, repetirY: 2 }))
          );
          const nodos = definicionCargada.nodos;

          for (let i = 0; i < nodos.length; i += 1) {
            const nodo = nodos[i];
            const { grupo, reporteGoldSrc } = construirModuloTileset3D(nodo, paleta, contextoTexturas);
            this.grupoRaiz.add(grupo);
            this._modulos.push({
              id: nodo.id,
              tipo: nodo.tipo,
              estilo: nodo.estilo || definicionCargada.tema || 'andino',
              grupo,
              reporteGoldSrc
            });
            grupo.traverse(hijo => {
              if (hijo && hijo.name === 'baliza_animada') {
                this._balizasAnimadas.push(hijo);
              }
            });
            reportar((i + 1) / Math.max(1, nodos.length), `Procesando GoldSrc en ${nodo.tipo} (${nodo.id})`);
            await cederCicloAsincrono();
          }

          await this._hidratarObstaculosPackGLB();
          this._reporteGoldSrc = GoldSrcMaterialFactory.aplicarPoliticaEscena(this.grupoRaiz);
          if (this.escena && typeof this.escena.add === 'function' && this.grupoRaiz.parent !== this.escena) {
            this.escena.add(this.grupoRaiz);
          }
          return { modulosEnsamblados: this._modulos.length, reporteGoldSrc: this._reporteGoldSrc };
        }
      },
      {
        etiqueta: `Compilando colisiones OBB y triggers (${etiquetaMapa})...`,
        ejecutar: async reportar => {
          this._colisionesOBB = await construirColisionesOBBAsincronas(definicionCargada, {
            alProgreso: (frac, msg) => {
              reportar(frac * 0.85, msg);
            }
          });
          const listaTriggers = Array.isArray(definicionCargada.triggers) ? definicionCargada.triggers : [];
          this._triggers = listaTriggers.map((t, idx) => crearVolumenTrigger(t, idx));
          this._definicionActual = definicionCargada;
          reportar(1, `${this._colisionesOBB.length} OBBs y ${this._triggers.length} triggers listos`);
          return this.obtenerResumenMapa();
        }
      }
    ];
  }

  obtenerColisionesOBB() {
    return this._colisionesOBB.slice();
  }

  obtenerObstaculosCompatibles() {
    return this._colisionesOBB;
  }

  async evaluarColisionesOBBAsincronas(volumenVehiculo, opciones = {}) {
    const obbVehiculo = volumenVehiculo && volumenVehiculo.ejeX
      ? volumenVehiculo
      : normalizarOBB(volumenVehiculo, numeroSeguro(opciones.margen, 0), numeroSeguro(opciones.escala, ESCALA_HITBOX_OBB));

    if (!obbVehiculo) {
      return { colision: false, impactos: [], roces: [], totalEvaluados: 0 };
    }

    const tamLote = Math.max(1, numeroSeguro(opciones.tamLote, 8));
    const impactos = [];
    const roces = [];

    for (let i = 0; i < this._colisionesOBB.length; i += 1) {
      const col = this._colisionesOBB[i];
      const resultado = detallarInterseccionOBB(obbVehiculo, col.obb, 0, ESCALA_HITBOX_OBB);
      if (resultado.colision) {
        const entrada = {
          id: col.id,
          nodoId: col.nodoId,
          tipoNodo: col.tipoNodo,
          tipo: col.tipo,
          penetracion: resultado.penetracion,
          normal: resultado.normal,
          puntoContacto: resultado.puntoContacto,
          esRoce: resultado.esRoce
        };
        if (resultado.esRoce) {
          roces.push(entrada);
        } else {
          impactos.push(entrada);
        }
      }
      if ((i + 1) % tamLote === 0 && i + 1 < this._colisionesOBB.length) {
        await cederCicloAsincrono();
      }
    }

    return {
      colision: impactos.length > 0,
      impactos,
      roces,
      totalEvaluados: this._colisionesOBB.length
    };
  }

  obtenerTriggers() {
    return this._triggers.map(t => ({
      id: t.id,
      tipo: t.tipo,
      evento: t.evento,
      nodoId: t.nodoId,
      posicion: { ...t.posicion },
      dimensiones: { ...t.dimensiones },
      rotacionY: t.rotacionY,
      unaVez: t.unaVez,
      cooldown: t.cooldown,
      activo: t.activo,
      disparadoAlgunaVez: t.disparadoAlgunaVez,
      datos: { ...t.datos }
    }));
  }

  suscribirTrigger(callback) {
    if (typeof callback === 'function') {
      this._suscriptoresTrigger.add(callback);
    }
    return () => {
      this._suscriptoresTrigger.delete(callback);
    };
  }

  evaluarTriggers(posicionOVolumen, tiempoActual = 0) {
    const sonda = normalizarSondaTrigger(posicionOVolumen);
    if (!sonda || this._triggers.length === 0) {
      return [];
    }

    const ahora = numeroSeguro(tiempoActual, 0);
    const eventosDisparados = [];

    for (const trg of this._triggers) {
      const dentro = intersectanOBB(sonda, trg.obb, 0, 1.0);
      if (dentro) {
        const puedeDisparar =
          (!trg.activo) &&
          (!trg.unaVez || !trg.disparadoAlgunaVez) &&
          (ahora - trg.ultimoDisparo >= trg.cooldown);

        if (puedeDisparar) {
          trg.disparadoAlgunaVez = true;
          trg.ultimoDisparo = ahora;
          const evento = {
            id: trg.id,
            tipo: trg.tipo,
            evento: trg.evento,
            nodoId: trg.nodoId,
            mapaId: this._definicionActual ? this._definicionActual.id : null,
            tiempo: ahora,
            datos: { ...trg.datos }
          };
          eventosDisparados.push(evento);
          for (const cb of this._suscriptoresTrigger) {
            cb(evento);
          }
        }
        trg.activo = true;
      } else {
        trg.activo = false;
      }
    }

    return eventosDisparados;
  }

  actualizar(dt = 0, tiempoTotal = 0) {
    const t = numeroSeguro(tiempoTotal, 0);
    for (let i = 0; i < this._balizasAnimadas.length; i += 1) {
      const baliza = this._balizasAnimadas[i];
      const pulso = 0.85 + 0.25 * Math.sin(t * 5.2 + i * 1.3);
      baliza.scale.setScalar(pulso);
    }
  }

  obtenerModulos() {
    return this._modulos.slice();
  }

  obtenerResumenMapa() {
    const tiposPresentes = Array.from(new Set(this._modulos.map(m => m.tipo)));
    return {
      id: this._definicionActual ? this._definicionActual.id : null,
      nombre: this._definicionActual ? this._definicionActual.nombre : null,
      tema: this._definicionActual ? this._definicionActual.tema : null,
      cantidadNodos: this._modulos.length,
      tiposPresentes,
      cantidadColisionesOBB: this._colisionesOBB.length,
      cantidadTriggers: this._triggers.length,
      obstaculosPackGLB: { ...this._obstaculosPackGLB },
      modulosLote4GLB: { ...this._modulosLote4GLB },
      reporteGoldSrc: { ...this._reporteGoldSrc }
    };
  }

  limpiar() {
    this.grupoRaiz.traverse(nodo => {
      if (!nodo || nodo === this.grupoRaiz) {
        return;
      }
      if (nodo.geometry && typeof nodo.geometry.dispose === 'function') {
        nodo.geometry.dispose();
      }
      if (nodo.material) {
        const materiales = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
        for (const mat of materiales) {
          if (mat) {
            mat.userData = { ...(mat.userData || {}), descartado: true };
          }
          if (mat && typeof mat.dispose === 'function') {
            mat.dispose();
          }
        }
      }
    });

    while (this.grupoRaiz.children.length > 0) {
      this.grupoRaiz.remove(this.grupoRaiz.children[0]);
    }

    for (const tex of this._texturasCreadas) {
      if (tex && typeof tex.dispose === 'function') {
        tex.dispose();
      }
    }
    this._texturasCreadas.length = 0;
    this._cacheTexturas.clear();
    this._modulos.length = 0;
    this._colisionesOBB.length = 0;
    this._triggers.length = 0;
    this._balizasAnimadas.length = 0;
    this._definicionActual = null;
    this._obstaculosPackGLB = { barril_explosivo: 0, caja_carga: 0, roca_andina: 0 };
    this._modulosLote4GLB = {
      puenteModulo: 0,
      tunelMinaModulo: 0,
      farolAndino: 0,
      puestoEntrega: 0,
      arcoAguayo: 0,
      vagonetaMina: 0,
      arbolAndinoPack: 0
    };
    this._reporteGoldSrc = { mallasProcesadas: 0, materialesConvertidos: 0, texturasFiltradas: 0 };

    if (this.grupoRaiz.parent && typeof this.grupoRaiz.parent.remove === 'function') {
      this.grupoRaiz.parent.remove(this.grupoRaiz);
    }
  }

  destruir() {
    this.limpiar();
    this._suscriptoresTrigger.clear();
  }
}

export function crearCargadorMapasModulares(opciones = {}) {
  return new CargadorMapasModulares(opciones);
}
