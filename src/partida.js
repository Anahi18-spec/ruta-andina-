const cajasIniciales = 5;
const entregasNecesarias = 3;

let cajasRestantes = cajasIniciales;
const puestosAtendidos = new Set();

function registrarEntrega(puestoId, camionetaDetenida) {
  if (obtenerEstadoPartida() !== "jugando") {
  return false;
  }
  if (![1, 2, 3].includes(puestoId)) {
    return false;
  }

  if (!camionetaDetenida) {
    return false;
  }
  if (puestosAtendidos.has(puestoId)) {
    return false;
  }

  puestosAtendidos.add(puestoId);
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
}

function obtenerResumenPartida() {
  return {
    cajas: cajasRestantes,
    entregas: puestosAtendidos.size,
    entregasNecesarias: entregasNecesarias,
    estado: obtenerEstadoPartida()
  };
}

export {
  registrarEntrega,
  registrarChoque,
  reiniciarPartida,
  obtenerResumenPartida
};