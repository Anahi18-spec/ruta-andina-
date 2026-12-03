import * as THREE from 'three';
import { GoldSrcMaterialFactory } from './goldsrc.js';
import { catalogoAssets } from './catalogo_assets.js';

function aplicarTexturaAsync(material, clave, repetirX = 1, repetirY = 1) {
  if (!catalogoAssets || typeof catalogoAssets.cargarTexturaGoldSrc !== 'function') {
    return;
  }
  catalogoAssets
    .cargarTexturaGoldSrc(clave, { repetir: repetirX > 1 || repetirY > 1, repetirX, repetirY })
    .then((tex) => {
      if (tex && material) {
        material.map = tex;
        material.color.setHex(0xffffff);
        material.needsUpdate = true;
      }
    })
    .catch(() => {});
}

function hidratarGLBEnGrupo(contenedor, fallback, claveModelo, opciones = {}) {
  if (!catalogoAssets || typeof catalogoAssets.cargarModeloGLBGoldSrc !== 'function') {
    return;
  }
  catalogoAssets
    .cargarModeloGLBGoldSrc(claveModelo)
    .then((res) => {
      if (!res || !res.escena || !contenedor.parent) {
        return;
      }
      const modelo = res.escena;
      if (typeof opciones.escala === 'number') {
        modelo.scale.setScalar(opciones.escala);
      }
      if (typeof opciones.rotY === 'number') {
        modelo.rotation.y = opciones.rotY;
      }
      if (typeof opciones.offsetY === 'number') {
        modelo.position.y = opciones.offsetY;
      }
      GoldSrcMaterialFactory.aplicarPoliticaEscena(modelo);
      if (fallback) {
        fallback.visible = false;
      }
      contenedor.add(modelo);
      if (opciones.mixers && Array.isArray(res.animaciones) && res.animaciones.length > 0) {
        const mixer = new THREE.AnimationMixer(modelo);
        const clip =
          res.animaciones.find((c) => c.name === opciones.animacion) ||
          res.animaciones[0];
        if (clip) {
          mixer.clipAction(clip).play();
          opciones.mixers.push(mixer);
        }
      }
    })
    .catch(() => {});
}

export function construirEscenarioIntroMaestro(contexto, registrarObjeto) {
  const raiz = new THREE.Group();
  raiz.name = 'escena_intro_maestra_goldsrc';
  const mixers = [];
  const particulasHumo = [];

  if (contexto && contexto.scene) {
    contexto.scene.background = new THREE.Color(0x52749c);
    contexto.scene.fog = new THREE.FogExp2(0x7c8ea8, 0.0062);
  }

  const matCielo = GoldSrcMaterialFactory.crearMaterialAutoiluminado({
    color: 0x6b93c2,
    side: THREE.BackSide,
    fog: false
  });
  aplicarTexturaAsync(matCielo, 'cieloAndino', 1, 1);
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(260, 18, 12), matCielo);
  raiz.add(cielo);

  const matTerreno = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x5c7438 });
  aplicarTexturaAsync(matTerreno, 'terrenoPasto', 24, 24);
  const terreno = new THREE.Mesh(new THREE.PlaneGeometry(340, 340, 16, 16), matTerreno);
  terreno.rotation.x = -Math.PI * 0.5;
  terreno.receiveShadow = true;
  raiz.add(terreno);

  const matTrocha = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x8f6b47 });
  aplicarTexturaAsync(matTrocha, 'trocha', 2, 16);
  const camino = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 120), matTrocha);
  camino.rotation.x = -Math.PI * 0.5;
  camino.position.set(3.2, 0.04, -36);
  raiz.add(camino);

  const plaza = new THREE.Mesh(new THREE.CircleGeometry(10.5, 14), matTrocha);
  plaza.rotation.x = -Math.PI * 0.5;
  plaza.position.set(0.4, 0.03, 1.5);
  raiz.add(plaza);

  const matPiedra = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78716c });
  aplicarTexturaAsync(matPiedra, 'piedraInca', 3, 1);
  const cercos = [
    [-8.5, 0.55, -2.5, 0.55, 1.1, 13],
    [-2.5, 0.55, -8.8, 12.5, 1.1, 0.55],
    [8.8, 0.55, -1.0, 0.55, 1.1, 11]
  ];
  for (const [cx, cy, cz, sx, sy, sz] of cercos) {
    const muro = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), matPiedra);
    muro.position.set(cx, cy, cz);
    raiz.add(muro);
  }

  const matRoca = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x6b5142 });
  aplicarTexturaAsync(matRoca, 'rocaCanon', 3, 3);
  const matNieve = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe2e8f0 });
  aplicarTexturaAsync(matNieve, 'nieve', 2, 2);

  for (let i = 0; i < 18; i += 1) {
    const ang = (i / 18) * Math.PI * 2;
    const radioDist = 72 + (i % 3) * 28;
    const anchoBase = 20 + (i % 4) * 7;
    const alto = 32 + (i % 5) * 11;
    const mont = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(anchoBase * 0.45, anchoBase, alto * 0.65, 7), matRoca);
    base.position.y = alto * 0.32;
    const cima = new THREE.Mesh(new THREE.ConeGeometry(anchoBase * 0.48, alto * 0.48, 7), alto > 40 ? matNieve : matRoca);
    cima.position.y = alto * 0.84;
    mont.add(base, cima);
    mont.position.set(Math.cos(ang) * radioDist, -0.5, Math.sin(ang) * radioDist);
    mont.rotation.y = i * 0.7;
    raiz.add(mont);
  }

  const matFollaje = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x4d7c0f });
  aplicarTexturaAsync(matFollaje, 'follajeAndino', 1, 1);
  const matTronco = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x5c3a21 });
  const posicionesArboles = [
    [-11, -6], [-14, 3], [-12, 11], [11, -7], [13, 2], [10, 10], [-7, -14], [12, -16], [-18, -12], [17, -10]
  ];
  for (let i = 0; i < posicionesArboles.length; i += 1) {
    const [ax, az] = posicionesArboles[i];
    const arb = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 6), matTronco);
    t.position.y = 0.9;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.3, 6), matFollaje);
    c1.position.y = 2.4;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.8, 6), matFollaje);
    c2.position.y = 3.5;
    arb.add(t, c1, c2);
    arb.position.set(ax, 0, az);
    arb.scale.setScalar(0.85 + (i % 3) * 0.22);
    raiz.add(arb);
  }

  const choza = new THREE.Group();
  const chozaFallback = new THREE.Group();
  const matAdobe = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xa47148 });
  aplicarTexturaAsync(matAdobe, 'adobe', 2, 2);
  const matCalamina = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x6c757d });
  aplicarTexturaAsync(matCalamina, 'calamina', 2, 2);
  const paredes = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 3.5), matAdobe);
  paredes.position.y = 1.25;
  const techo = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.2, 4.0), matCalamina);
  techo.position.set(0, 2.6, 0);
  techo.rotation.x = 0.08;
  chozaFallback.add(paredes, techo);
  choza.add(chozaFallback);
  choza.position.set(-2.2, 0, 0);
  raiz.add(choza);
  hidratarGLBEnGrupo(choza, chozaFallback, 'casaNivel1', { escala: 1.0 });

  const animita = new THREE.Group();
  const animitaFb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.7), matAdobe);
  animitaFb.position.y = 0.45;
  animita.add(animitaFb);
  animita.position.set(6.8, 0, 4.2);
  animita.rotation.y = -0.4;
  raiz.add(animita);
  hidratarGLBEnGrupo(animita, animitaFb, 'animitaAndina', { escala: 1.0 });

  const llama = new THREE.Group();
  const llamaFb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 1.0), GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xf1e8d6 }));
  llamaFb.position.y = 0.75;
  llama.add(llamaFb);
  llama.position.set(-6.4, 0, 4.4);
  llama.rotation.y = 0.7;
  raiz.add(llama);
  hidratarGLBEnGrupo(llama, llamaFb, 'alpacaAndina', { escala: 1.0, mixers, animacion: 'Idle' });

  const perro = new THREE.Group();
  const perroFb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 0.7), GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x8d5524 }));
  perroFb.position.y = 0.3;
  perro.add(perroFb);
  perro.position.set(-4.6, 0, 5.2);
  perro.rotation.y = 1.1;
  raiz.add(perro);
  hidratarGLBEnGrupo(perro, perroFb, 'perroPastor', { escala: 1.0, mixers, animacion: 'Idle' });

  const fogata = new THREE.Group();
  const matLena = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x3d2314 });
  const matLlama = GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: 0xff7b00 });
  const lena1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.95, 6), matLena);
  lena1.rotation.z = Math.PI * 0.46;
  lena1.position.y = 0.14;
  const lena2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.95, 6), matLena);
  lena2.rotation.x = Math.PI * 0.46;
  lena2.position.y = 0.14;
  const llamaFuego = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.78, 5), matLlama);
  llamaFuego.position.y = 0.46;
  fogata.add(lena1, lena2, llamaFuego);
  fogata.position.set(0.6, 0, 2.6);
  raiz.add(fogata);

  const matHumo = GoldSrcMaterialFactory.crearMaterialAutoiluminado({
    color: 0xd6d3d1,
    transparent: true,
    opacity: 0.55
  });
  for (let i = 0; i < 8; i += 1) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), matHumo);
    puff.position.set(0.6, 0.9 + i * 0.55, 2.6);
    raiz.add(puff);
    particulasHumo.push({ mesh: puff, fase: i / 8 });
  }

  const matCartel = GoldSrcMaterialFactory.crearMaterialAutoiluminado({ color: 0xfef08a, side: THREE.DoubleSide });
  aplicarTexturaAsync(matCartel, 'cartelSeBusca', 1, 1);
  const cartel = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.68, 0.04), matCartel);
  cartel.position.set(-14, 6.2, 12);
  raiz.add(cartel);

  const repartidor = new THREE.Group();
  const repFb = new THREE.Group();
  const matPoncho = GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xc1121f });
  aplicarTexturaAsync(matPoncho, 'aguayo', 1, 1);
  const cuerpo = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 6), matPoncho);
  cuerpo.position.y = 0.75;
  const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xe6b89c }));
  cabeza.position.y = 1.48;
  repFb.add(cuerpo, cabeza);
  const sombrero = new THREE.Group();
  const sombFb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.16, 8), GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x78350f }));
  sombrero.add(sombFb);
  sombrero.position.y = 1.72;
  sombrero.visible = false;
  repartidor.add(repFb, sombrero);
  repartidor.position.set(-1.6, 0, 2.8);
  raiz.add(repartidor);
  hidratarGLBEnGrupo(repartidor, repFb, 'repartidor', { escala: 1.0, mixers, animacion: 'Walk' });
  hidratarGLBEnGrupo(sombrero, sombFb, 'sombreroAndino', { escala: 1.0 });

  const camioneta = new THREE.Group();
  const camFb = new THREE.Group();
  const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.35, 1.7), GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0xd90429 }));
  cabina.position.set(0, 1.05, 0.85);
  const tolva = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 2.1), GoldSrcMaterialFactory.crearMaterialDifuso({ color: 0x8d5524 }));
  tolva.position.set(0, 0.76, -0.95);
  camFb.add(cabina, tolva);
  camioneta.add(camFb);
  camioneta.position.set(3.2, 0, 0.5);
  camioneta.rotation.y = Math.PI;
  raiz.add(camioneta);
  hidratarGLBEnGrupo(camioneta, camFb, 'la-chatita', { escala: 1.0 });

  const luzHemi = new THREE.HemisphereLight(0xfef3c7, 0x453528, 1.05);
  const luzSol = new THREE.DirectionalLight(0xfff1d0, 1.45);
  luzSol.position.set(22, 34, 20);
  const luzFogata = new THREE.PointLight(0xff7b00, 2.2, 14);
  luzFogata.position.set(0.6, 1.15, 2.6);
  raiz.add(luzHemi, luzSol, luzFogata);

  if (typeof registrarObjeto === 'function') {
    registrarObjeto(raiz, contexto && contexto.scene);
  } else if (contexto && contexto.scene) {
    contexto.scene.add(raiz);
  }

  return {
    actores: { choza, fogata, cartel, repartidor, sombrero, camioneta, llama, perro, animita },
    luzFogata,
    mixers,
    particulasHumo,
    llamaFuego
  };
}

export function actualizarEscenarioIntroMaestro(estadoIntro, dt) {
  if (!estadoIntro) {
    return;
  }
  const paso = Math.max(0, Math.min(0.1, Number(dt) || 0));
  if (Array.isArray(estadoIntro.mixers)) {
    for (const m of estadoIntro.mixers) {
      m.update(paso);
    }
  }
  if (Array.isArray(estadoIntro.particulasHumo)) {
    for (const item of estadoIntro.particulasHumo) {
      item.fase = (item.fase + paso * 0.28) % 1;
      const h = item.fase * 4.6;
      item.mesh.position.set(
        0.6 + Math.sin(item.fase * 6.28) * 0.35,
        0.85 + h,
        2.6 + Math.cos(item.fase * 4.2) * 0.25
      );
      const esc = 0.65 + item.fase * 1.45;
      item.mesh.scale.setScalar(esc);
    }
  }
  if (estadoIntro.llamaFuego) {
    const pulso = 0.88 + Math.sin(performance.now() * 0.018) * 0.16;
    estadoIntro.llamaFuego.scale.set(pulso, 0.9 + Math.cos(performance.now() * 0.022) * 0.18, pulso);
  }
}
