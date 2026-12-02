import * as THREE from 'three';

export class GoldSrcMaterialFactory {
  static GoldSrcTexturePolicy(texture, opciones = {}) {
    if (!texture || !texture.isTexture) {
      return texture;
    }

    texture.minFilter = THREE.NearestFilter;
    texture.magFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.anisotropy = 1;

    if (opciones.repetir === true) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
    } else if (opciones.envolturaS !== undefined || opciones.envolturaT !== undefined) {
      if (opciones.envolturaS !== undefined) {
        texture.wrapS = opciones.envolturaS;
      }
      if (opciones.envolturaT !== undefined) {
        texture.wrapT = opciones.envolturaT;
      }
    }

    if (opciones.esColor !== false && texture.colorSpace === THREE.NoColorSpace) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }

    texture.needsUpdate = true;
    return texture;
  }

  static _resolverColor(valor, defecto = 0xffffff) {
    if (valor && valor.isColor) {
      return valor.clone();
    }
    if (valor !== undefined && valor !== null) {
      return new THREE.Color(valor);
    }
    return new THREE.Color(defecto);
  }

  static _esEmisivoPuro(material) {
    if (!material) {
      return false;
    }
    if (material.userData && material.userData.goldSrcAutoiluminado === true) {
      return true;
    }
    if (material.isMeshBasicMaterial) {
      return true;
    }
    const tieneEmisivo = Boolean(
      material.emissive &&
      material.emissive.isColor &&
      (material.emissive.r > 0.05 || material.emissive.g > 0.05 || material.emissive.b > 0.05)
    );
    const intensidad = typeof material.emissiveIntensity === 'number' ? material.emissiveIntensity : 1;
    const baseOscura = Boolean(
      material.color &&
      material.color.isColor &&
      material.color.r < 0.08 &&
      material.color.g < 0.08 &&
      material.color.b < 0.08
    );
    return tieneEmisivo && (intensidad >= 1.35 || (baseOscura && !material.map));
  }

  static crearMaterialDifuso(opciones = {}) {
    const mapaDifuso = opciones.map
      ? GoldSrcMaterialFactory.GoldSrcTexturePolicy(opciones.map, {
          esColor: true,
          repetir: opciones.repetirTextura
        })
      : null;

    const mapaEmisivo = opciones.emissiveMap
      ? GoldSrcMaterialFactory.GoldSrcTexturePolicy(opciones.emissiveMap, {
          esColor: true,
          repetir: opciones.repetirTextura
        })
      : null;

    const mapaAlfa = opciones.alphaMap
      ? GoldSrcMaterialFactory.GoldSrcTexturePolicy(opciones.alphaMap, {
          esColor: false,
          repetir: opciones.repetirTextura
        })
      : null;

    const parametros = {
      color: GoldSrcMaterialFactory._resolverColor(opciones.color, 0xffffff),
      map: mapaDifuso,
      emissive: GoldSrcMaterialFactory._resolverColor(opciones.emissive, 0x000000),
      emissiveMap: mapaEmisivo,
      emissiveIntensity: typeof opciones.emissiveIntensity === 'number' ? opciones.emissiveIntensity : 1,
      alphaMap: mapaAlfa,
      flatShading: true,
      normalMap: null,
      bumpMap: null,
      aoMap: null,
      displacementMap: null,
      envMap: null,
      lightMap: null,
      specularMap: null,
      transparent: Boolean(opciones.transparent),
      opacity: typeof opciones.opacity === 'number' ? opciones.opacity : 1,
      alphaTest: typeof opciones.alphaTest === 'number' ? opciones.alphaTest : 0,
      side: opciones.side !== undefined ? opciones.side : THREE.FrontSide,
      vertexColors: Boolean(opciones.vertexColors),
      fog: opciones.fog !== false,
      wireframe: Boolean(opciones.wireframe),
      depthWrite: opciones.depthWrite !== false,
      depthTest: opciones.depthTest !== false
    };

    if (typeof opciones.name === 'string') {
      parametros.name = opciones.name;
    }
    if (opciones.polygonOffset === true) {
      parametros.polygonOffset = true;
      parametros.polygonOffsetFactor = typeof opciones.polygonOffsetFactor === 'number' ? opciones.polygonOffsetFactor : 1;
      parametros.polygonOffsetUnits = typeof opciones.polygonOffsetUnits === 'number' ? opciones.polygonOffsetUnits : 1;
    }

    const material = new THREE.MeshLambertMaterial(parametros);
    material.userData = {
      ...(opciones.userData || {}),
      goldSrcEstilizado: true,
      goldSrcTipo: 'difuso'
    };
    material.needsUpdate = true;
    return material;
  }

  static crearMaterialAutoiluminado(opciones = {}) {
    const mapaDifuso = opciones.map
      ? GoldSrcMaterialFactory.GoldSrcTexturePolicy(opciones.map, {
          esColor: true,
          repetir: opciones.repetirTextura
        })
      : null;

    const mapaAlfa = opciones.alphaMap
      ? GoldSrcMaterialFactory.GoldSrcTexturePolicy(opciones.alphaMap, {
          esColor: false,
          repetir: opciones.repetirTextura
        })
      : null;

    const parametros = {
      color: GoldSrcMaterialFactory._resolverColor(opciones.color, 0xffffff),
      map: mapaDifuso,
      alphaMap: mapaAlfa,
      aoMap: null,
      envMap: null,
      lightMap: null,
      specularMap: null,
      transparent: Boolean(opciones.transparent),
      opacity: typeof opciones.opacity === 'number' ? opciones.opacity : 1,
      alphaTest: typeof opciones.alphaTest === 'number' ? opciones.alphaTest : 0,
      side: opciones.side !== undefined ? opciones.side : THREE.FrontSide,
      vertexColors: Boolean(opciones.vertexColors),
      fog: opciones.fog !== false,
      wireframe: Boolean(opciones.wireframe),
      depthWrite: opciones.depthWrite !== false,
      depthTest: opciones.depthTest !== false,
      toneMapped: opciones.toneMapped !== undefined ? Boolean(opciones.toneMapped) : false
    };

    if (typeof opciones.name === 'string') {
      parametros.name = opciones.name;
    }
    if (opciones.blending !== undefined) {
      parametros.blending = opciones.blending;
    }

    const material = new THREE.MeshBasicMaterial(parametros);
    material.flatShading = true;
    material.userData = {
      ...(opciones.userData || {}),
      goldSrcEstilizado: true,
      goldSrcTipo: 'autoiluminado',
      goldSrcAutoiluminado: true
    };
    material.needsUpdate = true;
    return material;
  }

  static _limpiarMapasPBRHuerfanos(materialOriginal, mapasConservados) {
    const clavesDescartadas = [
      'normalMap',
      'bumpMap',
      'roughnessMap',
      'metalnessMap',
      'aoMap',
      'displacementMap',
      'envMap',
      'lightMap',
      'specularMap',
      'clearcoatMap',
      'clearcoatRoughnessMap',
      'clearcoatNormalMap',
      'sheenColorMap',
      'sheenRoughnessMap',
      'transmissionMap',
      'thicknessMap',
      'iridescenceMap',
      'iridescenceThicknessMap',
      'anisotropyMap'
    ];

    for (const clave of clavesDescartadas) {
      const tex = materialOriginal[clave];
      if (tex && tex.isTexture && !mapasConservados.has(tex) && typeof tex.dispose === 'function') {
        tex.dispose();
      }
    }
  }

  static convertirMaterial(materialOriginal, opciones = {}) {
    if (!materialOriginal || !materialOriginal.isMaterial) {
      return materialOriginal;
    }

    if (materialOriginal.isSpriteMaterial || materialOriginal.isPointsMaterial || materialOriginal.isLineBasicMaterial) {
      if (materialOriginal.map) {
        GoldSrcMaterialFactory.GoldSrcTexturePolicy(materialOriginal.map, { esColor: true });
      }
      if (materialOriginal.alphaMap) {
        GoldSrcMaterialFactory.GoldSrcTexturePolicy(materialOriginal.alphaMap, { esColor: false });
      }
      materialOriginal.needsUpdate = true;
      return materialOriginal;
    }

    if (materialOriginal.isMeshBasicMaterial) {
      if (materialOriginal.map) {
        GoldSrcMaterialFactory.GoldSrcTexturePolicy(materialOriginal.map, { esColor: true });
      }
      if (materialOriginal.alphaMap) {
        GoldSrcMaterialFactory.GoldSrcTexturePolicy(materialOriginal.alphaMap, { esColor: false });
      }
      materialOriginal.aoMap = null;
      materialOriginal.envMap = null;
      materialOriginal.lightMap = null;
      materialOriginal.specularMap = null;
      materialOriginal.flatShading = true;
      materialOriginal.userData = {
        ...(materialOriginal.userData || {}),
        goldSrcEstilizado: true,
        goldSrcTipo: 'autoiluminado',
        goldSrcAutoiluminado: true
      };
      materialOriginal.needsUpdate = true;
      return materialOriginal;
    }

    if (materialOriginal.isMeshLambertMaterial && !opciones.forzarAutoiluminado) {
      if (materialOriginal.map) {
        GoldSrcMaterialFactory.GoldSrcTexturePolicy(materialOriginal.map, { esColor: true });
      }
      if (materialOriginal.emissiveMap) {
        GoldSrcMaterialFactory.GoldSrcTexturePolicy(materialOriginal.emissiveMap, { esColor: true });
      }
      if (materialOriginal.alphaMap) {
        GoldSrcMaterialFactory.GoldSrcTexturePolicy(materialOriginal.alphaMap, { esColor: false });
      }
      materialOriginal.flatShading = true;
      materialOriginal.normalMap = null;
      materialOriginal.bumpMap = null;
      materialOriginal.aoMap = null;
      materialOriginal.displacementMap = null;
      materialOriginal.envMap = null;
      materialOriginal.lightMap = null;
      materialOriginal.specularMap = null;
      materialOriginal.userData = {
        ...(materialOriginal.userData || {}),
        goldSrcEstilizado: true,
        goldSrcTipo: 'difuso'
      };
      materialOriginal.needsUpdate = true;
      return materialOriginal;
    }

    const debeSerAutoiluminado = Boolean(opciones.forzarAutoiluminado) || GoldSrcMaterialFactory._esEmisivoPuro(materialOriginal);
    const mapasConservados = new Set();
    if (materialOriginal.map) {
      mapasConservados.add(materialOriginal.map);
    }
    if (materialOriginal.alphaMap) {
      mapasConservados.add(materialOriginal.alphaMap);
    }

    let nuevoMaterial;
    if (debeSerAutoiluminado) {
      const colorFinal = materialOriginal.map
        ? GoldSrcMaterialFactory._resolverColor(materialOriginal.color, 0xffffff)
        : GoldSrcMaterialFactory._resolverColor(
            materialOriginal.emissive && materialOriginal.emissive.getHex() !== 0
              ? materialOriginal.emissive
              : materialOriginal.color,
            0xffffff
          );
      const mapaFinal = materialOriginal.emissiveMap || materialOriginal.map || null;
      if (mapaFinal) {
        mapasConservados.add(mapaFinal);
      }

      nuevoMaterial = GoldSrcMaterialFactory.crearMaterialAutoiluminado({
        color: colorFinal,
        map: mapaFinal,
        alphaMap: materialOriginal.alphaMap || null,
        transparent: materialOriginal.transparent,
        opacity: materialOriginal.opacity,
        alphaTest: materialOriginal.alphaTest,
        side: materialOriginal.side,
        vertexColors: materialOriginal.vertexColors,
        fog: materialOriginal.fog,
        wireframe: materialOriginal.wireframe,
        depthWrite: materialOriginal.depthWrite,
        depthTest: materialOriginal.depthTest,
        blending: materialOriginal.blending,
        name: materialOriginal.name,
        userData: materialOriginal.userData
      });
    } else {
      if (materialOriginal.emissiveMap) {
        mapasConservados.add(materialOriginal.emissiveMap);
      }

      nuevoMaterial = GoldSrcMaterialFactory.crearMaterialDifuso({
        color: materialOriginal.color,
        map: materialOriginal.map || null,
        emissive: materialOriginal.emissive,
        emissiveMap: materialOriginal.emissiveMap || null,
        emissiveIntensity: materialOriginal.emissiveIntensity,
        alphaMap: materialOriginal.alphaMap || null,
        transparent: materialOriginal.transparent,
        opacity: materialOriginal.opacity,
        alphaTest: materialOriginal.alphaTest,
        side: materialOriginal.side,
        vertexColors: materialOriginal.vertexColors,
        fog: materialOriginal.fog,
        wireframe: materialOriginal.wireframe,
        depthWrite: materialOriginal.depthWrite,
        depthTest: materialOriginal.depthTest,
        polygonOffset: materialOriginal.polygonOffset,
        polygonOffsetFactor: materialOriginal.polygonOffsetFactor,
        polygonOffsetUnits: materialOriginal.polygonOffsetUnits,
        name: materialOriginal.name,
        userData: materialOriginal.userData
      });
    }

    if (opciones.liberarMapasPBR === true) {
      GoldSrcMaterialFactory._limpiarMapasPBRHuerfanos(materialOriginal, mapasConservados);
    }
    if (opciones.liberarOriginales !== false && typeof materialOriginal.dispose === 'function') {
      materialOriginal.dispose();
    }

    return nuevoMaterial;
  }

  static aplicarPoliticaEscena(grupo3D, opciones = {}) {
    if (!grupo3D || typeof grupo3D.traverse !== 'function') {
      return { mallasProcesadas: 0, materialesConvertidos: 0, texturasFiltradas: 0 };
    }

    const cacheMateriales = new Map();
    const texturasVisitadas = new Set();
    let mallasProcesadas = 0;
    let materialesConvertidos = 0;

    const procesarUno = (mat) => {
      if (!mat || !mat.isMaterial) {
        return mat;
      }
      if (cacheMateriales.has(mat)) {
        return cacheMateriales.get(mat);
      }
      const resultado = GoldSrcMaterialFactory.convertirMaterial(mat, opciones);
      cacheMateriales.set(mat, resultado);
      if (resultado !== mat) {
        materialesConvertidos += 1;
      }
      if (resultado && resultado.map && resultado.map.isTexture) {
        texturasVisitadas.add(resultado.map);
      }
      if (resultado && resultado.emissiveMap && resultado.emissiveMap.isTexture) {
        texturasVisitadas.add(resultado.emissiveMap);
      }
      if (resultado && resultado.alphaMap && resultado.alphaMap.isTexture) {
        texturasVisitadas.add(resultado.alphaMap);
      }
      return resultado;
    };

    grupo3D.traverse((nodo) => {
      if (!nodo) {
        return;
      }
      if (nodo.isScene) {
        if (nodo.background && nodo.background.isTexture) {
          GoldSrcMaterialFactory.GoldSrcTexturePolicy(nodo.background, { esColor: true });
          texturasVisitadas.add(nodo.background);
        }
        if (opciones.limpiarEnvironment !== false && nodo.environment) {
          nodo.environment = null;
        }
      }

      if (!nodo.material) {
        return;
      }

      if (nodo.isMesh || nodo.isSkinnedMesh || nodo.isInstancedMesh) {
        mallasProcesadas += 1;
        if (opciones.desactivarSombrasDinamicas === true) {
          nodo.castShadow = false;
          nodo.receiveShadow = false;
        }
      }

      if (Array.isArray(nodo.material)) {
        nodo.material = nodo.material.map((m) => procesarUno(m));
      } else {
        nodo.material = procesarUno(nodo.material);
      }
    });

    return {
      mallasProcesadas,
      materialesConvertidos,
      texturasFiltradas: texturasVisitadas.size
    };
  }
}

export const GoldSrcTexturePolicy = GoldSrcMaterialFactory.GoldSrcTexturePolicy;