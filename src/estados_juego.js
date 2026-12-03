import * as THREE from 'three';
import { ESTADOS_JUEGO, EstadoJuegoBase } from './fsm.js';
import { CinematicCameraTrack } from './cinematica.js';
import { SistemaGuardado } from './guardado.js';
import { GoldSrcMaterialFactory } from './goldsrc.js';
import { RUTAS_ASSETS_UI, catalogoAssets } from './catalogo_assets.js';
import {
  GltfModelNormalizer,
  SkeletonRigController,
  PivotSocketRegistry,
  ESTADOS_ANIMACION_RIG
} from './animacion_rig.js';

export const LOTES_UI_PRECARGA = Object.freeze([
  'menus',
  'retratos',
  'personajes',
  'hud',
  'mapas',
  'vehiculos',
  'logros',
  'carga',
  'mejoras',
  'sombreros',
  'pinturas',
  'modos',
  'casa'
]);

export class EstadoMenuInicial extends EstadoJuegoBase {
  constructor(opciones = {}) {
    super(ESTADOS_JUEGO.INITIAL_MENU);
    this._contenedorPersonalizado = opciones.contenedorDOM || null;
    this._catalogo = opciones.catalogoAssets || catalogoAssets;
    this._raizDOM = null;
    this._grupoFondo = null;
    this._tiempoOrbita = 0;
    this._seleccionando = false;
    this._tokenCargaGLB = 0;
    this._rigsGLB = [];
    this._llamaMenu = null;
    this._modelosGLB = {};
    this._promesaCargaGLB = null;
  }

  _obtenerCatalogoNormalizado() {
    const catalogoCrudo = typeof SistemaGuardado.obtenerCatalogoRanuras === 'function'
      ? SistemaGuardado.obtenerCatalogoRanuras()
      : [];
    const idsPorDefecto = ['SLOT_1', 'SLOT_2', 'SLOT_3'];
    if (Array.isArray(catalogoCrudo) && catalogoCrudo.length > 0) {
      return catalogoCrudo.map((item, idx) => ({
        id: item.id || item.ranuraId || idsPorDefecto[idx] || `SLOT_${idx + 1}`,
        slotKey: item.slotId || item.id || idsPorDefecto[idx] || `SLOT_${idx + 1}`,
        nombre: item.nombre || item.titulo || `Archivo ${idx + 1}`,
        ocupada: Boolean(item.ocupada ?? (item.esNueva === false) ?? item.existe ?? item.datos),
        dinero: Number(item.dinero ?? item.datos?.dinero ?? 50),
        nivelCasa: Number(item.nivelCasa ?? item.progresoCasa ?? item.datos?.nivelCasa ?? 1),
        mapaActual: item.mapaActual || item.datos?.mapaActual || 'valle-del-condor',
        entregas: Number(item.entregas ?? item.datos?.entregasTotales ?? 0),
        fecha: item.fecha || item.actualizadoEn || '',
        datos: item.datos || null
      }));
    }
    return idsPorDefecto.map((id, idx) => ({
      id,
      slotKey: id,
      nombre: `Archivo ${idx + 1}`,
      ocupada: false,
      dinero: 50,
      nivelCasa: 1,
      mapaActual: 'valle-del-condor',
      entregas: 0,
      fecha: '',
      datos: null
    }));
  }

  _activarYCargarEnSistema(ranura) {
    const claveRanura = ranura.slotKey || ranura.id;
    if (typeof SistemaGuardado.establecerRanuraActiva === 'function') {
      SistemaGuardado.establecerRanuraActiva(claveRanura);
    } else if (typeof SistemaGuardado.activarRanura === 'function') {
      SistemaGuardado.activarRanura(claveRanura);
    } else if (typeof SistemaGuardado.seleccionarRanura === 'function') {
      SistemaGuardado.seleccionarRanura(claveRanura);
    }

    let datosCargados = null;
    if (typeof SistemaGuardado.cargarDatosRanura === 'function') {
      datosCargados = SistemaGuardado.cargarDatosRanura(claveRanura);
    } else if (typeof SistemaGuardado.cargarRanura === 'function') {
      datosCargados = SistemaGuardado.cargarRanura(claveRanura);
    } else if (typeof SistemaGuardado.leerRanura === 'function') {
      datosCargados = SistemaGuardado.leerRanura(claveRanura);
    } else if (typeof SistemaGuardado.obtenerDatosRanura === 'function') {
      datosCargados = SistemaGuardado.obtenerDatosRanura(claveRanura);
    }

    if (!datosCargados || typeof datosCargados !== 'object') {
      datosCargados = ranura.datos ? { ...ranura.datos } : {
        ranuraId: ranura.id,
        slotId: claveRanura,
        dinero: ranura.dinero,
        nivelCasa: ranura.nivelCasa,
        progresoCasa: ranura.nivelCasa,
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

    const casaFallback = new THREE.Group();
    casaFallback.name = 'casa_menu_fallback';
    const matAdobe = new THREE.MeshLambertMaterial({ color: 0x9c6b43, flatShading: true });
    const matTecho = new THREE.MeshLambertMaterial({ color: 0x6e4730, flatShading: true });
    const choza = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 2.8), matAdobe);
    choza.position.set(0, 1.1, 0);
    const techo = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.3, 4), matTecho);
    techo.rotation.y = Math.PI * 0.25;
    techo.position.set(0, 2.85, 0);
    casaFallback.add(choza, techo);
    grupo.add(casaFallback);

    const animitaFallback = new THREE.Group();
    animitaFallback.name = 'animita_menu_fallback';
    animitaFallback.position.set(-4.8, 0, 3.8);
    const baseAnimita = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.56), matAdobe);
    baseAnimita.position.y = 0.36;
    const cruzAnimita = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.08), matTecho);
    cruzAnimita.position.y = 0.88;
    animitaFallback.add(baseAnimita, cruzAnimita);
    grupo.add(animitaFallback);

    const luzAmbiente = new THREE.AmbientLight(0xffedd5, 0.85);
    const luzSol = new THREE.DirectionalLight(0xfff3d1, 1.25);
    luzSol.position.set(12, 20, 14);
    grupo.add(luzAmbiente, luzSol);

    GoldSrcMaterialFactory.aplicarPoliticaEscena(grupo);
    this._grupoFondo = this.registrarObjetoEscena(grupo, contexto.scene);

    const ranuras = this._obtenerCatalogoNormalizado();
    const nivelMax = ranuras.reduce((acc, r) => Math.max(acc, Math.min(4, Math.max(1, Number(r.nivelCasa) || 1))), 1);
    this._promesaCargaGLB = this._cargarModelosGLBFondo(grupo, casaFallback, animitaFallback, nivelMax);
  }

  async _cargarModelosGLBFondo(grupo, casaFallback, animitaFallback, nivelCasa = 1) {
    if (!this._catalogo || typeof this._catalogo.cargarModeloGLBGoldSrc !== 'function') {
      return {};
    }
    const token = ++this._tokenCargaGLB;
    const nivelSeguro = Math.max(1, Math.min(4, Math.round(Number(nivelCasa) || 1)));
    const claveCasa = `casaNivel${nivelSeguro}`;

    const [resCasa, resLlama, resAnimita] = await Promise.allSettled([
      this._catalogo.cargarModeloGLBGoldSrc(claveCasa),
      this._catalogo.cargarModeloGLBGoldSrc('llamaAndina'),
      this._catalogo.cargarModeloGLBGoldSrc('animitaAndina')
    ]);

    if (token !== this._tokenCargaGLB || !this._grupoFondo) {
      return {};
    }

    if (resCasa.status === 'fulfilled' && resCasa.value && resCasa.value.escena) {
      const casaGlb = resCasa.value.escena;
      casaGlb.name = `casa_nivel_${nivelSeguro}_glb`;
      GltfModelNormalizer.normalizarMatricesLocales(casaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(casaGlb);
      casaFallback.visible = false;
      grupo.add(casaGlb);
      this._modelosGLB.casa = casaGlb;
    }

    if (resAnimita.status === 'fulfilled' && resAnimita.value && resAnimita.value.escena) {
      const animitaGlb = resAnimita.value.escena;
      animitaGlb.name = 'animita_andina_glb';
      animitaGlb.position.set(-4.8, 0, 3.8);
      animitaGlb.rotation.y = 0.42;
      GltfModelNormalizer.normalizarMatricesLocales(animitaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(animitaGlb);
      animitaFallback.visible = false;
      grupo.add(animitaGlb);
      this._modelosGLB.animita = animitaGlb;
    }

    if (resLlama.status === 'fulfilled' && resLlama.value && resLlama.value.escena) {
      const llamaGlb = resLlama.value.escena;
      llamaGlb.name = 'llama_andina_menu_glb';
      llamaGlb.position.set(4.6, 0, 3.6);
      GltfModelNormalizer.normalizarMatricesLocales(llamaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(llamaGlb);
      grupo.add(llamaGlb);
      const rigLlama = new SkeletonRigController({
        raiz: llamaGlb,
        modo: 'peaton',
        animaciones: resLlama.value.animaciones || []
      });
      rigLlama.reproducirClip('Walk');
      this._rigsGLB.push(rigLlama);
      this._llamaMenu = { nodo: llamaGlb, rig: rigLlama, angulo: 0, radio: 2.2, centroX: 4.8, centroZ: 3.4 };
      this._modelosGLB.llama = llamaGlb;
    }

    return { ...this._modelosGLB };
  }

  _montarSelectorDOM(contexto, payload = {}) {
    this._desmontarUI();
    if (typeof document === 'undefined') {
      return;
    }

    const contenedor = payload.contenedorDOM || this._contenedorPersonalizado || document.body;
    const raiz = document.createElement('div');
    raiz.id = 'ruta-andina-menu-ranuras';
    raiz.setAttribute('role', 'region');
    raiz.setAttribute('aria-label', 'Menú principal de archivos guardados');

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
        background-color: #1c1613;
        background-image: linear-gradient(180deg, rgba(28, 22, 19, 0.86) 0%, rgba(18, 13, 10, 0.94) 100%), url('${RUTAS_ASSETS_UI.menus.panelPrincipal}');
        background-size: 100% 100%;
        image-rendering: pixelated;
        border: 3px solid #d97706;
        border-radius: 2px;
        box-shadow: inset 1px 1px 0 rgba(254, 243, 199, 0.2), inset -2px -2px 0 rgba(0, 0, 0, 0.72), 0 18px 48px rgba(0, 0, 0, 0.75);
        padding: 28px;
      }
      #ruta-andina-menu-ranuras .ra-logo-menu {
        display: block;
        width: min(320px, 76vw);
        max-height: 112px;
        object-fit: contain;
        margin: 0 auto 10px;
        image-rendering: pixelated;
      }
      #ruta-andina-menu-ranuras .ra-slot-cabecera-fila {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      #ruta-andina-menu-ranuras .ra-slot-icono-casa {
        width: 36px;
        height: 36px;
        object-fit: contain;
        image-rendering: pixelated;
        border: 1px solid rgba(251, 191, 36, 0.45);
        background: rgba(15, 11, 9, 0.72);
        padding: 2px;
      }
      #ruta-andina-menu-ranuras .ra-panel::before {
        content: "";
        display: block;
        height: 4px;
        margin: -28px -28px 20px;
        background: repeating-linear-gradient(90deg, #b91c1c 0 14px, #d97706 14px 28px, #15803d 28px 42px, #0369a1 42px 56px, #fbbf24 56px 70px);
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
        background-color: #29201b;
        background-image: linear-gradient(180deg, rgba(24, 18, 14, 0.68) 0%, rgba(16, 12, 9, 0.84) 100%), url('${RUTAS_ASSETS_UI.menus.ranuraActiva}');
        background-size: 100% 100%;
        image-rendering: pixelated;
        border: 2px solid #78350f;
        padding: 18px;
        color: #f8fafc;
        text-align: left;
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
      }
      #ruta-andina-menu-ranuras .ra-tarjeta-ranura.vacia {
        background-image: linear-gradient(180deg, rgba(24, 18, 14, 0.74) 0%, rgba(16, 12, 9, 0.88) 100%), url('${RUTAS_ASSETS_UI.menus.ranuraVacia}');
      }
      #ruta-andina-menu-ranuras .ra-tarjeta-ranura:hover,
      #ruta-andina-menu-ranuras .ra-tarjeta-ranura:focus-visible {
        transform: translateY(-3px);
        border-color: #fbbf24;
        background: #362922;
        outline: 2px solid #fbbf24;
        outline-offset: 2px;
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

    const logoMenu = this._catalogo.crearElementoImagen('menus', 'logo', {
      alt: 'Ruta Andina',
      className: 'ra-logo-menu'
    });
    if (logoMenu) {
      logoMenu.id = 'logo-menu-ranuras';
      panel.appendChild(logoMenu);
    }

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
      boton.dataset.assetTarjeta = ranura.ocupada
        ? RUTAS_ASSETS_UI.menus.ranuraActiva
        : RUTAS_ASSETS_UI.menus.ranuraVacia;

      const cabecera = document.createElement('div');
      const filaCab = document.createElement('div');
      filaCab.className = 'ra-slot-cabecera-fila';
      const badge = document.createElement('span');
      badge.className = 'ra-slot-id';
      badge.textContent = ranura.id;
      filaCab.appendChild(badge);
      const iconoCasa = this._catalogo.crearElementoImagen('casa', Math.max(1, Math.min(4, Number(ranura.nivelCasa) || 1)), {
        alt: `Casa nivel ${ranura.nivelCasa || 1}`,
        className: 'ra-slot-icono-casa'
      });
      if (iconoCasa) {
        filaCab.appendChild(iconoCasa);
      }

      const nombre = document.createElement('div');
      nombre.className = 'ra-slot-nombre';
      nombre.textContent = ranura.ocupada ? ranura.nombre : `${ranura.nombre} (Vacía)`;
      cabecera.appendChild(filaCab);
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
    if (typeof contenedor.prepend === 'function') {
      contenedor.prepend(raiz);
    } else {
      contenedor.appendChild(raiz);
    }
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
    const paso = Math.max(0, Math.min(0.1, Number(dt) || 0));
    this._tiempoOrbita += paso * 0.25;
    if (this._llamaMenu && this._llamaMenu.nodo) {
      this._llamaMenu.angulo += paso * 0.45;
      const lx = this._llamaMenu.centroX + Math.cos(this._llamaMenu.angulo) * this._llamaMenu.radio;
      const lz = this._llamaMenu.centroZ + Math.sin(this._llamaMenu.angulo) * this._llamaMenu.radio;
      this._llamaMenu.nodo.position.set(lx, 0, lz);
      this._llamaMenu.nodo.rotation.y = -this._llamaMenu.angulo;
    }
    for (const rig of this._rigsGLB) {
      if (rig && typeof rig.actualizarMixer === 'function') {
        rig.actualizarMixer(paso);
      }
    }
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
    this._tokenCargaGLB += 1;
    for (const rig of this._rigsGLB) {
      if (rig && typeof rig.destruir === 'function') {
        rig.destruir();
      }
    }
    this._rigsGLB.length = 0;
    this._llamaMenu = null;
    this._modelosGLB = {};
    this._promesaCargaGLB = null;
    this._desmontarUI();
    this.liberarRecursosRegistrados(contexto && contexto.scene);
    this._grupoFondo = null;
  }
}

export class EstadoIntroCinematica extends EstadoJuegoBase {
  constructor(opciones = {}) {
    super(ESTADOS_JUEGO.INTRO_CINEMATIC);
    this._contenedorPersonalizado = opciones.contenedorDOM || null;
    this._catalogo = opciones.catalogoAssets || catalogoAssets;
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
    this._tokenCargaGLB = 0;
    this._rigsGLB = [];
    this._rigRepartidorGLB = null;
    this._socketsRepartidorGLB = null;
    this._sombreroGLB = null;
    this._actorSombrero = null;
    this._llamaIntro = null;
    this._ruedasChatitaGLB = [];
    this._modelosGLB = {};
    this._promesaCargaGLB = null;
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
    const chozaFallback = new THREE.Group();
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
    chozaFallback.add(paredes, techo, puerta);
    choza.add(chozaFallback);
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

    const cartel = new THREE.Group();
    const cartelFallback = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.62, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    cartel.add(cartelFallback);
    cartel.position.set(-14, 6.2, 12);
    raizEscena.add(cartel);

    const repartidor = new THREE.Group();
    const repartidorFallback = new THREE.Group();
    const matPoncho = new THREE.MeshLambertMaterial({ color: 0xc1121f, flatShading: true });
    const matPiel = new THREE.MeshLambertMaterial({ color: 0xe6b89c, flatShading: true });
    const cuerpo = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 6), matPoncho);
    cuerpo.position.y = 0.75;
    const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), matPiel);
    cabeza.position.y = 1.48;
    repartidorFallback.add(cuerpo, cabeza);
    const sombrero = new THREE.Group();
    const sombreroFallback = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.36, 0.16, 8),
      new THREE.MeshLambertMaterial({ color: 0x78350f, flatShading: true })
    );
    sombrero.add(sombreroFallback);
    sombrero.position.y = 1.72;
    sombrero.visible = false;
    repartidor.add(repartidorFallback, sombrero);
    repartidor.position.set(-1.6, 0, 2.8);
    raizEscena.add(repartidor);

    const camioneta = new THREE.Group();
    const camionetaFallback = new THREE.Group();
    const matChasis = new THREE.MeshLambertMaterial({ color: 0xd90429, flatShading: true });
    const matTolva = new THREE.MeshLambertMaterial({ color: 0x8d5524, flatShading: true });
    const matRueda = new THREE.MeshLambertMaterial({ color: 0x1e293b, flatShading: true });
    const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.35, 1.7), matChasis);
    cabina.position.set(0, 1.05, 0.85);
    const tolva = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 2.1), matTolva);
    tolva.position.set(0, 0.76, -0.95);
    camionetaFallback.add(cabina, tolva);
    for (const rx of [-0.95, 0.95]) {
      for (const rz of [-1.2, 1.15]) {
        const rueda = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 10), matRueda);
        rueda.rotation.z = Math.PI * 0.5;
        rueda.position.set(rx, 0.4, rz);
        camionetaFallback.add(rueda);
      }
    }
    camioneta.add(camionetaFallback);
    camioneta.position.set(3.2, 0, 0.5);
    raizEscena.add(camioneta);

    const animitaFallback = new THREE.Group();
    animitaFallback.position.set(-5.2, 0, 4.4);
    const baseAnimita = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.56), matAdobe);
    baseAnimita.position.y = 0.36;
    const cruzAnimita = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.08), matPuerta);
    cruzAnimita.position.y = 0.88;
    animitaFallback.add(baseAnimita, cruzAnimita);
    raizEscena.add(animitaFallback);

    const luzSol = new THREE.DirectionalLight(0xffedd5, 1.3);
    luzSol.position.set(14, 22, 16);
    const luzAmbiental = new THREE.AmbientLight(0xfde68a, 0.7);
    this._luzFogata = new THREE.PointLight(0xff7b00, 1.8, 10);
    this._luzFogata.position.set(0.6, 1.1, 2.6);
    raizEscena.add(luzSol, luzAmbiental, this._luzFogata);

    GoldSrcMaterialFactory.aplicarPoliticaEscena(raizEscena);
    this.registrarObjetoEscena(raizEscena, contexto.scene);
    this._actorSombrero = sombrero;
    const actores = {
      choza,
      fogata,
      cartel,
      repartidor,
      sombrero,
      camioneta
    };
    this._promesaCargaGLB = this._cargarModelosGLBIntro(raizEscena, actores, {
      chozaFallback,
      cartelFallback,
      repartidorFallback,
      sombreroFallback,
      camionetaFallback,
      animitaFallback
    });
    return actores;
  }

  async _cargarModelosGLBIntro(raizEscena, actores, fallbacks) {
    if (!this._catalogo || typeof this._catalogo.cargarModeloGLBGoldSrc !== 'function') {
      return {};
    }
    const token = ++this._tokenCargaGLB;

    const [resCasa, resCartel, resRepartidor, resSombrero, resLlama, resAnimita, resChatita] = await Promise.allSettled([
      this._catalogo.cargarModeloGLBGoldSrc('casaNivel1'),
      this._catalogo.cargarModeloGLBGoldSrc('cartelSeBusca'),
      this._catalogo.cargarModeloGLBGoldSrc('repartidor'),
      this._catalogo.cargarModeloGLBGoldSrc('sombreroAndino'),
      this._catalogo.cargarModeloGLBGoldSrc('llamaAndina'),
      this._catalogo.cargarModeloGLBGoldSrc('animitaAndina'),
      this._catalogo.cargarModeloGLBGoldSrc('la-chatita')
    ]);

    if (token !== this._tokenCargaGLB) {
      return {};
    }

    if (resCasa.status === 'fulfilled' && resCasa.value && resCasa.value.escena) {
      const casaGlb = resCasa.value.escena;
      casaGlb.name = 'casa_nivel_1_intro_glb';
      GltfModelNormalizer.normalizarMatricesLocales(casaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(casaGlb);
      fallbacks.chozaFallback.visible = false;
      actores.choza.add(casaGlb);
      this._modelosGLB.casa = casaGlb;
    }

    if (resCartel.status === 'fulfilled' && resCartel.value && resCartel.value.escena) {
      const cartelGlb = resCartel.value.escena;
      cartelGlb.name = 'cartel_se_busca_intro_glb';
      GltfModelNormalizer.normalizarMatricesLocales(cartelGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(cartelGlb);
      fallbacks.cartelFallback.visible = false;
      actores.cartel.add(cartelGlb);
      this._modelosGLB.cartel = cartelGlb;
    }

    if (resRepartidor.status === 'fulfilled' && resRepartidor.value && resRepartidor.value.escena) {
      const repGlb = resRepartidor.value.escena;
      repGlb.name = 'repartidor_intro_glb';
      GltfModelNormalizer.normalizarMatricesLocales(repGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(repGlb);
      fallbacks.repartidorFallback.visible = false;
      actores.repartidor.add(repGlb);

      const socketsRep = new PivotSocketRegistry({ aplicarGoldSrc: true });
      socketsRep.registrarSocketsDesdeEscena(repGlb, {
        alias: { socket_sombrero: 'sombrero' }
      });
      const rigRep = new SkeletonRigController({
        raiz: repGlb,
        modo: 'peaton',
        animaciones: resRepartidor.value.animaciones || [],
        sockets: socketsRep
      });
      rigRep.reproducirClip('Idle');
      this._rigRepartidorGLB = rigRep;
      this._socketsRepartidorGLB = socketsRep;
      this._rigsGLB.push(rigRep);
      this._modelosGLB.repartidor = repGlb;

      if (resSombrero.status === 'fulfilled' && resSombrero.value && resSombrero.value.escena) {
        const sombGlb = resSombrero.value.escena;
        sombGlb.name = 'sombrero_andino_intro_glb';
        GltfModelNormalizer.normalizarMatricesLocales(sombGlb);
        GoldSrcMaterialFactory.aplicarPoliticaEscena(sombGlb);
        fallbacks.sombreroFallback.visible = false;
        if (socketsRep.tieneSocket('socket_sombrero')) {
          socketsRep.acoplarObjeto('socket_sombrero', sombGlb);
        } else {
          actores.sombrero.add(sombGlb);
        }
        sombGlb.visible = Boolean(actores.sombrero.visible);
        this._sombreroGLB = sombGlb;
        this._modelosGLB.sombrero = sombGlb;
      }
    }

    if (resLlama.status === 'fulfilled' && resLlama.value && resLlama.value.escena) {
      const llamaGlb = resLlama.value.escena;
      llamaGlb.name = 'llama_andina_intro_glb';
      llamaGlb.position.set(5.8, 0, 3.8);
      GltfModelNormalizer.normalizarMatricesLocales(llamaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(llamaGlb);
      raizEscena.add(llamaGlb);
      const rigLlama = new SkeletonRigController({
        raiz: llamaGlb,
        modo: 'peaton',
        animaciones: resLlama.value.animaciones || []
      });
      rigLlama.reproducirClip('Walk');
      this._rigsGLB.push(rigLlama);
      this._llamaIntro = { nodo: llamaGlb, rig: rigLlama, angulo: 0, radio: 1.8, centroX: 5.8, centroZ: 3.8 };
      this._modelosGLB.llama = llamaGlb;
    }

    if (resAnimita.status === 'fulfilled' && resAnimita.value && resAnimita.value.escena) {
      const animitaGlb = resAnimita.value.escena;
      animitaGlb.name = 'animita_andina_intro_glb';
      animitaGlb.position.set(-5.2, 0, 4.4);
      animitaGlb.rotation.y = 0.45;
      GltfModelNormalizer.normalizarMatricesLocales(animitaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(animitaGlb);
      fallbacks.animitaFallback.visible = false;
      raizEscena.add(animitaGlb);
      this._modelosGLB.animita = animitaGlb;
    }

    if (resChatita.status === 'fulfilled' && resChatita.value && resChatita.value.escena) {
      const chatitaGlb = resChatita.value.escena;
      chatitaGlb.name = 'la_chatita_intro_glb';
      chatitaGlb.rotation.y = Math.PI;
      GltfModelNormalizer.normalizarMatricesLocales(chatitaGlb);
      GoldSrcMaterialFactory.aplicarPoliticaEscena(chatitaGlb);
      fallbacks.camionetaFallback.visible = false;
      actores.camioneta.add(chatitaGlb);
      this._ruedasChatitaGLB = ['rueda_fl', 'rueda_fr', 'rueda_rl', 'rueda_rr']
        .map((n) => chatitaGlb.getObjectByName(n))
        .filter(Boolean);
      this._modelosGLB.camioneta = chatitaGlb;
    }

    return { ...this._modelosGLB };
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
    const mapaDestino = datosPartida.mapaActual || 'valle-del-condor';
    const gestorModular = contexto.datosCompartidos && contexto.datosCompartidos.mapasModulares;
    if (gestorModular && typeof gestorModular.crearTareasCargaModular === 'function') {
      return gestorModular.crearTareasCargaModular(datosPartida.mapaModular || 'paso_andino', {
        escena: contexto.scene
      });
    }

    return [
      {
        etiqueta: 'Precargando lotes UI GoldSrc...',
        ejecutar: async (reportar) => {
          for (let i = 0; i < LOTES_UI_PRECARGA.length; i += 1) {
            const lote = LOTES_UI_PRECARGA[i];
            await this._catalogo.precargarLoteUI(lote);
            reportar((i + 1) / LOTES_UI_PRECARGA.length, `Precargando UI: ${lote}...`);
          }
          return { lotesUI: LOTES_UI_PRECARGA.slice() };
        }
      },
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
    const paso = Math.max(0, Math.min(0.1, Number(dt) || 0));
    this._tiempoFogata += paso * 11;
    if (this._luzFogata) {
      this._luzFogata.intensity = 1.65 + Math.sin(this._tiempoFogata) * 0.35;
    }
    let estadoTrack = null;
    if (this._track) {
      estadoTrack = this._track.actualizar(paso, contexto && contexto.camera);
      if (this._elBarraProgreso) {
        this._elBarraProgreso.style.width = `${Math.round(estadoTrack.progreso * 100)}%`;
      }
    }
    if (this._sombreroGLB && this._actorSombrero) {
      this._sombreroGLB.visible = Boolean(this._actorSombrero.visible);
    }
    if (this._rigRepartidorGLB) {
      const tActual = estadoTrack ? estadoTrack.tiempo : 0;
      const caminando = tActual >= 14.2 && tActual <= 19.6;
      this._rigRepartidorGLB.reproducirClipPorEstado(
        caminando ? ESTADOS_ANIMACION_RIG.CAMINANDO : ESTADOS_ANIMACION_RIG.IDLE
      );
    }
    if (this._llamaIntro && this._llamaIntro.nodo) {
      this._llamaIntro.angulo += paso * 0.42;
      const lx = this._llamaIntro.centroX + Math.cos(this._llamaIntro.angulo) * this._llamaIntro.radio;
      const lz = this._llamaIntro.centroZ + Math.sin(this._llamaIntro.angulo) * this._llamaIntro.radio;
      this._llamaIntro.nodo.position.set(lx, 0, lz);
      this._llamaIntro.nodo.rotation.y = -this._llamaIntro.angulo;
    }
    for (const rig of this._rigsGLB) {
      if (rig && typeof rig.actualizarMixer === 'function') {
        rig.actualizarMixer(paso);
      }
    }
    if (estadoTrack && estadoTrack.tiempo >= 21.2 && this._ruedasChatitaGLB.length > 0) {
      for (const rueda of this._ruedasChatitaGLB) {
        rueda.rotation.x += paso * 6.5;
      }
    }
  }

  async alSalir(contexto) {
    this._tokenCargaGLB += 1;
    for (const rig of this._rigsGLB) {
      if (rig && typeof rig.destruir === 'function') {
        rig.destruir();
      }
    }
    this._rigsGLB.length = 0;
    if (this._socketsRepartidorGLB && typeof this._socketsRepartidorGLB.destruir === 'function') {
      this._socketsRepartidorGLB.destruir();
    }
    this._socketsRepartidorGLB = null;
    this._rigRepartidorGLB = null;
    this._sombreroGLB = null;
    this._actorSombrero = null;
    this._llamaIntro = null;
    this._ruedasChatitaGLB = [];
    this._modelosGLB = {};
    this._promesaCargaGLB = null;
    this._desmontarHUD();
    this._track = null;
    this._luzFogata = null;
    this.liberarRecursosRegistrados(contexto && contexto.scene);
  }
}

export class EstadoPantallaCarga extends EstadoJuegoBase {
  constructor(opciones = {}) {
    super(ESTADOS_JUEGO.LOADING_SCREEN);
    this._contenedorPersonalizado = opciones.contenedorDOM || null;
    this._catalogo = opciones.catalogoAssets || catalogoAssets;
    this._onProgreso = typeof opciones.onProgreso === 'function' ? opciones.onProgreso : null;
    this._lotesPrecargados = [];
    this._raizDOM = null;
    this._elBarraRelleno = null;
    this._elPorcentaje = null;
    this._elEtiqueta = null;
    this._elDestino = null;
    this._bloqueandoSimulacion = true;
    this._progresoActual = {
      completadas: 0,
      total: 1,
      porcentaje: 0,
      etiqueta: 'Inicializando recursos...',
      destino: ESTADOS_JUEGO.GAMEPLAY
    };
  }

  estaBloqueandoSimulacion() {
    return this._bloqueandoSimulacion;
  }

  obtenerProgreso() {
    return { ...this._progresoActual };
  }

  _montarDOM(contexto, payload = {}) {
    this._desmontarDOM();
    if (typeof document === 'undefined') {
      return;
    }

    const contenedor = payload.contenedorDOM || this._contenedorPersonalizado || document.body;
    const raiz = document.createElement('div');
    raiz.id = 'ruta-andina-pantalla-carga';
    raiz.dataset.bloqueandoSimulacion = 'true';
    raiz.dataset.fondoCarga = RUTAS_ASSETS_UI.menus.fondoCarga;

    const estilos = document.createElement('style');
    estilos.textContent = `
      #ruta-andina-pantalla-carga {
        position: fixed;
        inset: 0;
        z-index: 9600;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background-color: #120d0a;
        background-image: linear-gradient(160deg, rgba(18, 13, 10, 0.7) 0%, rgba(31, 23, 18, 0.78) 55%, rgba(12, 10, 9, 0.88) 100%), url('${RUTAS_ASSETS_UI.menus.fondoCarga}');
        background-size: cover;
        background-position: center;
        image-rendering: pixelated;
        color: #f8fafc;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        user-select: none;
      }
      #ruta-andina-pantalla-carga .ra-carga-logo {
        display: block;
        width: min(240px, 64vw);
        max-height: 82px;
        object-fit: contain;
        margin: 0 auto 4px;
        image-rendering: pixelated;
      }
      #ruta-andina-pantalla-carga .ra-carga-caja {
        width: min(560px, 94vw);
        background: #1c1613;
        border: 3px solid #d97706;
        border-radius: 2px;
        box-shadow: inset 1px 1px 0 rgba(254, 243, 199, 0.2), inset -2px -2px 0 rgba(0, 0, 0, 0.72), 0 20px 52px rgba(0, 0, 0, 0.8);
        padding: 28px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      #ruta-andina-pantalla-carga .ra-carga-caja::before {
        content: "";
        display: block;
        height: 4px;
        margin: -28px -28px 6px;
        background: repeating-linear-gradient(90deg, #b91c1c 0 14px, #d97706 14px 28px, #15803d 28px 42px, #0369a1 42px 56px, #fbbf24 56px 70px);
      }
      #ruta-andina-pantalla-carga .ra-carga-titulo {
        margin: 0;
        font-size: clamp(20px, 3vw, 28px);
        letter-spacing: 2px;
        color: #fbbf24;
        text-transform: uppercase;
      }
      #ruta-andina-pantalla-carga .ra-carga-destino {
        margin: 0;
        font-size: 12px;
        color: #cbd5e1;
        letter-spacing: 1px;
        text-transform: uppercase;
      }
      #ruta-andina-pantalla-carga .ra-carga-barra-fondo {
        width: 100%;
        height: 18px;
        background-color: #0f0b09;
        background-image: url('${RUTAS_ASSETS_UI.hud.barraCarga}');
        background-size: 100% 100%;
        image-rendering: pixelated;
        border: 2px solid #78350f;
        overflow: hidden;
      }
      #ruta-andina-pantalla-carga .ra-carga-barra-relleno {
        width: 0%;
        height: 100%;
        background: linear-gradient(90deg, #d97706 0%, #fbbf24 100%);
        transition: width 0.08s linear;
      }
      #ruta-andina-pantalla-carga .ra-carga-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        font-size: 13px;
        color: #fef3c7;
      }
      #ruta-andina-pantalla-carga .ra-carga-estado {
        font-size: 11px;
        color: #94a3b8;
        letter-spacing: 1px;
        text-transform: uppercase;
      }
    `;
    raiz.appendChild(estilos);

    const caja = document.createElement('div');
    caja.className = 'ra-carga-caja';

    const logoCarga = this._catalogo.crearElementoImagen('menus', 'logo', {
      alt: 'Ruta Andina',
      className: 'ra-carga-logo'
    });
    if (logoCarga) {
      caja.appendChild(logoCarga);
    }

    const titulo = document.createElement('h1');
    titulo.className = 'ra-carga-titulo';
    titulo.textContent = 'CARGANDO RUTA ANDINA';

    const destino = document.createElement('p');
    destino.className = 'ra-carga-destino';
    destino.textContent = `DESTINO: ${this._progresoActual.destino || ESTADOS_JUEGO.GAMEPLAY}`;

    const barraFondo = document.createElement('div');
    barraFondo.className = 'ra-carga-barra-fondo';
    barraFondo.setAttribute('role', 'progressbar');
    barraFondo.setAttribute('aria-label', 'Progreso de carga de Ruta Andina');
    barraFondo.setAttribute('aria-valuemin', '0');
    barraFondo.setAttribute('aria-valuemax', '100');
    barraFondo.setAttribute('aria-valuenow', String(this._progresoActual.porcentaje || 0));
    const barraRelleno = document.createElement('div');
    barraRelleno.className = 'ra-carga-barra-relleno';
    barraRelleno.dataset.role = 'barra-carga';
    barraFondo.appendChild(barraRelleno);

    const meta = document.createElement('div');
    meta.className = 'ra-carga-meta';
    const etiqueta = document.createElement('span');
    etiqueta.dataset.role = 'etiqueta-carga';
    etiqueta.textContent = this._progresoActual.etiqueta;
    const porcentaje = document.createElement('strong');
    porcentaje.dataset.role = 'porcentaje-carga';
    porcentaje.textContent = `${this._progresoActual.porcentaje}%`;
    meta.appendChild(etiqueta);
    meta.appendChild(porcentaje);

    const estado = document.createElement('div');
    estado.className = 'ra-carga-estado';
    estado.textContent = 'BARRERA ASINCRONA ACTIVA · SIMULACION BLOQUEADA';

    caja.appendChild(titulo);
    caja.appendChild(destino);
    caja.appendChild(barraFondo);
    caja.appendChild(meta);
    caja.appendChild(estado);
    raiz.appendChild(caja);
    contenedor.appendChild(raiz);

    this._raizDOM = raiz;
    this._elBarraRelleno = barraRelleno;
    this._elPorcentaje = porcentaje;
    this._elEtiqueta = etiqueta;
    this._elDestino = destino;
  }

  _desmontarDOM() {
    if (this._raizDOM && this._raizDOM.parentNode) {
      this._raizDOM.parentNode.removeChild(this._raizDOM);
    }
    this._raizDOM = null;
    this._elBarraRelleno = null;
    this._elPorcentaje = null;
    this._elEtiqueta = null;
    this._elDestino = null;
  }

  _sincronizarDOM() {
    const pct = Math.max(0, Math.min(100, Math.round(Number(this._progresoActual.porcentaje) || 0)));
    if (this._elBarraRelleno) {
      this._elBarraRelleno.style.width = `${pct}%`;
      if (this._elBarraRelleno.parentNode && typeof this._elBarraRelleno.parentNode.setAttribute === 'function') {
        this._elBarraRelleno.parentNode.setAttribute('aria-valuenow', String(pct));
      }
    }
    if (this._elPorcentaje) {
      this._elPorcentaje.textContent = `${pct}%`;
    }
    if (this._elEtiqueta) {
      this._elEtiqueta.textContent = this._progresoActual.etiqueta || 'Cargando...';
    }
    if (this._elDestino && this._progresoActual.destino) {
      this._elDestino.textContent = `DESTINO: ${this._progresoActual.destino}`;
    }
  }

  alActualizarProgreso(progreso = {}, contexto = null) {
    this._progresoActual = {
      completadas: Number(progreso.completadas ?? this._progresoActual.completadas) || 0,
      total: Math.max(1, Number(progreso.total ?? this._progresoActual.total) || 1),
      porcentaje: Math.max(0, Math.min(100, Math.round(Number(progreso.porcentaje) || 0))),
      etiqueta: progreso.etiqueta || this._progresoActual.etiqueta,
      destino: progreso.destino || this._progresoActual.destino
    };
    this._sincronizarDOM();
    if (this._onProgreso) {
      this._onProgreso({ ...this._progresoActual }, contexto);
    }
  }

  async alEntrar(contexto, payload = {}) {
    this._bloqueandoSimulacion = true;
    const inicial = (payload && payload.progreso) || {};
    this._progresoActual = {
      completadas: Number(inicial.completadas) || 0,
      total: Math.max(1, Number(inicial.total) || 1),
      porcentaje: Math.max(0, Math.min(100, Math.round(Number(inicial.porcentaje) || 0))),
      etiqueta: inicial.etiqueta || 'Precargando lotes UI GoldSrc...',
      destino: (payload && payload.destino) || inicial.destino || ESTADOS_JUEGO.GAMEPLAY
    };
    this._montarDOM(contexto, payload);
    this._sincronizarDOM();
    if (this._catalogo && typeof this._catalogo.precargarLoteUI === 'function') {
      await Promise.all(LOTES_UI_PRECARGA.map((lote) => this._catalogo.precargarLoteUI(lote)));
      this._lotesPrecargados = LOTES_UI_PRECARGA.slice();
    }
  }

  actualizar() {}

  renderizar(contexto) {
    if (contexto && contexto.renderer && contexto.scene && contexto.camera) {
      contexto.renderer.render(contexto.scene, contexto.camera);
    }
  }

  async alSalir(contexto) {
    this._bloqueandoSimulacion = false;
    this._desmontarDOM();
    this.liberarRecursosRegistrados(contexto && contexto.scene);
  }
}

export class EstadoGameplay extends EstadoJuegoBase {
  constructor(opciones = {}) {
    super(ESTADOS_JUEGO.GAMEPLAY);
    this._escenario = opciones.escenario || null;
    this._mapasModulares = opciones.mapasModulares || null;
    this._vehiculo = opciones.vehiculo || null;
    this._colisiones = opciones.colisiones || null;
    this._partida = opciones.partida || null;
    this._interfaz = opciones.interfaz || null;
    this._alEntrarGameplay = typeof opciones.alEntrarGameplay === 'function' ? opciones.alEntrarGameplay : null;
    this._alSalirGameplay = typeof opciones.alSalirGameplay === 'function' ? opciones.alSalirGameplay : null;
    this._alPasoSimulacion = typeof opciones.alPasoSimulacion === 'function' ? opciones.alPasoSimulacion : null;
    this._alActualizarFrame = typeof opciones.alActualizarFrame === 'function' ? opciones.alActualizarFrame : null;
    this._alRenderizarGameplay = typeof opciones.alRenderizarGameplay === 'function' ? opciones.alRenderizarGameplay : null;
    this._alTecla = typeof opciones.alTecla === 'function' ? opciones.alTecla : null;
    this._estaSimulacionActiva = typeof opciones.estaSimulacionActiva === 'function' ? opciones.estaSimulacionActiva : null;
    this._pasoFijo = Number(opciones.pasoFijo) > 0 ? Number(opciones.pasoFijo) : 1 / 60;
    this._acumulador = 0;
    this._tiempoTotal = 0;
    this._activo = false;
  }

  _resolverSubsistemas(contexto) {
    const compartidos = (contexto && contexto.datosCompartidos) || {};
    return {
      escenario: this._escenario || compartidos.escenario || null,
      mapasModulares: this._mapasModulares || compartidos.mapasModulares || null,
      vehiculo: this._vehiculo || compartidos.vehiculo || null,
      colisiones: this._colisiones || compartidos.colisiones || null,
      partida: this._partida || compartidos.partida || null,
      interfaz: this._interfaz || compartidos.interfaz || null
    };
  }

  _puedeSimular(subsistemas, contexto) {
    if (!this._activo) {
      return false;
    }
    if (contexto && contexto.fsm && typeof contexto.fsm.estaSimulacionBloqueada === 'function' && contexto.fsm.estaSimulacionBloqueada()) {
      return false;
    }
    if (this._estaSimulacionActiva) {
      return Boolean(this._estaSimulacionActiva(contexto, subsistemas));
    }
    const { interfaz, partida } = subsistemas;
    const pausado = interfaz && typeof interfaz.estaPausado === 'function' && interfaz.estaPausado();
    const enCinematica = interfaz && typeof interfaz.estaEnCinematica === 'function' && interfaz.estaEnCinematica();
    const cargando = interfaz && typeof interfaz.estaCargando === 'function' && interfaz.estaCargando();
    const resumen = partida && typeof partida.obtenerResumenPartida === 'function'
      ? partida.obtenerResumenPartida()
      : { estado: 'jugando' };
    return !pausado && !enCinematica && !cargando && resumen.estado === 'jugando';
  }

  async alEntrar(contexto, payload = {}) {
    this._activo = true;
    this._acumulador = 0;
    const subsistemas = this._resolverSubsistemas(contexto);
    const { escenario, mapasModulares, vehiculo, interfaz } = subsistemas;

    if (escenario && escenario.grupo) {
      escenario.grupo.visible = true;
    }
    if (mapasModulares && mapasModulares.grupoRaiz) {
      mapasModulares.grupoRaiz.visible = true;
    }
    if (vehiculo && vehiculo.grupo) {
      vehiculo.grupo.visible = true;
    }
    if (interfaz && typeof interfaz.montarDOMGameplay === 'function') {
      interfaz.montarDOMGameplay();
    }
    if (this._alEntrarGameplay) {
      await this._alEntrarGameplay(contexto, payload, subsistemas);
    }
    if (contexto && contexto.scene) {
      GoldSrcMaterialFactory.aplicarPoliticaEscena(contexto.scene);
    }
    if (vehiculo && vehiculo.grupo) {
      GoldSrcMaterialFactory.aplicarPoliticaEscena(vehiculo.grupo);
    }
    if (interfaz && typeof interfaz.ocultarMenuInicio === 'function' && !(payload && payload.mantenerMenuInicio)) {
      interfaz.ocultarMenuInicio();
    }
    if (typeof window !== 'undefined' && this._alTecla) {
      this.registrarListener(window, 'keydown', (evento) => {
        this._alTecla(evento, contexto, subsistemas);
      });
    }
  }

  actualizar(dt, contexto) {
    if (!this._activo) {
      return;
    }
    const subsistemas = this._resolverSubsistemas(contexto);
    const { escenario, mapasModulares, vehiculo, colisiones, partida, interfaz } = subsistemas;
    const delta = Math.max(0, Math.min(0.1, Number(dt) || 0));
    this._tiempoTotal += delta;
    this._acumulador += delta;

    while (this._acumulador >= this._pasoFijo) {
      if (this._puedeSimular(subsistemas, contexto)) {
        const tiempoEscalado = partida && typeof partida.aplicarEscalaTiempo === 'function'
          ? partida.aplicarEscalaTiempo(this._pasoFijo)
          : { dtEscalado: this._pasoFijo, enHitStop: false };
        const dtSim = tiempoEscalado.dtEscalado;
        if (!tiempoEscalado.enHitStop && dtSim > 0) {
          if (vehiculo && typeof vehiculo.actualizar === 'function') {
            vehiculo.actualizar(dtSim);
          }
          const estadoV = vehiculo && typeof vehiculo.obtenerEstado === 'function' ? vehiculo.obtenerEstado() : null;
          const infoTerreno = estadoV && escenario && typeof escenario.obtenerInfoTerreno === 'function'
            ? escenario.obtenerInfoTerreno(estadoV.x, estadoV.z)
            : { enCarretera: true, enPuente: false };
          const estadoClima = escenario && typeof escenario.obtenerEstadoClima === 'function'
            ? escenario.obtenerEstadoClima()
            : { vientoLateral: 0, tipoParticulas: 'ninguno' };
          if (partida && typeof partida.actualizarPartida === 'function' && estadoV) {
            partida.actualizarPartida(dtSim, {
              velocidad: estadoV.velocidad,
              acelerando: !estadoV.detenido,
              enTurbo: Boolean(estadoV.turboActivo),
              derrapando: Boolean(estadoV.derrapando),
              intensidadDerrape: typeof estadoV.intensidadDerrape === 'number' ? estadoV.intensidadDerrape : undefined,
              altitudMsnm: typeof estadoV.altitudMsnm === 'number' ? estadoV.altitudMsnm : undefined,
              brilloFrenos: typeof estadoV.brilloFrenos === 'number' ? estadoV.brilloFrenos : 0,
              bocinaActiva: Boolean(estadoV.bocinaActiva),
              enTunel: Boolean(infoTerreno.enTunel),
              enCarretera: Boolean(infoTerreno.enCarretera),
              enPuente: Boolean(infoTerreno.enPuente),
              vehiculoId: estadoV.vehiculoId,
              clima: {
                viento: Math.min(1, Math.abs(estadoClima.vientoLateral || 0) / 4),
                lluvia: estadoClima.tipoParticulas === 'lluvia' ? 0.85 : 0
              },
              posicion: { x: estadoV.x, y: estadoV.y, z: estadoV.z },
              carga: typeof vehiculo.obtenerEstadoCargaVehiculo === 'function' ? vehiculo.obtenerEstadoCargaVehiculo() : null
            });
          }
          const choco = colisiones && typeof colisiones.actualizar === 'function'
            ? colisiones.actualizar(dtSim)
            : false;
          if (!choco && vehiculo && typeof vehiculo.obtenerCaja === 'function' && typeof vehiculo.guardarPuntoSeguro === 'function') {
            const intersectanFn = colisiones && typeof colisiones.intersectan === 'function'
              ? colisiones.intersectan
              : null;
            const cajaAmplia = vehiculo.obtenerCaja(1.1);
            const obstaculos = (escenario && Array.isArray(escenario.obstaculos)) ? escenario.obstaculos : [];
            const lejosDeObstaculos = !intersectanFn || !obstaculos.some((o) => intersectanFn(cajaAmplia, o.caja));
            if (lejosDeObstaculos) {
              vehiculo.guardarPuntoSeguro();
            }
          }
          if (mapasModulares && typeof mapasModulares.evaluarTriggers === 'function' && estadoV) {
            mapasModulares.evaluarTriggers(estadoV, this._tiempoTotal);
          }
          if (this._alPasoSimulacion) {
            this._alPasoSimulacion(dtSim, contexto, subsistemas, estadoV);
          }
        }
      }
      this._acumulador -= this._pasoFijo;
    }

    if (colisiones && typeof colisiones.estaDebugHitboxesActivo === 'function' && colisiones.estaDebugHitboxesActivo()) {
      colisiones.actualizarVisorDebug();
    }

    const estadoVehiculo = vehiculo && typeof vehiculo.obtenerEstado === 'function' ? vehiculo.obtenerEstado() : null;
    const eventoAndinoActual = partida && typeof partida.obtenerEstadoEventosAndinos === 'function'
      ? partida.obtenerEstadoEventosAndinos()
      : undefined;
    if (escenario && typeof escenario.actualizar === 'function') {
      escenario.actualizar(delta, this._tiempoTotal, estadoVehiculo, eventoAndinoActual);
    }
    if (mapasModulares && typeof mapasModulares.actualizar === 'function') {
      mapasModulares.actualizar(delta, this._tiempoTotal);
    }

    if (this._alActualizarFrame) {
      this._alActualizarFrame(delta, contexto, subsistemas, estadoVehiculo);
      return;
    }

    if (contexto && contexto.camera) {
      if (interfaz && typeof interfaz.estaModoTrailerActivo === 'function' && interfaz.estaModoTrailerActivo() && estadoVehiculo) {
        interfaz.actualizarCamaraTrailer(contexto.camera, estadoVehiculo, delta);
      } else if (vehiculo && typeof vehiculo.actualizarCamara === 'function') {
        vehiculo.actualizarCamara(contexto.camera, delta);
      }
    }

    if (interfaz && typeof interfaz.actualizar === 'function') {
      const resumen = partida && typeof partida.obtenerResumenPartida === 'function'
        ? partida.obtenerResumenPartida()
        : { cajas: 5, entregas: 0, entregasNecesarias: 3, estado: 'jugando' };
      const puestoActual = estadoVehiculo && escenario && typeof escenario.puestoEn === 'function'
        ? escenario.puestoEn(estadoVehiculo.x, estadoVehiculo.z)
        : null;
      interfaz.actualizar({
        resumen,
        vehiculo: estadoVehiculo,
        puestoActual,
        puestos: escenario && typeof escenario.obtenerPuestos === 'function' ? escenario.obtenerPuestos() : [],
        trafico: escenario && typeof escenario.obtenerTraficoVivo === 'function' ? escenario.obtenerTraficoVivo() : [],
        clima: escenario && typeof escenario.obtenerEstadoClima === 'function' ? escenario.obtenerEstadoClima() : null,
        modoCarrera: partida && typeof partida.obtenerEstadoModoCarrera === 'function' ? partida.obtenerEstadoModoCarrera() : null,
        obtenerCentroCarretera: escenario && typeof escenario.obtenerInfoTerreno === 'function'
          ? (z) => escenario.obtenerInfoTerreno(0, z).centroX || 0
          : null,
        esPuestoAtendido: partida && typeof partida.esPuestoAtendido === 'function' ? partida.esPuestoAtendido : null
      });
    }
  }

  renderizar(contexto) {
    if (this._alRenderizarGameplay) {
      this._alRenderizarGameplay(contexto, this._resolverSubsistemas(contexto));
      return;
    }
    super.renderizar(contexto);
  }

  async alSalir(contexto) {
    this._activo = false;
    const subsistemas = this._resolverSubsistemas(contexto);
    if (this._alSalirGameplay) {
      await this._alSalirGameplay(contexto, subsistemas);
    }
    if (subsistemas.vehiculo && subsistemas.vehiculo.grupo) {
      subsistemas.vehiculo.grupo.visible = false;
    }
    if (subsistemas.escenario && subsistemas.escenario.grupo) {
      subsistemas.escenario.grupo.visible = false;
    }
    if (subsistemas.mapasModulares && subsistemas.mapasModulares.grupoRaiz) {
      subsistemas.mapasModulares.grupoRaiz.visible = false;
    }
    if (subsistemas.interfaz && typeof subsistemas.interfaz.desmontarDOMGameplay === 'function') {
      subsistemas.interfaz.desmontarDOMGameplay();
    }
    this.liberarRecursosRegistrados(contexto && contexto.scene);
  }
}