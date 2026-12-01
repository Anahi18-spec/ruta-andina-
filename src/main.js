import * as THREE from "three";
import { crearEscenario } from "./escenario.js";
import { obtenerResumenPartida } from "./partida.js";

const escena = new THREE.Scene();
const escenario = crearEscenario(escena);

const camara = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
camara.position.set(0, 7, 10);
camara.lookAt(0, 0, -20);

const renderizador = new THREE.WebGLRenderer({ antialias: true });
renderizador.setSize(innerWidth, innerHeight);
document.body.appendChild(renderizador.domElement);
renderizador.render(escena, camara);

const primerPuesto = escenario.puestos[0];
console.log("Puesto detectado:", escenario.puestoEn(primerPuesto.x, primerPuesto.z)?.id);
console.log("Estado inicial:", obtenerResumenPartida());