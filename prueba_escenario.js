import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearEscenario } from './src/escenario.js';
//1 Escena, camara y renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 6, 20);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
//2 Escenario de la Etapa 1
const escenario = crearEscenario(scene);
console.log(escenario);
//3 Camara con mouse para recorrer el escenario
const controles = new OrbitControls(camera, renderer.domElement);
controles.maxDistance = 400;
controles.target.set(0, 2, -40);
controles.update();
//4 Teclas 1 a 5: saltar a puntos de vista [camara x, y, z, objetivo x, y, z]
const vistas = {
  '1': [0, 6, 20, 0, 2, -40],
  '2': [15, 10, -100, 0, -2, -140],
  '3': [-10, 6, -52, 8, 3, -70],
  '4': [10, 6, -182, -8, 3, -200],
  '5': [-10, 6, -272, 8, 3, -290]
};
addEventListener('keydown', e => {
  const v = vistas[e.key];
  if (!v) return;
  camera.position.set(v[0], v[1], v[2]);
  controles.target.set(v[3], v[4], v[5]);
  controles.update();
});
//5 Bucle
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});