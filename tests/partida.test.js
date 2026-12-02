import test from 'node:test';
import assert from 'node:assert/strict';
import {
  registrarEntrega,
  registrarChoque,
  reiniciarPartida,
  obtenerResumenPartida
} from '../src/partida.js';

function estado() {
  return obtenerResumenPartida();
}

function reiniciar() {
  reiniciarPartida();
}

test('estado inicial con 5 cajas y 0 entregas', () => {
  reiniciar();
  assert.deepEqual(estado(), {
    cajas: 5,
    entregas: 0,
    entregasNecesarias: 3,
    estado: 'jugando'
  });
});

test('registra una entrega detenida y descuenta una caja', () => {
  reiniciar();
  assert.equal(registrarEntrega(1, true), true);
  assert.deepEqual(estado(), {
    cajas: 4,
    entregas: 1,
    entregasNecesarias: 3,
    estado: 'jugando'
  });
});

test('acepta el id como texto numerico', () => {
  reiniciar();
  assert.equal(registrarEntrega('2', true), true);
  assert.equal(estado().entregas, 1);
});

test('no registra entregas en movimiento, con id invalido ni duplicadas', () => {
  reiniciar();
  assert.equal(registrarEntrega(1, false), false);
  assert.equal(registrarEntrega(9, true), false);
  assert.equal(registrarEntrega(1, true), true);
  assert.equal(registrarEntrega(1, true), false);
  assert.equal(estado().entregas, 1);
});

test('tres entregas terminan en victoria con 2 cajas', () => {
  reiniciar();
  registrarEntrega(1, true);
  registrarEntrega(2, true);
  registrarEntrega(3, true);
  assert.deepEqual(estado(), {
    cajas: 2,
    entregas: 3,
    entregasNecesarias: 3,
    estado: 'victoria'
  });
});

test('tres choques sin entregas terminan en derrota', () => {
  reiniciar();
  registrarChoque();
  registrarChoque();
  registrarChoque();
  assert.deepEqual(estado(), {
    cajas: 2,
    entregas: 0,
    entregasNecesarias: 3,
    estado: 'derrota'
  });
});

test('una entrega y tres choques terminan en derrota', () => {
  reiniciar();
  registrarEntrega(1, true);
  registrarChoque();
  registrarChoque();
  registrarChoque();
  assert.deepEqual(estado(), {
    cajas: 1,
    entregas: 1,
    entregasNecesarias: 3,
    estado: 'derrota'
  });
});

test('no se puede actuar despues de terminar', () => {
  reiniciar();
  registrarEntrega(1, true);
  registrarEntrega(2, true);
  registrarEntrega(3, true);
  assert.equal(registrarChoque(), false);
  assert.equal(registrarEntrega(4, true), false);
  assert.equal(estado().estado, 'victoria');
});

test('reiniciar restaura cajas, entregas y estado', () => {
  reiniciar();
  registrarEntrega(1, true);
  registrarChoque();
  reiniciarPartida();
  assert.deepEqual(estado(), {
    cajas: 5,
    entregas: 0,
    entregasNecesarias: 3,
    estado: 'jugando'
  });
});
