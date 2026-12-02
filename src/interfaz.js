import { obtenerResumenPartida, reiniciarPartida, ENTREGAS_NECESARIAS } from './partida.js';

const ESTILOS_ID = 'ra-interfaz-estilos';

const CSS_INTERFAZ = `
.ra-interfaz {
  position: fixed;
  inset: 0;
  z-index: 1000;
  pointer-events: none;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  color: #edf4ef;
}
.ra-hud {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 260px;
  background: rgba(16, 31, 36, 0.9);
  border: 1px solid #47615f;
  border-radius: 12px;
  padding: 14px 16px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(6px);
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ra-hud-cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.ra-hud-titulo {
  margin: 0;
  font-size: 12px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: #91afa9;
  font-weight: 700;
}
.ra-estado-badge {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid #47615f;
  background: #18292e;
  color: #a8c7b9;
}
.ra-estado-badge[data-estado="jugando"] {
  border-color: #4f7b65;
  color: #91df9f;
}
.ra-estado-badge[data-estado="victoria"] {
  border-color: #2ecc71;
  background: rgba(46, 204, 113, 0.16);
  color: #8cf0b4;
}
.ra-estado-badge[data-estado="derrota"] {
  border-color: #e74c3c;
  background: rgba(231, 76, 60, 0.16);
  color: #ffb0a6;
}
.ra-contadores {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.ra-contador {
  background: rgba(10, 20, 24, 0.72);
  border: 1px solid #2e4442;
  border-radius: 8px;
  padding: 10px;
}
.ra-contador-etiqueta {
  display: block;
  font-size: 10px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: #91afa9;
  font-weight: 700;
  margin-bottom: 4px;
}
.ra-contador-valor {
  font-size: 24px;
  font-weight: 800;
  line-height: 1.1;
  color: #f4c57a;
}
.ra-contador-valor small {
  font-size: 13px;
  font-weight: 600;
  color: #91afa9;
  margin-left: 2px;
}
.ra-boton-reiniciar {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #4b6762;
  border-radius: 8px;
  background: rgba(24, 41, 46, 0.9);
  color: #edf4ef;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease;
}
.ra-boton-reiniciar:hover {
  background: #243e44;
}
.ra-boton-reiniciar:active {
  transform: scale(0.98);
}
.ra-boton-reiniciar--primario {
  border: 0;
  background: #e6b66d;
  color: #162825;
  font-size: 14px;
  font-weight: 800;
  padding: 12px 18px;
}
.ra-boton-reiniciar--primario:hover {
  background: #f0c684;
}
.ra-resultado-fondo {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(8, 16, 20, 0.72);
  backdrop-filter: blur(4px);
  pointer-events: auto;
}
.ra-resultado-fondo[hidden] {
  display: none;
}
.ra-resultado-tarjeta {
  width: min(100%, 380px);
  background: #142429;
  border: 2px solid #47615f;
  border-radius: 14px;
  padding: 24px 22px;
  text-align: center;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ra-resultado-tarjeta[data-estado="victoria"] {
  border-color: #2ecc71;
}
.ra-resultado-tarjeta[data-estado="derrota"] {
  border-color: #e74c3c;
}
.ra-resultado-titulo {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
}
.ra-resultado-tarjeta[data-estado="victoria"] .ra-resultado-titulo {
  color: #8cf0b4;
}
.ra-resultado-tarjeta[data-estado="derrota"] .ra-resultado-titulo {
  color: #ffb0a6;
}
.ra-resultado-mensaje {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: #cfe0da;
}
.ra-resultado-resumen {
  margin: 0;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(10, 20, 24, 0.75);
  border: 1px solid #2e4442;
  font-size: 13px;
  color: #f4c57a;
  font-weight: 600;
}
`;

const MENSAJES_ESTADO = {
  jugando: {
    etiqueta: 'En curso',
    titulo: '',
    mensaje: ''
  },
  victoria: {
    etiqueta: 'Victoria',
    titulo: '¡Victoria!',
    mensaje: 'Completaste todas las entregas necesarias en los puestos de la ruta.'
  },
  derrota: {
    etiqueta: 'Derrota',
    titulo: 'Derrota',
    mensaje: 'Te quedaste sin cajas suficientes para completar las entregas pendientes.'
  }
};

function asegurarEstilos(doc) {
  if (!doc.head || doc.getElementById(ESTILOS_ID)) return;
  const estilo = doc.createElement('style');
  estilo.id = ESTILOS_ID;
  estilo.textContent = CSS_INTERFAZ;
  doc.head.appendChild(estilo);
}

function crearElemento(doc, etiqueta, clase, texto = '') {
  const el = doc.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

/**
 * Crea el menú HUD con contadores de partida, mensajes de victoria/derrota y botón de reinicio.
 * @param {object} [opciones]
 * @param {HTMLElement} [opciones.contenedor=document.body] Nodo donde se monta la interfaz.
 * @param {Function} [opciones.alReiniciar] Callback opcional tras restablecer la partida.
 * @param {Function} [opciones.onReiniciar] Alias opcional de alReiniciar.
 */
export function crearInterfaz({
  contenedor = document.body,
  alReiniciar,
  onReiniciar
} = {}) {
  const doc = contenedor.ownerDocument || document;
  const callbackReiniciar = alReiniciar ?? onReiniciar ?? null;

  asegurarEstilos(doc);

  const raiz = crearElemento(doc, 'div', 'ra-interfaz');

  // Panel HUD de contadores y botón de reinicio rápido
  const hud = crearElemento(doc, 'aside', 'ra-hud');
  hud.setAttribute('aria-label', 'Menú de estado de partida');

  const cabecera = crearElemento(doc, 'div', 'ra-hud-cabecera');
  const tituloHud = crearElemento(doc, 'h2', 'ra-hud-titulo', 'Ruta Andina');
  const badgeEstado = crearElemento(doc, 'span', 'ra-estado-badge', 'En curso');
  badgeEstado.dataset.estado = 'jugando';
  cabecera.append(tituloHud, badgeEstado);

  const contadores = crearElemento(doc, 'div', 'ra-contadores');
  contadores.setAttribute('aria-live', 'polite');

  const cajaCard = crearElemento(doc, 'div', 'ra-contador');
  const cajaEtiqueta = crearElemento(doc, 'span', 'ra-contador-etiqueta', 'Cajas');
  const cajaValor = crearElemento(doc, 'div', 'ra-contador-valor', '0');
  cajaCard.append(cajaEtiqueta, cajaValor);

  const entregaCard = crearElemento(doc, 'div', 'ra-contador');
  const entregaEtiqueta = crearElemento(doc, 'span', 'ra-contador-etiqueta', 'Entregas');
  const entregaValor = crearElemento(doc, 'div', 'ra-contador-valor');
  const entregaActual = crearElemento(doc, 'span', '', '0');
  const entregaMeta = crearElemento(doc, 'small', '', ` / ${ENTREGAS_NECESARIAS}`);
  entregaValor.append(entregaActual, entregaMeta);
  entregaCard.append(entregaEtiqueta, entregaValor);

  contadores.append(cajaCard, entregaCard);

  const botonReiniciarHud = crearElemento(doc, 'button', 'ra-boton-reiniciar', 'Reiniciar partida');
  botonReiniciarHud.type = 'button';

  hud.append(cabecera, contadores, botonReiniciarHud);

  // Panel modal para mensajes de victoria o derrota
  const resultadoFondo = crearElemento(doc, 'div', 'ra-resultado-fondo');
  resultadoFondo.hidden = true;
  resultadoFondo.setAttribute('role', 'dialog');
  resultadoFondo.setAttribute('aria-modal', 'true');
  resultadoFondo.setAttribute('aria-labelledby', 'ra-resultado-titulo');

  const resultadoTarjeta = crearElemento(doc, 'div', 'ra-resultado-tarjeta');
  const resultadoTitulo = crearElemento(doc, 'h3', 'ra-resultado-titulo');
  resultadoTitulo.id = 'ra-resultado-titulo';
  const resultadoMensaje = crearElemento(doc, 'p', 'ra-resultado-mensaje');
  const resultadoResumen = crearElemento(doc, 'p', 'ra-resultado-resumen');
  const botonReiniciarModal = crearElemento(
    doc,
    'button',
    'ra-boton-reiniciar ra-boton-reiniciar--primario',
    'Reiniciar partida'
  );
  botonReiniciarModal.type = 'button';

  resultadoTarjeta.append(
    resultadoTitulo,
    resultadoMensaje,
    resultadoResumen,
    botonReiniciarModal
  );
  resultadoFondo.appendChild(resultadoTarjeta);

  raiz.append(hud, resultadoFondo);
  contenedor.appendChild(raiz);

  let estadoAnterior = 'jugando';

  function actualizar(resumen = obtenerResumenPartida()) {
    const { cajas, entregas, entregasNecesarias, estado } = resumen;
    const infoEstado = MENSAJES_ESTADO[estado] ?? MENSAJES_ESTADO.jugando;

    cajaValor.textContent = String(cajas);
    entregaActual.textContent = String(entregas);
    entregaMeta.textContent = ` / ${entregasNecesarias}`;

    badgeEstado.textContent = infoEstado.etiqueta;
    badgeEstado.dataset.estado = estado;

    const terminada = estado === 'victoria' || estado === 'derrota';
    resultadoFondo.hidden = !terminada;

    if (terminada) {
      resultadoTarjeta.dataset.estado = estado;
      resultadoTitulo.textContent = infoEstado.titulo;
      resultadoMensaje.textContent = infoEstado.mensaje;
      resultadoResumen.textContent = `Entregas: ${entregas} / ${entregasNecesarias} · Cajas restantes: ${cajas}`;
      if (estadoAnterior !== estado) {
        botonReiniciarModal.focus({ preventScroll: true });
      }
    } else {
      delete resultadoTarjeta.dataset.estado;
      if (estadoAnterior === 'victoria' || estadoAnterior === 'derrota') {
        botonReiniciarHud.focus({ preventScroll: true });
      }
    }

    estadoAnterior = estado;
    return resumen;
  }

  function reiniciar() {
    reiniciarPartida();
    callbackReiniciar?.();
    return actualizar();
  }

  function manejarClicReinicio(evento) {
    evento.currentTarget?.blur?.();
    reiniciar();
  }

  botonReiniciarHud.addEventListener('click', manejarClicReinicio);
  botonReiniciarModal.addEventListener('click', manejarClicReinicio);

  function destruir() {
    botonReiniciarHud.removeEventListener('click', manejarClicReinicio);
    botonReiniciarModal.removeEventListener('click', manejarClicReinicio);
    raiz.remove();
  }

  actualizar();

  return {
    actualizar,
    reiniciar,
    destruir,
    elementos: {
      raiz,
      hud,
      badgeEstado,
      cajaValor,
      entregaActual,
      entregaMeta,
      botonReiniciarHud,
      resultadoFondo,
      resultadoTarjeta,
      resultadoTitulo,
      resultadoMensaje,
      resultadoResumen,
      botonReiniciarModal
    }
  };
}
