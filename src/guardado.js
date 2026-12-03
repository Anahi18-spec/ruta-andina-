export const CLAVE_PERFIL_ACTIVO = 'ruta_andina_perfil_activo';

export const RANURAS_GUARDADO = Object.freeze({
  SLOT_1: 'ruta_andina_slot_1',
  SLOT_2: 'ruta_andina_slot_2',
  SLOT_3: 'ruta_andina_slot_3'
});

export class SistemaGuardado {
  static _resolverClaveRanura(slotId) {
    if (!slotId || typeof slotId !== 'string') return null;
    if (Object.prototype.hasOwnProperty.call(RANURAS_GUARDADO, slotId)) {
      return RANURAS_GUARDADO[slotId];
    }
    if (Object.values(RANURAS_GUARDADO).includes(slotId)) {
      return slotId;
    }
    return null;
  }

  static obtenerRanuraActiva() {
    try {
      return localStorage.getItem(CLAVE_PERFIL_ACTIVO) || RANURAS_GUARDADO.SLOT_1;
    } catch {
      return RANURAS_GUARDADO.SLOT_1;
    }
  }

  static establecerRanuraActiva(slotId) {
    const clave = this._resolverClaveRanura(slotId);
    if (!clave) return false;
    try {
      localStorage.setItem(CLAVE_PERFIL_ACTIVO, clave);
      return true;
    } catch {
      return false;
    }
  }

  static generarDatosLimpios(slotId) {
    const clave = this._resolverClaveRanura(slotId) || RANURAS_GUARDADO.SLOT_1;
    return {
      slotId: clave,
      creadoEn: Date.now(),
      actualizadoEn: Date.now(),
      progresoCasa: 1,
      nivelCasa: 1,
      dinero: 50,
      mapaActual: 'valle-del-condor',
      entregasTotales: 0,
      vehiculoActual: 'la-chatita',
      logrosDesbloqueados: [],
      recordsMapas: {},
      garaje: {
        'la-chatita': { comprado: true, mejoras: { motor: 0, neumaticos: 0, turbo: 0 }, pintura: 'estandar', sombrero: 'ninguno' },
        'el-toro': { comprado: false, mejoras: { motor: 0, neumaticos: 0, turbo: 0 }, pintura: 'estandar', sombrero: 'ninguno' },
        'el-condor': { comprado: false, mejoras: { motor: 0, neumaticos: 0, turbo: 0 }, pintura: 'estandar', sombrero: 'ninguno' },
        'el-titan': { comprado: false, mejoras: { motor: 0, neumaticos: 0, turbo: 0 }, pintura: 'estandar', sombrero: 'ninguno' }
      }
    };
  }

  static cargarDatosRanura(slotId) {
    const clave = this._resolverClaveRanura(slotId);
    if (!clave) return null;
    try {
      const datosRaw = localStorage.getItem(clave);
      if (!datosRaw) {
        const nuevoPerfil = this.generarDatosLimpios(clave);
        this.guardarDatosRanura(clave, nuevoPerfil);
        return nuevoPerfil;
      }
      return JSON.parse(datosRaw);
    } catch {
      return this.generarDatosLimpios(clave);
    }
  }

  static guardarDatosRanura(slotId, datos) {
    const clave = this._resolverClaveRanura(slotId);
    if (!clave || !datos || typeof datos !== 'object') return false;
    try {
      datos.actualizadoEn = Date.now();
      localStorage.setItem(clave, JSON.stringify(datos));
      return true;
    } catch {
      return false;
    }
  }

  static borrarRanura(slotId) {
    const clave = this._resolverClaveRanura(slotId);
    if (!clave) return false;
    try {
      localStorage.removeItem(clave);
      if (localStorage.getItem(CLAVE_PERFIL_ACTIVO) === clave) {
        localStorage.removeItem(CLAVE_PERFIL_ACTIVO);
      }
      return true;
    } catch {
      return false;
    }
  }

  static borrarTodoProgreso() {
    const claves = [
      CLAVE_PERFIL_ACTIVO,
      ...Object.values(RANURAS_GUARDADO),
      'ruta-andina-progreso-v2',
      'ruta-andina-records-v1',
      'ruta-andina-mapa-actual-v1'
    ];
    try {
      for (const c of claves) {
        localStorage.removeItem(c);
      }
      return true;
    } catch {
      return false;
    }
  }

  static obtenerCatalogoRanuras() {
    return Object.entries(RANURAS_GUARDADO).map(([id, slotId], indice) => {
      try {
        const datosRaw = localStorage.getItem(slotId);
        if (!datosRaw) {
          return {
            id,
            slotId,
            numero: indice + 1,
            esNueva: true,
            ocupada: false,
            dinero: 50,
            progresoCasa: 1,
            nivelCasa: 1,
            mapaActual: 'valle-del-condor',
            entregas: 0
          };
        }
        const datos = JSON.parse(datosRaw);
        return {
          id,
          slotId,
          numero: indice + 1,
          esNueva: false,
          ocupada: true,
          dinero: Number(datos.dinero ?? 50),
          progresoCasa: Number(datos.progresoCasa ?? datos.nivelCasa ?? 1),
          nivelCasa: Number(datos.nivelCasa ?? datos.progresoCasa ?? 1),
          mapaActual: datos.mapaActual || 'valle-del-condor',
          entregas: Number(datos.entregasTotales ?? 0),
          actualizadoEn: datos.actualizadoEn,
          datos
        };
      } catch {
        return {
          id,
          slotId,
          numero: indice + 1,
          esNueva: true,
          ocupada: false,
          dinero: 50,
          progresoCasa: 1,
          nivelCasa: 1,
          mapaActual: 'valle-del-condor',
          entregas: 0
        };
      }
    });
  }
}
