import * as THREE from 'three';
import { ESTADOS_JUEGO, EstadoJuegoBase } from './fsm.js';
import { CinematicCameraTrack } from './cinematica.js';
import { SistemaGuardado } from './guardado.js';

export class EstadoMenuInicial extends EstadoJuegoBase {
  constructor(opciones = {}) {
    super(ESTADOS_JUEGO.INITIAL_MENU);
    this._contenedorPersonalizado = opciones.contenedorDOM || null;
    this._raizDOM = null;
    this._grupoFondo = null;
    this._tiempoOrbita = 0;
    this._seleccionando = false;
  }

  _obtenerCatalogoNormalizado() {
    const catalogoCrudo = typeof SistemaGuardado.obtenerCatalogoRanuras === 'function'
      ? SistemaGuardado.obtenerCatalogoRanuras()
      : [];
    const idsPorDefecto = ['SLOT_1', 'SLOT_2', 'SLOT_3'];
    if (Array.isArray(catalogoCrudo) && catalogoCrudo.length > 0) {
      return catalogoCrudo.map((item, idx) => ({
        id: item.id || item.ranuraId || idsPorDefecto[idx] || `SLOT_${idx + 1}`,
        nombre: item.nombre || item.titulo || `Archivo ${idx + 1}`,
        ocupada: Boolean(item.ocupada ?? item.existe ?? item.datos),
        dinero: Number(item.dinero ?? item.datos?.dinero ?? 50),
        nivelCasa: Number(item.nivelCasa ?? item.datos?.nivelCasa ?? 1),
        mapaActual: item.mapaActual || item.datos?.mapaActual || 'Ruta del Abismo',
        entregas: Number(item.entregas ?? item.datos?.entregasTotales ?? 0),
        fecha: item.fecha || item.actualizadoEn || '',
        datos: item.datos || null
      }));
    }
    return idsPorDefecto.map((id, idx) => ({
      id,
      nombre: `Archivo ${idx + 1}`,
      ocupada: false,
      dinero: 50,
      nivelCasa: 1,
      mapaActual: 'Ruta del Abismo',
      entregas: 0,
      fecha: '',
      datos: null
    }));
  }

  _activarYCargarEnSistema(ranura) {
    if (typeof SistemaGuardado.establecerRanuraActiva === 'function') {
      SistemaGuardado.establecerRanuraActiva(ranura.id);
    } else if (typeof SistemaGuardado.activarRanura === 'function') {
      SistemaGuardado.activarRanura(ranura.id);
    } else if (typeof SistemaGuardado.seleccionarRanura === 'function') {
      SistemaGuardado.seleccionarRanura(ranura.id);
    }

    let datosCargados = null;
    if (typeof SistemaGuardado.cargarRanura === 'function') {
      datosCargados = SistemaGuardado.cargarRanura(ranura.id);
    } else if (typeof SistemaGuardado.leerRanura === 'function') {
      datosCargados = SistemaGuardado.leerRanura(ranura.id);
    } else if (typeof SistemaGuardado.obtenerDatosRanura === 'function') {
      datosCargados = SistemaGuardado.obtenerDatosRanura(ranura.id);
    }

    if (!datosCargados || typeof datosCargados !== 'object') {
      datosCargados = ranura.datos ? { ...ranura.datos } : {
        ranuraId: ranura.id,
        dinero: ranura.dinero,
        nivelCasa: ranura.nivelCasa,
        mapaActual: ranura.mapaActual,
        entregasTotales: ranura.entregas,
        esNuevaPartida: !ranura.ocupada
      };
    }

    return datosCargados;
  }

  _construirEscenaFondo(contexto) {
    if (!contexto || !contexto.scene) {
      return;
    }
    const grupo = new THREE.Group();
    grupo.name = 'fondo_menu_inicial_goldsrc';

    const matSuelo = new THREE.MeshLambertMaterial({ color: 0x5c4738, flatShading: true });
    const suelo = new THREE.Mesh(new THREE.CylinderGeometry(28, 32, 2, 12), matSuelo);
    suelo.position.y = -1;
    grupo.add(suelo);

    const matCerro = new THREE.MeshLambertMaterial({ color: 0x43362d, flatShading: true });
    const matCumbre = new THREE.MeshLambertMaterial({ color: 0xdbe4ee, flatShading: true });
    for (let i = 0; i < 8; i += 1) {
      const angulo = (i / 8) * Math.PI * 2;
      const radio = 22 + (i % 3) * 4;
      const altura = 10 + (i % 4) * 3.5;
      const cerro = new THREE.Mesh(new THREE.ConeGeometry(7.5, altura, 6), matCerro);
      cerro.position.set(Math.cos(angulo) * radio, altura * 0.45 - 1, Math.sin(angulo) * radio);
      grupo.add(cerro);

      const nieve = new THREE.Mesh(new THREE.ConeGeometry(2.6, altura * 0.34, 6), matCumbre);
      nieve.position.set(cerro.position.x, cerro.position.y + altura * 0.33, cerro.position.z);
      grupo.add(nieve);
    }

    const matAdobe = new THREE.MeshLambertMaterial({ color: 0x9c6b43, flatShading: true });
    const matTecho = new THREE.MeshLambertMaterial({ color: 0x6e4730, flatShading: true });
    const choza = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 2.8), matAdobe);
    choza.position.set(0, 1.1, 0);
    const techo = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.3, 4), matTecho);
    techo.rotation.y = Math.PI * 0.25;
    techo.position.set(0, 2.85, 0);
    grupo.add(choza, techo);

    const luzAmbiente = new THREE.AmbientLight(0xffedd5, 0.85);
    const luzSol = new THREE.DirectionalLight(0xfff3d1, 1.25);
    luzSol.position.set(12, 20, 14);
    grupo.add(luzAmbiente, luzSol);

    this._grupoFondo = this.registrarObjetoEscena(grupo, contexto.scene);
  }

  _montarSelectorDOM(contexto, payload = {}) {
    this._desmontarUI();
    if (typeof document === 'undefined') {
      return;
    }

    const contenedor = payload.contenedorDOM || this._contenedorPersonalizado || document.body;
    const raiz = document.createElement('div');
    raiz.id = 'ruta-andina-menu-ranuras';

    const estilos = document.createElement('style');
    estilos.textContent = `
      #ruta-andina-menu-ranuras {
        position: fixed;
        inset: 0;
        z-index: 9500;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: radial-gradient(circle at center, rgba(20, 14, 10, 0.55) 0%, rgba(10, 7, 5, 0.88) 100%);
        color: #f8fafc;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        user-select: none;
      }
      #ruta-andina-menu-ranuras .ra-panel {
        width: min(860px, 96vw);
        background: #1c1613;
        border: 3px solid #d97706;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.75);
        padding: 28px;
      }
      #ruta-andina-menu-ranuras .ra-titulo {
        margin: 0 0 6px 0;
        font-size: clamp(24px, 4vw, 36px);
        letter-spacing: 2px;
        color: #fbbf24;
        text-transform: uppercase;
        text-align: center;
      }
      #ruta-andina-menu-ranuras .ra-subtitulo {
        margin: 0 0 24px 0;
        font-size: 13px;
        color: #cbd5e1;
        text-align: center;
        letter-spacing: 1px;
      }
      #ruta-andina-menu-ranuras .ra-grid-ranuras {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 16px;
      }
      #ruta-andina-menu-ranuras .ra-tarjeta-ranura {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 12px;
        background: #29201b;
        border: 2px solid #78350f;
        padding: 18px;
        color: #f8fafc;
        text-align: left;
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
      }
      #ruta-andina-menu-ranuras .ra-tarjeta-ranura:hover,
      #ruta-andina-menu-ranuras .ra-tarjeta-ranura:focus-visible {
        transform: translateY(-3px);
        border-color: #fbbf24;
        background: #362922;
        outline: none;
      }
      #ruta-andina-menu-ranuras .ra-slot-id {
        display: inline-block;
        padding: 3px 8px;
        background: #d97706;
        color: #1c1613;
        font-weight: 700;
        font-size: 12px;
      }
      #ruta-andina-menu-ranuras .ra-slot-nombre {
        font-size: 17px;
        font-weight: 700;
        color: #fef3c7;
        margin-top: 6px;
      }
      #ruta-andina-menu-ranuras .ra-slot-detalle {
        font-size: 12px;
        line-height: 1.55;
        color: #cbd5e1;
      }
      #ruta-andina-menu-ranuras .ra-slot-cta {
        margin-top: 6px;
        padding: 8px 10px;
        background: #14532d;
        border: 1px solid #22c55e;
        color: #dcfce7;
        font-weight: 700;
        font-size: 12px;
        text-align: center;
        text-transform: uppercase;
      }
      #ruta-andina-menu-ranuras .ra-tarjeta-ranura.vacia .ra-slot-cta {
        background: #78350f;
        border-color: #f59e0b;
        color: #fef3c7;
      }
    `;
    raiz.appendChild(estilos);

    const panel = document.createElement('div');
    panel.className = 'ra-panel';

    const titulo = document.createElement('h1');
    titulo.className = 'ra-titulo';
    titulo.textContent = 'RUTA ANDINA';

    const subtitulo = document.createElement('p');
    subtitulo.className = 'ra-subtitulo';
    subtitulo.textContent = 'SELECCIONA UN ARCHIVO GUARDADO PARA INICIAR EL RECORRIDO';

    const grid = document.createElement('div');
    grid.className = 'ra-grid-ranuras';

    const ranuras = this._obtenerCatalogoNormalizado();
    for (const ranura of ranuras) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = `ra-tarjeta-ranura${ranura.ocupada ? '' : ' vacia'}`;
      boton.dataset.slotId = ranura.id;

      const cabecera = document.createElement('div');
      const badge = document.createElement('span');
      badge.className = 'ra-slot-id';
      badge.textContent = ranura.id;

      const nombre = document.createElement('div');
      nombre.className = 'ra-slot-nombre';
      nombre.textContent = ranura.ocupada ? ranura.nombre : `${ranura.nombre} (Vacía)`;
      cabecera.appendChild(badge);
      cabecera.appendChild(nombre);

      const detalle = document.createElement('div');
      detalle.className = 'ra-slot-detalle';
      if (ranura.ocupada) {
        detalle.textContent =
          `Saldo: S/ ${ranura.dinero} | Casa Nivel ${ranura.nivelCasa} | ` +
          `Entregas: ${ranura.entregas} | Zona: ${ranura.mapaActual}`;
      } else {
        detalle.textContent = 'Ranura disponible. Inicia desde la choza de adobe con S/ 50.';
      }

      const cta = document.createElement('div');
      cta.className = 'ra-slot-cta';
      cta.textContent = ranura.ocupada ? 'Cargar Partida' : 'Nueva Partida';

      boton.appendChild(cabecera);
      boton.appendChild(detalle);
      boton.appendChild(cta);

      this.registrarListener(boton, 'click', async () => {
        if (this._seleccionando) {
          return;
        }
        this._seleccionando = true;
        boton.disabled = true;
        cta.textContent = 'Cargando archivo...';
        try {
          const datosPartida = this._activarYCargarEnSistema(ranura);
          if (!contexto.datosCompartidos) {
            contexto.datosCompartidos = {};
          }
          contexto.datosCompartidos.ranuraActiva = ranura.id;
          contexto.datosCompartidos.datosPartida = datosPartida;
          await contexto.fsm.cambiarEstado(ESTADOS_JUEGO.INTRO_CINEMATIC, {
            ranuraId: ranura.id,
            datosPartida
          });
        } catch (err) {
          this._seleccionando = false;
          boton.disabled = false;
          cta.textContent = ranura.ocupada ? 'Cargar Partida' : 'Nueva Partida';
          throw err;
        }
      });

      grid.appendChild(boton);
    }

    panel.appendChild(titulo);
    panel.appendChild(subtitulo);
    panel.appendChild(grid);
    raiz.appendChild(panel);
    contenedor.appendChild(raiz);
    this._raizDOM = raiz;
  }

  _desmontarUI() {
    if (this._raizDOM && this._raizDOM.parentNode) {
      this._raizDOM.parentNode.removeChild(this._raizDOM);
    }
    this._raizDOM = null;
  }

  async alEntrar(contexto, payload = {}) {
    this._seleccionando = false;
    this._tiempoOrbita = 0;
    this._construirEscenaFondo(contexto);
    this._montarSelectorDOM(contexto, payload);
  }

  actualizar(dt, contexto) {
    this._tiempoOrbita += dt * 0.25;
    if (contexto && contexto.camera) {
      const radio = 13.5;
      contexto.camera.position.set(
        Math.cos(this._tiempoOrbita) * radio,
        5.2,
        Math.sin(this._tiempoOrbita) * radio
      );
      contexto.camera.up.set(0, 1, 0);
      contexto.camera.lookAt(0, 1.4, 0);
    }
  }

  async alSalir(contexto) {
    this._desmontarUI();
    this.liberarRecursosRegistrados(contexto && contexto.scene);
    this._grupoFondo = null;
  }
}

export class EstadoIntroCinematica extends EstadoJuegoBase {
  constructor(opciones = {}) {
    super(ESTADOS_JUEGO.INTRO_CINEMATIC);
    this._contenedorPersonalizado = opciones.contenedorDOM || null;
    this._construirTareasPersonalizadas = typeof opciones.crearTareasInicializacionMapa === 'function'
      ? opciones.crearTareasInicializacionMapa
      : null;
    this._track = null;
    this._raizHUD = null;
    this._elSubtitulo = null;
    this._elBarraProgreso = null;
    this._luzFogata = null;
    this._tiempoFogata = 0;
    this._transicionandoGameplay = false;
  }

  _construirEscenarioIntro(contexto, payload = {}) {
    const actoresExternos = payload.actores || (contexto.datosCompartidos && contexto.datosCompartidos.actoresIntro);
    if (actoresExternos && typeof actoresExternos === 'object') {
      return actoresExternos;
    }

    const raizEscena = new THREE.Group();
    raizEscena.name = 'escena_intro_choza_adobe';

    const matTerreno = new THREE.MeshLambertMaterial({ color: 0x6b533e, flatShading: true });
    const terreno = new THREE.Mesh(new THREE.PlaneGeometry(90, 90, 12, 12), matTerreno);
    terreno.rotation.x = -Math.PI * 0.5;
    raizEscena.add(terreno);

    const matCerro = new THREE.MeshLambertMaterial({ color: 0x4a3b31, flatShading: true });
    for (let i = 0; i < 6; i += 1) {
      const x = -28 + i * 11;
      const h = 11 + (i % 3) * 4;
      const cerro = new THREE.Mesh(new THREE.ConeGeometry(8, h, 5), matCerro);
      cerro.position.set(x, h * 0.5 - 0.5, -24 - (i % 2) * 5);
      raizEscena.add(cerro);
    }

    const choza = new THREE.Group();
    const matAdobe = new THREE.MeshLambertMaterial({ color: 0xa47148, flatShading: true });
    const matCalamina = new THREE.MeshLambertMaterial({ color: 0x6c757d, flatShading: true });
    const matPuerta = new THREE.MeshLambertMaterial({ color: 0x432818, flatShading: true });
    const paredes = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 3.4), matAdobe);
    paredes.position.y = 1.25;
    const techo = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 3.8), matCalamina);
    techo.position.set(0, 2.58, 0);
    techo.rotation.x = 0.08;
    const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 0.14), matPuerta);
    puerta.position.set(-0.6, 0.88, 1.72);
    choza.add(paredes, techo, puerta);
    choza.position.set(-2.2, 0, 0);
    raizEscena.add(choza);

    const fogata = new THREE.Group();
    const matLena = new THREE.MeshLambertMaterial({ color: 0x3d2314, flatShading: true });
    const matLlama = new THREE.MeshBasicMaterial({ color: 0xff7b00 });
    const lena = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 6), matLena);
    lena.rotation.z = Math.PI * 0.45;
    lena.position.y = 0.14;
    const llama = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.75, 5), matLlama);
    llama.position.y = 0.45;
    fogata.add(lena, llama);
    fogata.position.set(0.6, 0, 2.6);
    raizEscena.add(fogata);

    const cartel = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.62, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    cartel.position.set(-14, 6.2, 12);
    raizEscena.add(cartel);

    const repartidor = new THREE.Group();
    const matPoncho = new THREE.MeshLambertMaterial({ color: 0xc1121f, flatShading: true });
    const matPiel = new THREE.MeshLambertMaterial({ color: 0xe6b89c, flatShading: true });
    const cuerpo = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 6), matPoncho);
    cuerpo.position.y = 0.75;
    const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), matPiel);
    cabeza.position.y = 1.48;
    const sombrero = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.36, 0.16, 8),
      new THREE.MeshLambertMaterial({ color: 0x78350f, flatShading: true })
    );
    sombrero.position.y = 1.72;
    sombrero.visible = false;
    repartidor.add(cuerpo, cabeza, sombrero);
    repartidor.position.set(-1.6, 0, 2.8);
    raizEscena.add(repartidor);

    const camioneta = new THREE.Group();
    const matChasis = new THREE.MeshLambertMaterial({ color: 0xd90429, flatShading: true });
    const matTolva = new THREE.MeshLambertMaterial({ color: 0x8d5524, flatShading: true });
    const matRueda = new THREE.MeshLambertMaterial({ color: 0x1e293b, flatShading: true });
    const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.35, 1.7), matChasis);
    cabina.position.set(0, 1.05, 0.85);
    const tolva = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 2.1), matTolva);
    tolva.position.set(0, 0.76, -0.95);
    camioneta.add(cabina, tolva);
    for (const rx of [-0.95, 0.95]) {
      for (const rz of [-1.2, 1.15]) {
        const rueda = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 10), matRueda);
        rueda.rotation.z = Math.PI * 0.5;
        rueda.position.set(rx, 0.4, rz);
        camioneta.add(rueda);
      }
    }
    camioneta.position.set(3.2, 0, 0.5);
    raizEscena.add(camioneta);

    const luzSol = new THREE.DirectionalLight(0xffedd5, 1.3);
    luzSol.position.set(14, 22, 16);
    const luzAmbiental = new THREE.AmbientLight(0xfde68a, 0.7);
    this._luzFogata = new THREE.PointLight(0xff7b00, 1.8, 10);
    this._luzFogata.position.set(0.6, 1.1, 2.6);
    raizEscena.add(luzSol, luzAmbiental, this._luzFogata);

    this.registrarObjetoEscena(raizEscena, contexto.scene);
    return {
      choza,
      fogata,
      cartel,
      repartidor,
      sombrero,
      camioneta
    };
  }

  _montarHUDCinematica(contexto, payload = {}) {
    this._desmontarHUD();
    if (typeof document === 'undefined') {
      return;
    }

    const contenedor = payload.contenedorDOM || this._contenedorPersonalizado || document.body;
    const raiz = document.createElement('div');
    raiz.id = 'ruta-andina-hud-cinematica';

    const estilos = document.createElement('style');
    estilos.textContent = `
      #ruta-andina-hud-cinematica {
        position: fixed;
        inset: 0;
        z-index: 9400;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 22px 28px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        color: #f8fafc;
      }
      #ruta-andina-hud-cinematica .ra-cine-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      #ruta-andina-hud-cinematica .ra-cine-badge {
        background: rgba(15, 10, 8, 0.82);
        border: 2px solid #f59e0b;
        padding: 6px 12px;
        font-size: 12px;
        letter-spacing: 1px;
        color: #fde68a;
      }
      #ruta-andina-hud-cinematica .ra-cine-bottom {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      #ruta-andina-hud-cinematica .ra-cine-subtitulo {
        max-width: 780px;
        min-height: 48px;
        padding: 12px 20px;
        background: rgba(12, 9, 7, 0.86);
        border-left: 4px solid #fbbf24;
        border-right: 4px solid #fbbf24;
        font-size: clamp(14px, 2vw, 18px);
        line-height: 1.45;
        text-align: center;
        color: #fef3c7;
      }
      #ruta-andina-hud-cinematica .ra-cine-progreso-wrap {
        width: min(780px, 90vw);
        height: 4px;
        background: rgba(255, 255, 255, 0.2);
      }
      #ruta-andina-hud-cinematica .ra-cine-progreso-fill {
        width: 0%;
        height: 100%;
        background: #fbbf24;
      }
    `;
    raiz.appendChild(estilos);

    const topBar = document.createElement('div');
    topBar.className = 'ra-cine-top';

    const ranuraTag = document.createElement('div');
    ranuraTag.className = 'ra-cine-badge';
    const idRanura = (contexto.datosCompartidos && contexto.datosCompartidos.ranuraActiva) || 'SLOT_1';
    ranuraTag.textContent = `ARCHIVO ACTIVO: ${idRanura}`;

    const skipTag = document.createElement('div');
    skipTag.className = 'ra-cine-badge';
    skipTag.textContent = 'PRESIONA [ESPACIO] PARA OMITIR';

    topBar.appendChild(ranuraTag);
    topBar.appendChild(skipTag);

    const bottomBar = document.createElement('div');
    bottomBar.className = 'ra-cine-bottom';

    const subtituloEl = document.createElement('div');
    subtituloEl.className = 'ra-cine-subtitulo';
    subtituloEl.textContent = '';

    const progWrap = document.createElement('div');
    progWrap.className = 'ra-cine-progreso-wrap';
    const progFill = document.createElement('div');
    progFill.className = 'ra-cine-progreso-fill';
    progWrap.appendChild(progFill);

    bottomBar.appendChild(subtituloEl);
    bottomBar.appendChild(progWrap);

    raiz.appendChild(topBar);
    raiz.appendChild(bottomBar);
    contenedor.appendChild(raiz);

    this._raizHUD = raiz;
    this._elSubtitulo = subtituloEl;
    this._elBarraProgreso = progFill;
  }

  _desmontarHUD() {
    if (this._raizHUD && this._raizHUD.parentNode) {
      this._raizHUD.parentNode.removeChild(this._raizHUD);
    }
    this._raizHUD = null;
    this._elSubtitulo = null;
    this._elBarraProgreso = null;
  }

  _construirTareasInicializacionMapa(contexto, payload = {}) {
    if (Array.isArray(payload.tareasInicializacionMapa) && payload.tareasInicializacionMapa.length > 0) {
      return payload.tareasInicializacionMapa;
    }
    if (this._construirTareasPersonalizadas) {
      return this._construirTareasPersonalizadas(contexto, payload);
    }
    if (contexto.datosCompartidos && typeof contexto.datosCompartidos.crearTareasInicializacionMapa === 'function') {
      return contexto.datosCompartidos.crearTareasInicializacionMapa(contexto);
    }

    const datosPartida = (contexto.datosCompartidos && contexto.datosCompartidos.datosPartida) || {};
    const mapaDestino = datosPartida.mapaActual || 'Ruta del Abismo';

    return [
      {
        etiqueta: `Cargando texturas GoldSrc para ${mapaDestino}...`,
        ejecutar: async (reportar) => {
          reportar(0.5, 'Aplicando filtro NearestFilter sin suavizado...');
          await Promise.resolve();
          reportar(1, 'Texturas listas');
          return { mapa: mapaDestino, filtro: 'NearestFilter' };
        }
      },
      {
        etiqueta: 'Ensamblando nodos modulares y colisiones OBB...',
        ejecutar: async (reportar) => {
          reportar(0.5, 'Calculando hitboxes al 85%...');
          await Promise.resolve();
          reportar(1, 'Geometria modular lista');
          return { colisionesListas: true };
        }
      },
      {
        etiqueta: 'Sincronizando vehiculo y datos de partida...',
        ejecutar: async (reportar) => {
          reportar(1, 'Listo para arrancar');
          return { datosPartida };
        }
      }
    ];
  }

  async _finalizarYTransicionarAGameplay(contexto, payload = {}) {
    if (this._transicionandoGameplay) {
      return;
    }
    this._transicionandoGameplay = true;
    const tareasInicializacionMapa = this._construirTareasInicializacionMapa(contexto, payload);
    await contexto.fsm.transicionarConCarga(ESTADOS_JUEGO.GAMEPLAY, tareasInicializacionMapa, {
      ranuraActiva: contexto.datosCompartidos && contexto.datosCompartidos.ranuraActiva,
      datosPartida: contexto.datosCompartidos && contexto.datosCompartidos.datosPartida
    });
  }

  async alEntrar(contexto, payload = {}) {
    this._transicionandoGameplay = false;
    this._tiempoFogata = 0;

    const actores = this._construirEscenarioIntro(contexto, payload);
    this._montarHUDCinematica(contexto, payload);

    this._track = CinematicCameraTrack.crearSecuenciaIntroAndina(actores, {
      onSubtitulo: (texto) => {
        if (this._elSubtitulo) {
          this._elSubtitulo.textContent = texto || '';
        }
      },
      onCompletar: () => {
        this._finalizarYTransicionarAGameplay(contexto, payload);
      }
    });

    if (typeof window !== 'undefined') {
      this.registrarListener(window, 'keydown', (evento) => {
        if (evento.code === 'Space' || evento.key === ' ') {
          evento.preventDefault();
          if (this._track) {
            this._track.saltar();
          }
        }
      });
    }

    this._track.iniciar();
  }

  actualizar(dt, contexto) {
    this._tiempoFogata += dt * 11;
    if (this._luzFogata) {
      this._luzFogata.intensity = 1.65 + Math.sin(this._tiempoFogata) * 0.35;
    }
    if (this._track) {
      const estadoTrack = this._track.actualizar(dt, contexto && contexto.camera);
      if (this._elBarraProgreso) {
        this._elBarraProgreso.style.width = `${Math.round(estadoTrack.progreso * 100)}%`;
      }
    }
  }

  async alSalir(contexto) {
    this._desmontarHUD();
    this._track = null;
    this._luzFogata = null;
    this.liberarRecursosRegistrados(contexto && contexto.scene);
  }
}