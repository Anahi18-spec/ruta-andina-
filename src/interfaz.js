import {
  CAJAS_INICIALES,
  ENTREGAS_NECESARIAS,
  VELOCIDAD_MAXIMA_ENTREGA,
  MAPAS_RUTA,
  NIVELES_CASA,
  CATALOGO_LOGROS,
  MODOS_CARRERA,
  calcularEstrellas,
  getEstadoPartida,
  obtenerRecordsMapas,
  obtenerEconomia,
  obtenerLogros,
  obtenerGaraje,
  obtenerEstadoModoCarrera,
  crearSalaCarrera,
  unirseSalaCarrera,
  obtenerEstadoSalaCarrera,
  cerrarSalaCarrera,
  reproducirRogerBeepWalkie,
  reproducirSonidoNitro,
  reproducirChirridoFrenos,
  reproducirSilbatoTren,
  reproducirWhooshTrailer,
  obtenerEstadoMusicaAdaptativa,
  comprarVehiculo as comprarVehiculoPartida,
  seleccionarVehiculo as seleccionarVehiculoPartida,
  comprarMejoraTaller as comprarMejoraTallerPartida,
  comprarPintura as comprarPinturaPartida,
  comprarSombrero as comprarSombreroPartida,
  seleccionarTipoCarga as seleccionarTipoCargaPartida,
  mejorarCasa as mejorarCasaPartida,
  solicitarAdelantoDonRogelio as solicitarAdelantoPartida,
  consumirLogrosPendientes,
  marcarCinematicaVista,
  seleccionarMapa as seleccionarMapaPartida,
  reiniciarPartida as reiniciarPartidaModulo,
  alternarAudio as alternarAudioPartida,
  obtenerEstadoAudio,
  obtenerEstadoEventosAndinos,
  obtenerEstadoRadioAndina,
  sintonizarRadioAndina,
  sintonizarSiguienteRadioAndina,
  alternarRadioAndina,
  alternarSilencioRadioAndina,
  aplicarDuckingRadioDonRogelio,
  obtenerResumenMecanicasAndinas
} from './partida.js';
import { RUTAS_ASSETS_UI, catalogoAssets } from './catalogo_assets.js';

export const CLAVE_STORAGE_RECORDS = 'ruta-andina-records-v1';
export const CLAVE_STORAGE_MAPA = 'ruta-andina-mapa-actual-v1';

export const MAPAS_INTERFAZ = Object.freeze([
  Object.freeze({
    id: 'valle-del-condor',
    nombre: 'Valle del Cóndor',
    subtitulo: 'Día Soleado · Feria y Llamas',
    clima: 'soleado',
    dificultad: 'Normal',
    acento: '#f59e0b',
    gradiente: 'linear-gradient(135deg, #2d8be8 0%, #6ec4f8 52%, #f59e0b 100%)',
    descripcion: 'Puestos de feria coloridos, llamas cruzando, perros callejeros y puente colgante soleado.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 6.4, z: -70, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -6.4, z: -200, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 6.4, z: -290, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'puente-del-abismo',
    nombre: 'Puente del Abismo',
    subtitulo: 'Atardecer Ventoso · Ráfagas y Desprendimientos',
    clima: 'ventoso',
    dificultad: 'Media',
    acento: '#fb923c',
    gradiente: 'linear-gradient(135deg, #2d2458 0%, #b85358 52%, #ff9d52 100%)',
    descripcion: 'Puente colgante extenso con ráfagas de viento lateral visibles y desprendimientos anunciados.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 6.4, z: -76, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -6.4, z: -222, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 6.4, z: -294, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'nevado-huascaran',
    nombre: 'Nevado Huascarán',
    subtitulo: 'Crepúsculo Helado · Hielo y Quitanieves',
    clima: 'helado',
    dificultad: 'Media',
    acento: '#38bdf8',
    gradiente: 'linear-gradient(135deg, #3b3c7c 0%, #c76c7d 52%, #ffba6b 100%)',
    descripcion: 'Placas de hielo de baja fricción, camiones quitanieves, bolas de nieve rodando y rampas heladas.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: -6.4, z: -72, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: 6.4, z: -196, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: -6.4, z: -292, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'canon-de-los-faroles',
    nombre: 'Cañón de los Faroles',
    subtitulo: 'Noche Clara · Faroles y Tráfico Contrario',
    clima: 'nocturno',
    dificultad: 'Difícil',
    acento: '#a855f7',
    gradiente: 'linear-gradient(135deg, #070b1a 0%, #1e2952 54%, #f59e0b 100%)',
    descripcion: 'Iluminación cálida de faroles bajo estrellas, autos imprudentes en sentido contrario y barreras móviles.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 6.4, z: -78, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -6.4, z: -214, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 6.4, z: -292, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'ceja-de-selva',
    nombre: 'Ceja de Selva',
    subtitulo: 'Lluvia Tropical · Aquaplaning y Lodo',
    clima: 'lluvia',
    dificultad: 'Media',
    acento: '#10b981',
    gradiente: 'linear-gradient(135deg, #1d3b38 0%, #2d5a27 52%, #0ea5e9 100%)',
    descripcion: 'Lluvia 3D constante, charcos con aquaplaning, lodo en bordes, vegetación densa y fauna cruzando.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 6.4, z: -74, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -6.4, z: -202, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 6.4, z: -292, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'dunas-costeras',
    nombre: 'Dunas Costeras',
    subtitulo: 'Mediodía Dorado · Arena, Palmeras y Rampas',
    clima: 'dorado',
    dificultad: 'Normal',
    acento: '#eab308',
    gradiente: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 44%, #eab308 100%)',
    descripcion: 'Curvas peraltadas sobre arena dorada, palmeras costeras, viento con polvo dorado y rampas naturales.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: -6.4, z: -76, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: 6.4, z: -208, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: -6.4, z: -292, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'mina-subterranea',
    nombre: 'Mina Subterránea',
    subtitulo: 'Caverna con Antorchas · Cristales y Vagonetas',
    clima: 'caverna',
    dificultad: 'Difícil',
    acento: '#8b5cf6',
    gradiente: 'linear-gradient(135deg, #0c0912 0%, #3b1d5e 52%, #f97316 100%)',
    descripcion: 'Tramos techados con vigas de madera, antorchas, cristales brillantes y vagonetas cruzando rieles.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 6.4, z: -76, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -6.4, z: -218, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 6.4, z: -294, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'pueblo-en-fiesta',
    nombre: 'Pueblo en Fiesta',
    subtitulo: 'Tarde Festiva · Arcos de Aguayo y Comparsas',
    clima: 'festivo',
    dificultad: 'Media',
    acento: '#ec4899',
    gradiente: 'linear-gradient(135deg, #2563eb 0%, #ec4899 52%, #fde047 100%)',
    descripcion: 'Calles empedradas con arcos de aguayo, guirnaldas y bailarines que saltan a la acera con la bocina H.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 6.4, z: -78, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -6.4, z: -206, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 6.4, z: -292, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'ruta-del-tren',
    nombre: 'Ruta del Tren',
    subtitulo: 'Valle Industrial · Dos Cruces Ferroviarios',
    clima: 'industrial',
    dificultad: 'Difícil',
    acento: '#ef4444',
    gradiente: 'linear-gradient(135deg, #334155 0%, #64748b 52%, #ef4444 100%)',
    descripcion: 'Dos cruces ferroviarios con barreras animadas, semáforos y un tren 3D atravesando la vía.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: -6.4, z: -64, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: 6.4, z: -198, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: -6.4, z: -292, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'cumbre-volcanica',
    nombre: 'Cumbre Volcánica',
    subtitulo: 'Clímax Final · Lava, Ceniza y Rocas Incandescentes',
    clima: 'volcanico',
    dificultad: 'Extrema',
    acento: '#f97316',
    gradiente: 'linear-gradient(135deg, #1c0a0a 0%, #991b1b 52%, #f97316 100%)',
    descripcion: 'Nubes de ceniza, grietas con brillo de lava, rocas incandescentes y el reto más técnico.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 6.4, z: -72, radio: 4.6 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -6.4, z: -206, radio: 4.6 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 6.4, z: -294, radio: 4.6 })
    ])
  }),
  Object.freeze({
    id: 'abra-de-ticlio',
    nombre: 'Abra de Ticlio',
    subtitulo: '4,818 msnm · Curvas de la Muerte',
    clima: 'helado',
    dificultad: 'Extrema',
    acento: '#94a3b8',
    gradiente: 'linear-gradient(135deg, #1e293b 0%, #475569 55%, #94a3b8 100%)',
    descripcion: 'Seis horquillas encadenadas con soroche severo, neblina espesa y frenos al límite.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: -7.9, z: -390, radio: 5.2 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: 7.8, z: -900, radio: 5.2 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: -8.1, z: -1300, radio: 5.2 })
    ])
  }),
  Object.freeze({
    id: 'espejo-del-titicaca',
    nombre: 'Espejo del Titicaca',
    subtitulo: 'Altiplano Tormentoso · Calzada Incaica',
    clima: 'lluvia',
    dificultad: 'Maestra',
    acento: '#38bdf8',
    gradiente: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 52%, #38bdf8 100%)',
    descripcion: 'Calzada elevada sobre el lago sagrado bajo tormenta eléctrica y ráfagas laterales.',
    puestos: Object.freeze([
      Object.freeze({ id: 1, nombre: 'PUESTO 1', x: 8.1, z: -380, radio: 5.2 }),
      Object.freeze({ id: 2, nombre: 'PUESTO 2', x: -8.0, z: -920, radio: 5.2 }),
      Object.freeze({ id: 3, nombre: 'PUESTO 3', x: 8.3, z: -1320, radio: 5.2 })
    ])
  })
]);

const ETIQUETAS_ESTADO = Object.freeze({
  menu: 'En menú',
  jugando: 'En recorrido',
  victoria: 'Misión cumplida',
  derrota: 'Misión fallida'
});

const ETIQUETAS_CAMARA = Object.freeze({
  dinamica: 'Dinámica',
  carga: 'Carga',
  panoramica: 'Panorámica',
  cabina: 'Cabina'
});

const CONTROLES_RAPIDOS = Object.freeze([
  Object.freeze({ teclas: ['W', 'A', 'S', 'D'], texto: 'Conducir' }),
  Object.freeze({ teclas: ['Espacio'], texto: 'Freno' }),
  Object.freeze({ teclas: ['B'], texto: 'Freno motor' }),
  Object.freeze({ teclas: ['Shift'], texto: 'Turbo' }),
  Object.freeze({ teclas: ['E'], texto: 'Entregar' }),
  Object.freeze({ teclas: ['T'], texto: 'Radio AM' }),
  Object.freeze({ teclas: ['M'], texto: 'Silencio' }),
  Object.freeze({ teclas: ['C'], texto: 'Cámara' }),
  Object.freeze({ teclas: ['H'], texto: 'Bocina' }),
  Object.freeze({ teclas: ['F1'], texto: 'Teclas' }),
  Object.freeze({ teclas: ['F3'], texto: 'Hitboxes' }),
  Object.freeze({ teclas: ['F9'], texto: 'Tráiler' }),
  Object.freeze({ teclas: ['R'], texto: 'Reiniciar' })
]);

export const CONSEJOS_DON_ROGELIO = Object.freeze({
  'valle-del-condor': Object.freeze([
    'Don Rogelio dice: «Si las cajas vuelan más alto que el cóndor, frena antes de la curva, sobrino.»',
    'Don Rogelio dice: «Un roce suave solo sacude los amortiguadores; un rocón de frente te cuesta la carga.»',
    'Don Rogelio dice: «Pulsa [F3] para auditar las hitboxes OBB al 85% y comprobar que no te hago trampa.»'
  ]),
  'nevado-huascaran': Object.freeze([
    'Don Rogelio dice: «En el Nevado Huascarán el hielo no perdona: suelta el turbo antes del puente metálico.»',
    'Don Rogelio dice: «Toma impulso recto en las rampas o terminarás saludando a las llamas desde el aire.»',
    'Don Rogelio dice: «Con [F9] ocultas el HUD y grabas un tráiler digno de la cordillera.»'
  ]),
  'canon-de-los-faroles': Object.freeze([
    'Don Rogelio dice: «Toca la bocina con [H] en la noche... no mueve rocas, pero espanta el susto.»',
    'Don Rogelio dice: «Calcula el ritmo de las barreras móviles; el apuro rompe más cajas que la gravedad.»',
    'Don Rogelio dice: «Haz clic en la ruta para capturar el puntero y pulsa [ESC] si necesitas un respiro.»'
  ]),
  'puente-del-abismo': Object.freeze([
    'Don Rogelio dice: «Contravolantea las ráfagas del Puente del Abismo o terminarás volando sin alas.»'
  ]),
  'ceja-de-selva': Object.freeze([
    'Don Rogelio dice: «Equipa neumáticos todo-clima antes de pisar los charcos de la Ceja de Selva.»'
  ]),
  'dunas-costeras': Object.freeze([
    'Don Rogelio dice: «Aprovecha las rampas de arena en las Dunas Costeras, pero aterriza derecho.»'
  ]),
  'mina-subterranea': Object.freeze([
    'Don Rogelio dice: «Ojo con las vagonetas en la Mina Subterránea: no frenan por nadie.»'
  ]),
  'pueblo-en-fiesta': Object.freeze([
    'Don Rogelio dice: «Toca la bocina [H] en el Pueblo en Fiesta para que los bailarines salten a la acera.»'
  ]),
  'ruta-del-tren': Object.freeze([
    'Don Rogelio dice: «Si las luces del cruce parpadean, frena: el tren andino siempre gana el choque.»'
  ]),
  'cumbre-volcanica': Object.freeze([
    'Don Rogelio dice: «Esquiva los anillos de caída en la Cumbre Volcánica: esas rocas queman el chasis.»'
  ]),
  'abra-de-ticlio': Object.freeze([
    'Don Rogelio dice: «En el Abra de Ticlio activa freno de motor [B] en cada bajada: a 4,818 msnm no perdona.»'
  ]),
  'espejo-del-titicaca': Object.freeze([
    'Don Rogelio dice: «Cruza con pulso firme la calzada del Titicaca: el viento lateral empuja hacia el lago.»'
  ]),
  infinito: Object.freeze([
    'Don Rogelio dice: «En Turno Infinito cada entrega suma +18s y eleva tu multiplicador de soles.»'
  ]),
  hub: Object.freeze([
    'Don Rogelio dice: «Todo gran repartidor empieza con cinco cajas frágiles y mucha fe en los frenos.»'
  ])
});

const ID_ESTILO_UI = 'estilos-ruta-andina-interfaz';

const ESTILOS_INTERFAZ = `
:root {
  --ra-crema: #fff7e6;
  --ra-ambar: #ffb703;
  --ra-naranja: #fb8500;
  --ra-esmeralda: #10b981;
  --ra-cielo: #38bdf8;
  --ra-peligro: #ef4444;
  --ra-panel-bg: rgba(15, 23, 42, 0.88);
  --ra-panel-borde: rgba(255, 183, 3, 0.34);
  --ra-sombra: 0 14px 32px rgba(2, 6, 23, 0.45);
}

.hud {
  padding: 0.9rem 1rem;
  gap: 0.75rem;
}

.hud-superior {
  display: grid;
  grid-template-columns: minmax(15rem, 19rem) minmax(11rem, 15rem) minmax(15rem, 19rem);
  justify-content: space-between;
  align-items: start;
  gap: 0.75rem;
}

@media (max-width: 900px) {
  .hud-superior {
    grid-template-columns: 1fr 1fr;
  }
  .tarjeta-brujula {
    grid-column: 1 / -1;
    order: 3;
  }
}

@media (max-width: 600px) {
  .hud-superior {
    grid-template-columns: 1fr;
  }
}

.tarjeta {
  background: linear-gradient(180deg, rgba(24, 34, 56, 0.94) 0%, rgba(15, 23, 42, 0.94) 100%);
  border: 3px solid #f59e0b;
  border-radius: 1.15rem;
  box-shadow: 0 6px 0 rgba(120, 53, 15, 0.65), 0 14px 30px rgba(2, 6, 23, 0.55);
}

.ra-icono-toybox {
  width: 1.15rem;
  height: 1.15rem;
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}

.ra-medidor-carga-pista {
  height: 0.42rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(251, 191, 36, 0.35);
  overflow: hidden;
  margin-top: 0.28rem;
}

.ra-medidor-carga-relleno {
  height: 100%;
  width: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #10b981 0%, #fbbf24 65%, #ef4444 100%);
  transition: width 0.12s linear;
}

.ra-popup-flotante-centro {
  position: fixed;
  top: 23%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0.92);
  z-index: 68;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  padding: 0.72rem 1.45rem;
  border-radius: 1.1rem;
  border: 3px solid #fbbf24;
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.96) 0%, rgba(15, 23, 42, 0.96) 100%);
  box-shadow: 0 7px 0 rgba(120, 53, 15, 0.72), 0 18px 40px rgba(2, 6, 23, 0.65);
  color: #fff7e6;
  text-align: center;
  animation: ra-popup-rebote 0.36s cubic-bezier(0.22, 1.4, 0.36, 1) forwards;
}

.ra-popup-flotante-centro[hidden] {
  display: none;
}

.ra-popup-flotante-centro[data-tipo="exito"] {
  border-color: #22c55e;
  box-shadow: 0 7px 0 rgba(20, 83, 45, 0.78), 0 18px 40px rgba(2, 6, 23, 0.65);
}

.ra-popup-flotante-centro[data-tipo="peligro"] {
  border-color: #ef4444;
  box-shadow: 0 7px 0 rgba(127, 29, 29, 0.8), 0 18px 40px rgba(2, 6, 23, 0.65);
}

.ra-popup-flotante-centro[data-tipo="dorado"] {
  border-color: #fde047;
  background: linear-gradient(180deg, rgba(120, 53, 15, 0.96) 0%, rgba(69, 26, 3, 0.96) 100%);
}

.ra-popup-flotante-centro strong {
  font-size: 1.2rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-shadow: 0 2px 0 rgba(15, 23, 42, 0.8);
}

.ra-popup-flotante-centro span {
  font-size: 0.8rem;
  color: #fde68a;
  font-weight: 700;
}

@keyframes ra-popup-rebote {
  0% { opacity: 0; transform: translate(-50%, -35%) scale(0.76); }
  65% { opacity: 1; transform: translate(-50%, -52%) scale(1.05); }
  100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}

.ra-walkie-talkie {
  position: fixed;
  left: 1rem;
  bottom: 4.5rem;
  z-index: 42;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  max-width: 19.5rem;
  padding: 0.62rem 0.82rem;
  border-radius: 1.15rem;
  border: 3px solid #fb8500;
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.96) 100%);
  box-shadow: 0 6px 0 rgba(124, 45, 18, 0.72), 0 14px 28px rgba(2, 6, 23, 0.55);
  color: #fff7e6;
  pointer-events: none;
}

.ra-walkie-talkie[hidden] {
  display: none;
}

.ra-walkie-talkie[data-transmitiendo="true"] {
  border-color: #fde047;
  animation: ra-walkie-vibrar 0.24s ease-in-out infinite;
}

@keyframes ra-walkie-vibrar {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(-1.5px, -1px) rotate(-0.8deg); }
  75% { transform: translate(1.5px, 1px) rotate(0.8deg); }
}

.ra-walkie-retrato {
  width: 3.1rem;
  height: 3.1rem;
  flex-shrink: 0;
  border-radius: 0.85rem;
  background: radial-gradient(circle at 40% 30%, #fbbf24 0%, #b45309 100%);
  border: 2px solid #fef3c7;
  display: grid;
  place-items: center;
  overflow: hidden;
}

.ra-walkie-retrato svg {
  width: 2.8rem;
  height: 2.8rem;
}

.ra-walkie-cuerpo {
  display: flex;
  flex-direction: column;
  gap: 0.16rem;
  min-width: 0;
}

.ra-walkie-cabecera {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.66rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #fbbf24;
}

.ra-walkie-led {
  width: 0.52rem;
  height: 0.52rem;
  border-radius: 999px;
  background: #22c55e;
  box-shadow: 0 0 8px #22c55e;
}

.ra-walkie-talkie[data-transmitiendo="true"] .ra-walkie-led {
  background: #ef4444;
  box-shadow: 0 0 10px #ef4444;
}

.ra-walkie-texto {
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.3;
  color: #f8fafc;
}

.ra-radar-circular {
  position: fixed;
  right: 1rem;
  bottom: 4.5rem;
  z-index: 42;
  width: 9.4rem;
  height: 9.4rem;
  border-radius: 999px;
  border: 4px solid #f59e0b;
  background: radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0.94) 0%, rgba(2, 6, 23, 0.96) 100%);
  box-shadow: 0 6px 0 rgba(120, 53, 15, 0.7), 0 14px 30px rgba(2, 6, 23, 0.6);
  display: grid;
  place-items: center;
  pointer-events: none;
  overflow: hidden;
}

.ra-radar-circular[hidden] {
  display: none;
}

.ra-radar-circular canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.ra-radar-etiqueta {
  position: absolute;
  bottom: 0.35rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.56rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #fde68a;
  background: rgba(15, 23, 42, 0.82);
  padding: 0.08rem 0.42rem;
  border-radius: 999px;
}

.ra-clasificacion-carrera {
  position: fixed;
  right: 1rem;
  top: 12.2rem;
  z-index: 41;
  min-width: 13.5rem;
  padding: 0.55rem 0.75rem;
  border-radius: 1rem;
  border: 3px solid #38bdf8;
  background: rgba(15, 23, 42, 0.92);
  box-shadow: 0 5px 0 rgba(12, 74, 110, 0.7), 0 12px 24px rgba(2, 6, 23, 0.5);
  pointer-events: none;
  font-size: 0.74rem;
}

.ra-clasificacion-carrera[hidden] {
  display: none;
}

.ra-clasificacion-titulo {
  font-size: 0.68rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7dd3fc;
  margin-bottom: 0.35rem;
}

.ra-clasificacion-fila {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.16rem 0.25rem;
  border-radius: 0.35rem;
  color: #e2e8f0;
  font-variant-numeric: tabular-nums;
}

.ra-clasificacion-fila[data-jugador="true"] {
  background: rgba(245, 158, 11, 0.24);
  color: #fef3c7;
  font-weight: 800;
}

.ra-hud-jugador-2 {
  position: fixed;
  top: 0.9rem;
  left: 50%;
  transform: translateX(1rem);
  z-index: 43;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 0.85rem;
  border-radius: 1rem;
  border: 3px solid #38bdf8;
  background: rgba(15, 23, 42, 0.92);
  box-shadow: 0 5px 0 rgba(12, 74, 110, 0.75);
  color: #f0f9ff;
  font-size: 0.78rem;
  pointer-events: none;
}

.ra-hud-jugador-2[hidden] {
  display: none;
}

.ra-divisor-split {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 4px;
  transform: translateX(-50%);
  background: linear-gradient(180deg, #f59e0b 0%, #38bdf8 100%);
  z-index: 35;
  pointer-events: none;
}

.ra-divisor-split[hidden] {
  display: none;
}

.ra-panel-carrera-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

@media (max-width: 780px) {
  .ra-panel-carrera-grid {
    grid-template-columns: 1fr;
  }
}

.ra-tarjeta-carrera {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.85rem;
  border-radius: 1rem;
  border: 2px solid rgba(251, 191, 36, 0.45);
  background: rgba(30, 41, 59, 0.85);
}

.ra-tarjeta-carrera h3 {
  margin: 0;
  font-size: 0.96rem;
  color: #fef3c7;
}

.ra-tarjeta-carrera p {
  margin: 0;
  font-size: 0.78rem;
  color: #cbd5e1;
  line-height: 1.35;
}

.ra-sala-controles {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.ra-sala-controles label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #fde68a;
}

.ra-sala-fila-input {
  display: flex;
  gap: 0.4rem;
}

.ra-sala-fila-input input {
  width: 6.2rem;
  padding: 0.35rem 0.5rem;
  border-radius: 0.45rem;
  border: 2px solid rgba(148, 163, 184, 0.45);
  background: #0f172a;
  color: #fef3c7;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.ra-podio-tabla {
  width: 100%;
  border-collapse: collapse;
  margin-top: 0.5rem;
  font-size: 0.78rem;
  text-align: left;
}

.ra-podio-tabla th,
.ra-podio-tabla td {
  padding: 0.35rem 0.45rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.22);
}

.ra-podio-tabla th {
  color: #fde68a;
  text-transform: uppercase;
  font-size: 0.66rem;
  letter-spacing: 0.05em;
}

body[data-modo-trailer="true"] .ra-walkie-talkie,
body[data-modo-trailer="true"] .ra-radar-circular,
body[data-modo-trailer="true"] .ra-clasificacion-carrera,
body[data-modo-trailer="true"] .ra-hud-jugador-2,
body[data-modo-trailer="true"] .ra-divisor-split,
body[data-modo-trailer="true"] .ra-popup-flotante-centro,
body[data-modo-trailer="true"] .ra-badge-slowmo,
body[data-modo-trailer="true"] .ra-barra-hub,
body[data-modo-trailer="true"] .ra-alerta-radar,
body[data-modo-trailer="true"] .ra-flash-sirena,
body[data-modo-trailer="true"] .ra-boleta-multa,
body[data-modo-trailer="true"] .ra-logro-popup,
body[data-modo-trailer="true"] .ra-overlay-cinematica {
  display: none !important;
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

.ra-cabecera-mision {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.2rem;
}

.ra-badge-mapa {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  background: rgba(255, 183, 3, 0.18);
  border: 1px solid rgba(255, 183, 3, 0.55);
  color: #fde68a;
  white-space: nowrap;
}

.ra-fila-telemetria {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.45rem;
  padding-top: 0.45rem;
  border-top: 1px solid rgba(148, 163, 184, 0.2);
  font-size: 0.78rem;
  color: #cbd5e1;
}

.ra-fila-telemetria strong {
  color: #f8fafc;
  font-variant-numeric: tabular-nums;
}

.barra-cajas {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.35rem;
  margin-top: 0.55rem;
}

.caja-indicador {
  position: relative;
  width: auto;
  height: 1.8rem;
  border-radius: 0.4rem;
  background: linear-gradient(180deg, #e0a458 0%, #b97932 100%);
  border: 2px solid #f7d694;
  box-shadow: inset 0 -3px 0 rgba(92, 54, 18, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.52rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  color: #fff7e6;
  text-shadow: 0 1px 1px rgba(15, 23, 42, 0.65);
  overflow: hidden;
  transition: transform 0.18s ease, opacity 0.2s ease, filter 0.2s ease;
}

.caja-indicador::before {
  content: "";
  position: absolute;
  inset: 0 38%;
  background: rgba(255, 241, 204, 0.42);
  pointer-events: none;
}

.caja-indicador::after {
  content: "FRAGILE";
  position: relative;
  z-index: 1;
  background: #c83e37;
  padding: 0.05rem 0.2rem;
  border-radius: 0.15rem;
  line-height: 1;
}

.caja-indicador[data-vacia="true"] {
  background: rgba(30, 41, 59, 0.72);
  border-color: rgba(148, 163, 184, 0.28);
  box-shadow: none;
  opacity: 0.42;
  filter: grayscale(0.8);
  transform: scale(0.92);
}

.caja-indicador[data-vacia="true"]::before {
  display: none;
}

.caja-indicador[data-vacia="true"]::after {
  content: "✕";
  background: transparent;
  color: #f87171;
  font-size: 0.78rem;
}

.barra-cajas[data-sacudida="true"] {
  animation: ra-sacudida-caja 0.34s ease;
}

@keyframes ra-sacudida-caja {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  55% { transform: translateX(4px); }
  80% { transform: translateX(-2px); }
}

.etiqueta-puesto {
  font-weight: 700;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.etiqueta-puesto[data-objetivo="true"]:not([data-completado="true"]) {
  border-color: var(--ra-ambar);
  background: rgba(245, 158, 11, 0.22);
  color: #fef3c7;
}

.tarjeta-brujula {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  justify-self: center;
  min-width: 13.5rem;
  padding: 0.65rem 0.9rem;
}

.brujula-esfera {
  position: relative;
  width: 3.1rem;
  height: 3.1rem;
  flex-shrink: 0;
  border-radius: 999px;
  background: radial-gradient(circle at 35% 30%, #1e293b 0%, #0f172a 100%);
  border: 2px solid rgba(255, 183, 3, 0.65);
  box-shadow: inset 0 0 12px rgba(255, 183, 3, 0.16);
  display: grid;
  place-items: center;
}

.brujula-esfera[data-completado="true"] {
  border-color: var(--ra-esmeralda);
  box-shadow: inset 0 0 14px rgba(16, 185, 129, 0.28);
}

.brujula-flecha {
  width: 1.55rem;
  height: 1.55rem;
  display: grid;
  place-items: center;
  transform: rotate(var(--angulo-brujula, 0deg));
  transition: transform 0.08s linear;
}

.brujula-flecha svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 2px 4px rgba(245, 158, 11, 0.5));
}

.brujula-datos {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  min-width: 0;
}

.brujula-etiqueta {
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
  font-weight: 700;
}

.brujula-objetivo {
  font-size: 0.92rem;
  font-weight: 800;
  color: #fef3c7;
  line-height: 1.15;
}

.brujula-meta {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  font-size: 0.78rem;
  color: #cbd5e1;
  font-variant-numeric: tabular-nums;
}

.brujula-distancia {
  font-weight: 800;
  color: #38bdf8;
}

.ra-panel-velocidad {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.ra-velocidad-fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.ra-dial-velocidad {
  --progreso-velocidad: 0%;
  position: relative;
  width: 5.2rem;
  height: 5.2rem;
  border-radius: 999px;
  background: conic-gradient(
    from 215deg,
    var(--ra-ambar) 0%,
    var(--ra-naranja) var(--progreso-velocidad),
    rgba(148, 163, 184, 0.22) var(--progreso-velocidad),
    rgba(148, 163, 184, 0.22) 75%,
    transparent 75%
  );
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.ra-dial-velocidad[data-turbo="true"] {
  background: conic-gradient(
    from 215deg,
    #38bdf8 0%,
    #f97316 var(--progreso-velocidad),
    rgba(148, 163, 184, 0.22) var(--progreso-velocidad),
    rgba(148, 163, 184, 0.22) 75%,
    transparent 75%
  );
  box-shadow: 0 0 18px rgba(56, 189, 248, 0.45);
}

.ra-dial-centro {
  width: 4.1rem;
  height: 4.1rem;
  border-radius: 999px;
  background: #0f172a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0.2rem;
}

.ra-dial-centro strong {
  font-size: 0.96rem;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
}

.ra-dial-centro span {
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #cbd5e1;
  margin-top: 0.12rem;
}

.ra-acciones-hud {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  flex: 1;
}

.ra-botones-fila {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.ra-botones-fila button {
  flex: 1;
  padding: 0.36rem 0.55rem;
  font-size: 0.75rem;
}

.ra-camara-etiqueta {
  font-size: 0.7rem;
  color: #94a3b8;
  text-align: right;
}

.ra-bloque-turbo {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.ra-turbo-cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #cbd5e1;
}

.ra-turbo-cabecera strong {
  color: #38bdf8;
  font-variant-numeric: tabular-nums;
}

.ra-turbo-pista {
  height: 0.58rem;
  border-radius: 999px;
  background: rgba(30, 41, 59, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.3);
  overflow: hidden;
}

.ra-turbo-relleno {
  height: 100%;
  width: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #0ea5e9 0%, #38bdf8 55%, #fbbf24 100%);
  transition: width 0.08s linear, filter 0.15s ease;
}

.ra-turbo-relleno[data-activo="true"] {
  background: linear-gradient(90deg, #f97316 0%, #facc15 55%, #38bdf8 100%);
  filter: brightness(1.18);
}

.hud-inferior {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.aviso-puesto {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.75rem 1.25rem;
  border-radius: 999px;
  border-width: 2px;
  font-size: 0.96rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow: 0 12px 28px rgba(2, 6, 23, 0.5);
  backdrop-filter: blur(8px);
  animation: ra-pulso-banner 1.4s ease-in-out infinite;
}

.aviso-puesto[data-estado="listo"] {
  background: rgba(16, 185, 129, 0.26);
  border-color: var(--ra-esmeralda);
  color: #dcfce7;
}

.aviso-puesto[data-estado="frenar"] {
  background: rgba(245, 158, 11, 0.28);
  border-color: var(--ra-ambar);
  color: #fef3c7;
}

.aviso-puesto[data-estado="completado"] {
  background: rgba(56, 189, 248, 0.22);
  border-color: var(--ra-cielo);
  color: #e0f2fe;
  animation: none;
}

@keyframes ra-pulso-banner {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-2px) scale(1.02); }
}

.controles {
  justify-content: center;
  padding: 0.55rem 0.9rem;
}

dialog.dialogo-modal {
  max-width: min(56rem, calc(100vw - 1.5rem));
  border: 2px solid var(--ra-panel-borde);
  border-radius: 1.25rem;
  background: linear-gradient(165deg, rgba(15, 23, 42, 0.96) 0%, rgba(17, 24, 39, 0.96) 100%);
  color: #f8fafc;
}

dialog.dialogo-modal#panel-final {
  max-width: min(34rem, calc(100vw - 1.5rem));
}

dialog:modal {
  overscroll-behavior: contain;
}

dialog::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background: rgba(10, 15, 28, 0.62);
  backdrop-filter: blur(5px);
}

.ra-menu-steam {
  padding: 1.5rem 1.75rem;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.ra-menu-encabezado {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
}

.ra-etiqueta-steam {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: rgba(255, 183, 3, 0.16);
  border: 1px solid rgba(255, 183, 3, 0.55);
  color: #fde68a;
  margin-bottom: 0.45rem;
}

.ra-menu-steam h1 {
  margin: 0;
  font-size: clamp(1.55rem, 3vw, 2.2rem);
  letter-spacing: 0.03em;
  line-height: 1.1;
  color: #fff7e6;
}

.ra-menu-descripcion {
  margin: 0.35rem 0 0;
  color: #cbd5e1;
  font-size: 0.92rem;
  max-width: 42rem;
}

.ra-resumen-progreso {
  background: rgba(30, 41, 59, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 0.85rem;
  padding: 0.55rem 0.85rem;
  text-align: right;
  font-size: 0.78rem;
  color: #cbd5e1;
}

.ra-resumen-progreso strong {
  display: block;
  font-size: 1.15rem;
  color: #fbbf24;
}

.ra-rejilla-mapas {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
}

@media (max-width: 780px) {
  .ra-rejilla-mapas {
    grid-template-columns: 1fr;
  }
}

.tarjeta-mapa {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  text-align: left;
  padding: 0.85rem;
  border-radius: 0.95rem;
  border: 2px solid rgba(148, 163, 184, 0.28);
  background: rgba(30, 41, 59, 0.72);
  color: #f8fafc;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.tarjeta-mapa:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 183, 3, 0.65);
  background: rgba(30, 41, 59, 0.9);
}

.tarjeta-mapa[data-seleccionado="true"] {
  border-color: var(--ra-ambar);
  background: rgba(30, 41, 59, 0.96);
  box-shadow: 0 0 0 2px rgba(255, 183, 3, 0.25), 0 12px 24px rgba(2, 6, 23, 0.45);
}

.tarjeta-mapa-banner {
  height: 4.1rem;
  border-radius: 0.65rem;
  padding: 0.5rem 0.65rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border: 1px solid rgba(255, 255, 255, 0.22);
}

.tarjeta-mapa-dificultad {
  font-size: 0.68rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 0.16rem 0.48rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.75);
  color: #fff7e6;
}

.tarjeta-mapa-estrellas {
  display: flex;
  gap: 0.12rem;
  font-size: 1rem;
  padding: 0.12rem 0.42rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
}

.estrella-icono {
  color: rgba(148, 163, 184, 0.42);
}

.estrella-icono[data-activa="true"] {
  color: #fbbf24;
  text-shadow: 0 0 8px rgba(251, 191, 36, 0.65);
}

.tarjeta-mapa-titulo {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  color: #fff7e6;
}

.tarjeta-mapa-subtitulo {
  margin: 0;
  font-size: 0.76rem;
  font-weight: 700;
  color: #fbbf24;
}

.tarjeta-mapa-desc {
  margin: 0;
  font-size: 0.79rem;
  line-height: 1.38;
  color: #cbd5e1;
  flex: 1;
}

.tarjeta-mapa-record {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.45rem;
  border-top: 1px solid rgba(148, 163, 184, 0.22);
  font-size: 0.74rem;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.ra-controles-steam {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 0.85rem;
  padding: 0.75rem 0.9rem;
  border-radius: 0.85rem;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.25);
  font-size: 0.8rem;
  color: #cbd5e1;
}

.ra-control-item {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.ra-menu-pie {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.ra-boton-secundario {
  background: rgba(30, 41, 59, 0.95);
  border: 1px solid rgba(148, 163, 184, 0.38);
  color: #e2e8f0;
  padding: 0.58rem 1rem;
  border-radius: 0.65rem;
}

.boton-primario {
  background: linear-gradient(180deg, #fbbf24 0%, #f59e0b 100%);
  color: #0f172a;
  font-weight: 800;
  border-radius: 0.7rem;
  padding: 0.68rem 1.45rem;
  box-shadow: 0 8px 20px rgba(245, 158, 11, 0.32);
}

.boton-primario:hover {
  background: linear-gradient(180deg, #fcd34d 0%, #fbbf24 100%);
}

.ra-panel-final-contenido {
  padding: 1.65rem 1.85rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
}

.ra-panel-final-contenido[data-resultado="victoria"] .ra-insignia-final {
  background: rgba(16, 185, 129, 0.2);
  border-color: var(--ra-esmeralda);
  color: #a7f3d0;
}

.ra-panel-final-contenido[data-resultado="derrota"] .ra-insignia-final {
  background: rgba(239, 68, 68, 0.2);
  border-color: var(--ra-peligro);
  color: #fecaca;
}

.ra-insignia-final {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.24rem 0.7rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
}

.ra-estrellas-final {
  display: flex;
  gap: 0.4rem;
  font-size: 2.15rem;
  line-height: 1;
}

.ra-nuevo-record {
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #fde68a;
  background: rgba(245, 158, 11, 0.2);
  border: 1px solid rgba(251, 191, 36, 0.6);
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
}

.ra-nuevo-record[hidden] {
  display: none;
}

.ra-estadisticas-final {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.ra-stat-caja {
  background: rgba(30, 41, 59, 0.76);
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 0.75rem;
  padding: 0.6rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.ra-stat-caja span {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
}

.ra-stat-caja strong {
  font-size: 1.15rem;
  color: #fff7e6;
  font-variant-numeric: tabular-nums;
}

.ra-acciones-final {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
  margin-top: 0.25rem;
}

.ra-acciones-final button[hidden] {
  display: none;
}

.notificacion-toast[popover] {
  border-width: 2px;
  transition: opacity 0.2s ease, transform 0.2s ease, display 0.2s ease;
  transition-behavior: allow-discrete;
}

.notificacion-toast[popover]:is(:popover-open, .\:popover-open) {
  display: flex;
  opacity: 1;
  transform: translateY(0);
}

@supports not selector(:popover-open) {
  [popover]:not(.\:popover-open) {
    display: none;
  }
}

body[data-modo-trailer="true"] .hud,
body[data-modo-trailer="true"] .region-notificaciones,
body[data-modo-trailer="true"] .ra-aviso-puntero,
body[data-modo-trailer="true"] > :not(canvas):not(script):not(style) {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

.hud {
  transition: opacity 0.22s ease;
}

.ra-aviso-puntero {
  position: fixed;
  left: 50%;
  top: 0.85rem;
  transform: translateX(-50%);
  z-index: 22;
  padding: 0.32rem 0.78rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 183, 3, 0.52);
  background: rgba(15, 23, 42, 0.86);
  color: #fef3c7;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  pointer-events: none;
  backdrop-filter: blur(6px);
}

.ra-aviso-puntero[hidden] {
  display: none;
}

.ra-overlay-carga {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: radial-gradient(circle at 50% 25%, rgba(30, 41, 59, 0.96) 0%, rgba(7, 11, 24, 0.99) 100%);
  opacity: 1;
  transition: opacity 0.24s ease;
}

.ra-overlay-carga[hidden] {
  display: none;
}

.ra-tarjeta-carga {
  width: min(32rem, calc(100vw - 2rem));
  padding: 1.75rem 1.85rem;
  border-radius: 1.25rem;
  border: 2px solid var(--ra-carga-acento, var(--ra-ambar));
  background: rgba(15, 23, 42, 0.94);
  box-shadow: 0 24px 64px rgba(2, 6, 23, 0.72);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.9rem;
}

.ra-carga-icono {
  width: 5.2rem;
  height: 5.2rem;
  border-radius: 1.15rem;
  display: grid;
  place-items: center;
  background: var(--ra-carga-gradiente, linear-gradient(135deg, #2d8be8 0%, #f59e0b 100%));
  border: 2px solid rgba(255, 255, 255, 0.32);
  box-shadow: 0 10px 26px rgba(2, 6, 23, 0.45);
}

.ra-carga-icono svg {
  width: 3.4rem;
  height: 3.4rem;
}

.ra-carga-etiqueta {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fde68a;
}

.ra-carga-titulo {
  margin: 0;
  font-size: 1.55rem;
  color: #fff7e6;
}

.ra-carga-consejo {
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 0.8rem;
  background: rgba(30, 41, 59, 0.78);
  border: 1px solid rgba(255, 183, 3, 0.32);
  color: #fef3c7;
  font-size: 0.88rem;
  line-height: 1.42;
}

.ra-carga-progreso-bloque {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.ra-carga-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #cbd5e1;
}

.ra-carga-meta strong {
  color: #fff7e6;
  font-variant-numeric: tabular-nums;
}

progress.ra-progreso-carga {
  appearance: none;
  border: 0 solid;
  overflow: clip;
  container-type: inline-size;
  inline-size: 100%;
  block-size: 0.9rem;
  --progress-bar-radius: 1e5px;
  --progress-bar-track: rgba(30, 41, 59, 0.95);
  --progress-bar-fill: linear-gradient(90deg, #f59e0b 0%, #fbbf24 55%, #38bdf8 100%);
  --progress-bar-indeterminate-size: 32%;
  --progress-bar-indeterminate-animation-duration: 1.4s;
  border-radius: var(--progress-bar-radius);
  background: var(--progress-bar-track);
  box-shadow: inset 0 1px 3px rgba(2, 6, 23, 0.55);
}

progress.ra-progreso-carga:indeterminate {
  --progress-bar-animation: ra-progreso-indeterminado var(--progress-bar-indeterminate-animation-duration) infinite linear;
}

progress.ra-progreso-carga::-webkit-progress-bar {
  background: transparent;
}

progress.ra-progreso-carga::-webkit-progress-value {
  background: var(--progress-bar-fill);
  border-radius: var(--progress-bar-radius);
  transition: inline-size 0.2s ease;
  animation: var(--progress-bar-animation, revert-rule);
}

progress.ra-progreso-carga::-moz-progress-bar {
  background: var(--progress-bar-fill);
  border-radius: var(--progress-bar-radius);
  transition: inline-size 0.2s ease;
  animation: var(--progress-bar-animation, revert-rule);
}

@keyframes ra-progreso-indeterminado {
  from, to {
    inline-size: var(--progress-bar-indeterminate-size);
    margin-right: auto;
  }
  from {
    translate: -100%;
  }
  to {
    translate: 100cqi;
  }
}

dialog.ra-dialogo-pausa {
  max-width: min(24rem, calc(100vw - 2rem));
  border: 2px solid var(--ra-panel-borde);
  border-radius: 1.1rem;
  background: rgba(15, 23, 42, 0.96);
  color: #f8fafc;
  padding: 0;
  margin: auto;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.62);
}

dialog.ra-dialogo-pausa[open] {
  display: block;
}

.ra-pausa-contenido {
  padding: 1.5rem 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  text-align: center;
}

.ra-pausa-contenido h2 {
  margin: 0;
  font-size: 1.4rem;
  color: #fff7e6;
}

.ra-pausa-contenido p {
  margin: 0;
  font-size: 0.86rem;
  color: #cbd5e1;
}

.ra-pausa-acciones {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

dialog.dialogo-modal#panel-inicio::backdrop {
  background: rgba(10, 15, 28, 0.28);
  backdrop-filter: blur(2px);
}

.ra-menu-pestanas {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.ra-pestana-btn {
  padding: 0.42rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(30, 41, 59, 0.78);
  color: #cbd5e1;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.03em;
}

.ra-pestana-btn[data-activa="true"] {
  background: rgba(255, 183, 3, 0.22);
  border-color: var(--ra-ambar);
  color: #fef3c7;
}

.ra-panel-tab[hidden] {
  display: none;
}

.ra-resumen-chips {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.ra-chip-economia {
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(16, 185, 129, 0.55);
  border-radius: 0.85rem;
  padding: 0.48rem 0.8rem;
  text-align: right;
  font-size: 0.75rem;
  color: #a7f3d0;
}

.ra-chip-economia strong {
  display: block;
  font-size: 1.12rem;
  color: #ecfdf5;
  font-variant-numeric: tabular-nums;
}

.ra-rejilla-casa {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

@media (max-width: 720px) {
  .ra-rejilla-casa {
    grid-template-columns: 1fr;
  }
}

.ra-tarjeta-casa {
  padding: 0.85rem 0.95rem;
  border-radius: 0.9rem;
  border: 2px solid rgba(148, 163, 184, 0.28);
  background: rgba(30, 41, 59, 0.78);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.ra-tarjeta-casa[data-actual="true"] {
  border-color: var(--ra-ambar);
  box-shadow: 0 0 0 2px rgba(255, 183, 3, 0.24);
}

.ra-tarjeta-casa[data-desbloqueada="true"] {
  background: rgba(16, 185, 129, 0.12);
}

.ra-casa-cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.ra-casa-nivel {
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #fbbf24;
}

.ra-casa-costo {
  font-size: 0.78rem;
  font-weight: 800;
  color: #34d399;
}

.ra-casa-acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.65rem;
  margin-top: 0.7rem;
  padding-top: 0.65rem;
  border-top: 1px solid rgba(148, 163, 184, 0.22);
}

.ra-rejilla-logros {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  max-height: 17.5rem;
  overflow-y: auto;
  padding-right: 0.2rem;
}

@media (max-width: 780px) {
  .ra-rejilla-logros {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.ra-logro-item {
  padding: 0.65rem 0.75rem;
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(15, 23, 42, 0.72);
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
  opacity: 0.62;
}

.ra-logro-item[data-desbloqueado="true"] {
  opacity: 1;
  border-color: rgba(251, 191, 36, 0.75);
  background: linear-gradient(145deg, rgba(120, 53, 15, 0.42) 0%, rgba(30, 41, 59, 0.9) 100%);
}

.ra-logro-titulo {
  font-size: 0.8rem;
  font-weight: 800;
  color: #fef3c7;
}

.ra-logro-desc {
  font-size: 0.71rem;
  color: #cbd5e1;
  line-height: 1.32;
}

.ra-barra-hub-flotante {
  position: fixed;
  bottom: 1.25rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 45;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 1.05rem;
  border-radius: 999px;
  border: 2px solid var(--ra-panel-borde);
  background: rgba(15, 23, 42, 0.9);
  color: #fff7e6;
  box-shadow: var(--ra-sombra);
}

.ra-barra-hub-flotante[hidden] {
  display: none;
}

.ra-overlay-cinematica {
  position: fixed;
  inset: 0;
  z-index: 70;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(180deg, rgba(2, 6, 23, 0.82) 0%, transparent 18%, transparent 72%, rgba(2, 6, 23, 0.9) 100%);
}

.ra-overlay-cinematica[hidden] {
  display: none;
}

.ra-cine-superior {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fde68a;
  font-weight: 800;
}

.ra-cine-inferior {
  padding: 1.15rem 1.6rem 1.45rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  text-align: center;
}

.ra-cine-subtitulo {
  margin: 0;
  max-width: 44rem;
  font-size: clamp(0.98rem, 2vw, 1.22rem);
  font-weight: 700;
  color: #fff7e6;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.8);
}

.ra-cine-barra-pista {
  width: min(28rem, 84vw);
  height: 0.38rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.3);
  overflow: hidden;
}

.ra-cine-barra-relleno {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #f59e0b 0%, #fde047 100%);
}

.ra-bloque-economia-hud {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.45rem;
  padding: 0.38rem 0.55rem;
  border-radius: 0.55rem;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.42);
  font-size: 0.78rem;
  color: #a7f3d0;
}

.ra-bloque-economia-hud strong {
  color: #ecfdf5;
  font-size: 0.94rem;
  font-variant-numeric: tabular-nums;
}

.ra-bloque-temporizador {
  margin-top: 0.42rem;
  padding: 0.38rem 0.55rem;
  border-radius: 0.55rem;
  background: rgba(30, 41, 59, 0.85);
  border: 1px solid rgba(251, 191, 36, 0.45);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.76rem;
  color: #fde68a;
}

.ra-bloque-temporizador[data-urgente="true"] {
  border-color: #ef4444;
  background: rgba(127, 29, 29, 0.65);
  color: #fecaca;
  animation: ra-pulso-banner 0.65s ease-in-out infinite;
}

.ra-bloque-temporizador[data-expres="true"] {
  border-color: #facc15;
  background: linear-gradient(90deg, rgba(161, 98, 7, 0.65) 0%, rgba(234, 179, 8, 0.35) 100%);
  color: #fef9c3;
}

.ra-alerta-radar {
  position: fixed;
  top: 5.2rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 35;
  padding: 0.58rem 1.1rem;
  border-radius: 0.85rem;
  border: 2px solid #ef4444;
  background: rgba(127, 29, 29, 0.92);
  color: #fef2f2;
  font-size: 0.88rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  box-shadow: 0 12px 28px rgba(239, 68, 68, 0.38);
  pointer-events: none;
}

.ra-alerta-radar[hidden] {
  display: none;
}

.ra-flash-sirena {
  position: fixed;
  inset: 0;
  z-index: 34;
  pointer-events: none;
  opacity: 0;
}

.ra-flash-sirena[data-activo="true"] {
  animation: ra-sirena-policial 0.85s ease-out;
}

@keyframes ra-sirena-policial {
  0% { opacity: 0.85; box-shadow: inset 0 0 90px 28px rgba(239, 68, 68, 0.72); }
  30% { opacity: 0.85; box-shadow: inset 0 0 90px 28px rgba(37, 99, 235, 0.72); }
  60% { opacity: 0.7; box-shadow: inset 0 0 90px 28px rgba(239, 68, 68, 0.65); }
  85% { opacity: 0.5; box-shadow: inset 0 0 70px 18px rgba(37, 99, 235, 0.55); }
  100% { opacity: 0; box-shadow: inset 0 0 0 0 transparent; }
}

.ra-boleta-multa {
  position: fixed;
  top: 8.6rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 36;
  padding: 0.75rem 1.25rem;
  border-radius: 0.85rem;
  border: 2px dashed #fca5a5;
  background: rgba(15, 23, 42, 0.95);
  color: #fef2f2;
  text-align: center;
  box-shadow: 0 16px 36px rgba(2, 6, 23, 0.72);
  pointer-events: none;
}

.ra-boleta-multa[hidden] {
  display: none;
}

.ra-boleta-multa strong {
  display: block;
  font-size: 1.08rem;
  color: #f87171;
}

.ra-boleta-multa span {
  font-size: 0.78rem;
  color: #e2e8f0;
}

.ra-logro-popup {
  position: fixed;
  right: 1.1rem;
  bottom: 1.1rem;
  z-index: 55;
  width: min(22rem, calc(100vw - 2rem));
  padding: 0.85rem 1rem;
  border-radius: 0.95rem;
  border: 2px solid #facc15;
  background: linear-gradient(135deg, rgba(120, 53, 15, 0.96) 0%, rgba(15, 23, 42, 0.97) 100%);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6), 0 0 22px rgba(250, 204, 21, 0.32);
  color: #fffbeb;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  transition: transform 0.28s ease, opacity 0.28s ease;
}

.ra-logro-popup[hidden] {
  display: none;
}

.ra-logro-popup-etiqueta {
  font-size: 0.68rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fde047;
}

.ra-logro-popup strong {
  font-size: 1rem;
  color: #ffffff;
}

.ra-logro-popup span {
  font-size: 0.78rem;
  color: #fef3c7;
}

.ra-garaje-scroll {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 19rem;
  overflow-y: auto;
  padding-right: 0.25rem;
}

.ra-garaje-seccion-titulo {
  margin: 0 0 0.35rem;
  font-size: 0.74rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #fde68a;
}

.ra-garaje-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

@media (max-width: 720px) {
  .ra-garaje-grid {
    grid-template-columns: 1fr;
  }
}

.ra-garaje-card {
  padding: 0.58rem 0.7rem;
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(30, 41, 59, 0.8);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.76rem;
}

.ra-garaje-card[data-activo="true"] {
  border-color: var(--ra-ambar);
  box-shadow: 0 0 0 1px rgba(255, 183, 3, 0.35);
}

.ra-garaje-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
}

.ra-garaje-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.ra-chip-cosmetico {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.32rem 0.62rem;
  border-radius: 999px;
  font-size: 0.74rem;
  border: 1px solid rgba(148, 163, 184, 0.34);
  background: rgba(15, 23, 42, 0.85);
}

.ra-chip-cosmetico[data-activo="true"] {
  border-color: var(--ra-ambar);
  background: rgba(255, 183, 3, 0.2);
  color: #fef3c7;
}

.ra-muestra-color {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
}

.ra-bloque-carga-hud {
  margin-top: 0.42rem;
  padding: 0.35rem 0.55rem;
  border-radius: 0.55rem;
  background: rgba(30, 41, 59, 0.86);
  border: 1px solid rgba(56, 189, 248, 0.42);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.74rem;
  color: #e0f2fe;
}

.ra-bloque-carga-hud[data-peligro="true"] {
  border-color: #ef4444;
  background: rgba(127, 29, 29, 0.68);
  color: #fecaca;
}

.ra-badge-slowmo {
  position: fixed;
  top: 2.85rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 38;
  padding: 0.38rem 0.95rem;
  border-radius: 999px;
  border: 2px solid #38bdf8;
  background: rgba(14, 116, 144, 0.92);
  color: #f0f9ff;
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  pointer-events: none;
  box-shadow: 0 0 24px rgba(56, 189, 248, 0.55);
}

.ra-badge-slowmo[hidden] {
  display: none;
}

.hud {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.tarjeta,
.ra-walkie-talkie,
.ra-clasificacion-carrera,
.ra-hud-jugador-2,
.ra-popup-flotante-centro,
.ra-alerta-radar,
.ra-boleta-multa,
.ra-logro-popup,
.ra-aviso-puntero,
.ra-barra-hub-flotante,
dialog.dialogo-modal,
dialog.ra-dialogo-pausa,
.ra-tarjeta-carga {
  background: linear-gradient(180deg, rgba(31, 24, 19, 0.96) 0%, rgba(20, 15, 12, 0.96) 100%);
  border: 2px solid #d97706;
  border-radius: 2px;
  backdrop-filter: none;
  box-shadow: inset 1px 1px 0 rgba(254, 243, 199, 0.2), inset -2px -2px 0 rgba(0, 0, 0, 0.7), 0 8px 20px rgba(0, 0, 0, 0.65);
  color: #fef3c7;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.tarjeta::before,
.ra-radio-andina-deck::before,
.ra-banner-evento-dinamico::before {
  content: "";
  display: block;
  height: 3px;
  margin: -0.75rem -1rem 0.55rem;
  background: repeating-linear-gradient(90deg, #b91c1c 0 10px, #d97706 10px 20px, #15803d 20px 30px, #0369a1 30px 40px, #fbbf24 40px 50px);
  pointer-events: none;
}

.tarjeta-brujula::before,
.tarjeta.controles::before {
  display: none;
}

.ra-columna-centro-hud {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  align-items: stretch;
  min-width: 0;
  padding-top: 2.15rem;
}

.ra-banner-evento-dinamico {
  pointer-events: auto;
  padding: 0.45rem 0.7rem;
  background: rgba(24, 18, 14, 0.94);
  border: 2px solid #78350f;
  border-radius: 2px;
  box-shadow: inset 1px 1px 0 rgba(254, 243, 199, 0.14), inset -2px -2px 0 rgba(0, 0, 0, 0.65);
  color: #cbd5e1;
  font-size: 0.72rem;
  line-height: 1.3;
  overflow: hidden;
}

.ra-banner-evento-dinamico::before {
  margin: -0.45rem -0.7rem 0.35rem;
  height: 2px;
}

.ra-banner-evento-dinamico[data-activo="true"] {
  border-color: #ef4444;
  background: linear-gradient(180deg, rgba(127, 29, 29, 0.94) 0%, rgba(69, 10, 10, 0.96) 100%);
  color: #fef2f2;
  animation: ra-pulso-alerta-goldsrc 0.9s steps(2, end) infinite;
}

.ra-banner-evento-dinamico[data-activo="true"][data-tipo="cruce_alpacas"],
.ra-banner-evento-dinamico[data-activo="true"][data-tipo="quimica_carga"] {
  border-color: #f59e0b;
  background: linear-gradient(180deg, rgba(120, 53, 15, 0.95) 0%, rgba(69, 26, 3, 0.96) 100%);
  color: #fef3c7;
}

.ra-evento-cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
}

.ra-evento-detalle {
  margin: 0.18rem 0 0;
  font-size: 0.7rem;
  color: #fde68a;
}

.ra-banner-evento-dinamico[data-activo="false"] .ra-evento-detalle {
  color: #94a3b8;
}

.ra-telemetria-andina-grid {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-top: 0.55rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(217, 119, 6, 0.4);
}

.ra-bloque-telemetria-andina {
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
  padding: 0.36rem 0.48rem;
  background: rgba(15, 11, 9, 0.85);
  border: 1px solid #78350f;
  border-radius: 2px;
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
}

.ra-bloque-telemetria-andina[data-alerta="caliente"] {
  border-color: #f59e0b;
  background: rgba(69, 26, 3, 0.72);
}

.ra-bloque-telemetria-andina[data-alerta="critico"],
.ra-bloque-telemetria-andina[data-alerta="soroche"] {
  border-color: #ef4444;
  background: rgba(127, 29, 29, 0.72);
}

.ra-bloque-telemetria-andina[data-alerta="falla"] {
  border-color: #fca5a5;
  background: rgba(153, 27, 27, 0.92);
  animation: ra-pulso-alerta-goldsrc 0.6s steps(2, end) infinite;
}

.ra-telemetria-fila {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
}

.ra-telemetria-fila strong {
  color: #fef3c7;
  font-size: 0.74rem;
}

.ra-chip-estado {
  padding: 0.08rem 0.35rem;
  border-radius: 2px;
  border: 1px solid rgba(251, 191, 36, 0.45);
  background: #29201b;
  color: #fde68a;
  font-size: 0.62rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.ra-bloque-telemetria-andina[data-alerta="critico"] .ra-chip-estado,
.ra-bloque-telemetria-andina[data-alerta="falla"] .ra-chip-estado,
.ra-bloque-telemetria-andina[data-alerta="soroche"] .ra-chip-estado {
  background: #991b1b;
  border-color: #fca5a5;
  color: #fef2f2;
}

.ra-barra-retro-pista {
  height: 0.42rem;
  background: #0c0907;
  border: 1px solid #574131;
  border-radius: 1px;
  overflow: hidden;
}

.ra-barra-retro-relleno {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #22c55e 0%, #f59e0b 65%, #ef4444 100%);
  transition: width 0.09s linear;
}

.ra-barra-retro-relleno[data-modo="altitud"] {
  background: linear-gradient(90deg, #38bdf8 0%, #22c55e 55%, #f59e0b 85%, #ef4444 100%);
}

.ra-telemetria-sub {
  display: flex;
  justify-content: space-between;
  gap: 0.4rem;
  font-size: 0.64rem;
  color: #cbd5e1;
}

.hud-inferior {
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-end;
  gap: 0.6rem;
  flex-wrap: nowrap;
}

.hud-inferior .controles {
  font-size: 0.72rem;
  gap: 0.42rem;
  padding: 0.5rem 0.72rem;
  min-width: 0;
  flex: 1 1 auto;
  justify-content: flex-end;
}

@media (max-width: 960px) {
  .hud-inferior {
    flex-wrap: wrap;
  }
}

.ra-radio-andina-deck {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
  flex: 0 0 auto;
  width: 20.5rem;
  max-width: 100%;
  padding: 0.45rem 0.68rem;
  background: linear-gradient(180deg, rgba(31, 24, 19, 0.96) 0%, rgba(18, 13, 10, 0.96) 100%);
  border: 2px solid #d97706;
  border-radius: 2px;
  box-shadow: inset 1px 1px 0 rgba(254, 243, 199, 0.2), inset -2px -2px 0 rgba(0, 0, 0, 0.7), 0 6px 16px rgba(0, 0, 0, 0.55);
  color: #fef3c7;
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
}

.ra-radio-andina-deck::before {
  margin: -0.5rem -0.72rem 0.3rem;
  height: 2px;
}

.ra-radio-andina-deck[data-paranormal="true"] {
  border-color: #c084fc;
  background: linear-gradient(180deg, rgba(38, 18, 54, 0.96) 0%, rgba(16, 10, 28, 0.96) 100%);
}

.ra-radio-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.ra-radio-titulo {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #fbbf24;
  min-width: 0;
}

.ra-radio-andina-deck[data-paranormal="true"] .ra-radio-titulo {
  color: #e9d5ff;
}

.ra-radio-led {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 1px;
  background: #22c55e;
  box-shadow: 0 0 6px #22c55e;
  flex-shrink: 0;
}

.ra-radio-andina-deck[data-encendida="false"] .ra-radio-led {
  background: #64748b;
  box-shadow: none;
}

.ra-radio-andina-deck[data-paranormal="true"] .ra-radio-led {
  background: #c084fc;
  box-shadow: 0 0 8px #c084fc;
}

.ra-radio-acciones {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.ra-radio-acciones button {
  min-block-size: 26px;
  min-inline-size: 26px;
  padding: 0.16rem 0.48rem;
  border-radius: 2px;
  border: 1px solid #d97706;
  background: #29201b;
  color: #fef3c7;
  font-size: 0.66rem;
  font-weight: 700;
  text-transform: uppercase;
}

.ra-radio-acciones button:hover {
  background: #443328;
}

.ra-radio-acciones button:focus-visible {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

.ra-radio-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.65rem;
  color: #cbd5e1;
}

.ra-radio-boletin {
  margin: 0;
  font-size: 0.7rem;
  line-height: 1.28;
  color: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ra-walkie-talkie {
  bottom: 7.4rem;
  left: 1rem;
}

.ra-radar-circular {
  bottom: 7.4rem;
  right: 1rem;
  width: 8.2rem;
  height: 8.2rem;
  border-radius: 2px;
  border: 2px solid #d97706;
  box-shadow: inset 1px 1px 0 rgba(254, 243, 199, 0.2), inset -2px -2px 0 rgba(0, 0, 0, 0.7), 0 8px 20px rgba(0, 0, 0, 0.65);
}

.ra-dial-velocidad,
.ra-turbo-pista,
.ra-medidor-carga-pista,
.ra-badge-mapa,
.etiqueta-puesto,
.caja-indicador,
.ra-badge-slowmo,
.aviso-puesto,
button,
kbd {
  border-radius: 2px;
}

body[data-modo-trailer="true"] .ra-banner-evento-dinamico,
body[data-modo-trailer="true"] .ra-radio-andina-deck,
body[data-modo-trailer="true"] #hud-telemetria-frenos,
body[data-modo-trailer="true"] #hud-telemetria-altitud,
body[data-modo-trailer="true"] #brujula-puesto,
body[data-modo-trailer="true"] #aviso-puesto {
  display: none !important;
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

.ra-pixel-art,
.ra-sprite-ui,
.ra-walkie-retrato,
.ra-boleta-multa,
.ra-logro-item,
.ra-logro-popup,
.ra-overlay-carga,
.tarjeta-mapa-banner,
.ra-radar-marco-img {
  image-rendering: pixelated;
}

.ra-sprite-ui {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
  object-fit: contain;
}

.ra-sprite-hud {
  width: 1.15rem;
  height: 1.15rem;
}

.ra-sprite-chip {
  width: 1.35rem;
  height: 1.35rem;
}

.ra-sprite-modo {
  width: 2.1rem;
  height: 2.1rem;
}

.ra-sprite-estrella {
  width: 1rem;
  height: 1rem;
  display: inline-block;
  vertical-align: middle;
  image-rendering: pixelated;
}

.ra-estrellas-final .ra-sprite-estrella {
  width: 2rem;
  height: 2rem;
}

.ra-logo-menu-steam {
  display: block;
  width: min(220px, 55vw);
  max-height: 68px;
  object-fit: contain;
  margin-bottom: 0.35rem;
  image-rendering: pixelated;
}

.ra-walkie-retrato {
  position: relative;
  width: 3.35rem;
  height: 3.35rem;
  padding: 0.28rem;
  background-color: #1f1712;
  background-image: url('${RUTAS_ASSETS_UI.retratos.marcoWalkie}');
  background-size: 100% 100%;
  border: 2px solid #d97706;
}

.ra-walkie-retrato-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  image-rendering: pixelated;
}

.ra-radio-locutor {
  width: 1.45rem;
  height: 1.45rem;
  border: 1px solid #d97706;
  background: #140f0c;
  object-fit: cover;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.ra-boleta-multa {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  text-align: left;
  background-color: #1c1613;
  background-image: linear-gradient(180deg, rgba(24, 16, 14, 0.84) 0%, rgba(15, 11, 10, 0.92) 100%), url('${RUTAS_ASSETS_UI.menus.boletaMulta}');
  background-size: 100% 100%;
}

.ra-boleta-policia {
  width: 3rem;
  height: 3rem;
  border: 2px solid #fca5a5;
  background: #0f172a;
  object-fit: cover;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.ra-boleta-textos {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.ra-final-retrato {
  width: 5rem;
  height: 5rem;
  border: 2px solid #fbbf24;
  background: #140f0c;
  object-fit: contain;
  image-rendering: pixelated;
}

.ra-garaje-vehiculo-cab {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}

.ra-garaje-vehiculo-img {
  width: 3.4rem;
  height: 2.2rem;
  object-fit: contain;
  background: rgba(12, 9, 7, 0.72);
  border: 1px solid rgba(251, 191, 36, 0.35);
  padding: 0.15rem;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.ra-garaje-mejora-img {
  width: 2rem;
  height: 2rem;
  object-fit: contain;
  background: rgba(12, 9, 7, 0.72);
  border: 1px solid rgba(251, 191, 36, 0.35);
  padding: 0.12rem;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.tarjeta-mapa-banner {
  position: relative;
  overflow: hidden;
  background-size: cover;
  background-position: center;
}

.tarjeta-mapa-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
  opacity: 0.88;
  image-rendering: pixelated;
}

.tarjeta-mapa-banner > .tarjeta-mapa-dificultad,
.tarjeta-mapa-banner > .tarjeta-mapa-estrellas {
  position: relative;
  z-index: 1;
}

.ra-casa-img {
  width: 100%;
  height: 4.8rem;
  object-fit: cover;
  border: 1px solid rgba(251, 191, 36, 0.35);
  background: #120d0a;
  image-rendering: pixelated;
}

.ra-logro-item {
  flex-direction: row;
  align-items: center;
  gap: 0.55rem;
  background-color: #1c1613;
  background-image: linear-gradient(180deg, rgba(24, 18, 14, 0.82) 0%, rgba(16, 12, 9, 0.92) 100%), url('${RUTAS_ASSETS_UI.menus.placaLogro}');
  background-size: 100% 100%;
}

.ra-logro-item[data-desbloqueado="true"] {
  background-image: linear-gradient(145deg, rgba(120, 53, 15, 0.52) 0%, rgba(20, 15, 12, 0.84) 100%), url('${RUTAS_ASSETS_UI.menus.placaLogro}');
}

.ra-logro-emblema {
  width: 2.55rem;
  height: 2.55rem;
  flex-shrink: 0;
  object-fit: contain;
  border: 1px solid rgba(251, 191, 36, 0.45);
  background: rgba(12, 9, 7, 0.82);
  padding: 0.14rem;
  image-rendering: pixelated;
}

.ra-logro-cuerpo {
  display: flex;
  flex-direction: column;
  gap: 0.16rem;
  min-width: 0;
}

.ra-logro-popup {
  flex-direction: row;
  align-items: center;
  gap: 0.7rem;
  background-color: #1c1613;
  background-image: linear-gradient(135deg, rgba(120, 53, 15, 0.82) 0%, rgba(15, 11, 9, 0.92) 100%), url('${RUTAS_ASSETS_UI.menus.placaLogro}');
  background-size: 100% 100%;
}

.ra-logro-popup-icono {
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
  object-fit: contain;
  border: 2px solid #facc15;
  background: rgba(12, 9, 7, 0.85);
  padding: 0.15rem;
  image-rendering: pixelated;
}

.ra-logro-popup-textos {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.ra-radar-marco-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  opacity: 0.42;
}

.ra-dial-velocidad {
  background-size: cover;
  background-position: center;
}

.ra-dial-centro {
  background-image: linear-gradient(rgba(15, 11, 9, 0.82), rgba(15, 11, 9, 0.88)), url('${RUTAS_ASSETS_UI.hud.velocimetroBase}');
  background-size: cover;
  background-position: center;
  image-rendering: pixelated;
}

.ra-turbo-pista {
  background-image: url('${RUTAS_ASSETS_UI.hud.barraNitro}');
  background-size: 100% 100%;
  image-rendering: pixelated;
}

.ra-barra-frenos-pista {
  background-image: url('${RUTAS_ASSETS_UI.hud.barraFrenos}');
  background-size: 100% 100%;
  image-rendering: pixelated;
}

.ra-overlay-carga {
  background-image: linear-gradient(160deg, rgba(18, 13, 10, 0.74) 0%, rgba(12, 9, 7, 0.9) 100%), url('${RUTAS_ASSETS_UI.menus.fondoCarga}');
  background-size: cover;
  background-position: center;
}

.ra-carga-icono img {
  width: 4.1rem;
  height: 4.1rem;
  object-fit: contain;
  image-rendering: pixelated;
}

.ra-alerta-radar {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.ra-inline-label {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
}

.ra-tarjeta-carrera-cab {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.hud {
  padding: 0.52rem 0.68rem;
  gap: 0.4rem;
}

.hud-superior {
  grid-template-columns: 13.2rem minmax(9.8rem, 12.2rem) 13.5rem;
  gap: 0.5rem;
}

.hud-superior > .tarjeta {
  padding: 0.34rem 0.48rem;
  min-width: 0;
}

.hud-superior > .tarjeta::before {
  margin: -0.34rem -0.48rem 0.24rem;
  height: 2px;
}

.hud-superior .titulo {
  margin: 0;
  font-size: 0.72rem;
}

.hud-superior .subtitulo {
  margin: 0.06rem 0 0.16rem;
  font-size: 0.6rem;
  line-height: 1.15;
}

.hud-superior .ra-cabecera-mision {
  gap: 0.25rem;
  margin-bottom: 0.08rem;
}

.hud-superior .ra-badge-mapa {
  font-size: 0.56rem;
  padding: 0.06rem 0.3rem;
}

.hud-superior .metricas {
  gap: 0.58rem;
}

.hud-superior .metrica strong {
  font-size: 0.98rem;
  line-height: 1.05;
}

.hud-superior .metrica span {
  font-size: 0.56rem;
}

.hud-superior .barra-cajas {
  gap: 0.18rem;
  margin-top: 0.22rem;
}

.hud-superior .caja-indicador {
  height: 0.88rem;
  font-size: 0.42rem;
}

.hud-superior .lista-puestos {
  gap: 0.2rem;
  margin-top: 0.2rem;
}

.hud-superior .etiqueta-puesto {
  font-size: 0.56rem;
  padding: 0.06rem 0.28rem;
}

.hud-superior .ra-fila-telemetria,
.hud-superior .ra-bloque-economia-hud,
.hud-superior .ra-bloque-temporizador,
.hud-superior .ra-bloque-carga-hud {
  margin-top: 0.2rem;
  padding-top: 0.18rem;
  font-size: 0.62rem;
  gap: 0.28rem;
}

.hud-superior .ra-medidor-carga-pista {
  height: 0.26rem;
  margin-top: 0.12rem;
}

.hud-superior .ra-sprite-hud {
  width: 0.85rem;
  height: 0.85rem;
}

.ra-aviso-puntero {
  top: 0.45rem;
  padding: 0.14rem 0.5rem;
  font-size: 0.62rem;
}

.ra-columna-centro-hud {
  padding-top: 1.65rem;
  gap: 0.28rem;
}

.tarjeta-brujula {
  min-width: 10rem;
  padding: 0.28rem 0.48rem;
  gap: 0.4rem;
}

.brujula-esfera {
  width: 2rem;
  height: 2rem;
}

.brujula-flecha {
  width: 1.1rem;
  height: 1.1rem;
}

.brujula-etiqueta {
  font-size: 0.54rem;
}

.brujula-objetivo {
  font-size: 0.72rem;
}

.brujula-meta {
  font-size: 0.62rem;
  gap: 0.3rem;
}

.ra-banner-evento-dinamico[hidden] {
  display: none;
}

.ra-banner-evento-dinamico {
  padding: 0.3rem 0.48rem;
  font-size: 0.64rem;
}

.ra-banner-evento-dinamico::before {
  margin: -0.3rem -0.48rem 0.22rem;
}

.ra-evento-detalle {
  margin: 0.12rem 0 0;
  font-size: 0.6rem;
}

.ra-panel-velocidad {
  gap: 0.28rem;
}

.ra-velocidad-fila {
  gap: 0.4rem;
}

.ra-dial-velocidad {
  width: 3.35rem;
  height: 3.35rem;
}

.ra-dial-centro {
  width: 2.7rem;
  height: 2.7rem;
  padding: 0.1rem;
}

.ra-dial-centro strong {
  font-size: 0.72rem;
}

.ra-dial-centro span {
  font-size: 0.46rem;
  margin-top: 0.04rem;
}

.ra-acciones-hud {
  gap: 0.18rem;
}

.ra-botones-fila {
  gap: 0.2rem;
}

.ra-botones-fila button {
  min-block-size: 24px;
  min-inline-size: 24px;
  padding: 0.12rem 0.28rem;
  font-size: 0.6rem;
}

.ra-camara-etiqueta {
  font-size: 0.58rem;
}

.ra-bloque-turbo {
  gap: 0.12rem;
}

.ra-turbo-cabecera {
  font-size: 0.6rem;
}

.ra-turbo-pista {
  height: 0.34rem;
}

.ra-telemetria-andina-grid {
  gap: 0.22rem;
  margin-top: 0.22rem;
  padding-top: 0.22rem;
}

.ra-bloque-telemetria-andina {
  padding: 0.2rem 0.32rem;
  gap: 0.1rem;
  font-size: 0.58rem;
}

.ra-telemetria-fila strong {
  font-size: 0.62rem;
}

.ra-chip-estado {
  padding: 0.04rem 0.24rem;
  font-size: 0.54rem;
}

.ra-barra-retro-pista {
  height: 0.26rem;
}

.ra-telemetria-sub {
  font-size: 0.54rem;
}

.ra-comunicacion-andina {
  position: fixed;
  left: 0.68rem;
  bottom: 0.68rem;
  z-index: 42;
  width: 15.2rem;
  max-width: calc(100vw - 1.36rem);
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: linear-gradient(180deg, rgba(31, 24, 19, 0.96) 0%, rgba(18, 13, 10, 0.96) 100%);
  border: 2px solid #d97706;
  border-radius: 2px;
  box-shadow: inset 1px 1px 0 rgba(254, 243, 199, 0.2), inset -2px -2px 0 rgba(0, 0, 0, 0.7), 0 6px 16px rgba(0, 0, 0, 0.6);
  color: #fef3c7;
  pointer-events: auto;
  overflow: hidden;
}

.ra-comunicacion-andina[hidden] {
  display: none;
}

.ra-comunicacion-andina::before {
  content: "";
  display: block;
  height: 2px;
  background: repeating-linear-gradient(90deg, #b91c1c 0 10px, #d97706 10px 20px, #15803d 20px 30px, #0369a1 30px 40px, #fbbf24 40px 50px);
  pointer-events: none;
}

.ra-comunicacion-andina .ra-walkie-talkie {
  position: static;
  left: auto;
  bottom: auto;
  max-width: none;
  width: 100%;
  padding: 0.26rem 0.42rem;
  gap: 0.38rem;
  border: 0;
  border-bottom: 1px solid rgba(217, 119, 6, 0.45);
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  pointer-events: none;
}

.ra-comunicacion-andina .ra-walkie-talkie[data-transmitiendo="true"] {
  animation: none;
  transform: none;
  border-bottom-color: #fde047;
}

.ra-comunicacion-andina .ra-walkie-retrato {
  width: 2.05rem;
  height: 2.05rem;
  padding: 0.14rem;
}

.ra-comunicacion-andina .ra-walkie-cabecera {
  font-size: 0.54rem;
  gap: 0.28rem;
}

.ra-comunicacion-andina .ra-walkie-led {
  width: 0.38rem;
  height: 0.38rem;
}

.ra-comunicacion-andina .ra-walkie-texto {
  font-size: 0.62rem;
  line-height: 1.18;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ra-comunicacion-andina .ra-radio-andina-deck {
  position: static;
  width: 100%;
  padding: 0.26rem 0.42rem;
  gap: 0.14rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  font-size: 0.6rem;
}

.ra-comunicacion-andina .ra-radio-andina-deck::before {
  display: none;
}

.ra-comunicacion-andina .ra-radio-andina-deck[data-paranormal="true"] {
  background: linear-gradient(180deg, rgba(38, 18, 54, 0.94) 0%, rgba(16, 10, 28, 0.94) 100%);
}

.ra-comunicacion-andina .ra-radio-locutor {
  width: 1.05rem;
  height: 1.05rem;
}

.ra-comunicacion-andina .ra-radio-titulo {
  gap: 0.26rem;
  font-size: 0.58rem;
}

.ra-comunicacion-andina #hud-radio-estacion {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ra-comunicacion-andina .ra-radio-acciones {
  gap: 0.18rem;
  flex-shrink: 0;
}

.ra-comunicacion-andina .ra-radio-acciones button {
  min-block-size: 24px;
  min-inline-size: 24px;
  padding: 0.08rem 0.3rem;
  font-size: 0.56rem;
}

.ra-comunicacion-andina .ra-radio-meta {
  font-size: 0.54rem;
}

.ra-comunicacion-andina .ra-radio-boletin {
  font-size: 0.58rem;
  line-height: 1.16;
}

.ra-radar-circular {
  right: 0.68rem;
  bottom: 0.68rem;
  width: 6.2rem;
  height: 6.2rem;
}

.hud-inferior {
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 0.28rem;
}

.hud-inferior .controles {
  flex: 0 0 auto;
  max-width: min(44rem, calc(100vw - 24rem));
  padding: 0.28rem 0.52rem;
  font-size: 0.64rem;
  gap: 0.32rem;
  justify-content: center;
}

.hud-inferior .controles[hidden] {
  display: none;
}

.ra-boton-teclas-f1 {
  pointer-events: auto;
  min-block-size: 24px;
  min-inline-size: 24px;
  padding: 0.12rem 0.5rem;
  border: 1px solid #d97706;
  border-radius: 2px;
  background: rgba(24, 18, 14, 0.9);
  color: #fde68a;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.ra-boton-teclas-f1:hover {
  background: #3a2a1f;
}

.ra-boton-teclas-f1:focus-visible {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

body[data-modo-trailer="true"] .ra-comunicacion-andina,
body[data-modo-trailer="true"] .ra-boton-teclas-f1 {
  display: none !important;
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

@keyframes ra-pulso-alerta-goldsrc {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.18); }
}

@media (prefers-reduced-motion: reduce) {
  progress.ra-progreso-carga {
    --progress-bar-indeterminate-animation-duration: 10s;
  }
  .caja-indicador,
  .barra-cajas[data-sacudida="true"],
  .aviso-puesto,
  .tarjeta-mapa,
  .brujula-flecha,
  .ra-turbo-relleno,
  .ra-barra-retro-relleno,
  .ra-banner-evento-dinamico[data-activo="true"],
  .ra-bloque-telemetria-andina[data-alerta="falla"],
  .notificacion-toast[popover],
  .ra-popup-flotante-centro,
  .ra-walkie-talkie[data-transmitiendo="true"],
  .hud,
  .ra-overlay-carga {
    animation: none;
    transition: none;
    transform: none;
  }
}
`;

let contadorToast = 0;

function esNumeroValido(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

function obtenerStorageSeguro(storageExplicito = null) {
  if (storageExplicito && typeof storageExplicito.getItem === 'function' && typeof storageExplicito.setItem === 'function') {
    return storageExplicito;
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function normalizarRegistroMapa(registro) {
  if (!registro || typeof registro !== 'object') {
    return {
      estrellas: 0,
      mejorPuntuacion: 0,
      mejorTiempo: null,
      victorias: 0
    };
  }
  return {
    estrellas: limitar(Math.round(Number(registro.estrellas) || 0), 0, 3),
    mejorPuntuacion: Math.max(0, Math.round(Number(registro.mejorPuntuacion) || 0)),
    mejorTiempo: esNumeroValido(registro.mejorTiempo) && registro.mejorTiempo > 0 ? Math.round(registro.mejorTiempo * 100) / 100 : null,
    victorias: Math.max(0, Math.round(Number(registro.victorias) || 0))
  };
}

export function leerRecordsLocalStorage(storageExplicito = null) {
  const base = {};
  for (const mapa of MAPAS_INTERFAZ) {
    base[mapa.id] = normalizarRegistroMapa(null);
  }
  const storage = obtenerStorageSeguro(storageExplicito);
  if (storage) {
    try {
      const crudo = storage.getItem(CLAVE_STORAGE_RECORDS);
      if (crudo) {
        const parsed = JSON.parse(crudo);
        if (parsed && typeof parsed === 'object') {
          for (const [id, valor] of Object.entries(parsed)) {
            base[id] = normalizarRegistroMapa(valor);
          }
        }
      }
    } catch {
    }
  }
  const recordsPartida = typeof obtenerRecordsMapas === 'function' ? obtenerRecordsMapas() : {};
  for (const [id, valor] of Object.entries(recordsPartida)) {
    const actual = normalizarRegistroMapa(base[id]);
    const remoto = normalizarRegistroMapa(valor);
    const mejorTiempo =
      actual.mejorTiempo === null
        ? remoto.mejorTiempo
        : remoto.mejorTiempo === null
          ? actual.mejorTiempo
          : Math.min(actual.mejorTiempo, remoto.mejorTiempo);
    base[id] = {
      estrellas: Math.max(actual.estrellas, remoto.estrellas),
      mejorPuntuacion: Math.max(actual.mejorPuntuacion, remoto.mejorPuntuacion),
      mejorTiempo,
      victorias: Math.max(actual.victorias, remoto.victorias)
    };
  }
  return base;
}

export function guardarRecordLocalStorage(mapaId, datos = {}, storageExplicito = null) {
  const clave = typeof mapaId === 'string' && mapaId.trim().length > 0 ? mapaId.trim() : MAPAS_INTERFAZ[0].id;
  const todos = leerRecordsLocalStorage(storageExplicito);
  const previo = normalizarRegistroMapa(todos[clave]);
  const estrellasNuevas = limitar(Math.round(Number(datos.estrellas) || 0), 0, 3);
  const puntuacionNueva = Math.max(0, Math.round(Number(datos.puntuacion) || 0));
  const tiempoNuevo = esNumeroValido(datos.tiempo) && datos.tiempo > 0 ? Math.round(datos.tiempo * 100) / 100 : null;
  const mejorTiempo =
    tiempoNuevo === null
      ? previo.mejorTiempo
      : previo.mejorTiempo === null
        ? tiempoNuevo
        : Math.min(previo.mejorTiempo, tiempoNuevo);

  const esNuevoRecord =
    estrellasNuevas > previo.estrellas ||
    puntuacionNueva > previo.mejorPuntuacion ||
    (tiempoNuevo !== null && (previo.mejorTiempo === null || tiempoNuevo < previo.mejorTiempo));

  const actualizado = {
    estrellas: Math.max(previo.estrellas, estrellasNuevas),
    mejorPuntuacion: Math.max(previo.mejorPuntuacion, puntuacionNueva),
    mejorTiempo,
    victorias: previo.victorias + (datos.contarVictoria === false ? 0 : 1)
  };
  todos[clave] = actualizado;

  const storage = obtenerStorageSeguro(storageExplicito);
  if (storage) {
    try {
      storage.setItem(CLAVE_STORAGE_RECORDS, JSON.stringify(todos));
    } catch {
    }
  }

  return {
    record: actualizado,
    records: todos,
    esNuevoRecord
  };
}

export function leerMapaSeleccionadoStorage(storageExplicito = null) {
  const storage = obtenerStorageSeguro(storageExplicito);
  if (!storage) {
    return MAPAS_INTERFAZ[0].id;
  }
  try {
    const guardado = storage.getItem(CLAVE_STORAGE_MAPA);
    if (guardado && MAPAS_INTERFAZ.some(mapa => mapa.id === guardado)) {
      return guardado;
    }
  } catch {
  }
  return MAPAS_INTERFAZ[0].id;
}

export function guardarMapaSeleccionadoStorage(mapaId, storageExplicito = null) {
  const valido = MAPAS_INTERFAZ.some(mapa => mapa.id === mapaId) ? mapaId : MAPAS_INTERFAZ[0].id;
  const storage = obtenerStorageSeguro(storageExplicito);
  if (storage) {
    try {
      storage.setItem(CLAVE_STORAGE_MAPA, valido);
    } catch {
    }
  }
  return valido;
}

export function formatearTiempo(segundos = 0) {
  const seguro = esNumeroValido(segundos) && segundos > 0 ? segundos : 0;
  const minutos = Math.floor(seguro / 60);
  const resto = Math.floor(seguro % 60);
  const decimas = Math.floor((seguro - Math.floor(seguro)) * 10);
  const mm = String(minutos).padStart(2, '0');
  const ss = String(resto).padStart(2, '0');
  return `${mm}:${ss}.${decimas}`;
}

function extraerPosicionPuesto(puesto) {
  if (!puesto || typeof puesto !== 'object') {
    return null;
  }
  if (puesto.posicion && esNumeroValido(puesto.posicion.x) && esNumeroValido(puesto.posicion.z)) {
    return { x: puesto.posicion.x, z: puesto.posicion.z };
  }
  if (esNumeroValido(puesto.x) && esNumeroValido(puesto.z)) {
    return { x: puesto.x, z: puesto.z };
  }
  return null;
}

export function calcularBrujulaPuesto(vehiculo = null, puestos = [], esPuestoAtendidoFn = null) {
  const lista = Array.isArray(puestos) ? puestos : [];
  const vx = vehiculo && esNumeroValido(vehiculo.x) ? vehiculo.x : 0;
  const vz = vehiculo && esNumeroValido(vehiculo.z) ? vehiculo.z : 0;
  const yaw = vehiculo && esNumeroValido(vehiculo.yaw)
    ? vehiculo.yaw
    : vehiculo && esNumeroValido(vehiculo.rotacionY)
      ? vehiculo.rotacionY
      : 0;

  let puestoObjetivo = null;
  let menorDistancia = Infinity;
  let pendientes = 0;

  for (const puesto of lista) {
    if (!puesto || typeof puesto !== 'object') {
      continue;
    }
    const completado =
      puesto.completado === true ||
      (typeof esPuestoAtendidoFn === 'function' && esPuestoAtendidoFn(puesto.id));
    if (completado) {
      continue;
    }
    pendientes += 1;
    const pos = extraerPosicionPuesto(puesto);
    if (!pos) {
      continue;
    }
    const dist = Math.hypot(pos.x - vx, pos.z - vz);
    if (dist < menorDistancia) {
      menorDistancia = dist;
      puestoObjetivo = { ...puesto, x: pos.x, z: pos.z };
    }
  }

  if (!puestoObjetivo) {
    return {
      completado: true,
      pendientes: 0,
      puesto: null,
      distancia: 0,
      anguloGrados: 0,
      rumbo: 'Completado'
    };
  }

  const dx = puestoObjetivo.x - vx;
  const dz = puestoObjetivo.z - vz;
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const adelante = dx * -sinY + dz * -cosY;
  const derecha = dx * cosY + dz * -sinY;
  const anguloRad = Math.atan2(derecha, adelante);
  const anguloGrados = Math.round((anguloRad * 180) / Math.PI);

  let rumbo = 'Al frente';
  if (anguloGrados > 135 || anguloGrados < -135) {
    rumbo = 'Detrás';
  } else if (anguloGrados >= 30 && anguloGrados <= 135) {
    rumbo = 'Derecha';
  } else if (anguloGrados <= -30 && anguloGrados >= -135) {
    rumbo = 'Izquierda';
  }

  return {
    completado: false,
    pendientes,
    puesto: puestoObjetivo,
    distancia: Math.round(menorDistancia),
    anguloGrados,
    rumbo
  };
}

function asegurarPolyfillPopover() {
  if (typeof HTMLElement === 'undefined') {
    return;
  }
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
  }
}

function asegurarEstilosUI() {
  if (typeof document === 'undefined' || !document.head) {
    return;
  }
  if (document.getElementById(ID_ESTILO_UI)) {
    return;
  }
  const estilo = document.createElement('style');
  estilo.id = ID_ESTILO_UI;
  estilo.textContent = ESTILOS_INTERFAZ;
  document.head.appendChild(estilo);
}

function abrirDialogoModal(dialogo) {
  if (!dialogo) {
    return;
  }
  if (typeof dialogo.showModal === 'function') {
    if (!dialogo.open) {
      try {
        dialogo.showModal();
      } catch {
        dialogo.setAttribute('open', '');
      }
    }
    return;
  }
  dialogo.hidden = false;
}

function cerrarDialogoModal(dialogo) {
  if (!dialogo) {
    return;
  }
  if (typeof dialogo.close === 'function') {
    if (dialogo.open) {
      dialogo.close();
    }
    dialogo.returnValue = '';
    return;
  }
  dialogo.hidden = true;
}

function estaDialogoAbierto(dialogo) {
  if (!dialogo) {
    return false;
  }
  if (typeof dialogo.open === 'boolean') {
    return dialogo.open;
  }
  return !dialogo.hidden;
}

function obtenerAhoraMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function crearSpriteUI(categoria, clave, opciones = {}) {
  const img = catalogoAssets.crearElementoImagen(categoria, clave, {
    alt: opciones.alt || '',
    className: opciones.className ? `ra-sprite-ui ra-pixel-art ${opciones.className}` : 'ra-sprite-ui ra-pixel-art',
    ancho: opciones.ancho,
    alto: opciones.alto
  });
  if (img && opciones.ariaHidden !== false) {
    img.setAttribute('aria-hidden', 'true');
  }
  return img;
}

function crearElementoEstrellas(estrellasActivas = 0, claseContenedor = 'tarjeta-mapa-estrellas') {
  const contenedor = document.createElement('div');
  contenedor.className = claseContenedor;
  contenedor.setAttribute('aria-label', `${estrellasActivas} de 3 estrellas`);
  for (let i = 1; i <= 3; i++) {
    const activa = i <= estrellasActivas;
    const estrella = document.createElement('span');
    estrella.className = 'estrella-icono';
    estrella.dataset.activa = String(activa);
    estrella.setAttribute('aria-hidden', 'true');
    const sprite = crearSpriteUI('hud', activa ? 'estrellaActiva' : 'estrellaVacia', {
      className: 'ra-sprite-estrella',
      alt: ''
    });
    if (sprite) {
      estrella.appendChild(sprite);
    } else {
      estrella.textContent = '★';
    }
    contenedor.appendChild(estrella);
  }
  return contenedor;
}

function construirFlechaBrujulaSVG() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const flecha = document.createElementNS(ns, 'path');
  flecha.setAttribute('d', 'M12 2L19 20L12 16L5 20L12 2Z');
  flecha.setAttribute('fill', '#ffb703');
  flecha.setAttribute('stroke', '#fff7e6');
  flecha.setAttribute('stroke-width', '1.4');
  flecha.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(flecha);
  return svg;
}

function construirIconoBiomaSVG(mapaId) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('aria-hidden', 'true');

  const crearNodo = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    svg.appendChild(el);
    return el;
  };

  if (mapaId === 'nevado-huascaran') {
    crearNodo('circle', { cx: 48, cy: 16, r: 7, fill: '#fde68a' });
    crearNodo('polygon', { points: '6,52 24,18 42,52', fill: '#cbd5e1' });
    crearNodo('polygon', { points: '24,18 18,30 24,27 30,30', fill: '#ffffff' });
    crearNodo('polygon', { points: '24,52 42,22 58,52', fill: '#94a3b8' });
    crearNodo('polygon', { points: '42,22 36,33 42,30 48,33', fill: '#f8fafc' });
    crearNodo('path', { d: 'M14 14 L18 18 M18 14 L14 18 M16 12 L16 20 M12 16 L20 16', stroke: '#e0f2fe', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    return svg;
  }

  if (mapaId === 'canon-de-los-faroles') {
    crearNodo('path', { d: 'M46 10 A9 9 0 1 0 54 22 A7 7 0 1 1 46 10 Z', fill: '#fef08a' });
    crearNodo('circle', { cx: 16, cy: 14, r: 1.8, fill: '#fef9c3' });
    crearNodo('circle', { cx: 28, cy: 10, r: 1.4, fill: '#fef9c3' });
    crearNodo('polygon', { points: '4,54 16,24 28,54', fill: '#334155' });
    crearNodo('polygon', { points: '36,54 48,22 60,54', fill: '#1e293b' });
    crearNodo('rect', { x: 29, y: 28, width: 6, height: 12, rx: 2, fill: '#f59e0b', stroke: '#fef3c7', 'stroke-width': 1.6 });
    crearNodo('line', { x1: 32, y1: 40, x2: 32, y2: 54, stroke: '#94a3b8', 'stroke-width': 2.5 });
    return svg;
  }

  crearNodo('circle', { cx: 18, cy: 17, r: 8, fill: '#fde047' });
  crearNodo('polygon', { points: '4,52 24,24 44,52', fill: '#15803d' });
  crearNodo('polygon', { points: '24,52 44,20 60,52', fill: '#166534' });
  crearNodo('path', { d: 'M12 46 Q32 34 52 46', fill: 'none', stroke: '#fef3c7', 'stroke-width': 3, 'stroke-linecap': 'round' });
  crearNodo('path', { d: 'M20 42 L20 48 M32 39 L32 48 M44 42 L44 48', stroke: '#f59e0b', 'stroke-width': 2 });
  return svg;
}

function construirIconoToyBoxSVG(tipo = 'moneda') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'ra-icono-toybox');
  svg.setAttribute('aria-hidden', 'true');
  const crear = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    svg.appendChild(el);
    return el;
  };
  if (tipo === 'reloj') {
    crear('circle', { cx: 12, cy: 13, r: 8, fill: '#fbbf24', stroke: '#fef3c7', 'stroke-width': 2 });
    crear('path', { d: 'M12 9 L12 13 L15 15', stroke: '#0f172a', 'stroke-width': 2.2, 'stroke-linecap': 'round', fill: 'none' });
    crear('rect', { x: 9, y: 2, width: 6, height: 2.5, rx: 1, fill: '#f97316' });
    return svg;
  }
  if (tipo === 'escudo') {
    crear('path', { d: 'M12 2 L20 6 V12 C20 17 16 20.5 12 22 C8 20.5 4 17 4 12 V6 Z', fill: '#38bdf8', stroke: '#e0f2fe', 'stroke-width': 1.8 });
    crear('path', { d: 'M9 12 L11.2 14.5 L15.5 9.5', stroke: '#0f172a', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' });
    return svg;
  }
  if (tipo === 'nitro') {
    crear('path', { d: 'M13 2 L5 13 H11 L10 22 L19 10 H13 Z', fill: '#38bdf8', stroke: '#fde047', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    return svg;
  }
  if (tipo === 'carga') {
    crear('rect', { x: 3, y: 6, width: 18, height: 14, rx: 2.5, fill: '#d97706', stroke: '#fde68a', 'stroke-width': 1.8 });
    crear('line', { x1: 12, y1: 6, x2: 12, y2: 20, stroke: '#fef3c7', 'stroke-width': 2 });
    crear('line', { x1: 3, y1: 11, x2: 21, y2: 11, stroke: '#78350f', 'stroke-width': 1.8 });
    return svg;
  }
  crear('circle', { cx: 12, cy: 12, r: 9.5, fill: '#fbbf24', stroke: '#fef08a', 'stroke-width': 2 });
  crear('text', { x: 12, y: 16, 'text-anchor': 'middle', fill: '#78350f', 'font-size': 11, 'font-weight': 900, 'font-family': 'sans-serif' }).textContent = 'S/';
  return svg;
}

function construirRetratoDonRogelioSVG() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('role', 'img');
  const titulo = document.createElementNS(ns, 'title');
  titulo.textContent = 'Don Rogelio en el Walkie-Talkie';
  svg.appendChild(titulo);
  const crear = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    svg.appendChild(el);
    return el;
  };
  crear('circle', { cx: 30, cy: 36, r: 16, fill: '#f6c391', stroke: '#78350f', 'stroke-width': 2 });
  crear('path', { d: 'M14 28 C14 14 46 14 46 28 Z', fill: '#dc2626', stroke: '#fef08a', 'stroke-width': 2 });
  crear('rect', { x: 12, y: 25, width: 36, height: 6, rx: 3, fill: '#facc15' });
  crear('circle', { cx: 30, cy: 13, r: 4, fill: '#fef08a' });
  crear('circle', { cx: 24, cy: 35, r: 2.3, fill: '#0f172a' });
  crear('circle', { cx: 36, cy: 35, r: 2.3, fill: '#0f172a' });
  crear('path', { d: 'M21 43 Q30 38 39 43 Q30 47 21 43 Z', fill: '#475569' });
  crear('rect', { x: 48, y: 24, width: 8, height: 22, rx: 3, fill: '#1e293b', stroke: '#fbbf24', 'stroke-width': 1.8 });
  crear('line', { x1: 52, y1: 24, x2: 52, y2: 10, stroke: '#e2e8f0', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  crear('path', { d: 'M56 12 Q60 15 56 19', fill: 'none', stroke: '#fde047', 'stroke-width': 2, 'stroke-linecap': 'round' });
  return svg;
}

export function calcularDatosRadarCircular(datos = {}) {
  const vehiculo = datos.vehiculo || {};
  const vx = esNumeroValido(vehiculo.x) ? vehiculo.x : 0;
  const vz = esNumeroValido(vehiculo.z) ? vehiculo.z : 0;
  const yaw = esNumeroValido(vehiculo.yaw) ? vehiculo.yaw : 0;
  const rango = esNumeroValido(datos.rangoMetros) && datos.rangoMetros > 10 ? datos.rangoMetros : 75;
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);

  const proyectar = (wx, wz) => {
    const dx = wx - vx;
    const dz = wz - vz;
    const derecha = dx * cosY - dz * sinY;
    const adelante = -dx * sinY - dz * cosY;
    const nx = derecha / rango;
    const ny = -adelante / rango;
    const distNorm = Math.hypot(nx, ny);
    const clamped = distNorm > 0.92 ? 0.92 / distNorm : 1;
    return {
      x: Math.round(nx * clamped * 1000) / 1000,
      y: Math.round(ny * clamped * 1000) / 1000,
      enBorde: distNorm > 0.92
    };
  };

  const ruta = [];
  for (let paso = -6; paso <= 8; paso++) {
    const wz = vz - paso * 10;
    const wx = typeof datos.obtenerCentroCarretera === 'function' ? datos.obtenerCentroCarretera(wz) : 0;
    ruta.push(proyectar(wx, wz));
  }

  const puestos = (Array.isArray(datos.puestos) ? datos.puestos : []).map(p => {
    const pos = extraerPosicionPuesto(p) || { x: 0, z: 0 };
    const pt = proyectar(pos.x, pos.z);
    return {
      id: p.id,
      completado: Boolean(p.completado || (typeof datos.esPuestoAtendido === 'function' && datos.esPuestoAtendido(p.id))),
      ...pt
    };
  });

  const rivales = (Array.isArray(datos.rivales) ? datos.rivales : []).map(r => {
    const pt = proyectar(esNumeroValido(r.x) ? r.x : 0, esNumeroValido(r.z) ? r.z : 0);
    return {
      id: r.id || 'rival',
      esRemoto: Boolean(r.esRemoto),
      esJugador2: Boolean(r.esJugador2),
      ...pt
    };
  });

  const trafico = (Array.isArray(datos.trafico) ? datos.trafico : []).slice(0, 18).map(t => {
    const tx = t.posicion ? t.posicion.x : esNumeroValido(t.x) ? t.x : 0;
    const tz = t.posicion ? t.posicion.z : esNumeroValido(t.z) ? t.z : 0;
    const pt = proyectar(tx, tz);
    return {
      id: t.id || 'trafico',
      tipo: t.tipo || 'vehiculo',
      ...pt
    };
  });

  const atajos = (Array.isArray(datos.atajos) ? datos.atajos : []).map(a => {
    const pt = proyectar(esNumeroValido(a.x) ? a.x : 0, esNumeroValido(a.z) ? a.z : 0);
    return { ...pt };
  });

  return {
    rango,
    radarMultaActivo: Boolean(datos.radarMulta && datos.radarMulta.activo),
    ruta,
    puestos,
    rivales,
    trafico,
    atajos
  };
}

export function obtenerConsejoDonRogelio(mapaId = 'valle-del-condor', indice = null) {
  const lista = CONSEJOS_DON_ROGELIO[mapaId] || CONSEJOS_DON_ROGELIO.hub;
  const idx = esNumeroValido(indice)
    ? Math.abs(Math.floor(indice)) % lista.length
    : Math.floor(Math.random() * lista.length);
  return lista[idx];
}

export function crearControladorCamaraTrailer() {
  const teclasLibres = new Set();
  let activo = false;
  let modoLibre = false;
  let anguloOrbita = 0.65;
  let distanciaOrbita = 13.5;
  let alturaOrbita = 5.4;
  let yawLibre = 0;
  let pitchLibre = -0.22;
  let tiempoCine = 0;
  const posicion = { x: 0, y: 6, z: 14 };
  const objetivo = { x: 0, y: 1.5, z: 0 };

  function sincronizarDesdeVehiculo(vehiculo) {
    const vx = esNumeroValido(vehiculo?.x) ? vehiculo.x : 0;
    const vy = esNumeroValido(vehiculo?.y) ? vehiculo.y : 0;
    const vz = esNumeroValido(vehiculo?.z) ? vehiculo.z : 0;
    const vyaw = esNumeroValido(vehiculo?.yaw) ? vehiculo.yaw : 0;
    anguloOrbita = vyaw + 0.72;
    distanciaOrbita = 13.5;
    alturaOrbita = 5.4;
    posicion.x = vx + Math.sin(anguloOrbita) * distanciaOrbita;
    posicion.y = vy + alturaOrbita;
    posicion.z = vz + Math.cos(anguloOrbita) * distanciaOrbita;
    objetivo.x = vx;
    objetivo.y = vy + 1.6;
    objetivo.z = vz;
    yawLibre = vyaw;
    pitchLibre = -0.22;
    modoLibre = false;
  }

  function activar(vehiculo) {
    activo = true;
    tiempoCine = 0;
    teclasLibres.clear();
    sincronizarDesdeVehiculo(vehiculo);
    return true;
  }

  function desactivar() {
    activo = false;
    modoLibre = false;
    teclasLibres.clear();
    return false;
  }

  function procesarTecla(tecla, presionada) {
    if (!activo || typeof tecla !== 'string') {
      return false;
    }
    const clave = tecla.toLowerCase();
    const permitidas = ['i', 'j', 'k', 'l', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    if (!permitidas.includes(clave)) {
      return false;
    }
    if (presionada) {
      teclasLibres.add(clave);
      modoLibre = true;
    } else {
      teclasLibres.delete(clave);
    }
    return true;
  }

  function procesarMovimientoRaton(dx, dy) {
    if (!activo) {
      return;
    }
    modoLibre = true;
    yawLibre -= resolverNumeroSeguro(dx) * 0.0028;
    pitchLibre = limitar(pitchLibre - resolverNumeroSeguro(dy) * 0.0024, -1.15, 0.95);
  }

  function procesarRueda(deltaY) {
    if (!activo) {
      return;
    }
    distanciaOrbita = limitar(distanciaOrbita + Math.sign(resolverNumeroSeguro(deltaY)) * 1.1, 5.5, 32);
  }

  function resolverNumeroSeguro(valor) {
    return esNumeroValido(valor) ? valor : 0;
  }

  function actualizar(camara, vehiculo = null, dt = 1 / 60) {
    if (!activo || !camara || !camara.position) {
      return false;
    }
    const paso = limitar(esNumeroValido(dt) && dt > 0 ? dt : 1 / 60, 0.001, 0.1);
    tiempoCine += paso;
    const vx = esNumeroValido(vehiculo?.x) ? vehiculo.x : objetivo.x;
    const vy = esNumeroValido(vehiculo?.y) ? vehiculo.y : 0;
    const vz = esNumeroValido(vehiculo?.z) ? vehiculo.z : objetivo.z;
    const suavizado = 1 - Math.exp(-5.8 * paso);

    if (camara.up && typeof camara.up.set === 'function') {
      camara.up.set(0, 1, 0);
    }

    if (modoLibre) {
      const avance = Number(teclasLibres.has('i') || teclasLibres.has('arrowup')) - Number(teclasLibres.has('k') || teclasLibres.has('arrowdown'));
      const lateral = Number(teclasLibres.has('l') || teclasLibres.has('arrowright')) - Number(teclasLibres.has('j') || teclasLibres.has('arrowleft'));
      const vertical = Number(teclasLibres.has('e')) - Number(teclasLibres.has('q'));
      const rapidez = 16;
      const sinY = Math.sin(yawLibre);
      const cosY = Math.cos(yawLibre);
      posicion.x += (-sinY * avance + cosY * lateral) * rapidez * paso;
      posicion.z += (-cosY * avance - sinY * lateral) * rapidez * paso;
      posicion.y = Math.max(0.8, posicion.y + vertical * rapidez * 0.75 * paso);

      camara.position.x += (posicion.x - camara.position.x) * suavizado;
      camara.position.y += (posicion.y - camara.position.y) * suavizado;
      camara.position.z += (posicion.z - camara.position.z) * suavizado;

      const miraX = camara.position.x - Math.sin(yawLibre) * Math.cos(pitchLibre) * 14;
      const miraY = camara.position.y + Math.sin(pitchLibre) * 14;
      const miraZ = camara.position.z - Math.cos(yawLibre) * Math.cos(pitchLibre) * 14;
      if (typeof camara.lookAt === 'function') {
        camara.lookAt(miraX, miraY, miraZ);
      }
    } else {
      anguloOrbita += paso * 0.38;
      const radioActual = distanciaOrbita + Math.sin(tiempoCine * 0.55) * 1.8;
      const alturaActual = alturaOrbita + Math.sin(tiempoCine * 0.8) * 1.15;
      const destX = vx + Math.sin(anguloOrbita) * radioActual;
      const destY = vy + alturaActual;
      const destZ = vz + Math.cos(anguloOrbita) * radioActual;

      posicion.x += (destX - posicion.x) * suavizado;
      posicion.y += (destY - posicion.y) * suavizado;
      posicion.z += (destZ - posicion.z) * suavizado;
      objetivo.x += (vx - objetivo.x) * suavizado;
      objetivo.y += (vy + 1.5 - objetivo.y) * suavizado;
      objetivo.z += (vz - objetivo.z) * suavizado;

      camara.position.x = posicion.x;
      camara.position.y = posicion.y;
      camara.position.z = posicion.z;
      if (typeof camara.lookAt === 'function') {
        camara.lookAt(objetivo.x, objetivo.y, objetivo.z);
      }
    }

    if (typeof camara.fov === 'number' && typeof camara.updateProjectionMatrix === 'function') {
      const fovObjetivo = 52;
      if (Math.abs(camara.fov - fovObjetivo) > 0.05) {
        camara.fov += (fovObjetivo - camara.fov) * (1 - Math.exp(-4.5 * paso));
        camara.updateProjectionMatrix();
      }
    }

    return true;
  }

  return {
    activar,
    desactivar,
    estaActivo: () => activo,
    esModoLibre: () => modoLibre,
    procesarTecla,
    procesarMovimientoRaton,
    procesarRueda,
    actualizar
  };
}

export function crearInterfaz(opciones = {}) {
  const alIniciar = opciones.alIniciar || (() => {});
  const alReiniciar = typeof opciones.alReiniciar === 'function' ? opciones.alReiniciar : null;
  const alSeleccionarMapa = typeof opciones.alSeleccionarMapa === 'function' ? opciones.alSeleccionarMapa : null;
  const alSiguienteMapa = typeof opciones.alSiguienteMapa === 'function' ? opciones.alSiguienteMapa : null;
  const alVolverMenu = typeof opciones.alVolverMenu === 'function' ? opciones.alVolverMenu : null;
  const alAlternarAudio = typeof opciones.alAlternarAudio === 'function' ? opciones.alAlternarAudio : null;
  const alCambiarPausa = typeof opciones.alCambiarPausa === 'function' ? opciones.alCambiarPausa : null;
  const alCambiarModoTrailer = typeof opciones.alCambiarModoTrailer === 'function' ? opciones.alCambiarModoTrailer : null;
  const alCambiarPointerLock = typeof opciones.alCambiarPointerLock === 'function' ? opciones.alCambiarPointerLock : null;
  const alMejorarCasa = typeof opciones.alMejorarCasa === 'function' ? opciones.alMejorarCasa : null;
  const alCambiarGaraje = typeof opciones.alCambiarGaraje === 'function' ? opciones.alCambiarGaraje : null;
  const alSaltarCinematica = typeof opciones.alSaltarCinematica === 'function' ? opciones.alSaltarCinematica : null;
  const alVerCinematica = typeof opciones.alVerCinematica === 'function' ? opciones.alVerCinematica : null;
  const alSolicitarAdelanto = typeof opciones.alSolicitarAdelanto === 'function' ? opciones.alSolicitarAdelanto : null;
  const alIniciarCarrera = typeof opciones.alIniciarCarrera === 'function' ? opciones.alIniciarCarrera : null;
  const alIniciarTurnoInfinito = typeof opciones.alIniciarTurnoInfinito === 'function' ? opciones.alIniciarTurnoInfinito : null;
  const alCrearSalaP2P = typeof opciones.alCrearSalaP2P === 'function' ? opciones.alCrearSalaP2P : null;
  const alUnirseSalaP2P = typeof opciones.alUnirseSalaP2P === 'function' ? opciones.alUnirseSalaP2P : null;
  const alVolverMenuRanuras = typeof opciones.alVolverMenuRanuras === 'function' ? opciones.alVolverMenuRanuras : null;
  const alSintonizarRadio = typeof opciones.alSintonizarRadio === 'function' ? opciones.alSintonizarRadio : null;
  const alAlternarRadio = typeof opciones.alAlternarRadio === 'function' ? opciones.alAlternarRadio : null;
  const montarInicialmente = opciones.montarInicialmente !== false;
  const obtenerPuestosPersonalizados = typeof opciones.obtenerPuestos === 'function' ? opciones.obtenerPuestos : null;
  const storageExplicito = opciones.storage || null;
  const cajasIniciales = esNumeroValido(opciones.cajasIniciales) ? opciones.cajasIniciales : CAJAS_INICIALES;

  const catalogoMapas =
    Array.isArray(opciones.mapas) && opciones.mapas.length > 0
      ? opciones.mapas.map((mapa, idx) => ({
          ...MAPAS_INTERFAZ[idx % MAPAS_INTERFAZ.length],
          ...mapa
        }))
      : MAPAS_INTERFAZ.map(mapa => ({ ...mapa, puestos: Array.isArray(mapa.puestos) ? mapa.puestos.map(p => ({ ...p })) : [] }));
  const catalogoInterfaz = opciones.catalogoAssets || catalogoAssets;
  let turboActivoPrevio = false;

  asegurarPolyfillPopover();
  asegurarEstilosUI();

  let moduloEscenario = null;
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    import('./escenario.js')
      .then(mod => {
        moduloEscenario = mod;
        if (typeof mod.cargarMapa === 'function' && mapaSeleccionado !== MAPAS_INTERFAZ[0].id && !partidaIniciada) {
          mod.cargarMapa(mapaSeleccionado);
        }
      })
      .catch(() => {});
  }

  const obtener = id => (typeof document !== 'undefined' ? document.getElementById(id) : null);

  const elLienzo = opciones.lienzo || opciones.canvas || obtener('lienzo-juego');
  const elEstado = obtener('estado-partida');
  const elCajas = obtener('contador-cajas');
  const elEntregas = obtener('contador-entregas');
  const elBarraCajas = obtener('barra-cajas');
  const elListaPuestos = obtener('lista-puestos');
  const elVelocimetro = obtener('velocimetro');
  const elMovimiento = obtener('estado-movimiento');
  const elAvisoPuesto = obtener('aviso-puesto');
  const elRegionNotificaciones = obtener('region-notificaciones');
  const elRegionViva = obtener('region-viva');
  const elPanelInicio = obtener('panel-inicio');
  const elPanelFinal = obtener('panel-final');
  let elTituloFinal = obtener('titulo-final');
  let elMensajeFinal = obtener('mensaje-final');
  let botonJugar = obtener('boton-jugar');
  const botonReiniciar = obtener('boton-reiniciar');
  let botonReiniciarFinal = obtener('boton-reiniciar-final');

  let mapaSeleccionado =
    typeof opciones.mapaInicial === 'string' && catalogoMapas.some(m => m.id === opciones.mapaInicial)
      ? opciones.mapaInicial
      : leerMapaSeleccionadoStorage(storageExplicito);

  let recordsMapas = leerRecordsLocalStorage(storageExplicito);
  let estadoAnterior = 'jugando';
  let focoPrevio = null;
  let ultimasCajasRenderizadas = null;
  let cajasPreviasAnimacion = cajasIniciales;
  let tiempoLocalSegundos = 0;
  let marcaTiempoAnterior = null;
  let partidaIniciada = false;
  let ultimoNuevoRecord = false;
  let ultimaPuntuacionMostrada = 0;
  let ultimasEstrellasMostradas = 0;
  let pointerLockActivo = false;
  let liberacionProgramaticaPuntero = false;
  let pausado = false;
  let pantallaCargaVisible = false;
  let progresoCarga = 0;
  let etapaCarga = '';
  let consejoCargaActual = '';
  let ultimoEstadoVehiculo = null;
  let pestanaMenuActiva = 'rutas';
  let explorandoHub3D = false;
  let enCinematica = false;
  let ultimoIdMultaMostrada = 0;
  let ultimoIdCobroMostrado = 0;
  let temporizadorBoleta = null;
  let temporizadorLogro = null;
  let colaPopupsLogros = [];
  let logroActivoPopup = null;
  const camaraTrailer = crearControladorCamaraTrailer();

  let elMapaBadgeHud = null;
  let elCronometroHud = null;
  let elPuntajeHud = null;
  let elDineroHud = null;
  let elTemporizadorBloque = null;
  let elTemporizadorEtiqueta = null;
  let elTemporizadorValor = null;
  let elAlertaRadar = null;
  let elFlashSirena = null;
  let elBoletaMulta = null;
  let elBoletaTitulo = null;
  let elBoletaDetalle = null;
  let elPopupLogro = null;
  let elPopupLogroIcono = null;
  let elPopupLogroTitulo = null;
  let elPopupLogroDesc = null;
  let elAlertaRadarTexto = null;
  let elCargaHudIcono = null;
  let elClimaHudIcono = null;
  let elRetratoFinal = null;
  let elWalkieRetratoImg = null;
  let elOverlayCinematica = null;
  let elCineActo = null;
  let elCineSubtitulo = null;
  let elCineBarraRelleno = null;
  let elBarraHubFlotante = null;
  let elResumenDineroMenu = null;
  let elResumenLogrosMenu = null;
  let elRejillaCasa = null;
  let elBotonMejorarCasa = null;
  let elEstadoCasaTexto = null;
  let elRejillaLogros = null;
  let elContenedorGaraje = null;
  let elCargaHudBloque = null;
  let elCargaHudEtiqueta = null;
  let elCargaHudValor = null;
  let elMedidorCargaRelleno = null;
  let elBadgeSlowMo = null;
  let elPopupFlotante = null;
  let elPopupFlotanteTitulo = null;
  let elPopupFlotanteSub = null;
  let temporizadorPopupFlotante = null;
  let ultimoPopupFlotante = null;
  let elWalkieContenedor = null;
  let elWalkieTexto = null;
  let elWalkieCanal = null;
  let temporizadorWalkie = null;
  let estadoWalkieActual = { transmitiendo: false, mensaje: '', canal: 'CH-01 · Don Rogelio', eventoId: null, eventoTipo: 'ninguno' };
  let eventoActivoSincronizado = { activo: false, id: null, tipo: 'ninguno' };
  let elRadarContenedor = null;
  let elRadarCanvas = null;
  let ultimoEstadoRadarCircular = calcularDatosRadarCircular({});
  let elClasificacionCarrera = null;
  let elHudJugador2 = null;
  let elDivisorSplit = null;
  let elContenedorCarrera = null;
  let elEstadoSalaTexto = null;
  let elPodioFinal = null;
  let ultimaAlertaWalkieClima = '';
  let botonesPestanasMenu = new Map();
  let panelesPestanasMenu = new Map();
  let botonAdelantoFinal = null;
  let elStatDineroFinal = null;
  let elBrujulaEsfera = null;
  let elBrujulaFlecha = null;
  let elBrujulaObjetivo = null;
  let elBrujulaDistancia = null;
  let elBrujulaRumbo = null;
  let elDialVelocidad = null;
  let elTurboRelleno = null;
  let elTurboTexto = null;
  let elCamaraTexto = null;
  let botonAudioHud = null;
  let botonMenuHud = null;
  let botonAudioMenu = null;
  let elResumenEstrellasMenu = null;
  let tarjetasMapaNodos = new Map();
  let elFinalContenedor = null;
  let elInsigniaFinal = null;
  let elEstrellasFinal = null;
  let elNuevoRecordFinal = null;
  let elStatTiempo = null;
  let elStatCajas = null;
  let elStatEntregas = null;
  let elStatPuntos = null;
  let botonSiguienteMapa = null;
  let botonMenuFinal = null;
  let elAvisoPuntero = null;
  let elOverlayCarga = null;
  let elTarjetaCarga = null;
  let elIconoCarga = null;
  let elTituloCarga = null;
  let elConsejoCarga = null;
  let elProgresoCarga = null;
  let elEtapaCarga = null;
  let elPorcentajeCarga = null;
  let elEstadoCargaVivo = null;
  let elPanelPausa = null;
  let botonReanudarPausa = null;
  let elColumnaCentroHud = null;
  let elEventoBanner = null;
  let elEventoTitulo = null;
  let elEventoDetalle = null;
  let elFrenosBloque = null;
  let elFrenosValor = null;
  let elFrenosEstado = null;
  let elFrenosBarra = null;
  let elFrenosSub = null;
  let elAltitudBloque = null;
  let elAltitudValor = null;
  let elAltitudEstado = null;
  let elAltitudBarra = null;
  let elAltitudSub = null;
  let elRadioDeck = null;
  let elRadioEstacion = null;
  let elRadioSenal = null;
  let elRadioBoletin = null;
  let botonSintonizarRadio = null;
  let botonSilenciarRadio = null;
  let botonToggleRadio = null;
  let elComunicacionBloque = null;
  let elBarraControlesHud = null;
  let botonToggleControles = null;
  let controlesVisibles = false;
  let domGameplayMontado = false;
  let estadoFSMActual = null;
  let ultimoEventoAnunciadoClave = '';
  const listenersInterfaz = [];
  let ultimaTelemetriaAndina = {
    frenos: {
      temperaturaC: 45,
      fadeFactor: 0,
      failed: false,
      engineBrakeStage: 0,
      marchaRecomendada: 3,
      nivelAlerta: 'normal'
    },
    altitud: {
      altitudMsnm: 3350,
      bandaAltitud: 'Quechua',
      sorocheActivo: false,
      powerMultiplier: 1,
      misfireActive: false
    },
    eventoDinamico: {
      activo: false,
      tipo: null,
      titulo: 'Ruta despejada',
      restanteSeg: 0,
      alertaTexto: 'Sin alertas activas en la cordillera.'
    },
    radioAndina: {
      encendida: true,
      emisora: 'Radio Cumbre AM',
      frecuenciaKhz: 890,
      senal: 1,
      boletin: 'En sintonía · Cordillera AM',
      paranormalActivo: false
    }
  };

  function registrarListenerInterfaz(objetivo, evento, manejador, opts = false) {
    if (!objetivo || typeof objetivo.addEventListener !== 'function') {
      return;
    }
    objetivo.addEventListener(evento, manejador, opts);
    listenersInterfaz.push({ objetivo, evento, manejador, opts });
  }

  function limpiarListenersInterfaz() {
    for (const item of listenersInterfaz) {
      if (item.objetivo && typeof item.objetivo.removeEventListener === 'function') {
        item.objetivo.removeEventListener(item.evento, item.manejador, item.opts);
      }
    }
    listenersInterfaz.length = 0;
  }

  function resolverEtiquetaEventoAndino(tipo) {
    const mapaEtiquetas = {
      huaico: 'HUAICO',
      sismo: 'SISMO ANDINO',
      paro_bloqueo: 'PARO Y BLOQUEO',
      cruce_alpacas: 'CRUCE DE ALPACAS',
      quimica_carga: 'REACCIÓN DE CARGA'
    };
    return mapaEtiquetas[tipo] || String(tipo || 'EVENTO').toUpperCase();
  }

  function sintonizarSiguienteRadioUI() {
    if (alSintonizarRadio) {
      return alSintonizarRadio();
    }
    if (typeof sintonizarSiguienteRadioAndina === 'function') {
      const res = sintonizarSiguienteRadioAndina();
      if (res && res.ok && res.station) {
        transmitirWalkieTalkie(`Sintonizado: ${res.station.name}`, {
          canal: `${res.station.frequencyKhz} AM`,
          silencioso: true,
          sinDucking: true
        });
      }
      actualizarIndicadoresAndinos({});
      return res;
    }
    const estaciones = ['sierra_viva', 'chicha_power', 'cumbre_am', 'trueno_andino'];
    const estadoActual = typeof obtenerEstadoRadioAndina === 'function' ? obtenerEstadoRadioAndina() : null;
    const actualId = estadoActual && estadoActual.cumbreAM ? estadoActual.cumbreAM.stationId : 'cumbre_am';
    const idx = estaciones.indexOf(actualId);
    const siguiente = estaciones[(idx + 1) % estaciones.length];
    if (typeof sintonizarRadioAndina === 'function') {
      const res = sintonizarRadioAndina(siguiente);
      if (res && res.ok && res.station) {
        transmitirWalkieTalkie(`Sintonizado: ${res.station.name}`, {
          canal: `${res.station.frequencyKhz} AM`,
          silencioso: true,
          sinDucking: true
        });
      }
      actualizarIndicadoresAndinos({});
      return res;
    }
    return null;
  }

  function alternarRadioUI() {
    if (alAlternarRadio) {
      return alAlternarRadio();
    }
    if (typeof alternarRadioAndina === 'function') {
      const estado = alternarRadioAndina();
      actualizarIndicadoresAndinos({});
      return estado;
    }
    return false;
  }

  function alternarSilencioRadioUI(forzar = null) {
    if (typeof alternarSilencioRadioAndina === 'function') {
      const silenciada = alternarSilencioRadioAndina(forzar);
      actualizarIndicadoresAndinos({});
      return silenciada;
    }
    return false;
  }

  function alternarBarraControles(forzar = null) {
    controlesVisibles = typeof forzar === 'boolean' ? forzar : !controlesVisibles;
    if (elBarraControlesHud) {
      elBarraControlesHud.hidden = !controlesVisibles;
    }
    if (botonToggleControles) {
      botonToggleControles.setAttribute('aria-expanded', String(controlesVisibles));
      botonToggleControles.textContent = controlesVisibles ? 'F1 · Ocultar' : 'F1 · Teclas';
    }
    return controlesVisibles;
  }

  function obtenerInfoMapa(idMapa = mapaSeleccionado) {
    return catalogoMapas.find(item => item.id === idMapa) || catalogoMapas[0];
  }

  function obtenerSiguienteMapa(idMapa = mapaSeleccionado) {
    const indice = catalogoMapas.findIndex(item => item.id === idMapa);
    const siguienteIndice = indice >= 0 ? (indice + 1) % catalogoMapas.length : 0;
    return catalogoMapas[siguienteIndice];
  }

  function calcularTotalEstrellas() {
    let suma = 0;
    for (const mapa of catalogoMapas) {
      suma += (recordsMapas[mapa.id]?.estrellas || 0);
    }
    return suma;
  }

  function obtenerAudioActivoActual() {
    if (typeof obtenerEstadoAudio === 'function') {
      const estadoAudio = obtenerEstadoAudio();
      if (estadoAudio && typeof estadoAudio.audioActivo === 'boolean') {
        return estadoAudio.audioActivo;
      }
    }
    return true;
  }

  function actualizarEtiquetasAudio() {
    const activo = obtenerAudioActivoActual();
    const texto = activo ? 'Sonido: ON' : 'Sonido: OFF';
    if (botonAudioHud) {
      botonAudioHud.textContent = activo ? 'Audio' : 'Silencio';
      botonAudioHud.setAttribute('aria-pressed', String(activo));
    }
    if (botonAudioMenu) {
      botonAudioMenu.textContent = texto;
      botonAudioMenu.setAttribute('aria-pressed', String(activo));
    }
  }

  function alternarSonidoUI() {
    if (alAlternarAudio) {
      alAlternarAudio();
    } else if (typeof alternarAudioPartida === 'function') {
      alternarAudioPartida();
    }
    actualizarEtiquetasAudio();
  }

  function sincronizarTarjetaMapa(idMapa) {
    const nodo = tarjetasMapaNodos.get(idMapa);
    if (!nodo) {
      return;
    }
    const record = normalizarRegistroMapa(recordsMapas[idMapa]);
    const seleccionado = idMapa === mapaSeleccionado;
    nodo.boton.dataset.seleccionado = String(seleccionado);
    nodo.boton.setAttribute('aria-pressed', String(seleccionado));

    const estrellasActualizadas = crearElementoEstrellas(record.estrellas, 'tarjeta-mapa-estrellas');
    nodo.estrellas.replaceWith(estrellasActualizadas);
    nodo.estrellas = estrellasActualizadas;

    nodo.mejorTiempo.textContent =
      record.mejorTiempo !== null ? `Mejor: ${formatearTiempo(record.mejorTiempo)}` : 'Sin récord';
    nodo.mejorPuntaje.textContent = `${record.mejorPuntuacion} pts`;
  }

  function seleccionarPestanaMenu(idPestana = 'rutas') {
    const validas = ['rutas', 'carrera', 'garaje', 'casa', 'logros'];
    pestanaMenuActiva = validas.includes(idPestana) ? idPestana : 'rutas';
    for (const [id, btn] of botonesPestanasMenu.entries()) {
      const activa = id === pestanaMenuActiva;
      btn.dataset.activa = String(activa);
      btn.setAttribute('aria-selected', String(activa));
    }
    for (const [id, panel] of panelesPestanasMenu.entries()) {
      panel.hidden = id !== pestanaMenuActiva;
    }
    if (pestanaMenuActiva === 'carrera') {
      actualizarPanelCarrera();
    }
    return pestanaMenuActiva;
  }

  function alternarVistaHub3D(forzar) {
    explorandoHub3D = typeof forzar === 'boolean' ? forzar : !explorandoHub3D;
    if (explorandoHub3D) {
      cerrarDialogoModal(elPanelInicio);
      if (elBarraHubFlotante) {
        elBarraHubFlotante.hidden = false;
      }
    } else {
      if (elBarraHubFlotante) {
        elBarraHubFlotante.hidden = true;
      }
      if (!partidaIniciada && !enCinematica) {
        abrirDialogoModal(elPanelInicio);
      }
    }
    return explorandoHub3D;
  }

  function comprarMejoraCasa() {
    const resultado = typeof mejorarCasaPartida === 'function'
      ? mejorarCasaPartida(storageExplicito)
      : { ok: false, motivo: 'no_disponible' };
    if (resultado.ok) {
      if (alMejorarCasa) {
        alMejorarCasa(resultado.nivelCasa, resultado);
      } else if (moduloEscenario && typeof moduloEscenario.establecerNivelCasaHub === 'function') {
        moduloEscenario.establecerNivelCasaHub(resultado.nivelCasa);
      }
      if (Array.isArray(resultado.nuevosLogros)) {
        for (const logro of resultado.nuevosLogros) {
          mostrarPopupLogro(logro);
        }
      }
      anunciarTexto(`Casa mejorada a nivel ${resultado.nivelCasa}: ${resultado.infoCasa.nombre}.`);
    }
    actualizarTarjetasMenuSteam();
    return resultado;
  }

  function actualizarPanelCasaYLogros() {
    const economia = typeof obtenerEconomia === 'function' ? obtenerEconomia() : null;
    const logros = typeof obtenerLogros === 'function' ? obtenerLogros() : CATALOGO_LOGROS.map(l => ({ ...l, desbloqueado: false }));
    const desbloqueados = logros.filter(item => item.desbloqueado).length;

    if (elResumenDineroMenu && economia) {
      elResumenDineroMenu.textContent = `S/ ${economia.dinero}`;
    }
    if (elResumenLogrosMenu) {
      elResumenLogrosMenu.textContent = `${desbloqueados} / ${logros.length} 🏆`;
    }
    if (elDineroHud && economia) {
      elDineroHud.textContent = `S/ ${economia.dinero}`;
    }

    if (elRejillaCasa && typeof document !== 'undefined' && economia) {
      const nodosCasa = NIVELES_CASA.map(item => {
        const card = document.createElement('div');
        card.className = 'ra-tarjeta-casa';
        card.dataset.nivel = String(item.nivel);
        card.dataset.actual = String(economia.nivelCasa === item.nivel);
        card.dataset.desbloqueada = String(economia.nivelCasa >= item.nivel);

        const cab = document.createElement('div');
        cab.className = 'ra-casa-cabecera';
        const etq = document.createElement('span');
        etq.className = 'ra-casa-nivel';
        etq.textContent = `Nivel ${item.nivel}${economia.nivelCasa === item.nivel ? ' · ACTUAL' : ''}`;
        const costo = document.createElement('span');
        costo.className = 'ra-casa-costo';
        costo.textContent = economia.nivelCasa >= item.nivel ? 'DESBLOQUEADA' : `S/ ${item.costo}`;
        cab.append(etq, costo);

        const imgCasa = crearSpriteUI('casa', item.nivel, {
          className: 'ra-casa-img',
          alt: item.nombre,
          ariaHidden: false
        });
        const tit = document.createElement('strong');
        tit.textContent = item.nombre;
        const desc = document.createElement('p');
        desc.className = 'tarjeta-mapa-desc';
        desc.textContent = item.descripcion;

        if (imgCasa) {
          card.append(cab, imgCasa, tit, desc);
        } else {
          card.append(cab, tit, desc);
        }
        return card;
      });
      elRejillaCasa.replaceChildren(...nodosCasa);
    }

    if (elEstadoCasaTexto && economia) {
      elEstadoCasaTexto.textContent = economia.siguienteNivelCasa
        ? `Hogar actual: ${economia.infoCasa.nombre} · Próxima mejora: ${economia.siguienteNivelCasa.nombre} (S/ ${economia.siguienteNivelCasa.costo})`
        : `¡Máximo nivel alcanzado! ${economia.infoCasa.nombre} completa en tu Hub 3D.`;
    }
    if (elBotonMejorarCasa && economia) {
      if (economia.siguienteNivelCasa) {
        elBotonMejorarCasa.hidden = false;
        elBotonMejorarCasa.disabled = !economia.puedeMejorarCasa;
        elBotonMejorarCasa.textContent = economia.puedeMejorarCasa
          ? `Mejorar a Nivel ${economia.siguienteNivelCasa.nivel} · S/ ${economia.siguienteNivelCasa.costo}`
          : `Faltan S/ ${Math.max(0, economia.siguienteNivelCasa.costo - economia.dinero)} para Nivel ${economia.siguienteNivelCasa.nivel}`;
      } else {
        elBotonMejorarCasa.hidden = true;
      }
    }

    if (elRejillaLogros && typeof document !== 'undefined') {
      const nodosLogros = logros.map(item => {
        const card = document.createElement('div');
        card.className = 'ra-logro-item';
        card.dataset.logroId = item.id;
        card.dataset.desbloqueado = String(Boolean(item.desbloqueado));
        const claveEmblema = item.desbloqueado && RUTAS_ASSETS_UI.logros[item.id] ? item.id : 'bloqueado';
        const emblema = crearSpriteUI('logros', claveEmblema, {
          className: 'ra-logro-emblema',
          alt: item.titulo,
          ariaHidden: false
        });
        const cuerpoLogro = document.createElement('div');
        cuerpoLogro.className = 'ra-logro-cuerpo';
        const tit = document.createElement('span');
        tit.className = 'ra-logro-titulo';
        tit.textContent = item.titulo;
        const desc = document.createElement('span');
        desc.className = 'ra-logro-desc';
        desc.textContent = item.descripcion;
        cuerpoLogro.append(tit, desc);
        if (emblema) {
          card.append(emblema, cuerpoLogro);
        } else {
          card.append(cuerpoLogro);
        }
        return card;
      });
      elRejillaLogros.replaceChildren(...nodosLogros);
    }
  }

  function actualizarTarjetasMenuSteam() {
    recordsMapas = leerRecordsLocalStorage(storageExplicito);
    for (const mapa of catalogoMapas) {
      sincronizarTarjetaMapa(mapa.id);
    }
    if (elResumenEstrellasMenu) {
      elResumenEstrellasMenu.textContent = `${calcularTotalEstrellas()} / ${catalogoMapas.length * 3} ★`;
    }
    const info = obtenerInfoMapa(mapaSeleccionado);
    if (botonJugar) {
      botonJugar.textContent = `Jugar · ${info.nombre}`;
    }
    if (elMapaBadgeHud) {
      elMapaBadgeHud.textContent = info.nombre;
    }
    actualizarPanelCasaYLogros();
    actualizarPanelGaraje();
    actualizarPanelCarrera();
    actualizarEtiquetasAudio();
  }

  function iniciarDesdeMenuCarrera(submodo, extra = {}) {
    explorandoHub3D = false;
    if (elBarraHubFlotante) {
      elBarraHubFlotante.hidden = true;
    }
    partidaIniciada = true;
    pausado = false;
    tiempoLocalSegundos = 0;
    marcaTiempoAnterior = obtenerAhoraMs();
    cerrarDialogoModal(elPanelInicio);
    cerrarDialogoModal(elPanelPausa);
    solicitarPointerLock();
    if (alIniciarCarrera) {
      alIniciarCarrera(submodo, { mapaId: mapaSeleccionado, ...extra });
    } else {
      alIniciar(mapaSeleccionado);
    }
  }

  function actualizarPanelCarrera() {
    if (!elContenedorCarrera || typeof document === 'undefined') {
      return;
    }
    const estadoSala = typeof obtenerEstadoSalaCarrera === 'function' ? obtenerEstadoSalaCarrera() : null;
    if (elEstadoSalaTexto) {
      if (estadoSala && estadoSala.conectada) {
        elEstadoSalaTexto.textContent = `Sala ${estadoSala.codigoSala} (${estadoSala.transporte}) · Rivales conectados: ${estadoSala.cantidadPeers}`;
      } else {
        elEstadoSalaTexto.textContent = 'Sin sala activa · Crea o únete con un código de 4 letras.';
      }
    }
  }

  function notificarCambioGaraje() {
    const garaje = typeof obtenerGaraje === 'function' ? obtenerGaraje() : null;
    if (garaje && alCambiarGaraje) {
      alCambiarGaraje(garaje);
    }
    actualizarTarjetasMenuSteam();
  }

  function actualizarPanelGaraje() {
    if (!elContenedorGaraje || typeof document === 'undefined' || typeof obtenerGaraje !== 'function') {
      return;
    }
    const garaje = obtenerGaraje();
    const nodos = [];

    const crearTitulo = texto => {
      const h = document.createElement('h3');
      h.className = 'ra-garaje-seccion-titulo';
      h.textContent = texto;
      return h;
    };

    nodos.push(crearTitulo('Flota de 4 Vehículos'));
    const gridVeh = document.createElement('div');
    gridVeh.className = 'ra-garaje-grid';
    for (const veh of garaje.catalogoVehiculos) {
      const card = document.createElement('div');
      card.className = 'ra-garaje-card';
      card.dataset.activo = String(veh.equipado);
      card.dataset.vehiculoId = veh.id;
      const top = document.createElement('div');
      top.className = 'ra-garaje-card-top';
      const cabVeh = document.createElement('div');
      cabVeh.className = 'ra-garaje-vehiculo-cab';
      const spriteVeh = crearSpriteUI('vehiculos', veh.id, {
        className: 'ra-garaje-vehiculo-img',
        alt: veh.nombre,
        ariaHidden: false
      });
      const nom = document.createElement('strong');
      nom.textContent = `${veh.nombre} · ${veh.tipo}`;
      if (spriteVeh) {
        cabVeh.append(spriteVeh, nom);
      } else {
        cabVeh.appendChild(nom);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      if (veh.equipado) {
        btn.textContent = 'Equipado';
        btn.disabled = true;
      } else if (veh.desbloqueado) {
        btn.textContent = 'Usar';
        btn.addEventListener('click', () => {
          seleccionarVehiculoPartida(veh.id, storageExplicito);
          notificarCambioGaraje();
        });
      } else {
        btn.textContent = `Comprar S/ ${veh.costo}`;
        btn.disabled = garaje.dinero < veh.costo;
        btn.addEventListener('click', () => {
          comprarVehiculoPartida(veh.id, storageExplicito);
          notificarCambioGaraje();
        });
      }
      top.append(cabVeh, btn);
      const desc = document.createElement('span');
      desc.textContent = veh.descripcion;
      card.append(top, desc);
      gridVeh.appendChild(card);
    }
    nodos.push(gridVeh);

    nodos.push(crearTitulo('Taller de Mejoras Mecánicas (Niveles 1–3)'));
    const gridMej = document.createElement('div');
    gridMej.className = 'ra-garaje-grid';
    for (const mej of garaje.catalogoMejoras) {
      const card = document.createElement('div');
      card.className = 'ra-garaje-card';
      card.dataset.activo = String(mej.nivelActual > 0);
      const top = document.createElement('div');
      top.className = 'ra-garaje-card-top';
      const cabMej = document.createElement('div');
      cabMej.className = 'ra-garaje-vehiculo-cab';
      const spriteMej = crearSpriteUI('mejoras', mej.id, {
        className: 'ra-garaje-mejora-img',
        alt: mej.nombre
      });
      const nom = document.createElement('strong');
      nom.textContent = `${mej.nombre} (Nv. ${mej.nivelActual}/${mej.nivelMaximo})`;
      if (spriteMej) {
        cabMej.append(spriteMej, nom);
      } else {
        cabMej.appendChild(nom);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      if (mej.enMaximo) {
        btn.textContent = 'MÁX';
        btn.disabled = true;
      } else {
        btn.textContent = `Nv.${mej.nivelActual + 1} · S/ ${mej.costoSiguiente}`;
        btn.disabled = garaje.dinero < mej.costoSiguiente;
        btn.addEventListener('click', () => {
          comprarMejoraTallerPartida(mej.id, storageExplicito);
          notificarCambioGaraje();
        });
      }
      top.append(cabMej, btn);
      const desc = document.createElement('span');
      desc.textContent = mej.descripcion;
      card.append(top, desc);
      gridMej.appendChild(card);
    }
    nodos.push(gridMej);

    nodos.push(crearTitulo('Tipo de Carga en Tolva (4 Clases Físicas)'));
    const chipsCarga = document.createElement('div');
    chipsCarga.className = 'ra-garaje-chips';
    for (const carga of garaje.tiposCarga) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ra-chip-cosmetico';
      btn.dataset.activo = String(carga.seleccionada);
      const spriteCarga = crearSpriteUI('carga', carga.id, {
        className: 'ra-sprite-chip',
        alt: carga.nombre
      });
      if (spriteCarga) {
        btn.append(spriteCarga, carga.nombre);
      } else {
        btn.textContent = `${carga.nombre}`;
      }
      btn.title = carga.descripcion;
      btn.addEventListener('click', () => {
        seleccionarTipoCargaPartida(carga.id, storageExplicito);
        notificarCambioGaraje();
      });
      chipsCarga.appendChild(btn);
    }
    nodos.push(chipsCarga);

    nodos.push(crearTitulo('Pintura (6 Paletas)'));
    const chipsPintura = document.createElement('div');
    chipsPintura.className = 'ra-garaje-chips';
    for (const p of garaje.paletasPintura) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ra-chip-cosmetico';
      btn.dataset.activo = String(p.equipada);
      const spritePintura = crearSpriteUI('pinturas', p.id, {
        className: 'ra-sprite-chip',
        alt: p.nombre
      });
      const muestra = document.createElement('span');
      muestra.className = 'ra-muestra-color';
      muestra.style.background = p.hex;
      if (spritePintura) {
        btn.append(spritePintura, muestra, p.desbloqueada ? p.nombre : `${p.nombre} (S/ ${p.costo})`);
      } else {
        btn.append(muestra, p.desbloqueada ? p.nombre : `${p.nombre} (S/ ${p.costo})`);
      }
      btn.disabled = !p.desbloqueada && garaje.dinero < p.costo;
      btn.addEventListener('click', () => {
        comprarPinturaPartida(p.id, storageExplicito);
        notificarCambioGaraje();
      });
      chipsPintura.appendChild(btn);
    }
    nodos.push(chipsPintura);

    nodos.push(crearTitulo('Sombreros del Repartidor (5)'));
    const chipsSombrero = document.createElement('div');
    chipsSombrero.className = 'ra-garaje-chips';
    for (const s of garaje.catalogoSombreros) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ra-chip-cosmetico';
      btn.dataset.activo = String(s.equipado);
      const spriteSombrero = crearSpriteUI('sombreros', s.id, {
        className: 'ra-sprite-chip',
        alt: s.nombre
      });
      const textoSombrero = s.desbloqueado ? s.nombre : `${s.nombre} (S/ ${s.costo})`;
      if (spriteSombrero) {
        btn.append(spriteSombrero, textoSombrero);
      } else {
        btn.textContent = textoSombrero;
      }
      btn.disabled = !s.desbloqueado && garaje.dinero < s.costo;
      btn.addEventListener('click', () => {
        comprarSombreroPartida(s.id, storageExplicito);
        notificarCambioGaraje();
      });
      chipsSombrero.appendChild(btn);
    }
    nodos.push(chipsSombrero);

    elContenedorGaraje.replaceChildren(...nodos);
  }

  function seleccionarMapa(idMapa, opcionesSeleccion = {}) {
    const info = obtenerInfoMapa(idMapa);
    mapaSeleccionado = guardarMapaSeleccionadoStorage(info.id, storageExplicito);
    if (typeof seleccionarMapaPartida === 'function') {
      seleccionarMapaPartida(mapaSeleccionado, false);
    }
    if (!opcionesSeleccion.omitirCallback && alSeleccionarMapa) {
      alSeleccionarMapa(mapaSeleccionado, info);
    } else if (moduloEscenario && typeof moduloEscenario.cargarMapa === 'function') {
      moduloEscenario.cargarMapa(mapaSeleccionado);
    }
    actualizarTarjetasMenuSteam();
    if (opcionesSeleccion.reiniciar) {
      ejecutarReinicio(false, mapaSeleccionado);
    }
    return info;
  }

  function ejecutarReinicio(mostrarInicio = false, mapaObjetivo = mapaSeleccionado) {
    if (typeof seleccionarMapaPartida === 'function') {
      seleccionarMapaPartida(mapaObjetivo, false);
    }
    if (alReiniciar) {
      alReiniciar(Boolean(mostrarInicio), mapaObjetivo);
    } else if (typeof reiniciarPartidaModulo === 'function') {
      reiniciarPartidaModulo(mapaObjetivo, { enMenu: Boolean(mostrarInicio) });
      reiniciar();
      if (mostrarInicio) {
        mostrarMenuInicio();
      } else {
        ocultarMenuInicio();
      }
    }
  }

  function montarMenuSteam() {
    if (!elPanelInicio || typeof document === 'undefined') {
      return;
    }
    const contenedor = document.createElement('div');
    contenedor.className = 'ra-menu-steam';

    const encabezado = document.createElement('div');
    encabezado.className = 'ra-menu-encabezado';

    const bloqueTitulo = document.createElement('div');
    const logoMenuSteam = crearSpriteUI('menus', 'logo', {
      className: 'ra-logo-menu-steam',
      alt: 'Ruta Andina',
      ariaHidden: false
    });
    const etiqueta = document.createElement('span');
    etiqueta.className = 'ra-etiqueta-steam';
    etiqueta.textContent = 'EDICIÓN STEAM · ENTREGA ANDINA';

    const titulo = document.createElement('h1');
    titulo.id = 'titulo-inicio';
    titulo.textContent = 'RUTA ANDINA · DELIVERY SERVICE';

    const desc = document.createElement('p');
    desc.className = 'ra-menu-descripcion';
    desc.textContent = 'Elige una ruta de la cordillera, protege tus 5 cajas frágiles y completa los 3 puestos para ganar hasta 3 estrellas.';

    if (logoMenuSteam) {
      bloqueTitulo.append(logoMenuSteam, etiqueta, titulo, desc);
    } else {
      bloqueTitulo.append(etiqueta, titulo, desc);
    }

    const chipsResumen = document.createElement('div');
    chipsResumen.className = 'ra-resumen-chips';

    const chipEconomia = document.createElement('div');
    chipEconomia.className = 'ra-chip-economia';
    const labelDinero = document.createElement('span');
    labelDinero.textContent = 'Saldo carrera';
    elResumenDineroMenu = document.createElement('strong');
    elResumenDineroMenu.id = 'total-dinero-menu';
    elResumenDineroMenu.textContent = 'S/ 50';
    chipEconomia.append(labelDinero, elResumenDineroMenu);

    const chipLogros = document.createElement('div');
    chipLogros.className = 'ra-resumen-progreso';
    const labelLogros = document.createElement('span');
    labelLogros.textContent = 'Logros Steam';
    elResumenLogrosMenu = document.createElement('strong');
    elResumenLogrosMenu.id = 'total-logros-menu';
    elResumenLogrosMenu.textContent = '0 / 12 🏆';
    chipLogros.append(labelLogros, elResumenLogrosMenu);

    const progreso = document.createElement('div');
    progreso.className = 'ra-resumen-progreso';
    const labelProgreso = document.createElement('span');
    labelProgreso.textContent = 'Estrellas totales';
    elResumenEstrellasMenu = document.createElement('strong');
    elResumenEstrellasMenu.id = 'total-estrellas-menu';
    progreso.append(labelProgreso, elResumenEstrellasMenu);

    chipsResumen.append(chipEconomia, chipLogros, progreso);
    encabezado.append(bloqueTitulo, chipsResumen);

    const barraPestanas = document.createElement('div');
    barraPestanas.className = 'ra-menu-pestanas';
    barraPestanas.setAttribute('role', 'tablist');
    botonesPestanasMenu.clear();
    panelesPestanasMenu.clear();
    const pestanasDefinicion = [
      { id: 'rutas', texto: 'Rutas (10)', icono: ['modos', 'historia'] },
      { id: 'carrera', texto: 'Copa Carrera (IA / 2P / P2P)', icono: ['modos', 'carrera'] },
      { id: 'garaje', texto: 'Garaje y Taller', icono: ['mejoras', 'red-sujecion'] },
      { id: 'casa', texto: 'Mi Casa · Hub 3D', icono: ['casa', 1] },
      { id: 'logros', texto: 'Logros (12)', icono: ['logros', 'campeon-andino'] }
    ];
    for (const tab of pestanasDefinicion) {
      const btnTab = document.createElement('button');
      btnTab.type = 'button';
      btnTab.className = 'ra-pestana-btn ra-inline-label';
      btnTab.dataset.tab = tab.id;
      btnTab.setAttribute('role', 'tab');
      const spriteTab = crearSpriteUI(tab.icono[0], tab.icono[1], {
        className: 'ra-sprite-hud',
        alt: ''
      });
      if (spriteTab) {
        btnTab.append(spriteTab, tab.texto);
      } else {
        btnTab.textContent = tab.texto;
      }
      btnTab.addEventListener('click', () => {
        seleccionarPestanaMenu(tab.id);
      });
      botonesPestanasMenu.set(tab.id, btnTab);
      barraPestanas.appendChild(btnTab);
    }

    const panelRutas = document.createElement('div');
    panelRutas.className = 'ra-panel-tab';
    panelRutas.dataset.tabPanel = 'rutas';

    const rejilla = document.createElement('div');
    rejilla.className = 'ra-rejilla-mapas';
    rejilla.id = 'selector-mapas-steam';

    tarjetasMapaNodos.clear();
    for (const mapa of catalogoMapas) {
      const botonMapa = document.createElement('button');
      botonMapa.type = 'button';
      botonMapa.className = 'tarjeta-mapa';
      botonMapa.dataset.mapaId = mapa.id;

      const banner = document.createElement('div');
      banner.className = 'tarjeta-mapa-banner';
      banner.style.background = mapa.gradiente;

      const imgMapa = crearSpriteUI('mapas', mapa.id, {
        className: 'tarjeta-mapa-img',
        alt: mapa.nombre,
        ariaHidden: false
      });
      if (imgMapa) {
        banner.appendChild(imgMapa);
      }

      const badgeDif = document.createElement('span');
      badgeDif.className = 'tarjeta-mapa-dificultad';
      badgeDif.textContent = mapa.dificultad;

      const estrellas = crearElementoEstrellas(0, 'tarjeta-mapa-estrellas');
      banner.append(badgeDif, estrellas);

      const nombreMapa = document.createElement('h2');
      nombreMapa.className = 'tarjeta-mapa-titulo';
      nombreMapa.textContent = mapa.nombre;

      const subtituloMapa = document.createElement('p');
      subtituloMapa.className = 'tarjeta-mapa-subtitulo';
      subtituloMapa.textContent = mapa.subtitulo;

      const descMapa = document.createElement('p');
      descMapa.className = 'tarjeta-mapa-desc';
      descMapa.textContent = mapa.descripcion;

      const filaRecord = document.createElement('div');
      filaRecord.className = 'tarjeta-mapa-record';
      const mejorTiempo = document.createElement('span');
      const mejorPuntaje = document.createElement('span');
      filaRecord.append(mejorTiempo, mejorPuntaje);

      botonMapa.append(banner, nombreMapa, subtituloMapa, descMapa, filaRecord);
      botonMapa.addEventListener('click', () => {
        seleccionarMapa(mapa.id);
      });

      tarjetasMapaNodos.set(mapa.id, {
        boton: botonMapa,
        estrellas,
        mejorTiempo,
        mejorPuntaje
      });
      rejilla.appendChild(botonMapa);
    }
    panelRutas.appendChild(rejilla);
    panelesPestanasMenu.set('rutas', panelRutas);

    const panelCarrera = document.createElement('div');
    panelCarrera.className = 'ra-panel-tab';
    panelCarrera.dataset.tabPanel = 'carrera';
    elContenedorCarrera = document.createElement('div');
    elContenedorCarrera.className = 'ra-panel-carrera-grid';
    elContenedorCarrera.id = 'panel-copa-carrera';

    const cardIA = document.createElement('div');
    cardIA.className = 'ra-tarjeta-carrera';
    const cabIA = document.createElement('div');
    cabIA.className = 'ra-tarjeta-carrera-cab';
    const iconoIA = crearSpriteUI('modos', 'carrera', { className: 'ra-sprite-modo', alt: 'Modo Carrera IA' });
    const titIA = document.createElement('h3');
    titIA.textContent = 'Carrera vs 3 Repartidores IA';
    if (iconoIA) cabIA.append(iconoIA, titIA);
    else cabIA.appendChild(titIA);
    const descIA = document.createElement('p');
    descIA.textContent = 'Compite contra Mateo (El Toro), Camila (El Cóndor) y Don Tito (El Titán). Podio por Velocidad + Paquetes - Multas.';
    const btnIA = document.createElement('button');
    btnIA.type = 'button';
    btnIA.id = 'boton-carrera-ia';
    btnIA.className = 'boton-primario';
    btnIA.textContent = 'Correr vs 3 IA';
    btnIA.addEventListener('click', () => iniciarDesdeMenuCarrera(MODOS_CARRERA.CARRERA_IA));
    cardIA.append(cabIA, descIA, btnIA);

    const card2P = document.createElement('div');
    card2P.className = 'ra-tarjeta-carrera';
    const cab2P = document.createElement('div');
    cab2P.className = 'ra-tarjeta-carrera-cab';
    const icono2P = crearSpriteUI('modos', 'splitscreen', { className: 'ra-sprite-modo', alt: 'Pantalla Dividida' });
    const tit2P = document.createElement('h3');
    tit2P.textContent = 'Pantalla Dividida Local (2P)';
    if (icono2P) cab2P.append(icono2P, tit2P);
    else cab2P.appendChild(tit2P);
    const desc2P = document.createElement('p');
    desc2P.textContent = 'J1: WASD + E + H + Shift · J2: Flechas + Enter + K + CtrlDerecho en el mismo lienzo WebGL.';
    const btn2P = document.createElement('button');
    btn2P.type = 'button';
    btn2P.id = 'boton-pantalla-dividida';
    btn2P.className = 'boton-primario';
    btn2P.textContent = 'Jugar 2P Dividida';
    btn2P.addEventListener('click', () => iniciarDesdeMenuCarrera(MODOS_CARRERA.PANTALLA_DIVIDIDA));
    card2P.append(cab2P, desc2P, btn2P);

    const cardP2P = document.createElement('div');
    cardP2P.className = 'ra-tarjeta-carrera';
    const cabP2P = document.createElement('div');
    cabP2P.className = 'ra-tarjeta-carrera-cab';
    const iconoP2P = crearSpriteUI('modos', 'p2p', { className: 'ra-sprite-modo', alt: 'Sala P2P' });
    const titP2P = document.createElement('h3');
    titP2P.textContent = 'Sala Online / Local P2P';
    if (iconoP2P) cabP2P.append(iconoP2P, titP2P);
    else cabP2P.appendChild(titP2P);
    const descP2P = document.createElement('p');
    descP2P.textContent = 'Crea una sala de 4 letras o únete desde otra pestaña/red (WebRTC + BroadcastChannel) en tiempo real.';
    const contSala = document.createElement('div');
    contSala.className = 'ra-sala-controles';
    const labelCodigo = document.createElement('label');
    labelCodigo.setAttribute('for', 'input-codigo-sala-p2p');
    labelCodigo.textContent = 'Código de sala (4 letras):';
    const filaInput = document.createElement('div');
    filaInput.className = 'ra-sala-fila-input';
    const inputCodigo = document.createElement('input');
    inputCodigo.id = 'input-codigo-sala-p2p';
    inputCodigo.type = 'text';
    inputCodigo.maxLength = 4;
    inputCodigo.autocomplete = 'off';
    const btnCrearSala = document.createElement('button');
    btnCrearSala.type = 'button';
    btnCrearSala.id = 'boton-crear-sala-p2p';
    btnCrearSala.textContent = 'Crear';
    btnCrearSala.addEventListener('click', () => {
      const res = alCrearSalaP2P ? alCrearSalaP2P() : crearSalaCarrera('Jugador 1');
      if (res && res.codigoSala) {
        inputCodigo.value = res.codigoSala;
      }
      actualizarPanelCarrera();
    });
    const btnUnirseSala = document.createElement('button');
    btnUnirseSala.type = 'button';
    btnUnirseSala.id = 'boton-unirse-sala-p2p';
    btnUnirseSala.textContent = 'Unirse';
    btnUnirseSala.addEventListener('click', () => {
      const cod = inputCodigo.value || 'ANDS';
      if (alUnirseSalaP2P) {
        alUnirseSalaP2P(cod);
      } else {
        unirseSalaCarrera(cod, 'Jugador 2');
      }
      actualizarPanelCarrera();
    });
    filaInput.append(inputCodigo, btnCrearSala, btnUnirseSala);
    elEstadoSalaTexto = document.createElement('p');
    elEstadoSalaTexto.id = 'estado-sala-p2p';
    elEstadoSalaTexto.textContent = 'Sin sala activa · Crea o únete con un código de 4 letras.';
    const btnCorrerP2P = document.createElement('button');
    btnCorrerP2P.type = 'button';
    btnCorrerP2P.id = 'boton-iniciar-sala-p2p';
    btnCorrerP2P.className = 'boton-primario';
    btnCorrerP2P.textContent = 'Iniciar Sala P2P';
    btnCorrerP2P.addEventListener('click', () => {
      const cod = inputCodigo.value || (obtenerEstadoSalaCarrera()?.codigoSala) || 'ANDS';
      iniciarDesdeMenuCarrera(MODOS_CARRERA.SALA_P2P, { codigoSala: cod });
    });
    contSala.append(labelCodigo, filaInput, elEstadoSalaTexto, btnCorrerP2P);
    cardP2P.append(cabP2P, descP2P, contSala);

    elContenedorCarrera.append(cardIA, card2P, cardP2P);

    if (alIniciarTurnoInfinito) {
      const btnInf = document.createElement('button');
      btnInf.type = 'button';
      btnInf.id = 'boton-turno-infinito';
      btnInf.className = 'ra-boton-secundario ra-inline-label';
      const iconoInf = crearSpriteUI('modos', 'infinito', { className: 'ra-sprite-hud', alt: 'Turno Infinito' });
      if (iconoInf) {
        btnInf.append(iconoInf, 'Modo Turno Infinito (+18s por entrega · Multiplicador creciente)');
      } else {
        btnInf.textContent = 'Modo Turno Infinito (+18s por entrega · Multiplicador creciente)';
      }
      btnInf.addEventListener('click', () => {
        cerrarDialogoModal(elPanelInicio);
        partidaIniciada = true;
        solicitarPointerLock();
        alIniciarTurnoInfinito();
      });
      panelCarrera.append(elContenedorCarrera, btnInf);
    } else {
      panelCarrera.appendChild(elContenedorCarrera);
    }
    panelesPestanasMenu.set('carrera', panelCarrera);

    const panelGaraje = document.createElement('div');
    panelGaraje.className = 'ra-panel-tab';
    panelGaraje.dataset.tabPanel = 'garaje';
    elContenedorGaraje = document.createElement('div');
    elContenedorGaraje.className = 'ra-garaje-scroll';
    elContenedorGaraje.id = 'panel-garaje-taller';
    panelGaraje.appendChild(elContenedorGaraje);
    panelesPestanasMenu.set('garaje', panelGaraje);

    const panelCasa = document.createElement('div');
    panelCasa.className = 'ra-panel-tab';
    panelCasa.dataset.tabPanel = 'casa';
    elRejillaCasa = document.createElement('div');
    elRejillaCasa.className = 'ra-rejilla-casa';
    elRejillaCasa.id = 'rejilla-casa-hub';

    const accionesCasa = document.createElement('div');
    accionesCasa.className = 'ra-casa-acciones';
    elEstadoCasaTexto = document.createElement('span');
    elEstadoCasaTexto.className = 'subtitulo';
    elEstadoCasaTexto.id = 'estado-casa-hub';

    elBotonMejorarCasa = document.createElement('button');
    elBotonMejorarCasa.type = 'button';
    elBotonMejorarCasa.id = 'boton-mejorar-casa';
    elBotonMejorarCasa.className = 'boton-primario';
    elBotonMejorarCasa.addEventListener('click', () => {
      comprarMejoraCasa();
    });
    accionesCasa.append(elEstadoCasaTexto, elBotonMejorarCasa);
    panelCasa.append(elRejillaCasa, accionesCasa);
    panelesPestanasMenu.set('casa', panelCasa);

    const panelLogros = document.createElement('div');
    panelLogros.className = 'ra-panel-tab';
    panelLogros.dataset.tabPanel = 'logros';
    elRejillaLogros = document.createElement('div');
    elRejillaLogros.className = 'ra-rejilla-logros';
    elRejillaLogros.id = 'rejilla-logros-steam';
    panelLogros.appendChild(elRejillaLogros);
    panelesPestanasMenu.set('logros', panelLogros);

    const guia = document.createElement('div');
    guia.className = 'ra-controles-steam';
    const iconosControlRapido = {
      H: ['hud', 'bocina'],
      F3: ['modos', 'debugF3'],
      F9: ['modos', 'camaraF9']
    };
    for (const control of CONTROLES_RAPIDOS) {
      const item = document.createElement('span');
      item.className = 'ra-control-item';
      const claveIcono = control.teclas.length === 1 ? iconosControlRapido[control.teclas[0]] : null;
      if (claveIcono) {
        const sp = crearSpriteUI(claveIcono[0], claveIcono[1], { className: 'ra-sprite-hud', alt: '' });
        if (sp) item.appendChild(sp);
      }
      for (const tecla of control.teclas) {
        const kbd = document.createElement('kbd');
        kbd.textContent = tecla;
        item.appendChild(kbd);
      }
      const texto = document.createElement('span');
      texto.textContent = control.texto;
      item.appendChild(texto);
      guia.appendChild(item);
    }

    const pie = document.createElement('div');
    pie.className = 'ra-menu-pie';

    const grupoBotonesIzq = document.createElement('div');
    grupoBotonesIzq.className = 'ra-botones-fila';

    botonAudioMenu = document.createElement('button');
    botonAudioMenu.type = 'button';
    botonAudioMenu.id = 'boton-audio-menu';
    botonAudioMenu.className = 'ra-boton-secundario';
    botonAudioMenu.addEventListener('click', alternarSonidoUI);

    const botonVerHub = document.createElement('button');
    botonVerHub.type = 'button';
    botonVerHub.id = 'boton-ver-hub-3d';
    botonVerHub.className = 'ra-boton-secundario';
    botonVerHub.textContent = 'Ver Casa 3D';
    botonVerHub.addEventListener('click', () => {
      alternarVistaHub3D(true);
    });

    const botonVerIntro = document.createElement('button');
    botonVerIntro.type = 'button';
    botonVerIntro.id = 'boton-ver-intro';
    botonVerIntro.className = 'ra-boton-secundario';
    botonVerIntro.textContent = 'Ver intro';
    botonVerIntro.addEventListener('click', () => {
      if (alVerCinematica) {
        alVerCinematica();
      } else {
        iniciarCinematicaIntro();
      }
    });

    grupoBotonesIzq.append(botonAudioMenu, botonVerHub, botonVerIntro);
    if (alVolverMenuRanuras) {
      const botonRanurasMenu = document.createElement('button');
      botonRanurasMenu.type = 'button';
      botonRanurasMenu.id = 'boton-ranuras-menu';
      botonRanurasMenu.className = 'ra-boton-secundario';
      botonRanurasMenu.textContent = 'Ranuras (3)';
      botonRanurasMenu.addEventListener('click', () => {
        cerrarDialogoModal(elPanelInicio);
        alVolverMenuRanuras();
      });
      grupoBotonesIzq.appendChild(botonRanurasMenu);
    }

    const nuevoBotonJugar = document.createElement('button');
    nuevoBotonJugar.type = 'button';
    nuevoBotonJugar.className = 'boton-primario';
    nuevoBotonJugar.id = 'boton-jugar';
    nuevoBotonJugar.autofocus = true;
    nuevoBotonJugar.addEventListener('click', () => {
      explorandoHub3D = false;
      if (elBarraHubFlotante) {
        elBarraHubFlotante.hidden = true;
      }
      partidaIniciada = true;
      pausado = false;
      tiempoLocalSegundos = 0;
      marcaTiempoAnterior = obtenerAhoraMs();
      if (typeof seleccionarMapaPartida === 'function') {
        seleccionarMapaPartida(mapaSeleccionado, false);
      }
      cerrarDialogoModal(elPanelInicio);
      cerrarDialogoModal(elPanelPausa);
      solicitarPointerLock();
      alIniciar(mapaSeleccionado);
    });
    botonJugar = nuevoBotonJugar;

    pie.append(grupoBotonesIzq, botonJugar);
    contenedor.append(encabezado, barraPestanas, panelRutas, panelCarrera, panelGaraje, panelCasa, panelLogros, guia, pie);
    elPanelInicio.replaceChildren(contenedor);
    seleccionarPestanaMenu(pestanaMenuActiva);
    actualizarTarjetasMenuSteam();
  }

  function montarPanelFinal() {
    if (!elPanelFinal || typeof document === 'undefined') {
      return;
    }
    const contenedor = document.createElement('div');
    contenedor.className = 'ra-panel-final-contenido';
    contenedor.dataset.resultado = 'victoria';
    elFinalContenedor = contenedor;

    elInsigniaFinal = document.createElement('span');
    elInsigniaFinal.className = 'ra-insignia-final';
    elInsigniaFinal.textContent = 'RESULTADO DE RUTA';

    elRetratoFinal = crearSpriteUI('personajes', 'repartidorVictoria', {
      className: 'ra-final-retrato',
      alt: 'Repartidor andino',
      ariaHidden: false
    });
    if (elRetratoFinal) {
      elRetratoFinal.id = 'final-retrato-repartidor';
    }

    const titulo = document.createElement('h1');
    titulo.id = 'titulo-final';
    elTituloFinal = titulo;

    elEstrellasFinal = crearElementoEstrellas(0, 'ra-estrellas-final');
    elEstrellasFinal.id = 'estrellas-final';

    elNuevoRecordFinal = document.createElement('span');
    elNuevoRecordFinal.className = 'ra-nuevo-record';
    elNuevoRecordFinal.id = 'insignia-nuevo-record';
    elNuevoRecordFinal.textContent = '★ Nuevo récord en esta ruta ★';
    elNuevoRecordFinal.hidden = true;

    const mensaje = document.createElement('p');
    mensaje.id = 'mensaje-final';
    elMensajeFinal = mensaje;

    const gridStats = document.createElement('div');
    gridStats.className = 'ra-estadisticas-final';
    gridStats.id = 'resumen-final';

    const crearStat = (etiqueta, idValor) => {
      const caja = document.createElement('div');
      caja.className = 'ra-stat-caja';
      const span = document.createElement('span');
      span.textContent = etiqueta;
      const valor = document.createElement('strong');
      valor.id = idValor;
      valor.textContent = '0';
      caja.append(span, valor);
      gridStats.appendChild(caja);
      return valor;
    };

    elStatTiempo = crearStat('Tiempo total', 'final-tiempo');
    elStatCajas = crearStat('Cajas intactas', 'final-cajas');
    elStatEntregas = crearStat('Entregas', 'final-entregas');
    elStatPuntos = crearStat('Puntuación', 'final-puntuacion');
    elStatDineroFinal = crearStat('Balance del turno', 'final-dinero');

    const acciones = document.createElement('div');
    acciones.className = 'ra-acciones-final';

    botonAdelantoFinal = document.createElement('button');
    botonAdelantoFinal.type = 'button';
    botonAdelantoFinal.id = 'boton-adelanto-rogelio';
    botonAdelantoFinal.className = 'boton-primario';
    botonAdelantoFinal.textContent = 'Aceptar adelanto de Don Rogelio (+S/ 50)';
    botonAdelantoFinal.hidden = true;
    botonAdelantoFinal.addEventListener('click', () => {
      const res = typeof solicitarAdelantoPartida === 'function' ? solicitarAdelantoPartida() : { ok: false };
      if (res.ok) {
        if (alSolicitarAdelanto) {
          alSolicitarAdelanto(res);
        }
        botonAdelantoFinal.hidden = true;
        actualizarTarjetasMenuSteam();
        anunciarTexto('Don Rogelio te entregó un adelanto de S/ 50.');
        cerrarDialogoModal(elPanelFinal);
        ejecutarReinicio(false, mapaSeleccionado);
      }
    });

    botonSiguienteMapa = document.createElement('button');
    botonSiguienteMapa.type = 'button';
    botonSiguienteMapa.id = 'boton-siguiente-mapa';
    botonSiguienteMapa.className = 'boton-primario';
    botonSiguienteMapa.textContent = 'Siguiente Mapa';
    botonSiguienteMapa.addEventListener('click', () => {
      const siguiente = obtenerSiguienteMapa(mapaSeleccionado);
      cerrarDialogoModal(elPanelFinal);
      seleccionarMapa(siguiente.id, { omitirCallback: Boolean(alSiguienteMapa) });
      if (alSiguienteMapa) {
        alSiguienteMapa(siguiente.id, siguiente);
      } else {
        ejecutarReinicio(false, siguiente.id);
      }
    });

    const nuevoReiniciarFinal = document.createElement('button');
    nuevoReiniciarFinal.type = 'button';
    nuevoReiniciarFinal.id = 'boton-reiniciar-final';
    nuevoReiniciarFinal.className = 'ra-boton-secundario';
    nuevoReiniciarFinal.textContent = 'Reiniciar';
    nuevoReiniciarFinal.autofocus = true;
    nuevoReiniciarFinal.addEventListener('click', () => {
      cerrarDialogoModal(elPanelFinal);
      ejecutarReinicio(false, mapaSeleccionado);
    });
    botonReiniciarFinal = nuevoReiniciarFinal;

    botonMenuFinal = document.createElement('button');
    botonMenuFinal.type = 'button';
    botonMenuFinal.id = 'boton-menu-final';
    botonMenuFinal.className = 'ra-boton-secundario';
    botonMenuFinal.textContent = 'Mapas';
    botonMenuFinal.addEventListener('click', () => {
      cerrarDialogoModal(elPanelFinal);
      if (alVolverMenu) {
        alVolverMenu();
      } else {
        ejecutarReinicio(true, mapaSeleccionado);
      }
    });

    acciones.append(botonAdelantoFinal, botonSiguienteMapa, botonReiniciarFinal, botonMenuFinal);
    elPodioFinal = document.createElement('div');
    elPodioFinal.id = 'podio-carrera-final';
    elPodioFinal.hidden = true;
    contenedor.append(
      elInsigniaFinal,
      ...(elRetratoFinal ? [elRetratoFinal] : []),
      titulo,
      elEstrellasFinal,
      elNuevoRecordFinal,
      mensaje,
      gridStats,
      elPodioFinal,
      acciones
    );
    elPanelFinal.replaceChildren(contenedor);
  }

  function montarExtensionesHud() {
    if (typeof document === 'undefined') {
      return;
    }
    const hudSuperior = document.querySelector('.hud-superior');
    if (hudSuperior && !document.getElementById('columna-centro-hud')) {
      elColumnaCentroHud = document.createElement('div');
      elColumnaCentroHud.className = 'ra-columna-centro-hud';
      elColumnaCentroHud.id = 'columna-centro-hud';

      const tarjetaBrujula = document.createElement('section');
      tarjetaBrujula.className = 'tarjeta tarjeta-brujula';
      tarjetaBrujula.id = 'brujula-puesto';
      tarjetaBrujula.setAttribute('aria-label', 'Brújula al puesto de entrega más cercano');

      elBrujulaEsfera = document.createElement('div');
      elBrujulaEsfera.className = 'brujula-esfera';
      elBrujulaFlecha = document.createElement('div');
      elBrujulaFlecha.className = 'brujula-flecha';
      elBrujulaFlecha.id = 'brujula-flecha';
      elBrujulaFlecha.appendChild(construirFlechaBrujulaSVG());
      elBrujulaEsfera.appendChild(elBrujulaFlecha);

      const datos = document.createElement('div');
      datos.className = 'brujula-datos';
      const etiqueta = document.createElement('span');
      etiqueta.className = 'brujula-etiqueta';
      etiqueta.textContent = 'Próximo destino';

      elBrujulaObjetivo = document.createElement('strong');
      elBrujulaObjetivo.className = 'brujula-objetivo';
      elBrujulaObjetivo.id = 'brujula-objetivo';
      elBrujulaObjetivo.textContent = 'PUESTO 1';

      const meta = document.createElement('div');
      meta.className = 'brujula-meta';
      elBrujulaDistancia = document.createElement('span');
      elBrujulaDistancia.className = 'brujula-distancia';
      elBrujulaDistancia.id = 'brujula-distancia';
      elBrujulaDistancia.textContent = '0 m';
      elBrujulaRumbo = document.createElement('span');
      elBrujulaRumbo.id = 'brujula-rumbo';
      elBrujulaRumbo.textContent = 'Al frente';
      meta.append(elBrujulaDistancia, elBrujulaRumbo);

      datos.append(etiqueta, elBrujulaObjetivo, meta);
      tarjetaBrujula.append(elBrujulaEsfera, datos);

      elEventoBanner = document.createElement('section');
      elEventoBanner.className = 'ra-banner-evento-dinamico';
      elEventoBanner.id = 'hud-evento-dinamico';
      elEventoBanner.dataset.activo = 'false';
      elEventoBanner.hidden = true;
      elEventoBanner.setAttribute('aria-label', 'Eventos dinámicos andinos');

      const cabEvento = document.createElement('div');
      cabEvento.className = 'ra-evento-cabecera';
      elEventoTitulo = document.createElement('span');
      elEventoTitulo.id = 'hud-evento-titulo';
      elEventoTitulo.textContent = 'EVENTOS · RUTA DESPEJADA';
      cabEvento.appendChild(elEventoTitulo);

      elEventoDetalle = document.createElement('p');
      elEventoDetalle.className = 'ra-evento-detalle';
      elEventoDetalle.id = 'hud-evento-detalle';
      elEventoDetalle.textContent = 'Sin alertas activas en la cordillera.';

      elEventoBanner.append(cabEvento, elEventoDetalle);
      elColumnaCentroHud.append(tarjetaBrujula, elEventoBanner);

      const tarjetas = hudSuperior.querySelectorAll(':scope > .tarjeta');
      if (tarjetas.length >= 2) {
        hudSuperior.insertBefore(elColumnaCentroHud, tarjetas[1]);
      } else {
        hudSuperior.appendChild(elColumnaCentroHud);
      }
    } else if (document.getElementById('columna-centro-hud')) {
      elColumnaCentroHud = document.getElementById('columna-centro-hud');
      elEventoBanner = document.getElementById('hud-evento-dinamico');
      elEventoTitulo = document.getElementById('hud-evento-titulo');
      elEventoDetalle = document.getElementById('hud-evento-detalle');
    }

    const tarjetaMision = elEstado ? elEstado.closest('.tarjeta') : null;
    if (tarjetaMision && !document.getElementById('hud-mapa-actual')) {
      const tituloMision = tarjetaMision.querySelector('.titulo');
      if (tituloMision) {
        const cabecera = document.createElement('div');
        cabecera.className = 'ra-cabecera-mision';
        const wrapBadge = document.createElement('span');
        wrapBadge.className = 'ra-inline-label';
        elClimaHudIcono = crearSpriteUI('hud', 'viento', { className: 'ra-sprite-hud', alt: 'Clima' });
        if (elClimaHudIcono) {
          elClimaHudIcono.id = 'hud-icono-clima';
          elClimaHudIcono.hidden = true;
          wrapBadge.appendChild(elClimaHudIcono);
        }
        elMapaBadgeHud = document.createElement('span');
        elMapaBadgeHud.className = 'ra-badge-mapa';
        elMapaBadgeHud.id = 'hud-mapa-actual';
        elMapaBadgeHud.textContent = obtenerInfoMapa(mapaSeleccionado).nombre;
        wrapBadge.appendChild(elMapaBadgeHud);
        tituloMision.replaceWith(cabecera);
        cabecera.append(tituloMision, wrapBadge);
      }
      const filaTelemetria = document.createElement('div');
      filaTelemetria.className = 'ra-fila-telemetria';
      const bloqueTiempo = document.createElement('span');
      bloqueTiempo.append('Tiempo ');
      elCronometroHud = document.createElement('strong');
      elCronometroHud.id = 'cronometro-partida';
      elCronometroHud.textContent = '00:00.0';
      bloqueTiempo.appendChild(elCronometroHud);

      const bloquePuntos = document.createElement('span');
      bloquePuntos.append('Puntos ');
      elPuntajeHud = document.createElement('strong');
      elPuntajeHud.id = 'puntaje-partida';
      elPuntajeHud.textContent = '0';
      bloquePuntos.appendChild(elPuntajeHud);

      filaTelemetria.append(bloqueTiempo, bloquePuntos);
      tarjetaMision.appendChild(filaTelemetria);

      const bloqueEco = document.createElement('div');
      bloqueEco.className = 'ra-bloque-economia-hud';
      const labelEco = document.createElement('span');
      labelEco.className = 'ra-inline-label';
      labelEco.append(crearSpriteUI('hud', 'dinero', { className: 'ra-sprite-hud' }) || construirIconoToyBoxSVG('moneda'), ' Saldo');
      elDineroHud = document.createElement('strong');
      elDineroHud.id = 'hud-dinero';
      elDineroHud.textContent = 'S/ 50';
      bloqueEco.append(labelEco, elDineroHud);
      tarjetaMision.appendChild(bloqueEco);

      elTemporizadorBloque = document.createElement('div');
      elTemporizadorBloque.className = 'ra-bloque-temporizador';
      elTemporizadorBloque.id = 'hud-temporizador-paquete';
      const wrapTempEtq = document.createElement('span');
      wrapTempEtq.className = 'ra-inline-label';
      const iconoReloj = crearSpriteUI('hud', 'reloj', { className: 'ra-sprite-hud' }) || construirIconoToyBoxSVG('reloj');
      elTemporizadorEtiqueta = document.createElement('span');
      elTemporizadorEtiqueta.textContent = 'Paquete 1';
      wrapTempEtq.append(iconoReloj, elTemporizadorEtiqueta);
      elTemporizadorValor = document.createElement('strong');
      elTemporizadorValor.textContent = '42.0s';
      elTemporizadorBloque.append(wrapTempEtq, elTemporizadorValor);
      tarjetaMision.appendChild(elTemporizadorBloque);

      elCargaHudBloque = document.createElement('div');
      elCargaHudBloque.className = 'ra-bloque-carga-hud';
      elCargaHudBloque.id = 'hud-carga-especial';
      const filaCargaTop = document.createElement('div');
      filaCargaTop.style.display = 'flex';
      filaCargaTop.style.justifyContent = 'space-between';
      filaCargaTop.style.alignItems = 'center';
      filaCargaTop.style.width = '100%';
      const wrapCargaEtq = document.createElement('span');
      wrapCargaEtq.className = 'ra-inline-label';
      elCargaHudIcono = crearSpriteUI('hud', 'cajas', { className: 'ra-sprite-hud' });
      elCargaHudEtiqueta = document.createElement('span');
      elCargaHudEtiqueta.textContent = 'Carga: FRAGILE';
      wrapCargaEtq.append(elCargaHudIcono || construirIconoToyBoxSVG('carga'), elCargaHudEtiqueta);
      elCargaHudValor = document.createElement('strong');
      elCargaHudValor.textContent = 'Escudo 0';
      filaCargaTop.append(wrapCargaEtq, elCargaHudValor);
      const pistaCarga = document.createElement('div');
      pistaCarga.className = 'ra-medidor-carga-pista';
      elMedidorCargaRelleno = document.createElement('div');
      elMedidorCargaRelleno.className = 'ra-medidor-carga-relleno';
      elMedidorCargaRelleno.id = 'hud-medidor-carga-relleno';
      pistaCarga.appendChild(elMedidorCargaRelleno);
      elCargaHudBloque.style.flexDirection = 'column';
      elCargaHudBloque.style.alignItems = 'stretch';
      elCargaHudBloque.append(filaCargaTop, pistaCarga);
      tarjetaMision.appendChild(elCargaHudBloque);
    }

    if (!document.getElementById('hud-badge-slowmo') && document.body) {
      elBadgeSlowMo = document.createElement('div');
      elBadgeSlowMo.id = 'hud-badge-slowmo';
      elBadgeSlowMo.className = 'ra-badge-slowmo';
      elBadgeSlowMo.textContent = 'SLOW-MO 0.35x';
      elBadgeSlowMo.hidden = true;
      document.body.appendChild(elBadgeSlowMo);
    } else if (document.getElementById('hud-badge-slowmo')) {
      elBadgeSlowMo = document.getElementById('hud-badge-slowmo');
    }

    const tarjetaVelocidad = elVelocimetro ? elVelocimetro.closest('.tarjeta') : null;
    if (tarjetaVelocidad && !document.getElementById('barra-turbo-relleno')) {
      const panelVel = document.createElement('div');
      panelVel.className = 'ra-panel-velocidad';

      const filaSup = document.createElement('div');
      filaSup.className = 'ra-velocidad-fila';

      elDialVelocidad = document.createElement('div');
      elDialVelocidad.className = 'ra-dial-velocidad';
      elDialVelocidad.id = 'dial-velocidad';

      const centroDial = document.createElement('div');
      centroDial.className = 'ra-dial-centro';
      if (elVelocimetro) {
        centroDial.appendChild(elVelocimetro);
      }
      if (elMovimiento) {
        centroDial.appendChild(elMovimiento);
      }
      elDialVelocidad.appendChild(centroDial);

      const accionesHud = document.createElement('div');
      accionesHud.className = 'ra-acciones-hud';

      const filaBotones = document.createElement('div');
      filaBotones.className = 'ra-botones-fila';
      if (botonReiniciar) {
        filaBotones.appendChild(botonReiniciar);
      }

      botonMenuHud = document.createElement('button');
      botonMenuHud.type = 'button';
      botonMenuHud.id = 'boton-menu-hud';
      botonMenuHud.textContent = 'Mapas';

      botonAudioHud = document.createElement('button');
      botonAudioHud.type = 'button';
      botonAudioHud.id = 'boton-audio-hud';
      botonAudioHud.textContent = 'Audio';

      filaBotones.append(botonMenuHud, botonAudioHud);

      elCamaraTexto = document.createElement('span');
      elCamaraTexto.className = 'ra-camara-etiqueta';
      elCamaraTexto.id = 'hud-modo-camara';
      elCamaraTexto.textContent = 'Cámara: Dinámica';

      accionesHud.append(filaBotones, elCamaraTexto);
      filaSup.append(elDialVelocidad, accionesHud);

      const bloqueTurbo = document.createElement('div');
      bloqueTurbo.className = 'ra-bloque-turbo';

      const cabTurbo = document.createElement('div');
      cabTurbo.className = 'ra-turbo-cabecera';
      const labelTurbo = document.createElement('span');
      labelTurbo.className = 'ra-inline-label';
      labelTurbo.append(crearSpriteUI('hud', 'nitro', { className: 'ra-sprite-hud' }) || construirIconoToyBoxSVG('nitro'), ' Turbo (Shift)');
      elTurboTexto = document.createElement('strong');
      elTurboTexto.id = 'texto-turbo';
      elTurboTexto.textContent = '100%';
      cabTurbo.append(labelTurbo, elTurboTexto);

      const pistaTurbo = document.createElement('div');
      pistaTurbo.className = 'ra-turbo-pista';
      elTurboRelleno = document.createElement('div');
      elTurboRelleno.className = 'ra-turbo-relleno';
      elTurboRelleno.id = 'barra-turbo-relleno';
      pistaTurbo.appendChild(elTurboRelleno);

      bloqueTurbo.append(cabTurbo, pistaTurbo);
      panelVel.append(filaSup, bloqueTurbo);
      tarjetaVelocidad.replaceChildren(panelVel);
    } else if (tarjetaVelocidad) {
      botonMenuHud = document.getElementById('boton-menu-hud');
      botonAudioHud = document.getElementById('boton-audio-hud');
      elDialVelocidad = document.getElementById('dial-velocidad');
      elTurboTexto = document.getElementById('texto-turbo');
      elTurboRelleno = document.getElementById('barra-turbo-relleno');
      elCamaraTexto = document.getElementById('hud-modo-camara');
    }

    if (botonMenuHud) {
      registrarListenerInterfaz(botonMenuHud, 'click', () => {
        botonMenuHud.blur();
        if (alVolverMenu) {
          alVolverMenu();
        } else {
          ejecutarReinicio(true, mapaSeleccionado);
        }
      });
    }
    if (botonAudioHud) {
      registrarListenerInterfaz(botonAudioHud, 'click', () => {
        botonAudioHud.blur();
        alternarSonidoUI();
      });
    }

    if (tarjetaVelocidad && !document.getElementById('hud-telemetria-andina')) {
      const gridAndino = document.createElement('div');
      gridAndino.className = 'ra-telemetria-andina-grid';
      gridAndino.id = 'hud-telemetria-andina';

      elFrenosBloque = document.createElement('div');
      elFrenosBloque.className = 'ra-bloque-telemetria-andina';
      elFrenosBloque.id = 'hud-telemetria-frenos';
      elFrenosBloque.dataset.alerta = 'normal';
      const filaFrenos = document.createElement('div');
      filaFrenos.className = 'ra-telemetria-fila';
      const wrapFrenosVal = document.createElement('span');
      wrapFrenosVal.className = 'ra-inline-label';
      const iconoFrenos = crearSpriteUI('hud', 'frenosCalientes', { className: 'ra-sprite-hud' });
      elFrenosValor = document.createElement('strong');
      elFrenosValor.id = 'hud-frenos-temp';
      elFrenosValor.textContent = 'FRENOS 45°C';
      if (iconoFrenos) wrapFrenosVal.append(iconoFrenos, elFrenosValor);
      else wrapFrenosVal.appendChild(elFrenosValor);
      elFrenosEstado = document.createElement('span');
      elFrenosEstado.className = 'ra-chip-estado';
      elFrenosEstado.id = 'hud-frenos-estado';
      elFrenosEstado.textContent = 'ÓPTIMO';
      filaFrenos.append(wrapFrenosVal, elFrenosEstado);
      const pistaFrenos = document.createElement('div');
      pistaFrenos.className = 'ra-barra-retro-pista ra-barra-frenos-pista';
      elFrenosBarra = document.createElement('div');
      elFrenosBarra.className = 'ra-barra-retro-relleno';
      elFrenosBarra.id = 'hud-frenos-barra';
      elFrenosBarra.style.width = '6%';
      pistaFrenos.appendChild(elFrenosBarra);
      elFrenosSub = document.createElement('div');
      elFrenosSub.className = 'ra-telemetria-sub';
      elFrenosSub.id = 'hud-frenos-sub';
      elFrenosSub.textContent = 'Freno Motor [B]: OFF · Rec M3';
      elFrenosBloque.append(filaFrenos, pistaFrenos, elFrenosSub);

      elAltitudBloque = document.createElement('div');
      elAltitudBloque.className = 'ra-bloque-telemetria-andina';
      elAltitudBloque.id = 'hud-telemetria-altitud';
      elAltitudBloque.dataset.alerta = 'normal';
      const filaAlt = document.createElement('div');
      filaAlt.className = 'ra-telemetria-fila';
      const wrapAltVal = document.createElement('span');
      wrapAltVal.className = 'ra-inline-label';
      const iconoSoroche = crearSpriteUI('hud', 'soroche', { className: 'ra-sprite-hud' });
      elAltitudValor = document.createElement('strong');
      elAltitudValor.id = 'hud-altitud-msnm';
      elAltitudValor.textContent = 'ALT 3350 msnm';
      if (iconoSoroche) wrapAltVal.append(iconoSoroche, elAltitudValor);
      else wrapAltVal.appendChild(elAltitudValor);
      elAltitudEstado = document.createElement('span');
      elAltitudEstado.className = 'ra-chip-estado';
      elAltitudEstado.id = 'hud-altitud-estado';
      elAltitudEstado.textContent = 'QUECHUA';
      filaAlt.append(wrapAltVal, elAltitudEstado);
      const pistaAlt = document.createElement('div');
      pistaAlt.className = 'ra-barra-retro-pista';
      elAltitudBarra = document.createElement('div');
      elAltitudBarra.className = 'ra-barra-retro-relleno';
      elAltitudBarra.dataset.modo = 'altitud';
      elAltitudBarra.id = 'hud-altitud-barra';
      elAltitudBarra.style.width = '100%';
      pistaAlt.appendChild(elAltitudBarra);
      elAltitudSub = document.createElement('div');
      elAltitudSub.className = 'ra-telemetria-sub';
      elAltitudSub.id = 'hud-altitud-sub';
      elAltitudSub.textContent = 'Potencia 100% · Sin soroche';
      elAltitudBloque.append(filaAlt, pistaAlt, elAltitudSub);

      gridAndino.append(elFrenosBloque, elAltitudBloque);
      const panelVelExistente = tarjetaVelocidad.querySelector('.ra-panel-velocidad');
      if (panelVelExistente) {
        panelVelExistente.appendChild(gridAndino);
      } else {
        tarjetaVelocidad.appendChild(gridAndino);
      }
    }

    if (document.body && !document.getElementById('hud-comunicacion-andina')) {
      elComunicacionBloque = document.createElement('section');
      elComunicacionBloque.className = 'ra-comunicacion-andina';
      elComunicacionBloque.id = 'hud-comunicacion-andina';
      elComunicacionBloque.setAttribute('aria-label', 'Walkie-Talkie y Radio Andina');
      elComunicacionBloque.hidden = true;
      document.body.appendChild(elComunicacionBloque);
    } else if (document.getElementById('hud-comunicacion-andina')) {
      elComunicacionBloque = document.getElementById('hud-comunicacion-andina');
    }

    const hudInferior = document.querySelector('.hud-inferior');
    if ((elComunicacionBloque || hudInferior) && !document.getElementById('hud-radio-andina')) {
      elRadioDeck = document.createElement('section');
      elRadioDeck.className = 'ra-radio-andina-deck';
      elRadioDeck.id = 'hud-radio-andina';
      elRadioDeck.dataset.encendida = 'true';
      elRadioDeck.dataset.silenciada = 'false';
      elRadioDeck.dataset.paranormal = 'false';
      elRadioDeck.setAttribute('aria-label', 'Radio Andina AM');

      const cabRadio = document.createElement('div');
      cabRadio.className = 'ra-radio-cabecera';

      const titRadio = document.createElement('div');
      titRadio.className = 'ra-radio-titulo';
      const retratoLocutor = crearSpriteUI('personajes', 'radioLocutor', {
        className: 'ra-radio-locutor',
        alt: 'Locutor Radio Cumbre AM',
        ariaHidden: false
      });
      const ledRadio = document.createElement('span');
      ledRadio.className = 'ra-radio-led';
      ledRadio.setAttribute('aria-hidden', 'true');
      elRadioEstacion = document.createElement('span');
      elRadioEstacion.id = 'hud-radio-estacion';
      elRadioEstacion.textContent = '1180 AM · RADIO CUMBRE ROCK';
      if (retratoLocutor) {
        titRadio.append(retratoLocutor, ledRadio, elRadioEstacion);
      } else {
        titRadio.append(ledRadio, elRadioEstacion);
      }

      const accRadio = document.createElement('div');
      accRadio.className = 'ra-radio-acciones';

      botonSintonizarRadio = document.createElement('button');
      botonSintonizarRadio.type = 'button';
      botonSintonizarRadio.id = 'boton-sintonizar-radio';
      botonSintonizarRadio.textContent = 'T';
      botonSintonizarRadio.setAttribute('aria-label', 'T Sintonizar siguiente emisora');

      botonSilenciarRadio = document.createElement('button');
      botonSilenciarRadio.type = 'button';
      botonSilenciarRadio.id = 'boton-silenciar-radio';
      botonSilenciarRadio.textContent = 'M';
      botonSilenciarRadio.setAttribute('aria-label', 'M Silenciar radio');
      botonSilenciarRadio.setAttribute('aria-pressed', 'false');

      botonToggleRadio = document.createElement('button');
      botonToggleRadio.type = 'button';
      botonToggleRadio.id = 'boton-toggle-radio';
      botonToggleRadio.textContent = 'ON';
      botonToggleRadio.setAttribute('aria-pressed', 'true');

      accRadio.append(botonSintonizarRadio, botonSilenciarRadio, botonToggleRadio);
      cabRadio.append(titRadio, accRadio);

      const metaRadio = document.createElement('div');
      metaRadio.className = 'ra-radio-meta';
      elRadioSenal = document.createElement('span');
      elRadioSenal.id = 'hud-radio-senal';
      elRadioSenal.textContent = 'Señal 100% · AM';
      metaRadio.appendChild(elRadioSenal);

      elRadioBoletin = document.createElement('p');
      elRadioBoletin.className = 'ra-radio-boletin';
      elRadioBoletin.id = 'hud-radio-boletin';
      elRadioBoletin.textContent = 'En sintonía · Música andina real';

      elRadioDeck.append(cabRadio, metaRadio, elRadioBoletin);
      if (elComunicacionBloque) {
        elComunicacionBloque.appendChild(elRadioDeck);
      } else if (hudInferior) {
        const barraControlesInf = hudInferior.querySelector('.controles');
        if (barraControlesInf) {
          hudInferior.insertBefore(elRadioDeck, barraControlesInf);
        } else {
          hudInferior.appendChild(elRadioDeck);
        }
      }
    } else if (document.getElementById('hud-radio-andina')) {
      elRadioDeck = document.getElementById('hud-radio-andina');
      elRadioEstacion = document.getElementById('hud-radio-estacion');
      elRadioSenal = document.getElementById('hud-radio-senal');
      elRadioBoletin = document.getElementById('hud-radio-boletin');
      botonSintonizarRadio = document.getElementById('boton-sintonizar-radio');
      botonSilenciarRadio = document.getElementById('boton-silenciar-radio');
      botonToggleRadio = document.getElementById('boton-toggle-radio');
    }

    if (botonSintonizarRadio) {
      registrarListenerInterfaz(botonSintonizarRadio, 'click', () => {
        botonSintonizarRadio.blur();
        sintonizarSiguienteRadioUI();
      });
    }
    if (botonSilenciarRadio) {
      registrarListenerInterfaz(botonSilenciarRadio, 'click', () => {
        botonSilenciarRadio.blur();
        alternarSilencioRadioUI();
      });
    }
    if (botonToggleRadio) {
      registrarListenerInterfaz(botonToggleRadio, 'click', () => {
        botonToggleRadio.blur();
        alternarRadioUI();
      });
    }

    const barraControles = document.querySelector('.hud-inferior .controles');
    if (barraControles) {
      elBarraControlesHud = barraControles;
      elBarraControlesHud.id = 'barra-controles-hud';
      controlesVisibles = false;
      elBarraControlesHud.hidden = true;
      const nodos = [];
      for (const control of CONTROLES_RAPIDOS) {
        const span = document.createElement('span');
        for (const tecla of control.teclas) {
          const kbd = document.createElement('kbd');
          kbd.textContent = tecla;
          span.appendChild(kbd);
        }
        span.append(` ${control.texto}`);
        nodos.push(span);
      }
      elBarraControlesHud.replaceChildren(...nodos);
      if (hudInferior && !document.getElementById('boton-toggle-controles')) {
        botonToggleControles = document.createElement('button');
        botonToggleControles.type = 'button';
        botonToggleControles.id = 'boton-toggle-controles';
        botonToggleControles.className = 'ra-boton-teclas-f1';
        botonToggleControles.textContent = 'F1 · Teclas';
        botonToggleControles.setAttribute('aria-controls', 'barra-controles-hud');
        botonToggleControles.setAttribute('aria-expanded', 'false');
        hudInferior.appendChild(botonToggleControles);
      } else if (document.getElementById('boton-toggle-controles')) {
        botonToggleControles = document.getElementById('boton-toggle-controles');
      }
      if (botonToggleControles) {
        registrarListenerInterfaz(botonToggleControles, 'click', () => {
          botonToggleControles.blur();
          alternarBarraControles();
        });
      }
    }
  }

  function actualizarAvisoPuntero() {
    if (!elAvisoPuntero) {
      return;
    }
    const visible =
      partidaIniciada &&
      !pausado &&
      !pantallaCargaVisible &&
      !camaraTrailer.estaActivo() &&
      !estaDialogoAbierto(elPanelInicio) &&
      !estaDialogoAbierto(elPanelFinal) &&
      !pointerLockActivo;
    elAvisoPuntero.hidden = !visible;
  }

  function solicitarPointerLock() {
    if (
      typeof document === 'undefined' ||
      !elLienzo ||
      typeof elLienzo.requestPointerLock !== 'function' ||
      estaDialogoAbierto(elPanelInicio) ||
      estaDialogoAbierto(elPanelFinal) ||
      pausado
    ) {
      return false;
    }
    if (document.pointerLockElement === elLienzo) {
      pointerLockActivo = true;
      actualizarAvisoPuntero();
      return true;
    }
    try {
      const resultado = elLienzo.requestPointerLock();
      if (resultado && typeof resultado.catch === 'function') {
        resultado.catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  function liberarPointerLock() {
    if (typeof document === 'undefined') {
      pointerLockActivo = false;
      return false;
    }
    if (document.pointerLockElement && typeof document.exitPointerLock === 'function') {
      liberacionProgramaticaPuntero = true;
      try {
        document.exitPointerLock();
      } catch {
        liberacionProgramaticaPuntero = false;
      }
      pointerLockActivo = false;
      actualizarAvisoPuntero();
      return true;
    }
    pointerLockActivo = false;
    actualizarAvisoPuntero();
    return false;
  }

  function estaPointerLockActivo() {
    if (typeof document !== 'undefined' && elLienzo) {
      pointerLockActivo = document.pointerLockElement === elLienzo;
    }
    return pointerLockActivo;
  }

  function mostrarPausa() {
    if (!partidaIniciada || estaDialogoAbierto(elPanelInicio) || estaDialogoAbierto(elPanelFinal) || pantallaCargaVisible) {
      return false;
    }
    pausado = true;
    marcaTiempoAnterior = null;
    liberarPointerLock();
    abrirDialogoModal(elPanelPausa);
    actualizarAvisoPuntero();
    if (alCambiarPausa) {
      alCambiarPausa(true);
    }
    return true;
  }

  function ocultarPausa(capturarPuntero = false) {
    if (!pausado) {
      return false;
    }
    pausado = false;
    cerrarDialogoModal(elPanelPausa);
    marcaTiempoAnterior = obtenerAhoraMs();
    if (capturarPuntero) {
      solicitarPointerLock();
    }
    actualizarAvisoPuntero();
    if (alCambiarPausa) {
      alCambiarPausa(false);
    }
    return true;
  }

  function alternarModoTrailer(forzar) {
    const previo = camaraTrailer.estaActivo();
    const activarSiguiente = typeof forzar === 'boolean' ? forzar : !previo;
    if (activarSiguiente) {
      camaraTrailer.activar(ultimoEstadoVehiculo);
    } else {
      camaraTrailer.desactivar();
    }
    const activo = camaraTrailer.estaActivo();
    if (typeof document !== 'undefined' && document.body) {
      document.body.dataset.modoTrailer = String(activo);
    }
    if (activo !== previo && typeof reproducirWhooshTrailer === 'function') {
      reproducirWhooshTrailer();
    }
    actualizarAvisoPuntero();
    anunciarTexto(activo ? 'Cámara de tráiler activada. HUD oculto.' : 'Cámara de tráiler desactivada. HUD visible.');
    if (alCambiarModoTrailer) {
      alCambiarModoTrailer(activo);
    }
    return activo;
  }

  function actualizarCamaraTrailer(camara, vehiculoEstado = null, dt = 1 / 60) {
    if (vehiculoEstado) {
      ultimoEstadoVehiculo = vehiculoEstado;
    }
    return camaraTrailer.actualizar(camara, vehiculoEstado || ultimoEstadoVehiculo, dt);
  }

  function montarOverlayCargaYPausa() {
    if (typeof document === 'undefined' || !document.body) {
      return;
    }

    if (!document.getElementById('aviso-puntero-ruta')) {
      elAvisoPuntero = document.createElement('div');
      elAvisoPuntero.id = 'aviso-puntero-ruta';
      elAvisoPuntero.className = 'ra-aviso-puntero';
      elAvisoPuntero.textContent = 'Haz clic en la ruta para capturar el puntero · ESC pausa · F9 tráiler';
      elAvisoPuntero.hidden = true;
      document.body.appendChild(elAvisoPuntero);
    } else {
      elAvisoPuntero = document.getElementById('aviso-puntero-ruta');
    }

    if (!document.getElementById('pantalla-carga-ruta')) {
      elOverlayCarga = document.createElement('div');
      elOverlayCarga.id = 'pantalla-carga-ruta';
      elOverlayCarga.className = 'ra-overlay-carga';
      elOverlayCarga.hidden = true;

      elTarjetaCarga = document.createElement('div');
      elTarjetaCarga.className = 'ra-tarjeta-carga';

      elIconoCarga = document.createElement('div');
      elIconoCarga.className = 'ra-carga-icono';

      const etiqueta = document.createElement('span');
      etiqueta.className = 'ra-carga-etiqueta';
      etiqueta.textContent = 'PREPARANDO RUTA ANDINA';

      elTituloCarga = document.createElement('h2');
      elTituloCarga.className = 'ra-carga-titulo';
      elTituloCarga.textContent = 'Valle del Cóndor';

      elConsejoCarga = document.createElement('p');
      elConsejoCarga.className = 'ra-carga-consejo';
      elConsejoCarga.textContent = obtenerConsejoDonRogelio(mapaSeleccionado, 0);

      const bloqueProgreso = document.createElement('div');
      bloqueProgreso.className = 'ra-carga-progreso-bloque';

      const filaMeta = document.createElement('div');
      filaMeta.className = 'ra-carga-meta';

      elEtapaCarga = document.createElement('label');
      elEtapaCarga.setAttribute('for', 'barra-progreso-carga');
      elEtapaCarga.textContent = 'Construyendo texturas procedurales...';

      elPorcentajeCarga = document.createElement('strong');
      elPorcentajeCarga.id = 'porcentaje-carga-ruta';
      elPorcentajeCarga.textContent = '0%';

      filaMeta.append(elEtapaCarga, elPorcentajeCarga);

      elProgresoCarga = document.createElement('progress');
      elProgresoCarga.id = 'barra-progreso-carga';
      elProgresoCarga.className = 'ra-progreso-carga';
      elProgresoCarga.max = 100;
      elProgresoCarga.value = 0;

      elEstadoCargaVivo = document.createElement('div');
      elEstadoCargaVivo.className = 'solo-lector';
      elEstadoCargaVivo.setAttribute('role', 'status');
      elEstadoCargaVivo.setAttribute('aria-live', 'polite');

      bloqueProgreso.append(filaMeta, elProgresoCarga, elEstadoCargaVivo);
      elTarjetaCarga.append(elIconoCarga, etiqueta, elTituloCarga, elConsejoCarga, bloqueProgreso);
      elOverlayCarga.appendChild(elTarjetaCarga);
      document.body.appendChild(elOverlayCarga);
    } else {
      elOverlayCarga = document.getElementById('pantalla-carga-ruta');
      elTarjetaCarga = elOverlayCarga.querySelector('.ra-tarjeta-carga');
      elIconoCarga = elOverlayCarga.querySelector('.ra-carga-icono');
      elTituloCarga = elOverlayCarga.querySelector('.ra-carga-titulo');
      elConsejoCarga = elOverlayCarga.querySelector('.ra-carga-consejo');
      elEtapaCarga = elOverlayCarga.querySelector('label[for="barra-progreso-carga"]');
      elPorcentajeCarga = document.getElementById('porcentaje-carga-ruta');
      elProgresoCarga = document.getElementById('barra-progreso-carga');
      elEstadoCargaVivo = elOverlayCarga.querySelector('[role="status"]');
    }

    if (!document.getElementById('panel-pausa-ruta')) {
      elPanelPausa = document.createElement('dialog');
      elPanelPausa.id = 'panel-pausa-ruta';
      elPanelPausa.className = 'ra-dialogo-pausa';
      elPanelPausa.setAttribute('closedby', 'none');
      elPanelPausa.setAttribute('aria-labelledby', 'titulo-pausa-ruta');

      const contenido = document.createElement('div');
      contenido.className = 'ra-pausa-contenido';

      const titulo = document.createElement('h2');
      titulo.id = 'titulo-pausa-ruta';
      titulo.textContent = 'Recorrido en pausa';

      const texto = document.createElement('p');
      texto.textContent = 'El puntero se liberó automáticamente. Pulsa Reanudar para volver al volante.';

      const acciones = document.createElement('div');
      acciones.className = 'ra-pausa-acciones';

      botonReanudarPausa = document.createElement('button');
      botonReanudarPausa.type = 'button';
      botonReanudarPausa.id = 'boton-reanudar-pausa';
      botonReanudarPausa.className = 'boton-primario';
      botonReanudarPausa.textContent = 'Reanudar conducción';
      botonReanudarPausa.autofocus = true;
      botonReanudarPausa.addEventListener('click', () => {
        ocultarPausa(true);
      });

      const botonReiniciarPausa = document.createElement('button');
      botonReiniciarPausa.type = 'button';
      botonReiniciarPausa.className = 'ra-boton-secundario';
      botonReiniciarPausa.textContent = 'Reiniciar ruta';
      botonReiniciarPausa.addEventListener('click', () => {
        ocultarPausa(false);
        ejecutarReinicio(false, mapaSeleccionado);
      });

      const botonMenuPausa = document.createElement('button');
      botonMenuPausa.type = 'button';
      botonMenuPausa.className = 'ra-boton-secundario';
      botonMenuPausa.textContent = 'Volver a Mapas';
      botonMenuPausa.addEventListener('click', () => {
        ocultarPausa(false);
        if (alVolverMenu) {
          alVolverMenu();
        } else {
          ejecutarReinicio(true, mapaSeleccionado);
        }
      });

      acciones.append(botonReanudarPausa, botonReiniciarPausa, botonMenuPausa);
      if (alVolverMenuRanuras) {
        const botonRanurasPausa = document.createElement('button');
        botonRanurasPausa.type = 'button';
        botonRanurasPausa.id = 'boton-ranuras-pausa';
        botonRanurasPausa.className = 'ra-boton-secundario';
        botonRanurasPausa.textContent = 'Menú Ranuras (3)';
        botonRanurasPausa.addEventListener('click', () => {
          ocultarPausa(false);
          alVolverMenuRanuras();
        });
        acciones.appendChild(botonRanurasPausa);
      }
      contenido.append(titulo, texto, acciones);
      elPanelPausa.appendChild(contenido);
      elPanelPausa.addEventListener('cancel', evento => {
        evento.preventDefault();
        ocultarPausa(false);
      });
      document.body.appendChild(elPanelPausa);
    } else {
      elPanelPausa = document.getElementById('panel-pausa-ruta');
      botonReanudarPausa = document.getElementById('boton-reanudar-pausa');
    }

    if (!document.getElementById('barra-hub-flotante')) {
      elBarraHubFlotante = document.createElement('div');
      elBarraHubFlotante.id = 'barra-hub-flotante';
      elBarraHubFlotante.className = 'ra-barra-hub-flotante';
      elBarraHubFlotante.hidden = true;
      const textoHub = document.createElement('span');
      textoHub.textContent = 'Hub 3D · Tu Casa Andina';
      const btnVolverHub = document.createElement('button');
      btnVolverHub.type = 'button';
      btnVolverHub.className = 'boton-primario';
      btnVolverHub.textContent = 'Abrir Menú';
      btnVolverHub.addEventListener('click', () => {
        alternarVistaHub3D(false);
      });
      elBarraHubFlotante.append(textoHub, btnVolverHub);
      document.body.appendChild(elBarraHubFlotante);
    } else {
      elBarraHubFlotante = document.getElementById('barra-hub-flotante');
    }

    if (!document.getElementById('overlay-cinematica-ruta')) {
      elOverlayCinematica = document.createElement('div');
      elOverlayCinematica.id = 'overlay-cinematica-ruta';
      elOverlayCinematica.className = 'ra-overlay-cinematica';
      elOverlayCinematica.hidden = true;

      const cineSup = document.createElement('div');
      cineSup.className = 'ra-cine-superior';
      elCineActo = document.createElement('span');
      elCineActo.textContent = 'HISTORIA · DE CHOZA A MANSIÓN';
      const btnSaltarCine = document.createElement('button');
      btnSaltarCine.type = 'button';
      btnSaltarCine.id = 'boton-saltar-cinematica';
      btnSaltarCine.className = 'ra-boton-secundario';
      btnSaltarCine.textContent = 'Saltar intro [Espacio]';
      btnSaltarCine.addEventListener('click', () => {
        finalizarCinematicaIntro(true);
      });
      cineSup.append(elCineActo, btnSaltarCine);

      const cineInf = document.createElement('div');
      cineInf.className = 'ra-cine-inferior';
      elCineSubtitulo = document.createElement('p');
      elCineSubtitulo.className = 'ra-cine-subtitulo';
      elCineSubtitulo.id = 'subtitulo-cinematica';
      const pista = document.createElement('div');
      pista.className = 'ra-cine-barra-pista';
      elCineBarraRelleno = document.createElement('div');
      elCineBarraRelleno.className = 'ra-cine-barra-relleno';
      pista.appendChild(elCineBarraRelleno);
      cineInf.append(elCineSubtitulo, pista);

      elOverlayCinematica.append(cineSup, cineInf);
      document.body.appendChild(elOverlayCinematica);
    } else {
      elOverlayCinematica = document.getElementById('overlay-cinematica-ruta');
      elCineSubtitulo = document.getElementById('subtitulo-cinematica');
    }

    if (!document.getElementById('alerta-radar-transito')) {
      elAlertaRadar = document.createElement('div');
      elAlertaRadar.id = 'alerta-radar-transito';
      elAlertaRadar.className = 'ra-alerta-radar';
      elAlertaRadar.hidden = true;
      const iconoRadarPolicia = crearSpriteUI('hud', 'radarPolicia', { className: 'ra-sprite-hud' });
      elAlertaRadarTexto = document.createElement('span');
      if (iconoRadarPolicia) {
        elAlertaRadar.append(iconoRadarPolicia, elAlertaRadarTexto);
      } else {
        elAlertaRadar.appendChild(elAlertaRadarTexto);
      }
      document.body.appendChild(elAlertaRadar);
    } else {
      elAlertaRadar = document.getElementById('alerta-radar-transito');
      elAlertaRadarTexto = elAlertaRadar.querySelector('span');
    }

    if (!document.getElementById('flash-sirena-multa')) {
      elFlashSirena = document.createElement('div');
      elFlashSirena.id = 'flash-sirena-multa';
      elFlashSirena.className = 'ra-flash-sirena';
      document.body.appendChild(elFlashSirena);
    } else {
      elFlashSirena = document.getElementById('flash-sirena-multa');
    }

    if (!document.getElementById('boleta-multa-ruta')) {
      elBoletaMulta = document.createElement('div');
      elBoletaMulta.id = 'boleta-multa-ruta';
      elBoletaMulta.className = 'ra-boleta-multa';
      elBoletaMulta.hidden = true;
      const retratoPolicia = crearSpriteUI('personajes', 'policiaTransito', {
        className: 'ra-boleta-policia',
        alt: 'Policía de tránsito',
        ariaHidden: false
      });
      const textosBoleta = document.createElement('div');
      textosBoleta.className = 'ra-boleta-textos';
      elBoletaTitulo = document.createElement('strong');
      elBoletaDetalle = document.createElement('span');
      textosBoleta.append(elBoletaTitulo, elBoletaDetalle);
      if (retratoPolicia) {
        elBoletaMulta.append(retratoPolicia, textosBoleta);
      } else {
        elBoletaMulta.appendChild(textosBoleta);
      }
      document.body.appendChild(elBoletaMulta);
    } else {
      elBoletaMulta = document.getElementById('boleta-multa-ruta');
      elBoletaTitulo = elBoletaMulta.querySelector('strong');
      elBoletaDetalle = elBoletaMulta.querySelector('span');
    }

    if (!document.getElementById('popup-logro-steam')) {
      elPopupLogro = document.createElement('div');
      elPopupLogro.id = 'popup-logro-steam';
      elPopupLogro.className = 'ra-logro-popup';
      elPopupLogro.hidden = true;
      elPopupLogroIcono = crearSpriteUI('logros', 'primer-sueldo', {
        className: 'ra-logro-popup-icono',
        alt: 'Emblema de logro',
        ariaHidden: false
      });
      if (elPopupLogroIcono) {
        elPopupLogroIcono.id = 'popup-logro-icono';
      }
      const textosLogro = document.createElement('div');
      textosLogro.className = 'ra-logro-popup-textos';
      const etq = document.createElement('span');
      etq.className = 'ra-logro-popup-etiqueta';
      etq.textContent = 'LOGRO DESBLOQUEADO';
      elPopupLogroTitulo = document.createElement('strong');
      elPopupLogroDesc = document.createElement('span');
      textosLogro.append(etq, elPopupLogroTitulo, elPopupLogroDesc);
      if (elPopupLogroIcono) {
        elPopupLogro.append(elPopupLogroIcono, textosLogro);
      } else {
        elPopupLogro.appendChild(textosLogro);
      }
      document.body.appendChild(elPopupLogro);
    } else {
      elPopupLogro = document.getElementById('popup-logro-steam');
      elPopupLogroIcono = document.getElementById('popup-logro-icono');
      elPopupLogroTitulo = elPopupLogro.querySelector('strong');
      elPopupLogroDesc = elPopupLogro.querySelector('.ra-logro-popup-textos span:last-child') || elPopupLogro.querySelector('span:last-child');
    }

    if (!document.getElementById('popup-flotante-centro')) {
      elPopupFlotante = document.createElement('div');
      elPopupFlotante.id = 'popup-flotante-centro';
      elPopupFlotante.className = 'ra-popup-flotante-centro';
      elPopupFlotante.hidden = true;
      elPopupFlotanteTitulo = document.createElement('strong');
      elPopupFlotanteSub = document.createElement('span');
      elPopupFlotante.append(elPopupFlotanteTitulo, elPopupFlotanteSub);
      document.body.appendChild(elPopupFlotante);
    } else {
      elPopupFlotante = document.getElementById('popup-flotante-centro');
      elPopupFlotanteTitulo = elPopupFlotante.querySelector('strong');
      elPopupFlotanteSub = elPopupFlotante.querySelector('span');
    }

    if (!document.getElementById('walkie-talkie-rogelio')) {
      elWalkieContenedor = document.createElement('aside');
      elWalkieContenedor.id = 'walkie-talkie-rogelio';
      elWalkieContenedor.className = 'ra-walkie-talkie';
      elWalkieContenedor.setAttribute('aria-label', 'Walkie-Talkie de Don Rogelio');
      elWalkieContenedor.dataset.transmitiendo = 'false';
      elWalkieContenedor.hidden = true;

      const retrato = document.createElement('div');
      retrato.className = 'ra-walkie-retrato';
      elWalkieRetratoImg = crearSpriteUI('retratos', 'normal', {
        className: 'ra-walkie-retrato-img',
        alt: 'Don Rogelio en el Walkie-Talkie',
        ariaHidden: false
      });
      if (elWalkieRetratoImg) {
        elWalkieRetratoImg.id = 'walkie-retrato-img';
        retrato.appendChild(elWalkieRetratoImg);
      } else {
        retrato.appendChild(construirRetratoDonRogelioSVG());
      }

      const cuerpo = document.createElement('div');
      cuerpo.className = 'ra-walkie-cuerpo';
      const cab = document.createElement('div');
      cab.className = 'ra-walkie-cabecera';
      const led = document.createElement('span');
      led.className = 'ra-walkie-led';
      led.setAttribute('aria-hidden', 'true');
      elWalkieCanal = document.createElement('span');
      elWalkieCanal.textContent = 'CH-01 · DON ROGELIO';
      cab.append(led, elWalkieCanal);

      elWalkieTexto = document.createElement('p');
      elWalkieTexto.className = 'ra-walkie-texto';
      elWalkieTexto.id = 'walkie-talkie-texto';
      elWalkieTexto.textContent = 'Cambio y fuera, sobrino.';
      cuerpo.append(cab, elWalkieTexto);

      elWalkieContenedor.append(retrato, cuerpo);
      if (elComunicacionBloque) {
        elComunicacionBloque.insertBefore(elWalkieContenedor, elComunicacionBloque.firstChild);
      } else {
        document.body.appendChild(elWalkieContenedor);
      }
    } else {
      elWalkieContenedor = document.getElementById('walkie-talkie-rogelio');
      elWalkieTexto = document.getElementById('walkie-talkie-texto');
      elWalkieRetratoImg = document.getElementById('walkie-retrato-img');
    }

    if (!document.getElementById('minimapa-radar-circular')) {
      elRadarContenedor = document.createElement('aside');
      elRadarContenedor.id = 'minimapa-radar-circular';
      elRadarContenedor.className = 'ra-radar-circular';
      elRadarContenedor.setAttribute('aria-label', 'Minimapa radar circular');
      elRadarContenedor.hidden = true;

      elRadarCanvas = document.createElement('canvas');
      elRadarCanvas.id = 'canvas-radar-circular';
      elRadarCanvas.width = 160;
      elRadarCanvas.height = 160;
      elRadarCanvas.setAttribute('aria-hidden', 'true');

      const marcoRadar = crearSpriteUI('hud', 'radarMarco', {
        className: 'ra-radar-marco-img',
        alt: ''
      });

      const etqRadar = document.createElement('span');
      etqRadar.className = 'ra-radar-etiqueta';
      etqRadar.textContent = 'RADAR';

      if (marcoRadar) {
        elRadarContenedor.append(elRadarCanvas, marcoRadar, etqRadar);
      } else {
        elRadarContenedor.append(elRadarCanvas, etqRadar);
      }
      document.body.appendChild(elRadarContenedor);
    } else {
      elRadarContenedor = document.getElementById('minimapa-radar-circular');
      elRadarCanvas = document.getElementById('canvas-radar-circular');
    }

    if (!document.getElementById('hud-clasificacion-carrera')) {
      elClasificacionCarrera = document.createElement('aside');
      elClasificacionCarrera.id = 'hud-clasificacion-carrera';
      elClasificacionCarrera.className = 'ra-clasificacion-carrera';
      elClasificacionCarrera.setAttribute('aria-label', 'Clasificación Copa Repartidor');
      elClasificacionCarrera.hidden = true;
      document.body.appendChild(elClasificacionCarrera);
    } else {
      elClasificacionCarrera = document.getElementById('hud-clasificacion-carrera');
    }

    if (!document.getElementById('hud-jugador-2')) {
      elHudJugador2 = document.createElement('aside');
      elHudJugador2.id = 'hud-jugador-2';
      elHudJugador2.className = 'ra-hud-jugador-2';
      elHudJugador2.setAttribute('aria-label', 'Telemetría Jugador 2');
      elHudJugador2.hidden = true;
      document.body.appendChild(elHudJugador2);
    } else {
      elHudJugador2 = document.getElementById('hud-jugador-2');
    }

    if (!document.getElementById('divisor-pantalla-dividida')) {
      elDivisorSplit = document.createElement('div');
      elDivisorSplit.id = 'divisor-pantalla-dividida';
      elDivisorSplit.className = 'ra-divisor-split';
      elDivisorSplit.setAttribute('aria-hidden', 'true');
      elDivisorSplit.hidden = true;
      document.body.appendChild(elDivisorSplit);
    } else {
      elDivisorSplit = document.getElementById('divisor-pantalla-dividida');
    }
  }

  function mostrarPopupFlotante(texto, tipo = 'exito', subtitulo = '') {
    const limpio = typeof texto === 'string' && texto.trim() ? texto.trim() : '';
    if (!limpio) {
      return false;
    }
    ultimoPopupFlotante = { texto: limpio, tipo, subtitulo: String(subtitulo || ''), timestamp: Date.now() };
    anunciarTexto(subtitulo ? `${limpio}. ${subtitulo}` : limpio);
    if (!elPopupFlotante || typeof document === 'undefined') {
      return true;
    }
    if (estaDialogoAbierto(elPanelInicio) || estaDialogoAbierto(elPanelFinal)) {
      return false;
    }
    elPopupFlotante.dataset.tipo = tipo;
    if (elPopupFlotanteTitulo) {
      elPopupFlotanteTitulo.textContent = limpio;
    }
    if (elPopupFlotanteSub) {
      elPopupFlotanteSub.textContent = subtitulo || '';
      elPopupFlotanteSub.hidden = !subtitulo;
    }
    elPopupFlotante.hidden = false;
    if (typeof clearTimeout === 'function' && temporizadorPopupFlotante) {
      clearTimeout(temporizadorPopupFlotante);
    }
    if (typeof setTimeout === 'function') {
      temporizadorPopupFlotante = setTimeout(() => {
        if (elPopupFlotante) {
          elPopupFlotante.hidden = true;
        }
      }, 2400);
    }
    return true;
  }

  function detectarTipoEventoEnTexto(textoEval) {
    if (/huaico|lodo|deslizamiento/.test(textoEval)) return 'huaico';
    if (/sismo|terremoto|temblor/.test(textoEval)) return 'sismo';
    if (/paro comunal|barricada|bloqueando el paso/.test(textoEval)) return 'paro_comunal';
    if (/alpacas cruzando|cruce de alpacas/.test(textoEval)) return 'cruce_alpacas';
    return null;
  }

  function transmitirWalkieTalkie(mensaje, opcionesWalkie = {}) {
    const texto = typeof mensaje === 'string' && mensaje.trim() ? mensaje.trim() : '';
    if (!texto) {
      return false;
    }
    const opts = opcionesWalkie && typeof opcionesWalkie === 'object' ? opcionesWalkie : {};
    const textoEval = `${opts.canal || ''} ${texto}`.toLowerCase();
    const tipoExplicito = typeof opts.eventoTipo === 'string' ? opts.eventoTipo : null;
    const tipoDetectado = tipoExplicito && tipoExplicito !== 'ninguno' ? tipoExplicito : detectarTipoEventoEnTexto(textoEval);
    if (!opts.forzarSincronizacionEvento) {
      if (opts.soloSinEvento && eventoActivoSincronizado.activo) {
        return false;
      }
      if (eventoActivoSincronizado.activo) {
        if (tipoDetectado && tipoDetectado !== eventoActivoSincronizado.tipo) {
          return false;
        }
      } else if (tipoDetectado) {
        return false;
      }
    }
    const canal = typeof opts.canal === 'string' && opts.canal ? opts.canal : 'CH-01 · DON ROGELIO';
    const duracionMs = esNumeroValido(opts.duracionMs) && opts.duracionMs > 400 ? opts.duracionMs : 4200;
    const estadoRetrato =
      opts.retrato && RUTAS_ASSETS_UI.retratos[opts.retrato]
        ? opts.retrato
        : /multa|tránsito|transito|polic|radar|sirena/.test(textoEval)
          ? 'multa'
          : /alerta|peligro|huaico|sismo|paro|hielo|freno|soroche|tren|cuidado|lava|ráfaga|rafaga|clima/.test(textoEval)
            ? 'alerta'
            : 'normal';
    const eventoTipoFinal = opts.forzarSincronizacionEvento
      ? (tipoExplicito || 'ninguno')
      : eventoActivoSincronizado.activo
        ? eventoActivoSincronizado.tipo
        : 'ninguno';
    const eventoIdFinal = opts.forzarSincronizacionEvento
      ? (opts.eventoId ?? null)
      : eventoActivoSincronizado.activo
        ? eventoActivoSincronizado.id
        : null;
    estadoWalkieActual = {
      transmitiendo: true,
      mensaje: texto,
      canal,
      retrato: estadoRetrato,
      eventoId: eventoIdFinal,
      eventoTipo: eventoTipoFinal
    };
    if (opts.silencioso !== true && typeof reproducirRogerBeepWalkie === 'function') {
      reproducirRogerBeepWalkie(Math.min(720, Math.max(280, texto.length * 10)));
    }
    if (opts.sinDucking !== true && typeof aplicarDuckingRadioDonRogelio === 'function') {
      aplicarDuckingRadioDonRogelio(true, duracionMs);
    }
    anunciarTexto(`Don Rogelio por Walkie-Talkie: ${texto}`);
    if (elComunicacionBloque) {
      elComunicacionBloque.hidden = false;
    }
    if (elWalkieContenedor) {
      elWalkieContenedor.hidden = false;
      elWalkieContenedor.dataset.transmitiendo = 'true';
      elWalkieContenedor.dataset.retrato = estadoRetrato;
      elWalkieContenedor.dataset.eventoTipo = eventoTipoFinal;
      if (elWalkieRetratoImg) {
        elWalkieRetratoImg.src = RUTAS_ASSETS_UI.retratos[estadoRetrato];
      }
      if (elWalkieCanal) {
        elWalkieCanal.textContent = canal;
      }
      if (elWalkieTexto) {
        elWalkieTexto.textContent = texto;
      }
    }
    if (typeof clearTimeout === 'function' && temporizadorWalkie) {
      clearTimeout(temporizadorWalkie);
    }
    if (typeof setTimeout === 'function') {
      temporizadorWalkie = setTimeout(() => {
        estadoWalkieActual = { ...estadoWalkieActual, transmitiendo: false };
        if (elWalkieContenedor) {
          elWalkieContenedor.dataset.transmitiendo = 'false';
        }
        if (opts.sinDucking !== true && typeof aplicarDuckingRadioDonRogelio === 'function') {
          aplicarDuckingRadioDonRogelio(false, 0);
        }
      }, duracionMs);
    }
    return true;
  }

  function actualizarRadarCircular(datosRadar = {}) {
    const snap = calcularDatosRadarCircular(datosRadar);
    ultimoEstadoRadarCircular = snap;
    if (!elRadarCanvas || typeof elRadarCanvas.getContext !== 'function') {
      return snap;
    }
    const ctx = elRadarCanvas.getContext('2d');
    if (!ctx) {
      return snap;
    }
    const w = elRadarCanvas.width;
    const h = elRadarCanvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = Math.min(cx, cy) - 6;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = snap.radarMultaActivo ? 'rgba(127, 29, 29, 0.32)' : 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1;
    for (const frac of [0.35, 0.68, 0.96]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * frac, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (snap.ruta.length > 1) {
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.52)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      snap.ruta.forEach((pt, idx) => {
        const px = cx + pt.x * r;
        const py = cy + pt.y * r;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    for (const atajo of snap.atajos) {
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(cx + atajo.x * r, cy + atajo.y * r, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const tr of snap.trafico) {
      ctx.fillStyle = tr.tipo === 'tren' ? '#ef4444' : '#f97316';
      ctx.beginPath();
      ctx.arc(cx + tr.x * r, cy + tr.y * r, tr.tipo === 'tren' ? 4.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of snap.puestos) {
      ctx.fillStyle = p.completado ? '#22c55e' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx + p.x * r, cy + p.y * r, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    for (const rv of snap.rivales) {
      ctx.fillStyle = rv.esRemoto ? '#a855f7' : rv.esJugador2 ? '#38bdf8' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(cx + rv.x * r, cy + rv.y * r, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 5, cy + 5);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx - 5, cy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return snap;
  }

  function actualizarClasificacionCarrera(clasificacion = []) {
    if (!elClasificacionCarrera || typeof document === 'undefined') {
      return;
    }
    if (!Array.isArray(clasificacion) || clasificacion.length === 0) {
      elClasificacionCarrera.hidden = true;
      return;
    }
    elClasificacionCarrera.hidden = false;
    const nodos = [];
    const tit = document.createElement('div');
    tit.className = 'ra-clasificacion-titulo';
    tit.textContent = 'COPA REPARTIDOR';
    nodos.push(tit);
    for (const item of clasificacion) {
      const fila = document.createElement('div');
      fila.className = 'ra-clasificacion-fila';
      fila.dataset.jugador = String(Boolean(item.esJugador));
      const izq = document.createElement('span');
      izq.textContent = `#${item.posicion} ${item.nombre}`;
      const der = document.createElement('span');
      der.textContent = `${item.puntaje} pts`;
      fila.append(izq, der);
      nodos.push(fila);
    }
    elClasificacionCarrera.replaceChildren(...nodos);
  }

  function actualizarHudJugador2(estadoJ2 = null) {
    if (!elHudJugador2 || !elDivisorSplit || typeof document === 'undefined') {
      return;
    }
    if (!estadoJ2) {
      elHudJugador2.hidden = true;
      elDivisorSplit.hidden = true;
      return;
    }
    elHudJugador2.hidden = false;
    elDivisorSplit.hidden = false;
    elHudJugador2.textContent = `J2 · ${estadoJ2.velocidadKmh || 0} km/h · Cajas: ${estadoJ2.cajas ?? 5} · Entregas: ${estadoJ2.entregas ?? 0}/3 · [Flechas · Enter · K · CtrlDer]`;
  }

  function iniciarCinematicaIntro() {
    enCinematica = true;
    explorandoHub3D = false;
    liberarPointerLock();
    cerrarDialogoModal(elPanelInicio);
    cerrarDialogoModal(elPanelFinal);
    cerrarDialogoModal(elPanelPausa);
    if (elBarraHubFlotante) {
      elBarraHubFlotante.hidden = true;
    }
    if (elOverlayCinematica) {
      elOverlayCinematica.hidden = false;
    }
    if (elCineBarraRelleno) {
      elCineBarraRelleno.style.width = '0%';
    }
    actualizarAvisoPuntero();
    return true;
  }

  function actualizarCinematicaIntro(estadoCine = null) {
    if (!enCinematica) {
      return false;
    }
    if (estadoCine && typeof estadoCine === 'object') {
      if (elCineActo && esNumeroValido(estadoCine.acto)) {
        elCineActo.textContent = `HISTORIA · ACTO ${estadoCine.acto} / 4`;
      }
      if (elCineSubtitulo && typeof estadoCine.subtitulo === 'string') {
        elCineSubtitulo.textContent = estadoCine.subtitulo;
      }
      if (elCineBarraRelleno && esNumeroValido(estadoCine.progreso)) {
        elCineBarraRelleno.style.width = `${Math.round(limitar(estadoCine.progreso, 0, 1) * 100)}%`;
      }
      if (estadoCine.terminada) {
        finalizarCinematicaIntro(false);
        return false;
      }
    }
    return true;
  }

  function finalizarCinematicaIntro(saltada = false) {
    if (!enCinematica) {
      return false;
    }
    enCinematica = false;
    if (elOverlayCinematica) {
      elOverlayCinematica.hidden = true;
    }
    if (typeof marcarCinematicaVista === 'function') {
      marcarCinematicaVista(true, storageExplicito);
    }
    if (alSaltarCinematica) {
      alSaltarCinematica(Boolean(saltada));
    }
    mostrarMenuInicio();
    return true;
  }

  function mostrarBoletaMulta(multa) {
    if (!multa) {
      return false;
    }
    if (elFlashSirena) {
      elFlashSirena.dataset.activo = 'false';
      queueMicrotask(() => {
        if (elFlashSirena) {
          elFlashSirena.dataset.activo = 'true';
        }
      });
    }
    if (elWalkieRetratoImg) {
      elWalkieRetratoImg.src = RUTAS_ASSETS_UI.retratos.multa;
    }
    if (elWalkieContenedor) {
      elWalkieContenedor.dataset.retrato = 'multa';
    }
    if (elBoletaMulta && elBoletaTitulo && elBoletaDetalle) {
      elBoletaTitulo.textContent = `-S/ ${multa.monto} · ${multa.titulo || 'MULTA DE TRÁNSITO'}`;
      elBoletaDetalle.textContent = `Saldo restante: S/ ${multa.dineroRestante ?? 0}`;
      elBoletaMulta.hidden = false;
      if (typeof clearTimeout === 'function' && temporizadorBoleta) {
        clearTimeout(temporizadorBoleta);
      }
      if (typeof setTimeout === 'function') {
        temporizadorBoleta = setTimeout(() => {
          if (elBoletaMulta) {
            elBoletaMulta.hidden = true;
          }
          if (elFlashSirena) {
            elFlashSirena.dataset.activo = 'false';
          }
        }, 2800);
      }
    }
    anunciarTexto(`Multa de S/ ${multa.monto}: ${multa.titulo || 'Tránsito'}.`);
    return true;
  }

  function mostrarSiguienteLogroCola() {
    if (logroActivoPopup || colaPopupsLogros.length === 0) {
      return;
    }
    const logro = colaPopupsLogros.shift();
    logroActivoPopup = logro;
    if (elPopupLogro && elPopupLogroTitulo && elPopupLogroDesc) {
      if (elPopupLogroIcono) {
        const rutaLogro = (logro.id && RUTAS_ASSETS_UI.logros[logro.id]) || RUTAS_ASSETS_UI.logros['primer-sueldo'];
        elPopupLogroIcono.src = rutaLogro;
        elPopupLogroIcono.alt = logro.titulo;
      }
      elPopupLogroTitulo.textContent = logro.titulo;
      elPopupLogroDesc.textContent = logro.descripcion;
      elPopupLogro.hidden = false;
    }
    anunciarTexto(`Logro desbloqueado: ${logro.titulo}. ${logro.descripcion}`);
    actualizarPanelCasaYLogros();
    if (elPopupLogro && typeof setTimeout === 'function') {
      temporizadorLogro = setTimeout(() => {
        logroActivoPopup = null;
        if (elPopupLogro) {
          elPopupLogro.hidden = true;
        }
        mostrarSiguienteLogroCola();
      }, 3600);
    } else {
      logroActivoPopup = null;
    }
  }

  function mostrarPopupLogro(logro) {
    if (!logro || !logro.titulo) {
      return false;
    }
    colaPopupsLogros.push(logro);
    mostrarSiguienteLogroCola();
    return true;
  }

  function mostrarPantallaCarga(mapaId = mapaSeleccionado, opcionesCarga = {}) {
    const info = obtenerInfoMapa(mapaId);
    pantallaCargaVisible = true;
    progresoCarga = esNumeroValido(opcionesCarga.progreso) ? limitar(Math.round(opcionesCarga.progreso), 0, 100) : 0;
    etapaCarga = typeof opcionesCarga.etapa === 'string' && opcionesCarga.etapa
      ? opcionesCarga.etapa
      : 'Construyendo texturas procedurales...';
    consejoCargaActual = typeof opcionesCarga.consejo === 'string' && opcionesCarga.consejo
      ? opcionesCarga.consejo
      : obtenerConsejoDonRogelio(info.id);

    if (elOverlayCarga) {
      elOverlayCarga.hidden = false;
    }
    if (elTarjetaCarga) {
      elTarjetaCarga.style.setProperty('--ra-carga-acento', info.acento || '#f59e0b');
      elTarjetaCarga.style.setProperty('--ra-carga-gradiente', info.gradiente || 'linear-gradient(135deg, #2d8be8 0%, #f59e0b 100%)');
    }
    if (elIconoCarga && typeof document !== 'undefined') {
      const iconoMapaImg = crearSpriteUI('mapas', `${info.id}_icono`, {
        alt: info.nombre,
        ariaHidden: false
      }) || crearSpriteUI('mapas', info.id, {
        alt: info.nombre,
        ariaHidden: false
      });
      elIconoCarga.replaceChildren(iconoMapaImg || construirIconoBiomaSVG(info.id));
    }
    if (elTituloCarga) {
      elTituloCarga.textContent = info.nombre;
    }
    if (elConsejoCarga) {
      elConsejoCarga.textContent = consejoCargaActual;
    }
    actualizarProgresoCarga(progresoCarga, etapaCarga);
    actualizarAvisoPuntero();
    return { mapaId: info.id, progreso: progresoCarga, etapa: etapaCarga, consejo: consejoCargaActual };
  }

  function actualizarProgresoCarga(porcentaje, etapa = null) {
    const valor = porcentaje === null ? null : limitar(Math.round(Number(porcentaje) || 0), 0, 100);
    if (valor !== null) {
      progresoCarga = valor;
    }
    if (typeof etapa === 'string' && etapa.length > 0) {
      etapaCarga = etapa;
    }
    if (elProgresoCarga) {
      if (valor === null) {
        elProgresoCarga.removeAttribute('value');
      } else {
        elProgresoCarga.value = progresoCarga;
      }
    }
    if (elPorcentajeCarga) {
      elPorcentajeCarga.textContent = valor === null ? '...' : `${progresoCarga}%`;
    }
    if (elEtapaCarga && etapaCarga) {
      elEtapaCarga.textContent = etapaCarga;
    }
    if (elEstadoCargaVivo && valor === 100) {
      elEstadoCargaVivo.textContent = `Ruta ${obtenerInfoMapa(mapaSeleccionado).nombre} lista.`;
    }
    return progresoCarga;
  }

  function ocultarPantallaCarga() {
    pantallaCargaVisible = false;
    if (elOverlayCarga) {
      elOverlayCarga.hidden = true;
    }
    actualizarAvisoPuntero();
  }

  async function ejecutarCargaTematica(mapaId = mapaSeleccionado, tareaConstruccion = null) {
    mostrarPantallaCarga(mapaId, { progreso: 8, etapa: 'Inicializando escenario andino...' });
    const esperarFrame = () =>
      typeof requestAnimationFrame === 'function'
        ? new Promise(resolve => requestAnimationFrame(() => resolve()))
        : Promise.resolve();
    await esperarFrame();
    try {
      if (typeof tareaConstruccion === 'function') {
        await tareaConstruccion((pct, etapa) => {
          actualizarProgresoCarga(pct, etapa);
        });
      }
      actualizarProgresoCarga(100, '¡Camioneta lista en la ruta!');
      if (typeof window !== 'undefined' && typeof setTimeout === 'function') {
        await new Promise(resolve => setTimeout(resolve, 180));
      }
    } finally {
      ocultarPantallaCarga();
    }
  }

  function alCambiarPointerLockDom() {
    const activo = estaPointerLockActivo();
    if (alCambiarPointerLock) {
      alCambiarPointerLock(activo);
    }
    if (!activo) {
      if (liberacionProgramaticaPuntero) {
        liberacionProgramaticaPuntero = false;
      } else if (
        partidaIniciada &&
        !pausado &&
        !pantallaCargaVisible &&
        !camaraTrailer.estaActivo() &&
        !estaDialogoAbierto(elPanelInicio) &&
        !estaDialogoAbierto(elPanelFinal)
      ) {
        mostrarPausa();
      }
    }
    actualizarAvisoPuntero();
  }

  function alClicLienzo() {
    if (
      !partidaIniciada ||
      pausado ||
      pantallaCargaVisible ||
      estaDialogoAbierto(elPanelInicio) ||
      estaDialogoAbierto(elPanelFinal)
    ) {
      return;
    }
    solicitarPointerLock();
  }

  function alPresionarTeclaInterfaz(evento) {
    if (!evento) {
      return;
    }
    if (enCinematica && !evento.repeat && (evento.code === 'Space' || evento.key === ' ')) {
      if (typeof evento.preventDefault === 'function') {
        evento.preventDefault();
      }
      finalizarCinematicaIntro(true);
      return;
    }
    if (evento.key === 'F1' && !evento.repeat) {
      if (typeof evento.preventDefault === 'function') {
        evento.preventDefault();
      }
      alternarBarraControles();
      return;
    }
    if (evento.key === 'F9' && !evento.repeat) {
      if (typeof evento.preventDefault === 'function') {
        evento.preventDefault();
      }
      alternarModoTrailer();
      return;
    }
    if (evento.key === 'Escape' && !evento.repeat) {
      if (camaraTrailer.estaActivo()) {
        alternarModoTrailer(false);
        return;
      }
      if (pausado) {
        ocultarPausa(false);
      } else if (partidaIniciada && !estaDialogoAbierto(elPanelInicio) && !estaDialogoAbierto(elPanelFinal) && !pantallaCargaVisible) {
        mostrarPausa();
      }
      return;
    }
    if (camaraTrailer.estaActivo()) {
      camaraTrailer.procesarTecla(evento.key, true);
    }
  }

  function alSoltarTeclaInterfaz(evento) {
    if (evento && camaraTrailer.estaActivo()) {
      camaraTrailer.procesarTecla(evento.key, false);
    }
  }

  function alMoverRatonInterfaz(evento) {
    if (!evento || !camaraTrailer.estaActivo()) {
      return;
    }
    if (estaPointerLockActivo() || evento.buttons === 1) {
      camaraTrailer.procesarMovimientoRaton(evento.movementX, evento.movementY);
    }
  }

  function alRuedaInterfaz(evento) {
    if (!evento || !camaraTrailer.estaActivo()) {
      return;
    }
    camaraTrailer.procesarRueda(evento.deltaY);
  }

  function actualizarIndicadoresAndinos(datos = {}) {
    const veh = datos.vehiculo || ultimoEstadoVehiculo || {};
    const frenosDatos = veh.frenos || {};
    const tempC = esNumeroValido(veh.temperaturaFrenosC)
      ? veh.temperaturaFrenosC
      : esNumeroValido(frenosDatos.temperaturaC)
        ? frenosDatos.temperaturaC
        : 45;
    const fadeFactor = esNumeroValido(veh.fadeFrenos)
      ? veh.fadeFrenos
      : esNumeroValido(frenosDatos.fadeFactor)
        ? frenosDatos.fadeFactor
        : 0;
    const frenosFallados = Boolean(veh.frenosFallados || frenosDatos.failed);
    const engineBrakeStage = esNumeroValido(veh.frenoMotorEtapa)
      ? veh.frenoMotorEtapa
      : esNumeroValido(frenosDatos.engineBrakeStage)
        ? frenosDatos.engineBrakeStage
        : 0;
    const marchaRec = esNumeroValido(veh.marchaRecomendada)
      ? veh.marchaRecomendada
      : esNumeroValido(frenosDatos.marchaRecomendada)
        ? frenosDatos.marchaRecomendada
        : 3;

    const nivelAlertaFrenos = frenosFallados || tempC >= 560
      ? 'falla'
      : tempC >= 420 || fadeFactor >= 0.25
        ? 'critico'
        : tempC >= 240
          ? 'caliente'
          : 'normal';
    const pctTemp = limitar(Math.round(((tempC - 35) / 585) * 100), 4, 100);
    const etiquetaFrenos = nivelAlertaFrenos === 'falla'
      ? 'FALLA'
      : nivelAlertaFrenos === 'critico'
        ? `FADE ${Math.round(fadeFactor * 100)}%`
        : nivelAlertaFrenos === 'caliente'
          ? 'CALIENTE'
          : 'ÓPTIMO';

    if (elFrenosBloque) {
      elFrenosBloque.dataset.alerta = nivelAlertaFrenos;
    }
    if (elFrenosValor) {
      elFrenosValor.textContent = `FRENOS ${Math.round(tempC)}°C`;
    }
    if (elFrenosEstado) {
      elFrenosEstado.textContent = etiquetaFrenos;
    }
    if (elFrenosBarra) {
      elFrenosBarra.style.width = `${pctTemp}%`;
    }
    if (elFrenosSub) {
      const txtMotor = engineBrakeStage > 0 ? `E${engineBrakeStage}/3` : 'OFF';
      elFrenosSub.textContent = `Motor [B]: ${txtMotor} · Rec M${marchaRec}`;
    }

    const sorocheDatos = veh.soroche || {};
    const altitudMsnm = esNumeroValido(veh.altitudMsnm)
      ? veh.altitudMsnm
      : esNumeroValido(sorocheDatos.altitudMsnm)
        ? sorocheDatos.altitudMsnm
        : 3350;
    const bandaAltitud = typeof veh.bandaAltitud === 'string' && veh.bandaAltitud
      ? veh.bandaAltitud
      : typeof sorocheDatos.bandaAltitud === 'string' && sorocheDatos.bandaAltitud
        ? sorocheDatos.bandaAltitud
        : 'Quechua';
    const sorocheActivo = Boolean(veh.sorocheActivo || sorocheDatos.sorocheActivo || altitudMsnm >= 4000);
    const powerMultiplier = esNumeroValido(veh.factorPotenciaAltitud)
      ? veh.factorPotenciaAltitud
      : esNumeroValido(sorocheDatos.powerMultiplier)
        ? sorocheDatos.powerMultiplier
        : 1;
    const misfireActive = Boolean(sorocheDatos.misfireActive);
    const pctPotencia = limitar(Math.round(powerMultiplier * 100), 15, 130);
    const alertaAltitud = misfireActive ? 'falla' : sorocheActivo ? 'soroche' : altitudMsnm >= 3600 ? 'caliente' : 'normal';

    if (elAltitudBloque) {
      elAltitudBloque.dataset.alerta = alertaAltitud;
    }
    if (elAltitudValor) {
      elAltitudValor.textContent = `ALT ${Math.round(altitudMsnm)} msnm`;
    }
    if (elAltitudEstado) {
      elAltitudEstado.textContent = misfireActive ? 'MISFIRE' : sorocheActivo ? 'SOROCHE' : bandaAltitud.toUpperCase();
    }
    if (elAltitudBarra) {
      elAltitudBarra.style.width = `${limitar(pctPotencia, 0, 100)}%`;
    }
    if (elAltitudSub) {
      elAltitudSub.textContent = sorocheActivo
        ? `Potencia ${pctPotencia}% · ¡Altura extrema!`
        : `Potencia ${pctPotencia}% · ${bandaAltitud}`;
    }

    const evState = datos.eventosAndinos || (typeof obtenerEstadoEventosAndinos === 'function' ? obtenerEstadoEventosAndinos() : null);
    const quimica = datos.quimicaCarga || (typeof obtenerResumenMecanicasAndinas === 'function' ? obtenerResumenMecanicasAndinas().quimicaCarga : null);
    let eventoActivo = false;
    let eventoTipo = null;
    let eventoTitulo = 'EVENTOS · RUTA DESPEJADA';
    let eventoDetalle = 'Sin alertas activas en la cordillera.';
    let eventoRestante = 0;

    if (evState && evState.active && evState.activeEvent) {
      const ev = evState.activeEvent;
      eventoActivo = true;
      eventoTipo = ev.type || 'evento';
      eventoRestante = esNumeroValido(ev.remainingSec) ? Math.max(0, ev.remainingSec) : 0;
      const etiqueta = resolverEtiquetaEventoAndino(eventoTipo);
      eventoTitulo = `⚠ ${etiqueta} · ${eventoRestante.toFixed(1)}s`;
      const agarrePct = evState.effects && esNumeroValido(evState.effects.frictionMultiplier)
        ? Math.round(evState.effects.frictionMultiplier * 100)
        : 100;
      eventoDetalle = ev.alertaTexto || (eventoTipo === 'cruce_alpacas'
        ? 'Toca bocina [H] para despejar la vía.'
        : `Agarre ${agarrePct}% · Mantén el control en la ruta.`);
      const claveAnuncio = `${ev.id || eventoTipo}`;
      eventoActivoSincronizado = { activo: true, id: claveAnuncio, tipo: eventoTipo };
      if (claveAnuncio !== ultimoEventoAnunciadoClave || estadoWalkieActual.eventoTipo !== eventoTipo) {
        ultimoEventoAnunciadoClave = claveAnuncio;
        anunciarTexto(`Evento andino activo: ${etiqueta}. ${eventoDetalle}`);
        transmitirWalkieTalkie(`${etiqueta}: ${eventoDetalle}`, {
          canal: `CH-02 · ${etiqueta}`,
          eventoId: claveAnuncio,
          eventoTipo,
          retrato: 'alerta',
          forzarSincronizacionEvento: true,
          duracionMs: Math.max(4500, Math.round(eventoRestante * 1000))
        });
      }
    } else if (quimica && (quimica.chickensInCabin > 0 || quimica.petrifiedCount > 0)) {
      eventoActivo = true;
      eventoTipo = 'quimica_carga';
      eventoTitulo = '⚠ ALERTA DE CARGA QUÍMICA';
      eventoDetalle = quimica.chickensInCabin > 0
        ? `${quimica.chickensInCabin} gallinas en cabina reducen visibilidad.`
        : `${quimica.petrifiedCount} saco(s) de cemento petrificado(s) por lluvia.`;
      eventoActivoSincronizado = { activo: false, id: null, tipo: 'ninguno' };
    } else {
      const habiaEventoActivo = eventoActivoSincronizado.activo;
      eventoActivoSincronizado = { activo: false, id: null, tipo: 'ninguno' };
      ultimoEventoAnunciadoClave = '';
      if (habiaEventoActivo || (estadoWalkieActual.eventoTipo && estadoWalkieActual.eventoTipo !== 'ninguno')) {
        transmitirWalkieTalkie('Ruta despejada en la cordillera, sobrino. Sigue atento al camino.', {
          canal: 'CH-02 · RUTA DESPEJADA',
          eventoId: null,
          eventoTipo: 'ninguno',
          retrato: 'normal',
          forzarSincronizacionEvento: true,
          silencioso: true
        });
      }
    }

    if (elEventoBanner) {
      elEventoBanner.dataset.activo = String(eventoActivo);
      elEventoBanner.dataset.tipo = eventoTipo || 'ninguno';
      elEventoBanner.hidden = !eventoActivo;
    }
    if (elEventoTitulo) {
      elEventoTitulo.textContent = eventoTitulo;
    }
    if (elEventoDetalle) {
      elEventoDetalle.textContent = eventoDetalle;
    }

    const radioState = datos.radioAndina || (typeof obtenerEstadoRadioAndina === 'function' ? obtenerEstadoRadioAndina() : null);
    const cumbre = (radioState && radioState.cumbreAM) || {};
    const para = (radioState && radioState.paranormal) || {};
    const encendida = typeof cumbre.poweredOn === 'boolean' ? cumbre.poweredOn : true;
    const silenciada = Boolean(cumbre.muted);
    const duckingFactor = esNumeroValido(cumbre.duckingFactor) ? cumbre.duckingFactor : 1;
    const duckingActivo = duckingFactor < 0.99;
    const freqKhz = esNumeroValido(cumbre.frequencyKhz) ? Math.round(cumbre.frequencyKhz) : 1180;
    const emisora = typeof cumbre.stationName === 'string' && cumbre.stationName ? cumbre.stationName : 'Radio Cumbre Rock 1180 AM';
    const senal = esNumeroValido(cumbre.signalQuality) ? limitar(cumbre.signalQuality, 0, 1) : 1;
    const paranormalActivo = Boolean(para.active);
    let boletinTexto = 'En sintonía · Música andina real';
    if (paranormalActivo && para.activeEvent) {
      boletinTexto = `⚡ 1313 AM · ${para.activeEvent.label || para.activeEvent.type}`;
    } else if (!encendida) {
      boletinTexto = 'RADIO APAGADA · [T] Dial o ON';
    } else if (silenciada) {
      boletinTexto = 'SILENCIADA · Pulsa [M] para escuchar';
    } else if (cumbre.currentBroadcast && cumbre.currentBroadcast.text) {
      boletinTexto = cumbre.currentBroadcast.text;
    } else if (senal < 0.3) {
      boletinTexto = 'ESTÁTICA DE TÚNEL / ALTURA · Señal débil';
    }

    if (elRadioDeck) {
      elRadioDeck.dataset.encendida = String(encendida);
      elRadioDeck.dataset.silenciada = String(silenciada);
      elRadioDeck.dataset.ducking = String(duckingActivo);
      elRadioDeck.dataset.paranormal = String(paranormalActivo);
    }
    if (elRadioEstacion) {
      const nombreUpper = emisora.toUpperCase();
      elRadioEstacion.textContent = nombreUpper.includes('AM') ? nombreUpper : `${freqKhz} AM · ${nombreUpper}`;
    }
    if (elRadioSenal) {
      const etiquetaVentana = paranormalActivo
        ? 'ANOMALÍA 1313'
        : !encendida
          ? 'APAGADA'
          : silenciada
            ? 'SILENCIO [M]'
            : duckingActivo
              ? 'VOZ 30%'
              : 'AM ACTIVA';
      elRadioSenal.textContent = `Señal ${Math.round(senal * 100)}% · ${etiquetaVentana}`;
    }
    if (elRadioBoletin) {
      elRadioBoletin.textContent = boletinTexto;
    }
    if (botonSilenciarRadio) {
      botonSilenciarRadio.textContent = silenciada ? 'M✕' : 'M';
      botonSilenciarRadio.setAttribute('aria-pressed', String(silenciada));
    }
    if (botonToggleRadio) {
      botonToggleRadio.textContent = encendida ? 'ON' : 'OFF';
      botonToggleRadio.setAttribute('aria-pressed', String(encendida));
    }

    ultimaTelemetriaAndina = {
      frenos: {
        temperaturaC: Number(tempC.toFixed(1)),
        fadeFactor: Number(fadeFactor.toFixed(3)),
        failed: frenosFallados,
        engineBrakeStage,
        marchaRecomendada: marchaRec,
        nivelAlerta: nivelAlertaFrenos
      },
      altitud: {
        altitudMsnm: Math.round(altitudMsnm),
        bandaAltitud,
        sorocheActivo,
        powerMultiplier: Number(powerMultiplier.toFixed(3)),
        misfireActive
      },
      eventoDinamico: {
        activo: eventoActivo,
        tipo: eventoTipo,
        titulo: eventoTitulo,
        restanteSeg: Number(eventoRestante.toFixed(1)),
        alertaTexto: eventoDetalle
      },
      radioAndina: {
        encendida,
        silenciada,
        duckingFactor,
        emisora,
        frecuenciaKhz: freqKhz,
        senal: Number(senal.toFixed(2)),
        boletin: boletinTexto,
        paranormalActivo,
        pistaAudio: cumbre.trackSrc || null,
        reproduciendoPista: Boolean(cumbre.playingTrack)
      }
    };
    return ultimaTelemetriaAndina;
  }

  function montarDOMGameplay(opcionesMontaje = {}) {
    if (domGameplayMontado) {
      return true;
    }
    asegurarEstilosUI();
    montarMenuSteam();
    montarPanelFinal();
    montarExtensionesHud();
    montarOverlayCargaYPausa();
    actualizarEtiquetasAudio();

    for (const dialogo of [elPanelInicio, elPanelFinal]) {
      if (!dialogo || typeof dialogo.addEventListener !== 'function') {
        continue;
      }
      registrarListenerInterfaz(dialogo, 'cancel', evento => {
        evento.preventDefault();
      });
      registrarListenerInterfaz(dialogo, 'close', () => {
        dialogo.returnValue = '';
      });
    }

    if (typeof document !== 'undefined') {
      registrarListenerInterfaz(document, 'pointerlockchange', alCambiarPointerLockDom);
      const hudRaiz = document.querySelector('.hud');
      if (hudRaiz && opcionesMontaje.ocultarHud !== true) {
        hudRaiz.hidden = false;
        hudRaiz.inert = false;
      }
    }
    if (elLienzo && typeof elLienzo.addEventListener === 'function') {
      registrarListenerInterfaz(elLienzo, 'click', alClicLienzo);
    }
    if (typeof window !== 'undefined') {
      registrarListenerInterfaz(window, 'keydown', alPresionarTeclaInterfaz);
      registrarListenerInterfaz(window, 'keyup', alSoltarTeclaInterfaz);
      registrarListenerInterfaz(window, 'mousemove', alMoverRatonInterfaz);
      registrarListenerInterfaz(window, 'wheel', alRuedaInterfaz, { passive: true });
    }
    if (botonReiniciar) {
      registrarListenerInterfaz(botonReiniciar, 'click', () => {
        botonReiniciar.blur();
        ejecutarReinicio(false, mapaSeleccionado);
      });
    }

    domGameplayMontado = true;
    actualizarIndicadoresAndinos({});
    actualizarAvisoPuntero();
    return true;
  }

  function desmontarDOMGameplay() {
    liberarPointerLock();
    if (camaraTrailer.estaActivo()) {
      alternarModoTrailer(false);
    }
    if (typeof clearTimeout === 'function') {
      if (temporizadorBoleta) {
        clearTimeout(temporizadorBoleta);
        temporizadorBoleta = null;
      }
      if (temporizadorLogro) {
        clearTimeout(temporizadorLogro);
        temporizadorLogro = null;
      }
      if (temporizadorPopupFlotante) {
        clearTimeout(temporizadorPopupFlotante);
        temporizadorPopupFlotante = null;
      }
      if (temporizadorWalkie) {
        clearTimeout(temporizadorWalkie);
        temporizadorWalkie = null;
      }
    }
    limpiarListenersInterfaz();
    limpiarNotificaciones();
    cerrarDialogoModal(elPanelInicio);
    cerrarDialogoModal(elPanelFinal);
    cerrarDialogoModal(elPanelPausa);
    ocultarPantallaCarga();
    partidaIniciada = false;
    pausado = false;
    enCinematica = false;
    explorandoHub3D = false;
    marcaTiempoAnterior = null;

    if (typeof aplicarDuckingRadioDonRogelio === 'function') {
      aplicarDuckingRadioDonRogelio(false, 0);
    }
    const nodosBodyRemover = [
      elAvisoPuntero,
      elOverlayCarga,
      elPanelPausa,
      elBarraHubFlotante,
      elOverlayCinematica,
      elAlertaRadar,
      elFlashSirena,
      elBoletaMulta,
      elPopupLogro,
      elPopupFlotante,
      elComunicacionBloque,
      elWalkieContenedor,
      elRadarContenedor,
      elClasificacionCarrera,
      elHudJugador2,
      elDivisorSplit,
      elBadgeSlowMo
    ];
    for (const nodo of nodosBodyRemover) {
      if (nodo && nodo.parentNode) {
        nodo.parentNode.removeChild(nodo);
      }
    }

    const nodosHudRemover = [
      elColumnaCentroHud,
      elRadioDeck,
      botonToggleControles,
      typeof document !== 'undefined' ? document.getElementById('hud-telemetria-andina') : null
    ];
    for (const nodo of nodosHudRemover) {
      if (nodo && nodo.parentNode) {
        nodo.parentNode.removeChild(nodo);
      }
    }
    if (elBarraControlesHud) {
      elBarraControlesHud.hidden = true;
    }

    if (elPanelInicio && typeof elPanelInicio.replaceChildren === 'function') {
      elPanelInicio.replaceChildren();
    }
    if (elPanelFinal && typeof elPanelFinal.replaceChildren === 'function') {
      elPanelFinal.replaceChildren();
    }
    if (typeof document !== 'undefined') {
      const hudRaiz = document.querySelector('.hud');
      if (hudRaiz) {
        hudRaiz.hidden = true;
        hudRaiz.inert = true;
      }
    }

    elAvisoPuntero = null;
    elOverlayCarga = null;
    elTarjetaCarga = null;
    elIconoCarga = null;
    elTituloCarga = null;
    elConsejoCarga = null;
    elProgresoCarga = null;
    elEtapaCarga = null;
    elPorcentajeCarga = null;
    elEstadoCargaVivo = null;
    elPanelPausa = null;
    botonReanudarPausa = null;
    elBarraHubFlotante = null;
    elOverlayCinematica = null;
    elCineActo = null;
    elCineSubtitulo = null;
    elCineBarraRelleno = null;
    elAlertaRadar = null;
    elFlashSirena = null;
    elBoletaMulta = null;
    elBoletaTitulo = null;
    elBoletaDetalle = null;
    elPopupLogro = null;
    elPopupLogroIcono = null;
    elPopupLogroTitulo = null;
    elPopupLogroDesc = null;
    elAlertaRadarTexto = null;
    elCargaHudIcono = null;
    elClimaHudIcono = null;
    elRetratoFinal = null;
    elPopupFlotante = null;
    elPopupFlotanteTitulo = null;
    elPopupFlotanteSub = null;
    elWalkieContenedor = null;
    elWalkieRetratoImg = null;
    elWalkieTexto = null;
    elWalkieCanal = null;
    elRadarContenedor = null;
    elRadarCanvas = null;
    elClasificacionCarrera = null;
    elHudJugador2 = null;
    elDivisorSplit = null;
    elBadgeSlowMo = null;
    elColumnaCentroHud = null;
    elBrujulaEsfera = null;
    elBrujulaFlecha = null;
    elBrujulaObjetivo = null;
    elBrujulaDistancia = null;
    elBrujulaRumbo = null;
    elEventoBanner = null;
    elEventoTitulo = null;
    elEventoDetalle = null;
    elFrenosBloque = null;
    elFrenosValor = null;
    elFrenosEstado = null;
    elFrenosBarra = null;
    elFrenosSub = null;
    elAltitudBloque = null;
    elAltitudValor = null;
    elAltitudEstado = null;
    elAltitudBarra = null;
    elAltitudSub = null;
    elRadioDeck = null;
    elRadioEstacion = null;
    elRadioSenal = null;
    elRadioBoletin = null;
    botonSintonizarRadio = null;
    botonSilenciarRadio = null;
    botonToggleRadio = null;
    elComunicacionBloque = null;
    elBarraControlesHud = null;
    botonToggleControles = null;
    controlesVisibles = false;
    tarjetasMapaNodos.clear();
    domGameplayMontado = false;
    return true;
  }

  function sincronizarEstadoFSM(estadoId) {
    estadoFSMActual = estadoId || null;
    if (estadoId === 'GAMEPLAY') {
      return montarDOMGameplay();
    }
    return desmontarDOMGameplay();
  }

  if (montarInicialmente) {
    montarDOMGameplay();
  }

  function anunciarTexto(mensaje) {
    if (typeof document === 'undefined') {
      return;
    }
    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(mensaje);
      return;
    }
    if (elRegionViva) {
      elRegionViva.textContent = '';
      queueMicrotask(() => {
        elRegionViva.textContent = mensaje;
      });
    }
  }

  function reposicionarToasts() {
    if (!elRegionNotificaciones) {
      return;
    }
    let desplazamiento = 16;
    for (const toast of Array.from(elRegionNotificaciones.children)) {
      toast.style.top = `${desplazamiento}px`;
      desplazamiento += (toast.offsetHeight || 52) + 8;
    }
  }

  function cerrarToast(toast, restaurarFoco) {
    if (!toast.isConnected) {
      return;
    }
    const teniaFoco = toast.contains(document.activeElement);
    if (typeof toast.hidePopover === 'function') {
      try {
        toast.hidePopover();
      } catch {
      }
    }
    const siguiente = toast.nextElementSibling || toast.previousElementSibling;
    toast.remove();
    reposicionarToasts();

    if (restaurarFoco && teniaFoco) {
      if (siguiente) {
        const botonSiguiente = siguiente.querySelector('button');
        if (botonSiguiente) {
          botonSiguiente.focus();
          return;
        }
      }
      if (focoPrevio && focoPrevio.isConnected && typeof focoPrevio.focus === 'function') {
        focoPrevio.focus();
      }
    }
  }

  const registroCooldownNotif = new Map();

  function notificar(mensaje, tipo = 'info') {
    if (!elRegionNotificaciones || typeof document === 'undefined') {
      return;
    }
    if (estaDialogoAbierto(elPanelFinal) || estaDialogoAbierto(elPanelInicio)) {
      return;
    }
    const textoLimpio = String(mensaje || '').trim();
    if (!textoLimpio) {
      return;
    }
    const ahoraMs = obtenerAhoraMs();
    const claveDedup = `${tipo}|${textoLimpio.replace(/\d+(?:\.\d+)?/g, '#')}`;
    const existente = Array.from(elRegionNotificaciones.children).find(
      nodo => nodo.dataset && nodo.dataset.claveDedup === claveDedup
    );
    if (existente) {
      const rep = Number(existente.dataset.repeticiones || 1) + 1;
      existente.dataset.repeticiones = String(rep);
      const spanExist = existente.querySelector('span');
      if (spanExist) {
        spanExist.textContent = `${textoLimpio} (x${rep})`;
      }
      if (typeof existente._reprogramarCierre === 'function') {
        existente._reprogramarCierre();
      }
      registroCooldownNotif.set(claveDedup, ahoraMs);
      return;
    }
    const ultimoMs = registroCooldownNotif.get(claveDedup) || 0;
    if (tipo !== 'peligro' && ahoraMs - ultimoMs < 2800) {
      return;
    }
    registroCooldownNotif.set(claveDedup, ahoraMs);

    while (elRegionNotificaciones.children.length >= 2) {
      cerrarToast(elRegionNotificaciones.children[0], false);
    }

    anunciarTexto(textoLimpio);

    const toastId = `toast-ruta-${++contadorToast}`;
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = 'notificacion-toast';
    toast.dataset.tipo = tipo;
    toast.dataset.claveDedup = claveDedup;
    toast.dataset.repeticiones = '1';
    toast.setAttribute('popover', 'manual');

    const texto = document.createElement('span');
    texto.textContent = textoLimpio;

    toast.append(texto);
    elRegionNotificaciones.appendChild(toast);

    let temporizador = null;

    function programarCierre() {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => {
        cerrarToast(toast, false);
      }, 2200);
    }
    toast._reprogramarCierre = programarCierre;

    if (typeof toast.showPopover === 'function') {
      try {
        toast.showPopover();
      } catch {
        toast.classList.add(':popover-open');
      }
    } else {
      toast.classList.add(':popover-open');
    }

    reposicionarToasts();
    programarCierre();
  }

  function limpiarNotificaciones() {
    if (!elRegionNotificaciones) {
      return;
    }
    for (const toast of Array.from(elRegionNotificaciones.children)) {
      cerrarToast(toast, false);
    }
  }

  function renderizarBarraCajas(cajas) {
    if (!elBarraCajas || cajas === ultimasCajasRenderizadas) {
      return;
    }
    const huboPerdida = ultimasCajasRenderizadas !== null && cajas < cajasPreviasAnimacion;
    ultimasCajasRenderizadas = cajas;
    cajasPreviasAnimacion = cajas;

    const elementos = [];
    for (let i = 0; i < cajasIniciales; i++) {
      const cuadro = document.createElement('span');
      cuadro.className = 'caja-indicador';
      const vacia = i >= cajas;
      cuadro.dataset.vacia = String(vacia);
      cuadro.dataset.estado = vacia ? 'rota' : 'intacta';
      cuadro.setAttribute('aria-label', vacia ? `Caja ${i + 1} perdida` : `Caja ${i + 1} intacta`);
      elementos.push(cuadro);
    }
    elBarraCajas.replaceChildren(...elementos);

    if (huboPerdida) {
      elBarraCajas.dataset.sacudida = 'false';
      queueMicrotask(() => {
        if (elBarraCajas) {
          elBarraCajas.dataset.sacudida = 'true';
        }
      });
    }
  }

  function resolverPuestosActivos(puestosExplicito = null) {
    if (Array.isArray(puestosExplicito) && puestosExplicito.length > 0) {
      return puestosExplicito;
    }
    if (obtenerPuestosPersonalizados) {
      const lista = obtenerPuestosPersonalizados();
      if (Array.isArray(lista) && lista.length > 0) {
        return lista;
      }
    }
    if (moduloEscenario && typeof moduloEscenario.obtenerPuestosEntrega === 'function') {
      const lista = moduloEscenario.obtenerPuestosEntrega();
      if (Array.isArray(lista) && lista.length > 0) {
        return lista;
      }
    }
    return obtenerInfoMapa(mapaSeleccionado).puestos;
  }

  function mostrarPantallaFinal(datosFinal = {}) {
    const estado = datosFinal.estado === 'victoria' ? 'victoria' : 'derrota';
    const cajas = esNumeroValido(datosFinal.cajas) ? datosFinal.cajas : 0;
    const entregas = esNumeroValido(datosFinal.entregas) ? datosFinal.entregas : 0;
    const entregasNecesarias = esNumeroValido(datosFinal.entregasNecesarias)
      ? datosFinal.entregasNecesarias
      : ENTREGAS_NECESARIAS;
    const tiempo = esNumeroValido(datosFinal.tiempo) ? datosFinal.tiempo : tiempoLocalSegundos;
    const mapaId = typeof datosFinal.mapaId === 'string' && datosFinal.mapaId ? datosFinal.mapaId : mapaSeleccionado;
    const estrellas =
      estado === 'victoria'
        ? esNumeroValido(datosFinal.estrellas) && datosFinal.estrellas > 0
          ? limitar(Math.round(datosFinal.estrellas), 1, 3)
          : calcularEstrellas(cajas, tiempo, mapaId)
        : 0;
    const puntuacion =
      esNumeroValido(datosFinal.puntuacion) && datosFinal.puntuacion > 0
        ? Math.round(datosFinal.puntuacion)
        : estado === 'victoria'
          ? Math.max(0, entregas * 300 + cajas * 150 + estrellas * 250 + Math.max(0, Math.round(120 - tiempo) * 5))
          : Math.max(0, entregas * 250);

    ultimasEstrellasMostradas = estrellas;
    ultimaPuntuacionMostrada = puntuacion;
    ultimoNuevoRecord = false;

    if (estado === 'victoria') {
      const guardado = guardarRecordLocalStorage(
        mapaId,
        { estrellas, puntuacion, tiempo, contarVictoria: true },
        storageExplicito
      );
      recordsMapas = guardado.records;
      ultimoNuevoRecord = guardado.esNuevoRecord;
      actualizarTarjetasMenuSteam();
    }

    if (!elPanelFinal) {
      liberarPointerLock();
      return;
    }

    pausado = false;
    cerrarDialogoModal(elPanelPausa);
    liberarPointerLock();
    limpiarNotificaciones();
    cerrarDialogoModal(elPanelInicio);

    if (elFinalContenedor) {
      elFinalContenedor.dataset.resultado = estado;
    }
    if (elRetratoFinal) {
      elRetratoFinal.src =
        estado === 'victoria'
          ? RUTAS_ASSETS_UI.personajes.repartidorVictoria
          : RUTAS_ASSETS_UI.personajes.repartidorNormal;
      elRetratoFinal.alt = estado === 'victoria' ? 'Repartidor celebrando victoria' : 'Repartidor andino';
    }
    if (elInsigniaFinal) {
      elInsigniaFinal.textContent =
        estado === 'victoria'
          ? `RUTA COMPLETADA · ${obtenerInfoMapa(mapaId).nombre.toUpperCase()}`
          : `ENTREGA INTERRUMPIDA · ${obtenerInfoMapa(mapaId).nombre.toUpperCase()}`;
    }
    if (elTituloFinal) {
      elTituloFinal.textContent = estado === 'victoria' ? '¡Victoria en la Cordillera!' : 'Derrota en la Ruta';
    }
    if (elEstrellasFinal) {
      const estrellasRender = crearElementoEstrellas(estrellas, 'ra-estrellas-final');
      estrellasRender.id = 'estrellas-final';
      elEstrellasFinal.replaceWith(estrellasRender);
      elEstrellasFinal = estrellasRender;
    }
    if (elNuevoRecordFinal) {
      elNuevoRecordFinal.hidden = !(estado === 'victoria' && ultimoNuevoRecord);
    }
    if (elMensajeFinal) {
      const textoCajas = cajas === 1 ? '1 caja intacta' : `${cajas} cajas intactas`;
      const faltantes = Math.max(0, entregasNecesarias - entregas);
      const textoFaltantes = faltantes === 1 ? 'faltaba 1 entrega' : `faltaban ${faltantes} entregas`;
      elMensajeFinal.textContent =
        estado === 'victoria'
          ? `Completaste las ${entregasNecesarias} entregas con ${textoCajas}.`
          : `Te quedaste sin cajas y aún ${textoFaltantes}.`;
    }
    if (elStatTiempo) {
      elStatTiempo.textContent = formatearTiempo(tiempo);
    }
    if (elStatCajas) {
      elStatCajas.textContent = `${cajas} / ${cajasIniciales}`;
    }
    if (elStatEntregas) {
      elStatEntregas.textContent = `${entregas} / ${entregasNecesarias}`;
    }
    if (elStatPuntos) {
      elStatPuntos.textContent = `${puntuacion} pts`;
    }
    const ecoFinal = typeof obtenerEconomia === 'function' ? obtenerEconomia() : null;
    if (elStatDineroFinal && ecoFinal) {
      const neto = ecoFinal.gananciasTurno - ecoFinal.multasTurno;
      const signo = neto >= 0 ? '+' : '-';
      elStatDineroFinal.textContent = `${signo}S/ ${Math.abs(neto)} (Saldo S/ ${ecoFinal.dinero})`;
    }
    if (botonAdelantoFinal) {
      botonAdelantoFinal.hidden = !(estado === 'derrota' && ecoFinal && ecoFinal.dinero <= 0);
    }
    if (botonSiguienteMapa) {
      const siguiente = obtenerSiguienteMapa(mapaId);
      botonSiguienteMapa.hidden = estado !== 'victoria';
      botonSiguienteMapa.textContent = `Siguiente: ${siguiente.nombre}`;
    }

    if (elPodioFinal && typeof document !== 'undefined') {
      const modoCarreraEstado =
        Array.isArray(datosFinal.podio) && datosFinal.podio.length > 0
          ? datosFinal.podio
          : typeof obtenerEstadoModoCarrera === 'function' && obtenerEstadoModoCarrera().activo
            ? obtenerEstadoModoCarrera().podio
            : [];
      if (modoCarreraEstado.length > 0) {
        elPodioFinal.hidden = false;
        const tabla = document.createElement('table');
        tabla.className = 'ra-podio-tabla';
        const cap = document.createElement('caption');
        cap.textContent = 'Podio Copa Repartidor Andino (Velocidad + Paquetes - Multas)';
        const thead = document.createElement('thead');
        const trHead = document.createElement('tr');
        for (const col of ['#', 'Repartidor', 'Cajas', 'Multas', 'Total']) {
          const th = document.createElement('th');
          th.scope = 'col';
          th.textContent = col;
          trHead.appendChild(th);
        }
        thead.appendChild(trHead);
        const tbody = document.createElement('tbody');
        for (const fila of modoCarreraEstado) {
          const tr = document.createElement('tr');
          const celdas = [
            `#${fila.posicion}`,
            fila.nombre,
            `${fila.cajas}/5`,
            `-S/${fila.multas || 0}`,
            `${fila.puntaje} pts`
          ];
          for (const txt of celdas) {
            const td = document.createElement('td');
            td.textContent = txt;
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        }
        tabla.append(cap, thead, tbody);
        elPodioFinal.replaceChildren(tabla);
      } else {
        elPodioFinal.hidden = true;
        elPodioFinal.replaceChildren();
      }
    }

    abrirDialogoModal(elPanelFinal);
  }

  function ocultarPantallaFinal() {
    cerrarDialogoModal(elPanelFinal);
  }

  function actualizar(datos = {}) {
    const estadoPartidaGlobal = typeof getEstadoPartida === 'function' ? getEstadoPartida() : null;
    const resumenEntrada = datos.resumen || estadoPartidaGlobal || {};
    const vehiculo = datos.vehiculo || {};
    const turboAhora = Boolean(vehiculo.turboActivo);
    if (turboAhora && !turboActivoPrevio && typeof reproducirSonidoNitro === 'function') {
      reproducirSonidoNitro();
    }
    turboActivoPrevio = turboAhora;
    if (
      (vehiculo.frenando || vehiculo.frenoMano) &&
      (Math.abs(Number(vehiculo.velocidad) || 0) > 8.5 || (Number(vehiculo.temperaturaFrenosC) || 0) >= 200) &&
      typeof reproducirChirridoFrenos === 'function'
    ) {
      reproducirChirridoFrenos(0.72);
    }
    ultimoEstadoVehiculo = vehiculo;
    const puestoActual = datos.puestoActual || null;
    const esPuestoAtendidoFn = datos.esPuestoAtendido || null;

    const estado = resumenEntrada.estado || 'jugando';
    const cajas = esNumeroValido(resumenEntrada.cajas)
      ? resumenEntrada.cajas
      : esNumeroValido(resumenEntrada.cajasDisponibles)
        ? resumenEntrada.cajasDisponibles
        : cajasIniciales;
    const entregas = esNumeroValido(resumenEntrada.entregas)
      ? resumenEntrada.entregas
      : esNumeroValido(resumenEntrada.entregasCompletadas)
        ? resumenEntrada.entregasCompletadas
        : 0;
    const entregasNecesarias = esNumeroValido(resumenEntrada.entregasNecesarias)
      ? resumenEntrada.entregasNecesarias
      : ENTREGAS_NECESARIAS;

    if (typeof resumenEntrada.mapaActual === 'string' && catalogoMapas.some(m => m.id === resumenEntrada.mapaActual)) {
      mapaSeleccionado = resumenEntrada.mapaActual;
    }

    const ahoraMs = obtenerAhoraMs();
    if (
      estado === 'jugando' &&
      !pausado &&
      !pantallaCargaVisible &&
      !estaDialogoAbierto(elPanelInicio) &&
      !estaDialogoAbierto(elPanelFinal)
    ) {
      if (marcaTiempoAnterior !== null) {
        const dt = Math.max(0, Math.min((ahoraMs - marcaTiempoAnterior) / 1000, 0.25));
        tiempoLocalSegundos += dt;
      }
      marcaTiempoAnterior = ahoraMs;
    } else {
      marcaTiempoAnterior = null;
    }

    const tiempoMostrado =
      esNumeroValido(resumenEntrada.tiempoTranscurrido) && resumenEntrada.tiempoTranscurrido > 0
        ? resumenEntrada.tiempoTranscurrido
        : estadoPartidaGlobal && esNumeroValido(estadoPartidaGlobal.tiempoTranscurrido) && estadoPartidaGlobal.tiempoTranscurrido > 0
          ? estadoPartidaGlobal.tiempoTranscurrido
          : tiempoLocalSegundos;

    const puntuacionMostrada =
      esNumeroValido(resumenEntrada.puntuacion)
        ? resumenEntrada.puntuacion
        : estadoPartidaGlobal && esNumeroValido(estadoPartidaGlobal.puntuacion)
          ? estadoPartidaGlobal.puntuacion
          : 0;

    if (elEstado) {
      elEstado.textContent = ETIQUETAS_ESTADO[estado] || estado;
    }
    if (elMapaBadgeHud) {
      elMapaBadgeHud.textContent = obtenerInfoMapa(mapaSeleccionado).nombre;
    }
    if (elCajas) {
      elCajas.textContent = String(cajas);
    }
    if (elEntregas) {
      elEntregas.textContent = `${entregas} / ${entregasNecesarias}`;
    }
    if (elCronometroHud) {
      elCronometroHud.textContent = formatearTiempo(tiempoMostrado);
    }
    if (elPuntajeHud) {
      elPuntajeHud.textContent = String(Math.round(puntuacionMostrada));
    }
    const economiaActiva = datos.economia || (estadoPartidaGlobal ? estadoPartidaGlobal.economia : null);
    if (elDineroHud && economiaActiva) {
      elDineroHud.textContent = `S/ ${economiaActiva.dinero}`;
    }

    const tempPaquete = datos.temporizadorPaquete || (estadoPartidaGlobal ? estadoPartidaGlobal.temporizadorPaquete : null);
    if (elTemporizadorBloque && elTemporizadorEtiqueta && elTemporizadorValor) {
      if (estado === 'jugando' && tempPaquete) {
        elTemporizadorBloque.hidden = false;
        elTemporizadorBloque.dataset.urgente = String(Boolean(tempPaquete.urgente || tempPaquete.expirado));
        elTemporizadorBloque.dataset.expres = String(Boolean(tempPaquete.esExpresDorado && !tempPaquete.expirado));
        elTemporizadorEtiqueta.textContent = tempPaquete.esExpresDorado && !tempPaquete.expirado
          ? `★ Exprés x3 · P${tempPaquete.puestoId}`
          : `Paquete P${tempPaquete.puestoId}`;
        elTemporizadorValor.textContent = tempPaquete.expirado ? 'TARDE' : `${tempPaquete.tiempoRestante.toFixed(1)}s`;
      } else {
        elTemporizadorBloque.hidden = true;
      }
    }

    const radar = datos.radarMulta || (estadoPartidaGlobal ? estadoPartidaGlobal.radarMulta : null);
    if (elCargaHudBloque && elCargaHudEtiqueta && elCargaHudValor) {
      const cargaActiva = estadoPartidaGlobal ? estadoPartidaGlobal.carga : null;
      const escudos = estadoPartidaGlobal && esNumeroValido(estadoPartidaGlobal.escudoParachoquesRestante)
        ? estadoPartidaGlobal.escudoParachoquesRestante
        : 0;
      const tipoCarga = cargaActiva ? cargaActiva.tipoCarga : 'estandar';
      if (elCargaHudIcono) {
        elCargaHudIcono.src = RUTAS_ASSETS_UI.carga[tipoCarga] || RUTAS_ASSETS_UI.hud.cajas;
      }
      if (tipoCarga === 'explosivo' && cargaActiva.tiempoExplosivo !== null) {
        elCargaHudEtiqueta.textContent = `Barril Químico · ${cargaActiva.tiempoExplosivo.toFixed(1)}s`;
        elCargaHudBloque.dataset.peligro = String(cargaActiva.tiempoExplosivo <= 8);
        if (elMedidorCargaRelleno) {
          elMedidorCargaRelleno.style.width = `${limitar((cargaActiva.tiempoExplosivo / 28) * 100, 0, 100)}%`;
        }
      } else if (tipoCarga === 'delicada') {
        elCargaHudEtiqueta.textContent = `VIP Cristal · ${Math.round(cargaActiva.integridadDelicada)}%`;
        elCargaHudBloque.dataset.peligro = String(cargaActiva.integridadDelicada <= 40);
        if (elMedidorCargaRelleno) {
          elMedidorCargaRelleno.style.width = `${limitar(cargaActiva.integridadDelicada, 0, 100)}%`;
        }
      } else if (tipoCarga === 'ultra-pesada') {
        elCargaHudEtiqueta.textContent = 'Carga Ultra-Pesada';
        elCargaHudBloque.dataset.peligro = 'false';
        if (elMedidorCargaRelleno) {
          elMedidorCargaRelleno.style.width = '100%';
        }
      } else {
        elCargaHudEtiqueta.textContent = 'Carga: FRAGILE';
        elCargaHudBloque.dataset.peligro = 'false';
        if (elMedidorCargaRelleno) {
          elMedidorCargaRelleno.style.width = `${limitar((cajas / cajasIniciales) * 100, 0, 100)}%`;
        }
      }
      elCargaHudValor.textContent = escudos > 0 ? `Escudo x${escudos}` : (vehiculo.vehiculoNombre || 'La Chatita');
    }

    const tiempoEscala = estadoPartidaGlobal ? estadoPartidaGlobal.tiempoEscala : null;
    if (elBadgeSlowMo) {
      const slowActivo = Boolean(tiempoEscala && (tiempoEscala.slowMoActivo || tiempoEscala.enHitStop));
      elBadgeSlowMo.hidden = !slowActivo;
      if (slowActivo) {
        elBadgeSlowMo.textContent = tiempoEscala.enHitStop ? 'HIT-STOP' : `SLOW-MO ${tiempoEscala.escalaSlowMo}x`;
      }
    }
    if (elAlertaRadar) {
      if (estado === 'jugando' && radar && radar.activo) {
        elAlertaRadar.hidden = false;
        const msgRadar =
          radar.graciaRestante > 0
            ? `RADAR DE TRÁNSITO · Regresa a la carretera: ${radar.graciaRestante.toFixed(1)}s`
            : 'RADAR DE TRÁNSITO · ¡MULTA ACTIVA FUERA DE CARRETERA!';
        if (elAlertaRadarTexto) {
          elAlertaRadarTexto.textContent = msgRadar;
        } else {
          elAlertaRadar.textContent = msgRadar;
        }
      } else {
        elAlertaRadar.hidden = true;
      }
    }
    if (elClimaHudIcono) {
      const tipoPart = datos.clima && datos.clima.tipoParticulas;
      const claveClima =
        tipoPart === 'lluvia'
          ? 'lluvia'
          : tipoPart === 'nieve'
            ? 'nieve'
            : tipoPart === 'viento' || (datos.clima && Math.abs(datos.clima.vientoLateral || 0) > 1.2)
              ? 'viento'
              : null;
      if (claveClima && RUTAS_ASSETS_UI.hud[claveClima]) {
        elClimaHudIcono.src = RUTAS_ASSETS_UI.hud[claveClima];
        elClimaHudIcono.hidden = false;
      } else {
        elClimaHudIcono.hidden = true;
      }
    }

    if (economiaActiva && economiaActiva.ultimaMulta && economiaActiva.ultimaMulta.id > ultimoIdMultaMostrada) {
      ultimoIdMultaMostrada = economiaActiva.ultimaMulta.id;
      mostrarBoletaMulta(economiaActiva.ultimaMulta);
      mostrarPopupFlotante(`-S/ ${economiaActiva.ultimaMulta.monto} ${economiaActiva.ultimaMulta.titulo}`, 'peligro', `Saldo: S/ ${economiaActiva.dinero}`);
      transmitirWalkieTalkie(`¡Ay sobrino! Te cayó multa de S/ ${economiaActiva.ultimaMulta.monto}. Mantente en el asfalto y usa la bocina [H].`, { canal: 'CH-09 · ALERTA TRÁNSITO' });
    }

    if (economiaActiva && economiaActiva.ultimoCobro && economiaActiva.ultimoCobro.id > ultimoIdCobroMostrado) {
      ultimoIdCobroMostrado = economiaActiva.ultimoCobro.id;
      const cobro = economiaActiva.ultimoCobro;
      const etiquetaExpres = cobro.esExpresDorado ? ' ★ EXPRÉS x3' : '';
      const esPerfecta = cajas >= cajasIniciales && cobro.aTiempo;
      mostrarPopupFlotante(
        `+S/ ${cobro.totalSoles} ${esPerfecta ? '¡ENTREGA PERFECTA!' : '¡ENTREGA COMPLETADA!'}${etiquetaExpres}`,
        cobro.esExpresDorado ? 'dorado' : 'exito',
        `${cobro.nombre} · Base S/ ${cobro.pagoBase} + Propina S/ ${cobro.propinaVelocidad}`
      );
      notificar(
        `+S/ ${cobro.totalSoles}${etiquetaExpres} (${cobro.nombre}: base S/ ${cobro.pagoBase} + propina S/ ${cobro.propinaVelocidad} + carga S/ ${cobro.bonoCargaIntacta})`,
        'exito'
      );
    }

    if (typeof consumirLogrosPendientes === 'function') {
      const nuevosLogros = consumirLogrosPendientes();
      for (const logro of nuevosLogros) {
        mostrarPopupLogro(logro);
      }
    }
    renderizarBarraCajas(cajas);

    const puestosActivos = resolverPuestosActivos(datos.puestos);
    const brujula = calcularBrujulaPuesto(vehiculo, puestosActivos, esPuestoAtendidoFn);

    const jugandoEnRuta =
      estado === 'jugando' &&
      !enCinematica &&
      !estaDialogoAbierto(elPanelInicio) &&
      !estaDialogoAbierto(elPanelFinal);
    if (elRadarContenedor) {
      elRadarContenedor.hidden = !jugandoEnRuta;
    }
    if (elComunicacionBloque) {
      elComunicacionBloque.hidden = !jugandoEnRuta;
    }
    if (elWalkieContenedor) {
      elWalkieContenedor.hidden = !jugandoEnRuta;
    }
    if (jugandoEnRuta) {
      actualizarRadarCircular({
        vehiculo,
        puestos: puestosActivos,
        esPuestoAtendido: esPuestoAtendidoFn,
        rivales: datos.rivales || [],
        trafico: datos.trafico || [],
        atajos: datos.atajos || [],
        radarMulta: radar,
        obtenerCentroCarretera: datos.obtenerCentroCarretera
      });
      const hayEventoDinamicoActivo = Boolean(datos.eventosAndinos && datos.eventosAndinos.active && datos.eventosAndinos.activeEvent);
      if (!hayEventoDinamicoActivo && !eventoActivoSincronizado.activo && datos.clima && datos.clima.alerta && datos.clima.alerta !== ultimaAlertaWalkieClima) {
        ultimaAlertaWalkieClima = datos.clima.alerta;
        transmitirWalkieTalkie(datos.clima.alerta, { canal: 'CH-02 · CLIMA CORDILLERA', eventoTipo: 'ninguno' });
      }
      const modoCar = datos.modoCarrera || (estadoPartidaGlobal ? estadoPartidaGlobal.modoCarrera : null);
      if (modoCar && modoCar.activo) {
        actualizarClasificacionCarrera(modoCar.clasificacion);
      } else {
        actualizarClasificacionCarrera([]);
      }
      actualizarHudJugador2(datos.vehiculoJugador2 || null);
    } else {
      actualizarClasificacionCarrera([]);
      actualizarHudJugador2(null);
    }

    if (elListaPuestos && typeof esPuestoAtendidoFn === 'function') {
      for (const etiqueta of elListaPuestos.querySelectorAll('[data-puesto]')) {
        const id = Number(etiqueta.dataset.puesto);
        etiqueta.dataset.completado = String(esPuestoAtendidoFn(id));
        etiqueta.dataset.objetivo = String(Boolean(brujula.puesto && brujula.puesto.id === id));
      }
    }

    if (elBrujulaEsfera && elBrujulaFlecha && elBrujulaObjetivo && elBrujulaDistancia && elBrujulaRumbo) {
      elBrujulaEsfera.dataset.completado = String(brujula.completado);
      elBrujulaFlecha.style.setProperty('--angulo-brujula', `${brujula.anguloGrados}deg`);
      if (brujula.completado || !brujula.puesto) {
        elBrujulaObjetivo.textContent = 'Ruta completada';
        elBrujulaDistancia.textContent = '3 / 3';
        elBrujulaRumbo.textContent = 'Listo';
      } else {
        elBrujulaObjetivo.textContent = brujula.puesto.nombre || `PUESTO ${brujula.puesto.id}`;
        elBrujulaDistancia.textContent = `${brujula.distancia} m`;
        elBrujulaRumbo.textContent = brujula.rumbo;
      }
    }

    const velocidadKmh = esNumeroValido(vehiculo.velocidadKmh) ? Math.max(0, Math.round(vehiculo.velocidadKmh)) : 0;
    const velocidadMs = esNumeroValido(vehiculo.velocidad) ? Math.abs(vehiculo.velocidad) : velocidadKmh / 3.6;
    const turboPorcentaje = esNumeroValido(vehiculo.turboPorcentaje)
      ? limitar(Math.round(vehiculo.turboPorcentaje), 0, 100)
      : esNumeroValido(vehiculo.turboEnergia)
        ? limitar(Math.round(vehiculo.turboEnergia * 100), 0, 100)
        : 100;
    const turboActivo = Boolean(vehiculo.turboActivo);

    if (elVelocimetro) {
      elVelocimetro.textContent = `${velocidadKmh} km/h`;
    }
    if (elMovimiento) {
      elMovimiento.textContent = turboActivo
        ? 'TURBO'
        : vehiculo.derrapando
          ? 'Derrape'
          : vehiculo.detenido
            ? 'Detenido'
            : 'En marcha';
    }
    if (elDialVelocidad) {
      const progreso = Math.round(limitar(velocidadKmh / 115, 0, 1) * 75);
      elDialVelocidad.style.setProperty('--progreso-velocidad', `${progreso}%`);
      elDialVelocidad.dataset.turbo = String(turboActivo);
    }
    if (elTurboRelleno) {
      elTurboRelleno.style.width = `${turboPorcentaje}%`;
      elTurboRelleno.dataset.activo = String(turboActivo);
    }
    if (elTurboTexto) {
      elTurboTexto.textContent = turboActivo ? `${turboPorcentaje}% ACTIVO` : `${turboPorcentaje}%`;
    }
    if (elCamaraTexto && typeof vehiculo.modoCamara === 'string') {
      elCamaraTexto.textContent = `Cámara: ${ETIQUETAS_CAMARA[vehiculo.modoCamara] || vehiculo.modoCamara}`;
    }

    const telemetriaAndinaActual = actualizarIndicadoresAndinos({
      vehiculo,
      eventosAndinos: datos.eventosAndinos,
      radioAndina: datos.radioAndina,
      quimicaCarga: datos.quimicaCarga
    });

    if (elAvisoPuesto) {
      if (estado === 'jugando' && puestoActual) {
        const yaEntregado = typeof esPuestoAtendidoFn === 'function' && esPuestoAtendidoFn(puestoActual.id);
        const nombrePuesto = puestoActual.nombre || `PUESTO ${puestoActual.id}`;
        const puedeEntregar = Boolean(vehiculo.detenido) || velocidadMs < VELOCIDAD_MAXIMA_ENTREGA;
        elAvisoPuesto.hidden = false;
        if (yaEntregado) {
          elAvisoPuesto.dataset.estado = 'completado';
          elAvisoPuesto.textContent = `${nombrePuesto} ya fue abastecido.`;
        } else if (puedeEntregar) {
          elAvisoPuesto.dataset.estado = 'listo';
          elAvisoPuesto.textContent = `Pulsa [E] para entregar paquete en ${nombrePuesto}`;
        } else {
          elAvisoPuesto.dataset.estado = 'frenar';
          elAvisoPuesto.textContent = `Frena para entregar en ${nombrePuesto}`;
        }
      } else {
        elAvisoPuesto.hidden = true;
      }
    }

    if (elPanelFinal && estado !== estadoAnterior) {
      if (estado === 'victoria' || estado === 'derrota') {
        mostrarPantallaFinal({
          estado,
          cajas,
          entregas,
          entregasNecesarias,
          tiempo: tiempoMostrado,
          puntuacion: puntuacionMostrada,
          estrellas:
            esNumeroValido(resumenEntrada.estrellas) && resumenEntrada.estrellas > 0
              ? resumenEntrada.estrellas
              : estadoPartidaGlobal && esNumeroValido(estadoPartidaGlobal.estrellas)
                ? estadoPartidaGlobal.estrellas
                : 0,
          mapaId: mapaSeleccionado
        });
      } else {
        cerrarDialogoModal(elPanelFinal);
      }
    }

    estadoAnterior = estado;
    return {
      mapaSeleccionado,
      brujula,
      tiempo: Math.round(tiempoMostrado * 100) / 100,
      turboPorcentaje,
      telemetriaAndina: telemetriaAndinaActual,
      estado
    };
  }

  function mostrarMenuInicio() {
    partidaIniciada = false;
    pausado = false;
    explorandoHub3D = false;
    marcaTiempoAnterior = null;
    liberarPointerLock();
    cerrarDialogoModal(elPanelPausa);
    limpiarNotificaciones();
    cerrarDialogoModal(elPanelFinal);
    if (elBarraHubFlotante) {
      elBarraHubFlotante.hidden = true;
    }
    if (elAlertaRadar) {
      elAlertaRadar.hidden = true;
    }
    if (elBadgeSlowMo) {
      elBadgeSlowMo.hidden = true;
    }
    if (elRadarContenedor) {
      elRadarContenedor.hidden = true;
    }
    if (elComunicacionBloque) {
      elComunicacionBloque.hidden = true;
    }
    if (elWalkieContenedor) {
      elWalkieContenedor.hidden = true;
    }
    if (typeof aplicarDuckingRadioDonRogelio === 'function') {
      aplicarDuckingRadioDonRogelio(false, 0);
    }
    if (elPopupFlotante) {
      elPopupFlotante.hidden = true;
    }
    actualizarClasificacionCarrera([]);
    actualizarHudJugador2(null);
    actualizarTarjetasMenuSteam();
    abrirDialogoModal(elPanelInicio);
    actualizarAvisoPuntero();
  }

  function ocultarMenuInicio() {
    partidaIniciada = true;
    pausado = false;
    explorandoHub3D = false;
    marcaTiempoAnterior = obtenerAhoraMs();
    if (elBarraHubFlotante) {
      elBarraHubFlotante.hidden = true;
    }
    cerrarDialogoModal(elPanelInicio);
    cerrarDialogoModal(elPanelPausa);
    actualizarAvisoPuntero();
  }

  function reiniciar() {
    estadoAnterior = 'jugando';
    pausado = false;
    ultimasCajasRenderizadas = null;
    cajasPreviasAnimacion = cajasIniciales;
    tiempoLocalSegundos = 0;
    marcaTiempoAnterior = null;
    ultimoNuevoRecord = false;
    limpiarNotificaciones();
    cerrarDialogoModal(elPanelFinal);
    cerrarDialogoModal(elPanelPausa);
    if (elAvisoPuesto) {
      elAvisoPuesto.hidden = true;
    }
    if (elAlertaRadar) {
      elAlertaRadar.hidden = true;
    }
    if (elBoletaMulta) {
      elBoletaMulta.hidden = true;
    }
    if (elBadgeSlowMo) {
      elBadgeSlowMo.hidden = true;
    }
    if (elPopupFlotante) {
      elPopupFlotante.hidden = true;
    }
    ultimaAlertaWalkieClima = '';
    ultimoEventoAnunciadoClave = '';
    eventoActivoSincronizado = { activo: false, id: null, tipo: 'ninguno' };
    estadoWalkieActual = { ...estadoWalkieActual, eventoId: null, eventoTipo: 'ninguno' };
    if (elWalkieContenedor) {
      elWalkieContenedor.dataset.eventoTipo = 'ninguno';
    }
    if (typeof aplicarDuckingRadioDonRogelio === 'function') {
      aplicarDuckingRadioDonRogelio(false, 0);
    }
    if (elCronometroHud) {
      elCronometroHud.textContent = '00:00.0';
    }
    if (elPuntajeHud) {
      elPuntajeHud.textContent = '0';
    }
    actualizarTarjetasMenuSteam();
    actualizarAvisoPuntero();
  }

  function actualizarRecords() {
    recordsMapas = leerRecordsLocalStorage(storageExplicito);
    actualizarTarjetasMenuSteam();
    return { ...recordsMapas };
  }

  function obtenerEstadoUI() {
    return {
      mapaSeleccionado,
      menuAbierto: estaDialogoAbierto(elPanelInicio),
      panelFinalAbierto: estaDialogoAbierto(elPanelFinal),
      pausado,
      pointerLockActivo: estaPointerLockActivo(),
      modoTrailerActivo: camaraTrailer.estaActivo(),
      pantallaCargaVisible,
      progresoCarga,
      etapaCarga,
      enCinematica,
      explorandoHub3D,
      pestanaMenuActiva,
      tiempoLocalSegundos: Math.round(tiempoLocalSegundos * 100) / 100,
      ultimasEstrellasMostradas,
      ultimaPuntuacionMostrada,
      ultimoNuevoRecord,
      walkieTalkie: { ...estadoWalkieActual },
      radarCircular: ultimoEstadoRadarCircular,
      ultimoPopupFlotante: ultimoPopupFlotante ? { ...ultimoPopupFlotante } : null,
      musicaAdaptativa: typeof obtenerEstadoMusicaAdaptativa === 'function' ? obtenerEstadoMusicaAdaptativa() : null,
      domGameplayMontado,
      controlesVisibles,
      listenersActivos: listenersInterfaz.length,
      estadoFSM: estadoFSMActual,
      telemetriaAndina: {
        frenos: { ...ultimaTelemetriaAndina.frenos },
        altitud: { ...ultimaTelemetriaAndina.altitud },
        eventoDinamico: { ...ultimaTelemetriaAndina.eventoDinamico },
        radioAndina: { ...ultimaTelemetriaAndina.radioAndina }
      },
      records: { ...recordsMapas }
    };
  }

  function destruir() {
    desmontarDOMGameplay();
  }

  return {
    MAPAS_RUTA,
    actualizar,
    notificar,
    reiniciar,
    montarDOMGameplay,
    desmontarDOMGameplay,
    sincronizarEstadoFSM,
    obtenerTelemetriaAndinaUI: () => ({
      frenos: { ...ultimaTelemetriaAndina.frenos },
      altitud: { ...ultimaTelemetriaAndina.altitud },
      eventoDinamico: { ...ultimaTelemetriaAndina.eventoDinamico },
      radioAndina: { ...ultimaTelemetriaAndina.radioAndina }
    }),
    sintonizarSiguienteRadioUI,
    alternarRadioUI,
    alternarSilencioRadioUI,
    alternarBarraControles,
    estaBarraControlesVisible: () => controlesVisibles,
    mostrarMenuInicio,
    ocultarMenuInicio,
    mostrarPantallaFinal,
    ocultarPantallaFinal,
    mostrarPausa,
    ocultarPausa,
    estaPausado: () => pausado,
    solicitarPointerLock,
    liberarPointerLock,
    estaPointerLockActivo,
    alternarModoTrailer,
    estaModoTrailerActivo: () => camaraTrailer.estaActivo(),
    actualizarCamaraTrailer,
    mostrarPantallaCarga,
    actualizarProgresoCarga,
    ocultarPantallaCarga,
    ejecutarCargaTematica,
    estaCargando: () => pantallaCargaVisible,
    iniciarCinematicaIntro,
    actualizarCinematicaIntro,
    finalizarCinematicaIntro,
    estaEnCinematica: () => enCinematica,
    seleccionarPestanaMenu,
    alternarVistaHub3D,
    comprarMejoraCasa,
    actualizarPanelCasaYLogros,
    actualizarPanelGaraje,
    actualizarPanelCarrera,
    mostrarBoletaMulta,
    mostrarPopupLogro,
    mostrarPopupFlotante,
    transmitirWalkieTalkie,
    reproducirSFXInterfaz: (clave, volumen = 0.75) => {
      if (catalogoInterfaz && typeof catalogoInterfaz.reproducirSFX === 'function' && catalogoInterfaz.reproducirSFX(clave, volumen)) {
        return true;
      }
      if (clave === 'nitroBoost' && typeof reproducirSonidoNitro === 'function') {
        return reproducirSonidoNitro();
      }
      if (clave === 'frenosChirrido' && typeof reproducirChirridoFrenos === 'function') {
        return reproducirChirridoFrenos(volumen, true);
      }
      if (clave === 'trenSilbato' && typeof reproducirSilbatoTren === 'function') {
        return reproducirSilbatoTren();
      }
      if (clave === 'rogerBeep' && typeof reproducirRogerBeepWalkie === 'function') {
        return reproducirRogerBeepWalkie(360);
      }
      if (clave === 'trailerWhoosh' && typeof reproducirWhooshTrailer === 'function') {
        return reproducirWhooshTrailer();
      }
      return false;
    },
    obtenerEstadoWalkieTalkie: () => ({ ...estadoWalkieActual }),
    actualizarRadarCircular,
    obtenerEstadoRadarCircular: () => ultimoEstadoRadarCircular,
    actualizarClasificacionCarrera,
    actualizarHudJugador2,
    seleccionarMapa,
    obtenerMapaSeleccionado: () => mapaSeleccionado,
    obtenerSiguienteMapa,
    actualizarRecords,
    obtenerRecords: () => ({ ...recordsMapas }),
    obtenerEstadoUI,
    destruir
  };
}
