import test from 'node:test';
import assert from 'node:assert/strict';
import { crearColisiones, circuloVsOBB, obbVsAABB } from '../src/colisiones.js';

const caja = x => ({ min: { x, y: 0, z: 0 }, max: { x: x + 1, y: 1, z: 1 } });

function entorno(recupera = true) {
  let x = 0;
  let avisos = 0;
  let retornos = 0;
  let jugando = true;

  const sistema = crearColisiones({
    obtenerCajaVehiculo: () => caja(x),
    obtenerObstaculos: () => [
      { id: 'roca', caja: caja(4) },
      { id: 'muro', caja: caja(4) }
    ],
    avisarChoque: () => avisos++,
    volverPuntoSeguro: () => {
      retornos++;
      if (recupera) x = 0;
    },
    estaJugando: () => jugando
  });

  return {
    sistema,
    mover: valor => { x = valor; },
    estado: () => [avisos, retornos, x],
    parar: () => { jugando = false; }
  };
}

test('sin contacto no hace nada', () => {
  const e = entorno();
  assert.equal(e.sistema.actualizar(), false);
  assert.deepEqual(e.estado(), [0, 0, 0]);
});

test('impacto simultaneo y retorno al punto seguro', () => {
  const e = entorno();
  e.mover(4);
  assert.equal(e.sistema.actualizar(), true);
  assert.deepEqual(e.estado(), [1, 1, 0]);
});

test('contacto persistente no repite el aviso', () => {
  const e = entorno(false);
  e.mover(4);
  for (let i = 0; i < 60; i++) e.sistema.actualizar();
  assert.deepEqual(e.estado(), [1, 1, 4]);
});

test('nuevo impacto tras separarse', () => {
  const e = entorno();
  e.mover(4);
  e.sistema.actualizar();
  e.mover(4);
  e.sistema.actualizar();
  assert.deepEqual(e.estado(), [2, 2, 0]);
});

test('partida detenida y reinicio del contacto', () => {
  const e = entorno(false);
  e.mover(4);
  e.sistema.actualizar();
  e.sistema.reiniciar();
  e.sistema.actualizar();
  e.parar();
  e.sistema.actualizar();
  assert.deepEqual(e.estado(), [2, 2, 4]);
});

test('sin obstaculos no falla', () => {
  const sistema = crearColisiones({
    obtenerCajaVehiculo: () => caja(0),
    obtenerObstaculos: () => []
  });
  assert.equal(sistema.actualizar(), false);
});

test('circulo contra caja orientada respeta las esquinas', () => {
  const obb = { x: 0, z: 0, yaw: 0, hx: 1, hz: 2 };
  assert.equal(circuloVsOBB({ x: 1.5, z: 0, radio: 0.6 }, obb), true);
  assert.equal(circuloVsOBB({ x: 1.61, z: 0, radio: 0.6 }, obb), false);
  assert.equal(circuloVsOBB({ x: 1.4, z: 1.4, radio: 0.5 }, obb), true);
  assert.equal(circuloVsOBB({ x: 1.4, z: 2.4, radio: 0.5 }, obb), false);
});

test('caja orientada contra AABB no infla el giro', () => {
  const obb = { x: 0, z: 0, yaw: 0, hx: 1, hz: 1 };
  const cajaCerca = { min: { x: 1.2, z: -0.5 }, max: { x: 2.2, z: 0.5 } };
  const cajaTocando = { min: { x: 0.9, z: -0.5 }, max: { x: 2.2, z: 0.5 } };
  assert.equal(obbVsAABB(obb, cajaCerca), false);
  assert.equal(obbVsAABB(obb, cajaTocando), true);
});

test('usa la forma del obstaculo y no su caja envolvente', () => {
  let choques = 0;
  const sistema = crearColisiones({
    obtenerFormaVehiculo: () => ({ x: 0, z: 0, yaw: 0, hx: 1, hz: 2 }),
    obtenerCajaVehiculo: () => caja(0),
    obtenerObstaculos: () => [{
      id: 'barril',
      forma: { tipo: 'circulo', x: 1.8, z: 1.9, radio: 0.5 },
      caja: caja(0.5)
    }],
    avisarChoque: () => choques++,
    volverPuntoSeguro: () => {}
  });

  // La esquina del AABB del vehiculo llegaria, pero el circulo visible no.
  assert.equal(sistema.actualizar(), false);
  assert.equal(choques, 0);
});

