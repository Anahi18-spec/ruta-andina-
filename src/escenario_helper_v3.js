import * as THREE from 'three';
import { GoldSrcMaterialFactory } from './goldsrc.js';
import { catalogoAssets } from './catalogo_assets.js';
import {
  obtenerPerfilRutaUnico,
  obtenerLargoMapaUnico,
  calcularCentroCarreteraUnico,
  calcularAlturaCarreteraUnico,
  calcularAnchoCarreteraUnico,
  calcularCentroAtajo,
  esPosicionSeguraParaMontana,
  crearGeometriaTaludLateral,
  crearGeometriaAtajoSecreto
} from './diseno_mapas_unicos.js';

export function construirCordilleraSeguraV3(grupo, definicion, texturaRoca, azar, registrarRecurso, vincularTexturaGoldSrc) {
  const largo = obtenerLargoMapaUnico(definicion.id);
  const claveRocaMont = definicion.clima === 'caverna' ? 'rocaMinaCristal' : 'rocaCanon';
  const matNieve = vincularTexturaGoldSrc(
    registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf1f5f9 })),
    'nieve',
    { repetirX: 3, repetirY: 3 }
  );
  const materialesMont = definicion.rocaColores.map((hex) =>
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

  const geoBase = registrarRecurso(new THREE.CylinderGeometry(0.64, 1.0, 0.48, 8));
  const geoMedio = registrarRecurso(new THREE.CylinderGeometry(0.34, 0.68, 0.42, 8));
  const geoCumbre = registrarRecurso(new THREE.ConeGeometry(0.42, 0.48, 7));

  function agregarPico(x, z, radio, alto, conNieve) {
    const mont = new THREE.Group();
    const mat = materialesMont[Math.floor(azar() * materialesMont.length)];
    const yBase = Math.min(0, calcularAlturaCarreteraUnico(definicion.id, z) - 6);

    const n1 = new THREE.Mesh(geoBase, mat);
    n1.scale.set(radio, alto, radio);
    n1.position.y = alto * 0.24;
    mont.add(n1);

    const n2 = new THREE.Mesh(geoMedio, mat);
    n2.scale.set(radio * 0.9, alto * 0.92, radio * 0.9);
    n2.position.y = alto * 0.62;
    mont.add(n2);

    const cima = new THREE.Mesh(geoCumbre, conNieve ? matNieve : mat);
    cima.scale.set(radio * 0.92, alto * 0.52, radio * 0.92);
    cima.position.y = alto * 0.98;
    mont.add(cima);

    mont.position.set(x, yBase, z);
    mont.rotation.y = azar() * Math.PI * 2;
    grupo.add(mont);
  }

  const pasoLateral = 34;
  for (let z = 50; z >= -(largo + 150); z -= pasoLateral) {
    const cx = calcularCentroCarreteraUnico(definicion.id, z);
    for (const lado of [-1, 1]) {
      for (let capa = 0; capa < 2; capa += 1) {
        const zCand = z + (azar() - 0.5) * 22;
        const radio = capa === 0 ? 15 + azar() * 14 : 26 + azar() * 20;
        const alto = capa === 0 ? 28 + azar() * 28 : 52 + azar() * 44;
        const distExtra = capa === 0 ? 24 + azar() * 22 : 60 + azar() * 52;
        const xCand = cx + lado * (radio + distExtra);
        if (!esPosicionSeguraParaMontana(definicion.id, xCand, zCand, radio)) {
          continue;
        }
        const nevada = definicion.clima === 'helado' || definicion.clima === 'atardecer' || alto > 46;
        agregarPico(xCand, zCand, radio, alto, nevada);
      }
    }
  }

  const zHorizonte = -(largo + 185);
  const cxFinal = calcularCentroCarreteraUnico(definicion.id, -largo);
  for (let i = 0; i < 15; i += 1) {
    const frac = (i / 14) - 0.5;
    const xHor = cxFinal + frac * 480 + (azar() - 0.5) * 16;
    const zHor = zHorizonte + Math.abs(frac) * 95;
    const rad = 32 + azar() * 18;
    const alt = 62 + azar() * 42;
    agregarPico(xHor, zHor, rad, alt, true);
  }
}

export function construirBosqueSeguroV3(grupo, definicion, azar, registrarRecurso, vincularTexturaGoldSrc) {
  if (definicion.tipoVegetacion === 'ninguno') {
    return;
  }
  const largo = obtenerLargoMapaUnico(definicion.id);
  const esPalmera = definicion.tipoVegetacion === 'palmera';
  const esTropical = definicion.tipoVegetacion === 'tropical';
  const matTronco = registrarRecurso(
    GoldSrcMaterialFactory.crearMaterialDifuso({ color: esPalmera ? 0x9a6b3f : 0x6b4423 })
  );
  const matCopas = definicion.arbolColores.map((hex) =>
    vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: hex })),
      'follajeAndino',
      { repetirX: 1, repetirY: 1 }
    )
  );
  const matNieveCopa = definicion.arbolNevado
    ? registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf1f5f9 }))
    : null;

  const geoTronco = registrarRecurso(new THREE.CylinderGeometry(esPalmera ? 0.18 : 0.24, 0.36, esPalmera ? 5.0 : 2.2, 6));
  const geoCono1 = registrarRecurso(new THREE.ConeGeometry(1.45, 2.4, 6));
  const geoCono2 = registrarRecurso(new THREE.ConeGeometry(1.05, 1.8, 6));
  const geoHojaPalma = esPalmera ? registrarRecurso(new THREE.BoxGeometry(0.55, 0.12, 2.5)) : null;

  const pasoZ = esTropical ? 14 : 20;
  for (let z = 30; z >= -(largo + 50); z -= pasoZ) {
    const cx = calcularCentroCarreteraUnico(definicion.id, z);
    const anchoMitad = calcularAnchoCarreteraUnico(definicion.id, z) * 0.5;
    const perfil = obtenerPerfilRutaUnico(definicion.id);
    if (z <= perfil.puente.zInicio + 12 && z >= perfil.puente.zFin - 12) {
      continue;
    }
    for (const lado of [-1, 1]) {
      const zA = z + (azar() - 0.5) * 10;
      const dist = anchoMitad + 6.5 + azar() * 24;
      const xA = cx + lado * dist;
      const enAtajo = perfil.atajos.some((at) => {
        if (zA > at.zInicio + 4 || zA < at.zFin - 4) return false;
        return Math.abs(xA - calcularCentroAtajo(definicion.id, at, zA)) < at.ancho * 0.5 + 3.5;
      });
      if (enAtajo) {
        continue;
      }
      const arb = new THREE.Group();
      const tronco = new THREE.Mesh(geoTronco, matTronco);
      tronco.position.y = esPalmera ? 2.5 : 1.1;
      arb.add(tronco);
      const matCopa = matCopas[Math.floor(azar() * matCopas.length)];
      if (esPalmera && geoHojaPalma) {
        for (let k = 0; k < 5; k += 1) {
          const ang = (k / 5) * Math.PI * 2;
          const hoja = new THREE.Mesh(geoHojaPalma, matCopa);
          hoja.position.set(Math.cos(ang) * 1.15, 4.9, Math.sin(ang) * 1.15);
          hoja.rotation.y = -ang;
          hoja.rotation.z = -0.32;
          arb.add(hoja);
        }
      } else {
        const c1 = new THREE.Mesh(geoCono1, matCopa);
        c1.position.y = 2.6;
        const c2 = new THREE.Mesh(geoCono2, matNieveCopa || matCopa);
        c2.position.y = 3.85;
        arb.add(c1, c2);
      }
      arb.position.set(xA, 0, zA);
      arb.scale.setScalar(0.85 + azar() * 0.55);
      arb.rotation.y = azar() * Math.PI * 2;
      grupo.add(arb);
    }
  }
}

export function construirTaludesYAtajosV3(grupo, definicion, registrarRecurso, vincularTexturaGoldSrc) {
  const perfil = obtenerPerfilRutaUnico(definicion.id);
  const matTalud = vincularTexturaGoldSrc(
    registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: definicion.rocaColores[0] || 0x78553a, side: THREE.DoubleSide })),
    definicion.clima === 'caverna' ? 'rocaMinaCristal' : 'rocaCanon',
    { repetirX: 2, repetirY: 28 }
  );

  const pasosPre = Math.max(48, Math.round(Math.abs(perfil.puente.zInicio - 12) / 5));
  const taludPre = new THREE.Mesh(
    registrarRecurso(crearGeometriaTaludLateral(definicion.id, 14, perfil.puente.zInicio, pasosPre, -14)),
    matTalud
  );
  grupo.add(taludPre);

  const pasosPost = Math.max(64, Math.round(Math.abs(-perfil.largo - 16 - perfil.puente.zFin) / 5));
  const taludPost = new THREE.Mesh(
    registrarRecurso(crearGeometriaTaludLateral(definicion.id, perfil.puente.zFin, -perfil.largo - 16, pasosPost, -14)),
    matTalud
  );
  grupo.add(taludPost);

  const matBaliza = registrarRecurso(GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: 0xfbbf24 }));
  const matPoste = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f }));

  for (const atajo of perfil.atajos) {
    const matAtajo = vincularTexturaGoldSrc(
      registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb08968 })),
      atajo.textura || 'trocha',
      { repetirX: 1, repetirY: 16 }
    );
    const mallaAtajo = new THREE.Mesh(
      registrarRecurso(crearGeometriaAtajoSecreto(definicion.id, atajo, 44)),
      matAtajo
    );
    mallaAtajo.receiveShadow = true;
    grupo.add(mallaAtajo);

    for (const zMarco of [atajo.zInicio - 4, atajo.zFin + 4]) {
      const cxA = calcularCentroAtajo(definicion.id, atajo, zMarco);
      const yA = calcularAlturaCarreteraUnico(definicion.id, zMarco);
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(registrarRecurso(new THREE.CylinderGeometry(0.14, 0.18, 2.6, 6)), matPoste);
        p.position.set(cxA + s * (atajo.ancho * 0.5 + 0.4), yA + 1.3, zMarco);
        const l = new THREE.Mesh(registrarRecurso(new THREE.BoxGeometry(0.36, 0.36, 0.36)), matBaliza);
        l.position.set(cxA + s * (atajo.ancho * 0.5 + 0.4), yA + 2.75, zMarco);
        grupo.add(p, l);
      }
    }
  }

  const matBache = registrarRecurso(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x1c1917 }));
  for (const zb of perfil.baches) {
    const cx = calcularCentroCarreteraUnico(definicion.id, zb);
    const yb = calcularAlturaCarreteraUnico(definicion.id, zb);
    const bache = new THREE.Mesh(registrarRecurso(new THREE.CylinderGeometry(1.55, 1.35, 0.08, 8)), matBache);
    bache.position.set(cx + ((Math.abs(zb) % 3) - 1) * 1.4, yb + 0.08, zb);
    grupo.add(bache);
  }
}

export function construirAlpacaDetalladaV3(registrarRecurso, materialAguayo = null) {
  const reg = typeof registrarRecurso === 'function' ? registrarRecurso : (x) => x;
  const grupo = new THREE.Group();
  const fallback = new THREE.Group();
  const matLana = reg(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf4ead4 }));
  const matHocico = reg(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xb28a68 }));
  const matOscuro = reg(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x221c18 }));
  const matManta = materialAguayo || reg(GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xdc2626 }));

  const torso = new THREE.Mesh(reg(new THREE.BoxGeometry(0.62, 0.54, 1.02)), matLana);
  torso.position.set(0, 0.88, 0);
  const manta = new THREE.Mesh(reg(new THREE.BoxGeometry(0.66, 0.22, 0.52)), matManta);
  manta.position.set(0, 0.96, -0.02);
  const cuello = new THREE.Mesh(reg(new THREE.BoxGeometry(0.26, 0.62, 0.26)), matLana);
  cuello.position.set(0, 1.32, 0.44);
  const cabeza = new THREE.Mesh(reg(new THREE.BoxGeometry(0.28, 0.26, 0.30)), matLana);
  cabeza.position.set(0, 1.66, 0.52);
  const hocico = new THREE.Mesh(reg(new THREE.BoxGeometry(0.16, 0.14, 0.16)), matHocico);
  hocico.position.set(0, 1.61, 0.72);
  fallback.add(torso, manta, cuello, cabeza, hocico);

  for (const ex of [-0.1, 0.1]) {
    const oreja = new THREE.Mesh(reg(new THREE.BoxGeometry(0.07, 0.20, 0.08)), matLana);
    oreja.position.set(ex, 1.86, 0.46);
    const borla = new THREE.Mesh(reg(new THREE.BoxGeometry(0.06, 0.08, 0.06)), matManta);
    borla.position.set(ex * 1.4, 1.80, 0.46);
    const ojo = new THREE.Mesh(reg(new THREE.BoxGeometry(0.05, 0.05, 0.04)), matOscuro);
    ojo.position.set(ex * 1.35, 1.68, 0.65);
    fallback.add(oreja, borla, ojo);
  }
  for (const lx of [-0.2, 0.2]) {
    for (const lz of [-0.34, 0.34]) {
      const pata = new THREE.Mesh(reg(new THREE.BoxGeometry(0.15, 0.52, 0.15)), matLana);
      pata.position.set(lx, 0.42, lz);
      const pezuna = new THREE.Mesh(reg(new THREE.BoxGeometry(0.14, 0.16, 0.15)), matOscuro);
      pezuna.position.set(lx, 0.08, lz);
      fallback.add(pata, pezuna);
    }
  }
  grupo.add(fallback);

  if (catalogoAssets && typeof catalogoAssets.cargarModeloGLBGoldSrc === 'function') {
    catalogoAssets
      .cargarModeloGLBGoldSrc('alpacaAndina')
      .then((res) => {
        if (res && res.escena && grupo.parent) {
          GoldSrcMaterialFactory.aplicarPoliticaEscena(res.escena);
          fallback.visible = false;
          grupo.add(res.escena);
        }
      })
      .catch(() => {});
  }
  return grupo;
}
