import * as THREE from 'three';

export const ESTADOS_JUEGO = Object.freeze({
  INITIAL_MENU: 'INITIAL_MENU',
  INTRO_CINEMATIC: 'INTRO_CINEMATIC',
  LOADING_SCREEN: 'LOADING_SCREEN',
  GAMEPLAY: 'GAMEPLAY'
});

export class EstadoJuegoBase {
  constructor(id) {
    if (!id || typeof id !== 'string') {
      throw new Error('Identificador de estado invalido.');
    }
    this.id = id;
    this._listeners = [];
    this._objetosRegistrados = new Set();
    this._recursosRegistrados = new Set();
  }

  registrarListener(objetivo, evento, manejador, opciones = false) {
    if (!objetivo || typeof objetivo.addEventListener !== 'function') {
      return;
    }
    objetivo.addEventListener(evento, manejador, opciones);
    this._listeners.push({ objetivo, evento, manejador, opciones });
  }

  registrarObjetoEscena(objeto, escena = null) {
    if (!objeto) {
      return objeto;
    }
    this._objetosRegistrados.add(objeto);
    if (escena && typeof escena.add === 'function' && objeto.parent !== escena) {
      escena.add(objeto);
    }
    return objeto;
  }

  registrarRecurso(recurso) {
    if (recurso && typeof recurso.dispose === 'function') {
      this._recursosRegistrados.add(recurso);
    }
    return recurso;
  }

  liberarRecursosRegistrados(escena = null) {
    for (const item of this._listeners) {
      if (item.objetivo && typeof item.objetivo.removeEventListener === 'function') {
        item.objetivo.removeEventListener(item.evento, item.manejador, item.opciones);
      }
    }
    this._listeners.length = 0;

    for (const obj of this._objetosRegistrados) {
      if (obj && typeof obj.traverse === 'function') {
        obj.traverse((nodo) => {
          if (nodo.geometry && typeof nodo.geometry.dispose === 'function') {
            nodo.geometry.dispose();
          }
          if (nodo.material) {
            const materiales = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
            for (const mat of materiales) {
              if (!mat) continue;
              for (const clave of Object.keys(mat)) {
                const valor = mat[clave];
                if (valor && valor.isTexture && typeof valor.dispose === 'function') {
                  valor.dispose();
                }
              }
              if (typeof mat.dispose === 'function') {
                mat.dispose();
              }
            }
          }
        });
      }
      if (obj && obj.parent && typeof obj.parent.remove === 'function') {
        obj.parent.remove(obj);
      } else if (escena && typeof escena.remove === 'function') {
        escena.remove(obj);
      }
    }
    this._objetosRegistrados.clear();

    for (const rec of this._recursosRegistrados) {
      if (rec && typeof rec.dispose === 'function') {
        rec.dispose();
      }
    }
    this._recursosRegistrados.clear();
  }

  async alEntrar(contexto, payload = {}) {}

  actualizar(dt, contexto) {}

  renderizar(contexto) {
    if (contexto && contexto.renderer && contexto.scene && contexto.camera) {
      contexto.renderer.render(contexto.scene, contexto.camera);
    }
  }

  async alSalir(contexto) {}
}

export class GameStateMachine {
  constructor(contextoInicial = {}) {
    this.contexto = {
      scene: contextoInicial.scene || new THREE.Scene(),
      camera: contextoInicial.camera || null,
      renderer: contextoInicial.renderer || null,
      datosCompartidos: contextoInicial.datosCompartidos || {},
      fsm: this
    };
    this._estados = new Map();
    this._estadoActual = null;
    this._idActual = null;
    this._enTransicion = false;
    this._simulacionBloqueada = false;
    this._observadores = new Set();
    this._colaTransicion = null;
    this._tokenTransicion = 0;
  }

  registrarEstado(estado) {
    if (!estado || typeof estado.id !== 'string') {
      throw new Error('El estado registrado debe contener una propiedad id valida.');
    }
    this._estados.set(estado.id, estado);
    return this;
  }

  registrarEstados(listaEstados = []) {
    for (const est of listaEstados) {
      this.registrarEstado(est);
    }
    return this;
  }

  obtenerEstadoActual() {
    return this._estadoActual;
  }

  obtenerIdEstadoActual() {
    return this._idActual;
  }

  estaEnTransicion() {
    return this._enTransicion;
  }

  estaSimulacionBloqueada() {
    return this._simulacionBloqueada || this._enTransicion || this._idActual === ESTADOS_JUEGO.LOADING_SCREEN;
  }

  suscribirCambioEstado(callback) {
    if (typeof callback === 'function') {
      this._observadores.add(callback);
    }
    return () => {
      this._observadores.delete(callback);
    };
  }

  _notificarCambio(anteriorId, nuevoId, payload) {
    for (const cb of this._observadores) {
      cb({ anterior: anteriorId, actual: nuevoId, payload, contexto: this.contexto });
    }
  }

  async cambiarEstado(nuevoId, payload = {}) {
    const estadoDestino = this._estados.get(nuevoId);
    if (!estadoDestino) {
      throw new Error(`Estado no registrado en GameStateMachine: ${nuevoId}`);
    }

    if (this._enTransicion) {
      this._colaTransicion = { nuevoId, payload };
      return false;
    }

    this._enTransicion = true;
    const token = ++this._tokenTransicion;
    const anteriorId = this._idActual;
    const estadoAnterior = this._estadoActual;

    try {
      if (estadoAnterior) {
        if (typeof estadoAnterior.alSalir === 'function') {
          await estadoAnterior.alSalir(this.contexto);
        }
        if (typeof estadoAnterior.liberarRecursosRegistrados === 'function') {
          estadoAnterior.liberarRecursosRegistrados(this.contexto.scene);
        }
      }

      if (token !== this._tokenTransicion) {
        return false;
      }

      this._estadoActual = estadoDestino;
      this._idActual = nuevoId;
      this._simulacionBloqueada = nuevoId === ESTADOS_JUEGO.LOADING_SCREEN;

      if (typeof estadoDestino.alEntrar === 'function') {
        await estadoDestino.alEntrar(this.contexto, payload);
      }

      if (nuevoId !== ESTADOS_JUEGO.LOADING_SCREEN) {
        this._simulacionBloqueada = false;
      }

      this._notificarCambio(anteriorId, nuevoId, payload);
      return true;
    } finally {
      this._enTransicion = false;
      if (this._colaTransicion) {
        const pendiente = this._colaTransicion;
        this._colaTransicion = null;
        await this.cambiarEstado(pendiente.nuevoId, pendiente.payload);
      }
    }
  }

  async transicionarConCarga(idDestino, tareasCarga = [], payloadDestino = {}) {
    const existeLoading = this._estados.has(ESTADOS_JUEGO.LOADING_SCREEN);
    if (!existeLoading) {
      return this.cambiarEstado(idDestino, payloadDestino);
    }

    const listaTareas = Array.isArray(tareasCarga) ? tareasCarga : [tareasCarga];
    const progresoEstado = {
      completadas: 0,
      total: Math.max(1, listaTareas.length),
      porcentaje: 0,
      etiqueta: 'Inicializando recursos...',
      destino: idDestino
    };

    this._simulacionBloqueada = true;
    await this.cambiarEstado(ESTADOS_JUEGO.LOADING_SCREEN, {
      progreso: progresoEstado,
      destino: idDestino
    });

    const estadoCarga = this._estadoActual;
    const resultados = [];

    for (let i = 0; i < listaTareas.length; i += 1) {
      const entrada = listaTareas[i];
      const fn = typeof entrada === 'function' ? entrada : entrada && entrada.ejecutar;
      progresoEstado.etiqueta = (entrada && entrada.etiqueta) || `Cargando bloque ${i + 1} de ${listaTareas.length}`;

      if (estadoCarga && typeof estadoCarga.alActualizarProgreso === 'function') {
        estadoCarga.alActualizarProgreso({ ...progresoEstado }, this.contexto);
      }

      if (typeof fn === 'function') {
        const res = await fn((subProgreso, subEtiqueta) => {
          const fraccion = Math.max(0, Math.min(1, Number(subProgreso) || 0));
          progresoEstado.porcentaje = Math.round(((i + fraccion) / progresoEstado.total) * 100);
          if (subEtiqueta) {
            progresoEstado.etiqueta = subEtiqueta;
          }
          if (estadoCarga && typeof estadoCarga.alActualizarProgreso === 'function') {
            estadoCarga.alActualizarProgreso({ ...progresoEstado }, this.contexto);
          }
        }, this.contexto);
        resultados.push(res);
      }

      progresoEstado.completadas = i + 1;
      progresoEstado.porcentaje = Math.round(((i + 1) / progresoEstado.total) * 100);
      if (estadoCarga && typeof estadoCarga.alActualizarProgreso === 'function') {
        estadoCarga.alActualizarProgreso({ ...progresoEstado }, this.contexto);
      }
    }

    if (listaTareas.length === 0) {
      progresoEstado.completadas = 1;
      progresoEstado.porcentaje = 100;
      if (estadoCarga && typeof estadoCarga.alActualizarProgreso === 'function') {
        estadoCarga.alActualizarProgreso({ ...progresoEstado }, this.contexto);
      }
    }

    this._simulacionBloqueada = false;
    return this.cambiarEstado(idDestino, {
      ...payloadDestino,
      recursosCargados: resultados
    });
  }

  actualizar(dt) {
    if (this._enTransicion || !this._estadoActual) {
      return;
    }
    if (this._simulacionBloqueada && this._idActual !== ESTADOS_JUEGO.LOADING_SCREEN) {
      return;
    }
    const deltaSeguro = Math.max(0, Math.min(0.1, Number(dt) || 0));
    if (typeof this._estadoActual.actualizar === 'function') {
      this._estadoActual.actualizar(deltaSeguro, this.contexto);
    }
  }

  renderizar() {
    if (!this._estadoActual) {
      return;
    }
    if (typeof this._estadoActual.renderizar === 'function') {
      this._estadoActual.renderizar(this.contexto);
    } else if (this.contexto.renderer && this.contexto.scene && this.contexto.camera) {
      this.contexto.renderer.render(this.contexto.scene, this.contexto.camera);
    }
  }

  async destruir() {
    this._colaTransicion = null;
    this._tokenTransicion += 1;
    if (this._estadoActual) {
      if (typeof this._estadoActual.alSalir === 'function') {
        await this._estadoActual.alSalir(this.contexto);
      }
      if (typeof this._estadoActual.liberarRecursosRegistrados === 'function') {
        this._estadoActual.liberarRecursosRegistrados(this.contexto.scene);
      }
    }
    for (const est of this._estados.values()) {
      if (typeof est.liberarRecursosRegistrados === 'function') {
        est.liberarRecursosRegistrados(this.contexto.scene);
      }
    }
    this._estados.clear();
    this._observadores.clear();
    this._estadoActual = null;
    this._idActual = null;
  }
}