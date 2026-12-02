import * as THREE from 'three';

export class CinematicCameraTrack {
  constructor(opciones = {}) {
    this.duracionTotal = Math.max(0.5, Number(opciones.duracionTotal) || 27);
    this.tensionCurva = typeof opciones.tensionCurva === 'number' ? opciones.tensionCurva : 0.45;
    this.tipoCurva = opciones.tipoCurva || 'catmullrom';
    this.saltable = opciones.saltable !== false;

    this._curvaPosicion = null;
    this._curvaObjetivo = null;
    this._eventos = [];
    this._animacionesAssets = [];
    this._actores = new Map();

    this._tiempoActual = 0;
    this._activa = false;
    this._completada = false;
    this._saltada = false;
    this._subtituloActual = '';

    this._vecPos = new THREE.Vector3();
    this._vecLook = new THREE.Vector3();
    this._vecLerpPos = new THREE.Vector3();
    this._vecLerpLook = new THREE.Vector3();

    this._onSubtitulo = typeof opciones.onSubtitulo === 'function' ? opciones.onSubtitulo : null;
    this._onEvento = typeof opciones.onEvento === 'function' ? opciones.onEvento : null;
    this._onCompletar = typeof opciones.onCompletar === 'function' ? opciones.onCompletar : null;

    if (Array.isArray(opciones.puntosPosicion) && opciones.puntosPosicion.length >= 2) {
      this.configurarCurvas(opciones.puntosPosicion, opciones.puntosObjetivo || opciones.puntosPosicion);
    }
    if (Array.isArray(opciones.eventos)) {
      this.configurarEventos(opciones.eventos);
    }
    if (Array.isArray(opciones.animacionesAssets)) {
      this.configurarAnimacionesAssets(opciones.animacionesAssets);
    }
  }

  _aVector3(punto) {
    if (punto && punto.isVector3) {
      return punto.clone();
    }
    if (Array.isArray(punto)) {
      return new THREE.Vector3(Number(punto[0]) || 0, Number(punto[1]) || 0, Number(punto[2]) || 0);
    }
    return new THREE.Vector3(Number(punto && punto.x) || 0, Number(punto && punto.y) || 0, Number(punto && punto.z) || 0);
  }

  configurarCurvas(puntosPosicion, puntosObjetivo) {
    if (!Array.isArray(puntosPosicion) || puntosPosicion.length < 2) {
      throw new Error('Se requieren al menos 2 puntos para construir la curva de posicion.');
    }
    const ptsPos = puntosPosicion.map((p) => this._aVector3(p));
    const fuenteObj = Array.isArray(puntosObjetivo) && puntosObjetivo.length >= 2 ? puntosObjetivo : ptsPos;
    const ptsObj = fuenteObj.map((p) => this._aVector3(p));

    this._curvaPosicion = new THREE.CatmullRomCurve3(ptsPos, false, this.tipoCurva, this.tensionCurva);
    this._curvaObjetivo = new THREE.CatmullRomCurve3(ptsObj, false, this.tipoCurva, this.tensionCurva);
    return this;
  }

  registrarActor(nombre, objeto3D) {
    if (nombre && objeto3D) {
      this._actores.set(nombre, objeto3D);
    }
    return this;
  }

  obtenerActor(nombre) {
    return this._actores.get(nombre) || null;
  }

  configurarEventos(listaEventos = []) {
    this._eventos = listaEventos
      .map((ev, indice) => ({
        id: ev.id || `evento_${indice}`,
        tiempo: Math.max(0, Number(ev.tiempo) || 0),
        duracionSubtitulo: Math.max(0, Number(ev.duracionSubtitulo) || 0),
        subtitulo: typeof ev.subtitulo === 'string' ? ev.subtitulo : null,
        tipo: ev.tipo || 'accion',
        datos: ev.datos || {},
        ejecutar: typeof ev.ejecutar === 'function' ? ev.ejecutar : null,
        disparado: false
      }))
      .sort((a, b) => a.tiempo - b.tiempo);
    return this;
  }

  configurarAnimacionesAssets(listaAnimaciones = []) {
    this._animacionesAssets = listaAnimaciones.map((anim, indice) => {
      const puntos = Array.isArray(anim.puntos) && anim.puntos.length >= 2
        ? anim.puntos.map((p) => this._aVector3(p))
        : null;
      const curva = puntos ? new THREE.CatmullRomCurve3(puntos, false, 'catmullrom', 0.4) : null;
      return {
        id: anim.id || `anim_asset_${indice}`,
        actor: anim.actor,
        inicio: Math.max(0, Number(anim.inicio) || 0),
        fin: Math.max(0.01, Number(anim.fin) || this.duracionTotal),
        curva,
        rotacionInicio: anim.rotacionInicio ? this._aVector3(anim.rotacionInicio) : null,
        rotacionFin: anim.rotacionFin ? this._aVector3(anim.rotacionFin) : null,
        escalaInicio: typeof anim.escalaInicio === 'number' ? anim.escalaInicio : null,
        escalaFin: typeof anim.escalaFin === 'number' ? anim.escalaFin : null,
        visibleAntes: anim.visibleAntes !== undefined ? Boolean(anim.visibleAntes) : true,
        visibleDespues: anim.visibleDespues !== undefined ? Boolean(anim.visibleDespues) : true,
        alActualizar: typeof anim.alActualizar === 'function' ? anim.alActualizar : null
      };
    });
    return this;
  }

  iniciar() {
    this._tiempoActual = 0;
    this._activa = true;
    this._completada = false;
    this._saltada = false;
    this._subtituloActual = '';
    for (const ev of this._eventos) {
      ev.disparado = false;
    }
    this._aplicarAnimacionesAssets(0);
    this._procesarEventosHasta(0);
    return this;
  }

  saltar() {
    if (!this.saltable || !this._activa || this._completada) {
      return false;
    }
    this._saltada = true;
    this._tiempoActual = this.duracionTotal;
    this._procesarEventosHasta(this.duracionTotal);
    this._aplicarAnimacionesAssets(this.duracionTotal);
    this._finalizar();
    return true;
  }

  _finalizar() {
    if (this._completada) {
      return;
    }
    this._activa = false;
    this._completada = true;
    if (this._onSubtitulo) {
      this._onSubtitulo('');
    }
    if (this._onCompletar) {
      this._onCompletar({ saltada: this._saltada, duracion: this.duracionTotal });
    }
  }

  _suavizar(t) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  }

  _procesarEventosHasta(tiempo) {
    let subtituloVigente = null;
    for (const ev of this._eventos) {
      if (!ev.disparado && tiempo >= ev.tiempo) {
        ev.disparado = true;
        if (ev.subtitulo !== null) {
          this._subtituloActual = ev.subtitulo;
          if (this._onSubtitulo) {
            this._onSubtitulo(ev.subtitulo, ev);
          }
        }
        if (ev.ejecutar) {
          ev.ejecutar(this._actores, this);
        }
        if (this._onEvento) {
          this._onEvento(ev, this._actores);
        }
      }
      if (ev.subtitulo && tiempo >= ev.tiempo && ev.duracionSubtitulo > 0) {
        if (tiempo <= ev.tiempo + ev.duracionSubtitulo) {
          subtituloVigente = ev.subtitulo;
        } else if (subtituloVigente === null && this._subtituloActual === ev.subtitulo) {
          this._subtituloActual = '';
          if (this._onSubtitulo) {
            this._onSubtitulo('', ev);
          }
        }
      }
    }
  }

  _aplicarAnimacionesAssets(tiempo) {
    for (const anim of this._animacionesAssets) {
      const obj = this._actores.get(anim.actor);
      if (!obj) {
        continue;
      }
      if (tiempo < anim.inicio) {
        obj.visible = anim.visibleAntes;
        continue;
      }
      if (tiempo > anim.fin) {
        obj.visible = anim.visibleDespues;
      } else {
        obj.visible = true;
      }

      const rango = Math.max(0.0001, anim.fin - anim.inicio);
      const uBruto = Math.max(0, Math.min(1, (tiempo - anim.inicio) / rango));
      const u = this._suavizar(uBruto);

      if (anim.curva) {
        anim.curva.getPointAt(u, this._vecLerpPos);
        obj.position.copy(this._vecLerpPos);
      }
      if (anim.rotacionInicio && anim.rotacionFin) {
        obj.rotation.set(
          THREE.MathUtils.lerp(anim.rotacionInicio.x, anim.rotacionFin.x, u),
          THREE.MathUtils.lerp(anim.rotacionInicio.y, anim.rotacionFin.y, u),
          THREE.MathUtils.lerp(anim.rotacionInicio.z, anim.rotacionFin.z, u)
        );
      }
      if (anim.escalaInicio !== null && anim.escalaFin !== null) {
        const esc = THREE.MathUtils.lerp(anim.escalaInicio, anim.escalaFin, u);
        obj.scale.setScalar(esc);
      }
      if (anim.alActualizar) {
        anim.alActualizar(obj, u, tiempo);
      }
    }
  }

  actualizar(dt, camera = null) {
    if (!this._activa || this._completada) {
      return this.obtenerEstado();
    }

    const paso = Math.max(0, Math.min(0.1, Number(dt) || 0));
    this._tiempoActual = Math.min(this.duracionTotal, this._tiempoActual + paso);
    const progreso = Math.max(0, Math.min(1, this._tiempoActual / this.duracionTotal));
    const uSuave = this._suavizar(progreso);

    this._procesarEventosHasta(this._tiempoActual);
    this._aplicarAnimacionesAssets(this._tiempoActual);

    if (camera && this._curvaPosicion && this._curvaObjetivo) {
      this._curvaPosicion.getPointAt(uSuave, this._vecPos);
      this._curvaObjetivo.getPointAt(uSuave, this._vecLook);

      if (paso > 0 && progreso > 0.001) {
        const factor = 1 - Math.exp(-10 * paso);
        camera.position.lerp(this._vecPos, factor);
      } else {
        camera.position.copy(this._vecPos);
      }
      camera.up.set(0, 1, 0);
      camera.lookAt(this._vecLook);
    }

    if (this._tiempoActual >= this.duracionTotal) {
      this._finalizar();
    }

    return this.obtenerEstado();
  }

  obtenerEstado() {
    return {
      activa: this._activa,
      completada: this._completada,
      saltada: this._saltada,
      tiempo: this._tiempoActual,
      duracion: this.duracionTotal,
      progreso: Math.max(0, Math.min(1, this._tiempoActual / this.duracionTotal)),
      subtitulo: this._subtituloActual
    };
  }

  static crearSecuenciaIntroAndina(actores = {}, callbacks = {}) {
    const track = new CinematicCameraTrack({
      duracionTotal: 27,
      tensionCurva: 0.45,
      saltable: true,
      onSubtitulo: callbacks.onSubtitulo,
      onEvento: callbacks.onEvento,
      onCompletar: callbacks.onCompletar,
      puntosPosicion: [
        [0, 14, 34],
        [-14, 7.5, 19],
        [-6.5, 3.2, 10.5],
        [4.5, 2.8, 8.2],
        [10.5, 4.4, 13.5]
      ],
      puntosObjetivo: [
        [0, 2.2, 0],
        [-2, 1.8, 1.5],
        [-1.2, 1.4, 2.2],
        [2.4, 1.4, 1.2],
        [3.2, 1.5, -2.5]
      ],
      eventos: [
        {
          id: 'acto_1_choza',
          tiempo: 0.2,
          duracionSubtitulo: 6.5,
          subtitulo: 'En lo alto de la cordillera, tu humilde choza de adobe y una fogata marcan el inicio del viaje.',
          tipo: 'subtitulo'
        },
        {
          id: 'acto_2_cartel',
          tiempo: 7.0,
          duracionSubtitulo: 6.8,
          subtitulo: 'El viento arrastra un cartel hasta tu puerta: «SE BUSCA REPARTIDOR — PAGO AL DÍA».',
          tipo: 'cartel_volando'
        },
        {
          id: 'acto_3_sombrero_camioneta',
          tiempo: 14.0,
          duracionSubtitulo: 6.8,
          subtitulo: 'Te colocas tu sombrero andino y subes a La Chatita prestada por Don Rogelio.',
          tipo: 'subir_vehiculo',
          ejecutar: (mapaActores) => {
            const sombrero = mapaActores.get('sombrero');
            if (sombrero) {
              sombrero.visible = true;
            }
          }
        },
        {
          id: 'acto_4_arranque',
          tiempo: 21.0,
          duracionSubtitulo: 5.8,
          subtitulo: 'Con S/ 50 en el bolsillo arrancas tu carrera: ¡domina las rutas del abismo!',
          tipo: 'encender_motor'
        }
      ],
      animacionesAssets: [
        {
          id: 'vuelo_cartel_se_busca',
          actor: 'cartel',
          inicio: 6.8,
          fin: 12.2,
          visibleAntes: false,
          visibleDespues: true,
          puntos: [
            [-14, 6.2, 12],
            [-8.5, 3.6, 8.5],
            [-4.2, 1.9, 5.2],
            [-1.8, 1.25, 3.1]
          ],
          rotacionInicio: [0.35, -1.4, 0.45],
          rotacionFin: [0, 0.22, 0]
        },
        {
          id: 'caminata_repartidor_a_chatita',
          actor: 'repartidor',
          inicio: 14.2,
          fin: 19.6,
          visibleAntes: true,
          visibleDespues: false,
          puntos: [
            [-1.6, 0, 2.8],
            [0.2, 0, 2.1],
            [1.9, 0.25, 1.4],
            [2.6, 0.95, 0.8]
          ],
          rotacionInicio: [0, 0.9, 0],
          rotacionFin: [0, 1.55, 0]
        },
        {
          id: 'avance_inicial_chatita',
          actor: 'camioneta',
          inicio: 21.2,
          fin: 27.0,
          visibleAntes: true,
          visibleDespues: true,
          puntos: [
            [3.2, 0, 0.5],
            [3.2, 0, -2.5],
            [3.1, 0, -8.5],
            [2.9, 0, -18.0]
          ]
        }
      ]
    });

    for (const [clave, obj] of Object.entries(actores)) {
      track.registrarActor(clave, obj);
    }

    return track;
  }
}