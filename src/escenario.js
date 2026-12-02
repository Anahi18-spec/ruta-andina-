import * as THREE from 'three';
// ETAPA 1 - ESCENARIO: carretera, puente, montanas, luces y 3 puestos de entrega.
// Convencion: el vehiculo avanza hacia -Z, la carretera esta centrada en X = 0 y su superficie esta en Y = 0.
// Uso: const escenario = crearEscenario(scene);
// Devuelve: { grupo, ANCHO_CARRETERA, LARGO_CARRETERA, PUENTE, puestos, obstaculos, puestoEn(x, z), estaEnPuente(z) }
// puestos:    [{ id, nombre, color, x, z, radio }]   -> zona de entrega = circulo de centro (x, z) y radio "radio"
// obstaculos: [{ tipo, x, z, radio, caja, mesh }]   -> "caja" es un THREE.Box3 listo para el modulo de colisiones
export const ANCHO_CARRETERA = 8;
export const LARGO_CARRETERA = 320;
export const PUENTE = { zInicio: -120, zFin: -160 };

//Datos de los 3 puestos: cada uno tiene su color, su numero y un cartel
const PUESTOS = [
  { id: 1, nombre: 'PUESTO 1', color: 0x2ecc71, x: 3.2,  z: -70,  radio: 3.2 },
  { id: 2, nombre: 'PUESTO 2', color: 0xf1c40f, x: -3.2, z: -200, radio: 3.2 },
  { id: 3, nombre: 'PUESTO 3', color: 0xe74c3c, x: 3.2,  z: -290, radio: 3.2 }
];

//Obstaculos: siempre hay uno solo por tramo y al menos 10 unidades entre uno y otro, asi siempre se pueden esquivar
const OBSTACULOS = [
  { tipo: 'roca',   x: -2.2, z: -30 },
  { tipo: 'barril', x: 2.5,  z: -42 },
  { tipo: 'roca',   x: 1.8,  z: -52 },
  { tipo: 'tronco', x: -2,   z: -62 },
  { tipo: 'barril', x: -1.5, z: -85 },
  { tipo: 'roca',   x: 2.5,  z: -98 },
  { tipo: 'tronco', x: 2,    z: -108 },
  { tipo: 'barril', x: -2,   z: -135 },
  { tipo: 'roca',   x: 2,    z: -148 },
  { tipo: 'roca',   x: -2.5, z: -172 },
  { tipo: 'tronco', x: -2,   z: -184 },
  { tipo: 'barril', x: 2.5,  z: -212 },
  { tipo: 'roca',   x: -1.8, z: -226 },
  { tipo: 'tronco', x: 2,    z: -240 },
  { tipo: 'barril', x: -2.5, z: -258 },
  { tipo: 'roca',   x: 1.5,  z: -272 },
  { tipo: 'roca',   x: -2,   z: -306 }
];
const RADIO_OBSTACULO = { roca: 1.2, barril: 0.6, tronco: 2.0 };
// Radio real de contacto: sigue la silueta visible, con una pizca de tolerancia.
const RADIO_CONTACTO = { roca: 1.05, barril: 0.48 };
// Caja de colision propia de cada obstaculo (el tronco es ancho pero poco profundo).
const DIMENSIONES_OBSTACULO = {
  roca:   { hx: 1.2, hz: 1.2, alto: 1.8 },
  barril: { hx: 0.6, hz: 0.6, alto: 1.3 },
  tronco: { hx: 2.0, hz: 0.5, alto: 1.1 }
};

//Numeros "al azar" que siempre dan lo mismo, asi todo el equipo ve las mismas montanas
function crearAzar(semilla) {
  let valor = semilla;
  return function () {
    valor = (valor * 1664525 + 1013904223) % 4294967296;
    return valor / 4294967296;
  };
}

//Cartel con el nombre del puesto (se dibuja en un canvas y se usa como textura)
function crearCartel(texto, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#' + color.toString(16).padStart(6, '0');
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 118);
  ctx.fillStyle = 'white';
  ctx.font = 'bold 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 256, 68);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  const cartel = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura }));
  cartel.scale.set(8, 2, 1);
  return cartel;
}

export function crearEscenario(scene) {
  const grupo = new THREE.Group();
  scene.add(grupo);

  //1 Ambiente: fondo, niebla y luces generales (atardecer en la montana)
  scene.background = new THREE.Color(0x1b2a41);
  scene.fog = new THREE.Fog(0x1b2a41, 50, 260);
  grupo.add(new THREE.AmbientLight(0x8899bb, 0.6));
  grupo.add(new THREE.HemisphereLight(0x9bb0d0, 0x2a2a2a, 1.2));
  const sol = new THREE.DirectionalLight(0xffe0b0, 2);
  sol.position.set(-60, 80, 40);
  grupo.add(sol);

  //2 Terreno: dos tramos de suelo y un canon entre ellos (por donde pasa el puente)
  const materialSuelo = new THREE.MeshStandardMaterial({ color: 0x4a4f3a });
  function crearSuelo(zInicio, zFin) {
    const largo = Math.abs(zFin - zInicio);
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(500, largo), materialSuelo);
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.set(0, 0, (zInicio + zFin) / 2);
    grupo.add(suelo);
  }
  crearSuelo(40, PUENTE.zInicio);
  crearSuelo(PUENTE.zFin, -420);
  const largoCanon = PUENTE.zInicio - PUENTE.zFin;
  const zCanon = (PUENTE.zInicio + PUENTE.zFin) / 2;
  const fondoCanon = new THREE.Mesh(
    new THREE.PlaneGeometry(500, largoCanon),
    new THREE.MeshStandardMaterial({ color: 0x15130f })
  );
  fondoCanon.rotation.x = -Math.PI / 2;
  fondoCanon.position.set(0, -14, zCanon);
  grupo.add(fondoCanon);
  const materialPared = new THREE.MeshStandardMaterial({ color: 0x3a3228, side: THREE.DoubleSide });
  for (const z of [PUENTE.zInicio, PUENTE.zFin]) {
    const pared = new THREE.Mesh(new THREE.PlaneGeometry(500, 14), materialPared);
    pared.position.set(0, -7, z);
    grupo.add(pared);
  }

  //3 Carretera: asfalto, linea central amarilla y bordes blancos
  const largoTotal = LARGO_CARRETERA + 10;
  const zCentroCarretera = 10 - largoTotal / 2;
  const carretera = new THREE.Mesh(
    new THREE.PlaneGeometry(ANCHO_CARRETERA, largoTotal),
    new THREE.MeshStandardMaterial({ color: 0x2b2b2e, roughness: 0.9 })
  );
  carretera.rotation.x = -Math.PI / 2;
  carretera.position.set(0, 0.05, zCentroCarretera);
  grupo.add(carretera);
  const materialLineaCentral = new THREE.MeshBasicMaterial({ color: 0xf2d04b });
  for (let z = 0; z > -LARGO_CARRETERA; z -= 8) {
    const raya = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.02, 3), materialLineaCentral);
    raya.position.set(0, 0.1, z - 1.5);
    grupo.add(raya);
  }
  const materialBorde = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const lado of [-1, 1]) {
    const borde = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, largoTotal), materialBorde);
    borde.position.set(lado * (ANCHO_CARRETERA / 2 - 0.3), 0.1, zCentroCarretera);
    grupo.add(borde);
  }

  //3b Banquinas: dan espacio visual a las zonas de entrega sin sacarlas del todo del asfalto.
  const materialBanquina = new THREE.MeshStandardMaterial({ color: 0x5a5348, roughness: 1 });
  function crearBanquina(zInicio, zFin) {
    const largo = Math.abs(zFin - zInicio);
    for (const lado of [-1, 1]) {
      const banquina = new THREE.Mesh(new THREE.PlaneGeometry(2.4, largo), materialBanquina);
      banquina.rotation.x = -Math.PI / 2;
      banquina.position.set(lado * (ANCHO_CARRETERA / 2 + 1.2), 0.03, (zInicio + zFin) / 2);
      grupo.add(banquina);
    }
  }
  crearBanquina(40, PUENTE.zInicio);
  crearBanquina(PUENTE.zFin, -420);

  //3c Arco de largada: referencia visual del inicio de la ruta.
  const materialArco = new THREE.MeshStandardMaterial({ color: 0x8d634b });
  for (const lado of [-1, 1]) {
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6, 0.45), materialArco);
    poste.position.set(lado * 5.6, 3, 2);
    grupo.add(poste);
  }
  const dintel = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.8, 0.55), materialArco);
  dintel.position.set(0, 6.1, 2);
  grupo.add(dintel);
  const cartelInicio = crearCartel('RUTA ANDINA', 0xe6b66d);
  cartelInicio.scale.set(6.5, 1.5, 1);
  cartelInicio.position.set(0, 6.9, 2);
  grupo.add(cartelInicio);

  //4 Puente: cubierta, barandas y pilares sobre el canon
  const materialConcreto = new THREE.MeshStandardMaterial({ color: 0x777777 });
  const cubierta = new THREE.Mesh(new THREE.BoxGeometry(ANCHO_CARRETERA + 3, 0.6, largoCanon), materialConcreto);
  cubierta.position.set(0, -0.3, zCanon);
  grupo.add(cubierta);
  const materialBaranda = new THREE.MeshStandardMaterial({ color: 0xb0b0b0 });
  for (const lado of [-1, 1]) {
    const baranda = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, largoCanon), materialBaranda);
    baranda.position.set(lado * (ANCHO_CARRETERA / 2 + 1.3), 0.45, zCanon);
    grupo.add(baranda);
    for (const dz of [-12, 0, 12]) {
      const pilar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 14, 1.6), materialConcreto);
      pilar.position.set(lado * 3.5, -7, zCanon + dz);
      grupo.add(pilar);
    }
  }

  //5 Montanas: conos con punta nevada, siempre lejos de la carretera y de los puestos
  const azar = crearAzar(7);
  const coloresMontana = [0x5b5f66, 0x6b6257, 0x4e545c];
  const materialesMontana = coloresMontana.map(color => new THREE.MeshStandardMaterial({ color, flatShading: true }));
  const materialNieve = new THREE.MeshStandardMaterial({ color: 0xf2f5f7, flatShading: true });
  function crearMontana(x, z, radio, alto) {
    const material = materialesMontana[Math.floor(azar() * materialesMontana.length)];
    const cuerpo = new THREE.Mesh(new THREE.ConeGeometry(radio, alto, 7), material);
    cuerpo.position.set(x, alto / 2, z);
    cuerpo.rotation.y = azar() * Math.PI;
    grupo.add(cuerpo);
    const nieve = new THREE.Mesh(new THREE.ConeGeometry(radio * 0.3, alto * 0.3, 7), materialNieve);
    nieve.position.set(x, alto * 0.85, z);
    nieve.rotation.y = cuerpo.rotation.y;
    grupo.add(nieve);
  }
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 34; i++) {
      const z = 30 - azar() * 380;
      const radio = 10 + azar() * 18;
      const alto = 25 + azar() * 35;
      const x = lado * (radio + 24 + azar() * 50);
      if (z < PUENTE.zInicio + 30 && z > PUENTE.zFin - 30) continue;
      crearMontana(x, z, radio, alto);
    }
  }
  for (let i = 0; i < 7; i++) {
    crearMontana(-120 + i * 40 + (azar() - 0.5) * 20, -370, 25 + azar() * 10, 50 + azar() * 20);
  }

  //6 Luces de la carretera: farolas cada 30 unidades, una a cada lado
  const materialPoste = new THREE.MeshStandardMaterial({ color: 0x333333 });
  const materialFoco = new THREE.MeshBasicMaterial({ color: 0xfff2b0 });
  let lado = 1;
  let indiceFaro = 0;
  for (let z = -15; z > -LARGO_CARRETERA; z -= 30) {
    const x = lado * (ANCHO_CARRETERA / 2 + 0.6);
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 5, 8), materialPoste);
    poste.position.set(x, 2.5, z);
    grupo.add(poste);
    const foco = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), materialFoco);
    foco.position.set(x, 5.1, z);
    grupo.add(foco);
    // Una luz real cada dos farolas: el resto queda como foco emisivo barato.
    if (indiceFaro % 2 === 0) {
      const luz = new THREE.PointLight(0xffe2a0, 70, 32, 2);
      luz.position.set(x, 5, z);
      grupo.add(luz);
    }
    indiceFaro++;
    lado = -lado;
  }

  //7 Puestos de entrega: base de color, faro alto, cabina con techo y cartel con el nombre
  const puestos = PUESTOS.map(datos => {
    const base = new THREE.Mesh(
      new THREE.CircleGeometry(datos.radio, 32),
      new THREE.MeshStandardMaterial({ color: datos.color })
    );
    base.rotation.x = -Math.PI / 2;
    base.position.set(datos.x, 0.15, datos.z);
    grupo.add(base);
    const anillo = new THREE.Mesh(
      new THREE.RingGeometry(datos.radio - 0.4, datos.radio, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.set(datos.x, 0.2, datos.z);
    grupo.add(anillo);
    const lado = datos.x > 0 ? 1 : -1;
    const xCabina = datos.x + lado * (datos.radio + 2.5);
    const faro = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 12, 12),
      new THREE.MeshBasicMaterial({ color: datos.color, transparent: true, opacity: 0.55 })
    );
    // El faro va al borde de la zona, no en el centro: ahi se estaciona la camioneta.
    faro.position.set(datos.x + lado * (datos.radio + 0.9), 6, datos.z);
    grupo.add(faro);
    const cabina = new THREE.Mesh(
      new THREE.BoxGeometry(3, 2.4, 3),
      new THREE.MeshStandardMaterial({ color: 0xcfc6b8 })
    );
    cabina.position.set(xCabina, 1.2, datos.z);
    grupo.add(cabina);
    const techo = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 1.4, 4),
      new THREE.MeshStandardMaterial({ color: datos.color })
    );
    techo.position.set(xCabina, 3.1, datos.z);
    techo.rotation.y = Math.PI / 4;
    grupo.add(techo);
    const cartel = crearCartel(datos.nombre, datos.color);
    cartel.position.set(datos.x, 13.5, datos.z);
    grupo.add(cartel);
    return { id: datos.id, nombre: datos.nombre, color: datos.color, x: datos.x, z: datos.z, radio: datos.radio };
  });

  //8 Obstaculos: rocas, barriles y troncos en posiciones fijas sobre la carretera
  const materialRoca = new THREE.MeshStandardMaterial({ color: 0x6e6e6e, flatShading: true });
  const materialBarril = new THREE.MeshStandardMaterial({ color: 0xd35400 });
  const materialTronco = new THREE.MeshStandardMaterial({ color: 0x6b4423 });
  const obstaculos = OBSTACULOS.map(datos => {
    const dim = DIMENSIONES_OBSTACULO[datos.tipo];
    let mesh;
    if (datos.tipo === 'roca') {
      mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(1), materialRoca);
      mesh.scale.set(1.2, 0.9, 1.2);
      mesh.position.set(datos.x, 0.8, datos.z);
    } else if (datos.tipo === 'barril') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.1, 12), materialBarril);
      mesh.position.set(datos.x, 0.6, datos.z);
    } else {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 4, 10), materialTronco);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(datos.x, 0.55, datos.z);
    }
    grupo.add(mesh);
    // Forma de contacto: circulo para rocas y barriles, caja orientada para el tronco.
    // La caja AABB queda como respaldo para otras comprobaciones.
    const forma = datos.tipo === 'tronco'
      ? { tipo: 'obb', x: datos.x, z: datos.z, yaw: 0, hx: dim.hx, hz: dim.hz }
      : { tipo: 'circulo', x: datos.x, z: datos.z, radio: RADIO_CONTACTO[datos.tipo] };
    return {
      tipo: datos.tipo,
      x: datos.x,
      z: datos.z,
      radio: RADIO_OBSTACULO[datos.tipo],
      forma: forma,
      caja: new THREE.Box3(
        new THREE.Vector3(datos.x - dim.hx, 0, datos.z - dim.hz),
        new THREE.Vector3(datos.x + dim.hx, dim.alto, datos.z + dim.hz)
      ),
      mesh: mesh
    };
  });

  //9 Funciones utiles para el resto del equipo
  function puestoEn(x, z) {
    for (const puesto of puestos) {
      if (Math.hypot(x - puesto.x, z - puesto.z) < puesto.radio) return puesto;
    }
    return null;
  }
  function estaEnPuente(z) {
    return z <= PUENTE.zInicio && z >= PUENTE.zFin;
  }

  return { grupo, ANCHO_CARRETERA, LARGO_CARRETERA, PUENTE, puestos, obstaculos, puestoEn, estaEnPuente };
}