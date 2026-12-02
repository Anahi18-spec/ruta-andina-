export const CAJAS_INICIALES = 5;
export const ENTREGAS_NECESARIAS = 3;

const cajasIniciales = CAJAS_INICIALES;
const entregasNecesarias = ENTREGAS_NECESARIAS;

let cajasRestantes = cajasIniciales;
const puestosAtendidos = new Set();

function registrarEntrega(puestoId, camionetaDetenida) {
  const id = Number(puestoId);

  if (obtenerEstadoPartida() !== "jugando") {
    return false;
  }
  if (![1, 2, 3].includes(id)) {
    return false;
  }

  if (!camionetaDetenida) {
    return false;
  }
  if (puestosAtendidos.has(id)) {
    return false;
  }

  puestosAtendidos.add(id);
  cajasRestantes -= 1;
  return true;
}

function obtenerEstadoPartida() {
  const entregasPendientes = entregasNecesarias - puestosAtendidos.size;

  if (entregasPendientes === 0) {
    return "victoria";
  }

  if (cajasRestantes < entregasPendientes) {
    return "derrota";
  }

  return "jugando";
}

function registrarChoque() {
  if (obtenerEstadoPartida() !== "jugando") {
    return false;
  }

  cajasRestantes -= 1;
  return true;
}

function reiniciarPartida() {
  cajasRestantes = cajasIniciales;
  puestosAtendidos.clear();
  return obtenerResumenPartida();
}

function obtenerResumenPartida() {
  return {
    cajas: cajasRestantes,
    entregas: puestosAtendidos.size,
    entregasNecesarias: entregasNecesarias,
    estado: obtenerEstadoPartida()
  };
}

function estaPuestoAtendido(puestoId) {
  return puestosAtendidos.has(Number(puestoId));
}

export {
  registrarEntrega,
  registrarChoque,
  reiniciarPartida,
  obtenerResumenPartida,
  estaPuestoAtendido
};