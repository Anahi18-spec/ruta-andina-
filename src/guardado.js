export const CLAVE_PERFIL_ACTIVO = 'ruta_andina_perfil_activo';

export const RANURAS_GUARDADO = Object.freeze({
  SLOT_1: 'ruta_andina_slot_1',
  SLOT_2: 'ruta_andina_slot_2',
  SLOT_3: 'ruta_andina_slot_3'
});

export class SistemaGuardado {
  static obtenerRanuraActiva() {
    try {
      return localStorage.getItem(CLAVE_PERFIL_ACTIVO) || RANURAS_GUARDADO.SLOT_1;
    } catch {
      return RANURAS_GUARDADO.SLOT_1;
    }
  }

  static establecerRanuraActiva(slotId) {
    if (!Object.values(RANURAS_GUARDADO).includes(slotId)) return false;
    try {
      localStorage.setItem(CLAVE_PERFIL_ACTIVO, slotId);
      return true;
    } catch {
      return false;
    }
  }

  static generarDatosLimpios(slotId) {
    return {
      slotId,
      creadoEn: Date.now(),
      actualizadoEn: Date.now(),
      progresoCasa: 1,
      dinero: 50,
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
    if (!Object.values(RANURAS_GUARDADO).includes(slotId)) return null;
    try {
      const datosRaw = localStorage.getItem(slotId);
      if (!datosRaw) {
        const nuevoPerfil = this.generarDatosLimpios(slotId);
        this.guardarDatosRanura(slotId, nuevoPerfil);
        return nuevoPerfil;
      }
      return JSON.parse(datosRaw);
    } catch {
      return this.generarDatosLimpios(slotId);
    }
  }

  static guardarDatosRanura(slotId, datos) {
    if (!Object.values(RANURAS_GUARDADO).includes(slotId)) return false;
    try {
      datos.actualizadoEn = Date.now();
      localStorage.setItem(slotId, JSON.stringify(datos));
      return true;
    } catch {
      return false;
    }
  }

  static borrarRanura(slotId) {
    if (!Object.values(RANURAS_GUARDADO).includes(slotId)) return false;
    try {
      const limpio = this.generarDatosLimpios(slotId);
      localStorage.setItem(slotId, JSON.stringify(limpio));
      return true;
    } catch {
      return false;
    }
  }

  static obtenerCatalogoRanuras() {
    return Object.values(RANURAS_GUARDADO).map((slotId, indice) => {
      try {
        const datosRaw = localStorage.getItem(slotId);
        if (!datosRaw) {
          return { slotId, numero: indice + 1, esNueva: true, dinero: 50, progresoCasa: 1 };
        }
        const datos = JSON.parse(datosRaw);
        return {
          slotId,
          numero: indice + 1,
          esNueva: false,
          dinero: datos.dinero,
          progresoCasa: datos.progresoCasa,
          actualizadoEn: datos.actualizadoEn
        };
      } catch {
        return { slotId, numero: indice + 1, esNueva: true, dinero: 50, progresoCasa: 1 };
      }
    });
  }
}
