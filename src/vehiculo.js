import * as THREE from 'three';

// Vehiculo de entregas: posicion, orientacion, velocidad y caja AABB.
// Convencion del escenario: avanza hacia -Z, la carretera esta centrada en X = 0.
const INICIO = { x: 0, z: 8, yaw: 0 };
const VELOCIDAD_MAXIMA = 14;
const VELOCIDAD_REVERSA = -6;
const ACELERACION = 8;
const FRENADO = 5;
const ROZAMIENTO = 3.2;
const GIRO = 1.7;

function crearRueda(material, x, z) {
  const rueda = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12),
    material
  );
  rueda.rotation.z = Math.PI / 2;
  rueda.position.set(x, 0.38, z);
  return rueda;
}

export function crearVehiculo(scene) {
  const grupo = new THREE.Group();
  grupo.name = 'camioneta';
  scene.add(grupo);

  const materialChasis = new THREE.MeshStandardMaterial({ color: 0x243033, roughness: 0.9 });
  const materialCarroceria = new THREE.MeshStandardMaterial({ color: 0xd6a24e, roughness: 0.65, metalness: 0.1 });
  const materialCabina = new THREE.MeshStandardMaterial({ color: 0xc58f42, roughness: 0.6, metalness: 0.1 });
  const materialVidrio = new THREE.MeshStandardMaterial({ color: 0x355a62, roughness: 0.2, metalness: 0.35 });
  const materialFaro = new THREE.MeshBasicMaterial({ color: 0xfff0bb });
  const materialLuzTrasera = new THREE.MeshBasicMaterial({ color: 0xb54236 });
  const materialSombra = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false });

  function caja(ancho, alto, largo, material, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, largo), material);
    mesh.position.set(x, y, z);
    grupo.add(mesh);
    return mesh;
  }

  // Chasis, cabina y furgon de carga.
  caja(2.0, 0.28, 3.9, materialChasis, 0, 0.45, 0);
  caja(1.9, 0.9, 1.7, materialCabina, 0, 1.05, -0.9);
  caja(2.05, 1.1, 1.85, materialCarroceria, 0, 1.15, 0.95);
  caja(1.55, 0.5, 0.05, materialVidrio, 0, 1.35, -1.76);
  caja(0.04, 0.44, 1.15, materialVidrio, -0.96, 1.34, -0.9);
  caja(0.04, 0.44, 1.15, materialVidrio, 0.96, 1.34, -0.9);
  caja(2.1, 0.16, 0.2, materialChasis, 0, 0.42, -1.98);
  caja(2.1, 0.16, 0.2, materialChasis, 0, 0.42, 1.98);

  for (const x of [-0.63, 0.63]) {
    caja(0.36, 0.24, 0.08, materialFaro, x, 0.84, -1.99);
    caja(0.32, 0.22, 0.08, materialLuzTrasera, x, 0.9, 1.89);
  }

  for (const x of [-1.02, 1.02]) {
    for (const z of [-1.3, 1.3]) grupo.add(crearRueda(materialChasis, x, z));
  }

  // Mancha de sombra barata para asentar el vehiculo.
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), materialSombra);
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = 0.07;
  grupo.add(sombra);

  let x = INICIO.x;
  let z = INICIO.z;
  let yaw = INICIO.yaw;
  let velocidad = 0;
  const puntoSeguro = { ...INICIO };

  function sincronizar() {
    grupo.position.set(x, 0, z);
    grupo.rotation.y = yaw;
  }

  function actualizar(dt, entrada = {}) {
    const gas = (entrada.adelante ? 1 : 0) - (entrada.atras ? 1 : 0);
    if (gas > 0) velocidad += ACELERACION * dt;
    else if (gas < 0) velocidad -= FRENADO * dt;
    else {
      velocidad *= Math.exp(-ROZAMIENTO * dt);
      // Solo se detiene solo cuando no hay entrada; si no, la reversa nunca arrancaria.
      if (Math.abs(velocidad) < 0.05) velocidad = 0;
    }

    velocidad = Math.max(VELOCIDAD_REVERSA, Math.min(VELOCIDAD_MAXIMA, velocidad));

    const giro = (entrada.izquierda ? 1 : 0) - (entrada.derecha ? 1 : 0);
    if (giro !== 0 && velocidad !== 0) {
      const factor = Math.min(1, Math.abs(velocidad) / 2.5);
      yaw += giro * GIRO * factor * Math.sign(velocidad) * dt;
    }

    x -= Math.sin(yaw) * velocidad * dt;
    z -= Math.cos(yaw) * velocidad * dt;
    sincronizar();
  }

  // Caja conservadora en coordenadas mundiales, tambien cuando el vehiculo gira.
  // Se usa solo como respaldo; la forma orientada evita choques invisibles en las esquinas.
  function cajaAABB(padding = 0) {
    const c = Math.abs(Math.cos(yaw));
    const s = Math.abs(Math.sin(yaw));
    const hx = c * 1.15 + s * 2.05 + padding;
    const hz = s * 1.15 + c * 2.05 + padding;
    return new THREE.Box3(
      new THREE.Vector3(x - hx, 0, z - hz),
      new THREE.Vector3(x + hx, 2.1, z + hz)
    );
  }

  // Caja orientada que sigue el giro real de la camioneta (sin esquinas infladas).
  function formaOBB() {
    return { x: x, z: z, yaw: yaw, hx: 1.03, hz: 2.04 };
  }

  function guardarPuntoSeguro() {
    puntoSeguro.x = x;
    puntoSeguro.z = z;
    puntoSeguro.yaw = yaw;
  }

  function volverPuntoSeguro() {
    x = puntoSeguro.x;
    z = puntoSeguro.z;
    yaw = puntoSeguro.yaw;
    velocidad = 0;
    sincronizar();
  }

  function reiniciar() {
    x = INICIO.x;
    z = INICIO.z;
    yaw = INICIO.yaw;
    velocidad = 0;
    Object.assign(puntoSeguro, INICIO);
    sincronizar();
  }

  // Utilidad de depuracion/reaparicion: deja el vehiculo detenido en un punto.
  function colocarEn(nuevoX, nuevoZ, nuevoYaw = yaw) {
    x = nuevoX;
    z = nuevoZ;
    yaw = nuevoYaw;
    velocidad = 0;
    sincronizar();
  }

  sincronizar();

  return {
    grupo,
    actualizar,
    cajaAABB,
    formaOBB,
    guardarPuntoSeguro,
    volverPuntoSeguro,
    reiniciar,
    colocarEn,
    get x() { return x; },
    get z() { return z; },
    get yaw() { return yaw; },
    get velocidad() { return velocidad; },
    get velocidadKmh() { return Math.abs(velocidad) * 3.6; },
    estaDetenido() { return Math.abs(velocidad) < 0.2; }
  };
}
