import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crearColisiones} from './src/colisiones.js';
const caja=x=>({min:{x,y:0,z:0},max:{x:x+1,y:1,z:1}});
function entorno(recupera=true){let x=0, avisos=0, retornos=0, jugando=true; const sistema=crearColisiones({obtenerCajaVehiculo:()=>caja(x),obtenerObstaculos:()=>[{id:'roca',caja:caja(4)},{id:'muro',caja:caja(4)}],avisarChoque:()=>avisos++,volverPuntoSeguro:()=>{retornos++;if(recupera)x=0;},estaJugando:()=>jugando});return {sistema,mover:v=>x=v,estado:()=>[avisos,retornos,x],parar:()=>jugando=false};}
test('sin contacto',()=>{const e=entorno();assert.equal(e.sistema.actualizar(),false);assert.deepEqual(e.estado(),[0,0,0]);});
test('impacto simultáneo y retorno',()=>{const e=entorno();e.mover(4);assert.equal(e.sistema.actualizar(),true);assert.deepEqual(e.estado(),[1,1,0]);});
test('contacto persistente no repite',()=>{const e=entorno(false);e.mover(4);for(let i=0;i<60;i++)e.sistema.actualizar();assert.deepEqual(e.estado(),[1,1,4]);});
test('nuevo impacto tras separación',()=>{const e=entorno();e.mover(4);e.sistema.actualizar();e.mover(4);e.sistema.actualizar();assert.deepEqual(e.estado(),[2,2,0]);});
test('partida detenida y reinicio',()=>{const e=entorno(false);e.mover(4);e.sistema.actualizar();e.sistema.reiniciar();e.sistema.actualizar();e.parar();e.sistema.actualizar();assert.deepEqual(e.estado(),[2,2,4]);});
