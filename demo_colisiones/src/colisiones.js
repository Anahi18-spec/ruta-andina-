
export function intersectan(a,b) {
  return ['x','y','z'].every(e => a.min[e] <= b.max[e] && a.max[e] >= b.min[e]);
}
export function crearColisiones({obtenerCajaVehiculo, obtenerObstaculos, avisarChoque, volverPuntoSeguro, estaJugando = () => true}) {
  let contacto = false;
  return {
    actualizar() {
      if (!estaJugando()) return false;
      const caja = obtenerCajaVehiculo();
      const obstaculo = obtenerObstaculos().find(o => intersectan(caja,o.caja));
      if (!obstaculo) { contacto = false; return false; }
      if (contacto) return false;
      contacto = true;
      avisarChoque({obstaculoId: obstaculo.id});
      volverPuntoSeguro();
      // Rearmar solo si el vehículo realmente quedó fuera de todos los obstáculos.
      const nuevaCaja = obtenerCajaVehiculo();
      contacto = obtenerObstaculos().some(o => intersectan(nuevaCaja,o.caja));
      return true;
    },
    reiniciar() { contacto = false; }
  };
}
