
export function intersectan(a, b) {
  if (!a || !b || !a.min || !a.max || !b.min || !b.max) return false;
  return ['x', 'y', 'z'].every(e => a.min[e] <= b.max[e] && a.max[e] >= b.min[e]);
}

// Pasa un vector del mundo a las coordenadas locales del vehiculo.
function aLocal(dx, dz, yaw) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { x: dx * c - dz * s, z: dx * s + dz * c };
}

// Circulo contra caja orientada (OBB) en el plano X-Z.
export function circuloVsOBB(circulo, obb) {
  if (!circulo || !obb) return false;
  const local = aLocal(circulo.x - obb.x, circulo.z - obb.z, obb.yaw);
  const cercanoX = Math.max(-obb.hx, Math.min(obb.hx, local.x));
  const cercanoZ = Math.max(-obb.hz, Math.min(obb.hz, local.z));
  const dx = local.x - cercanoX;
  const dz = local.z - cercanoZ;
  return dx * dx + dz * dz <= circulo.radio * circulo.radio;
}

// Caja orientada (OBB) contra caja alineada a los ejes (AABB), por SAT en X-Z.
export function obbVsAABB(obb, caja) {
  if (!obb || !caja || !caja.min || !caja.max) return false;

  const cx = (caja.min.x + caja.max.x) / 2;
  const cz = (caja.min.z + caja.max.z) / 2;
  const bhx = (caja.max.x - caja.min.x) / 2;
  const bhz = (caja.max.z - caja.min.z) / 2;
  const dx = obb.x - cx;
  const dz = obb.z - cz;

  const c = Math.cos(obb.yaw);
  const s = Math.sin(obb.yaw);
  const u = { x: c, z: -s };
  const v = { x: s, z: c };
  const ejes = [{ x: 1, z: 0 }, { x: 0, z: 1 }, u, v];

  for (const eje of ejes) {
    const distancia = Math.abs(dx * eje.x + dz * eje.z);
    const radioOBB = obb.hx * Math.abs(u.x * eje.x + u.z * eje.z)
      + obb.hz * Math.abs(v.x * eje.x + v.z * eje.z);
    const radioCaja = bhx * Math.abs(eje.x) + bhz * Math.abs(eje.z);
    if (distancia > radioOBB + radioCaja) return false;
  }
  return true;
}

function colisiona(formaVehiculo, cajaVehiculo, obstaculo) {
  if (formaVehiculo && obstaculo.forma?.tipo === 'circulo') {
    return circuloVsOBB(obstaculo.forma, formaVehiculo);
  }
  if (formaVehiculo && obstaculo.caja) {
    return obbVsAABB(formaVehiculo, obstaculo.caja);
  }
  return intersectan(cajaVehiculo, obstaculo.caja);
}

export function crearColisiones({
  obtenerCajaVehiculo,
  obtenerFormaVehiculo,
  obtenerObstaculos,
  avisarChoque = () => {},
  volverPuntoSeguro = () => {},
  estaJugando = () => true
}) {
  let contacto = false;

  function obstaculoActual() {
    const forma = obtenerFormaVehiculo?.();
    const caja = obtenerCajaVehiculo?.() ?? null;
    if (!forma && !caja) return null;
    return (obtenerObstaculos() || []).find(o => colisiona(forma, caja, o)) || null;
  }

  return {
    actualizar() {
      if (!estaJugando()) return false;

      const obstaculo = obstaculoActual();
      if (!obstaculo) {
        contacto = false;
        return false;
      }
      if (contacto) return false;

      contacto = true;
      avisarChoque({ obstaculoId: obstaculo.id });
      volverPuntoSeguro();

      // Rearmar solo si el vehiculo realmente quedo fuera de todos los obstaculos.
      contacto = obstaculoActual() !== null;
      return true;
    },
    reiniciar() {
      contacto = false;
    }
  };
}
