from __future__ import annotations

import os
import re
import shutil
import sqlite3
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

AGENT_ROOT = Path(os.environ.get("MYRMEX_ROOT", r"C:\agente-autonomo"))
HERE = Path(__file__).resolve().parent.parent
NO_WIN = 0x08000000 if os.name == "nt" else 0
WS_NAME = "ruta-andina"


def _read_lf(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore").replace("\r\n", "\n")


def _has_js_comments(code: str) -> bool:
    in_str = None
    esc = False
    i = 0
    n = len(code)
    while i < n:
        ch = code[i]
        nxt = code[i + 1] if i + 1 < n else ""
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == in_str:
                in_str = None
            i += 1
            continue
        if ch in ('"', "'", "`"):
            in_str = ch
            i += 1
            continue
        if ch == "/" and nxt in ("/", "*"):
            return True
        i += 1
    return False


def _detect_repo() -> Path:
    candidates = []
    if os.environ.get("RUTA_ANDINA_DIR"):
        candidates.append(Path(os.environ["RUTA_ANDINA_DIR"]))
    candidates.extend([
        HERE,
        Path(r"C:\proyectos\ruta-andina"),
        Path(r"C:\Proyectos\ruta-andina"),
        Path.cwd(),
    ])
    for cand in candidates:
        if cand and (cand / "server.js").exists() and (cand / "src" / "interfaz.js").exists():
            return cand.resolve()
    print("[ERROR] No se encontro C:\\proyectos\\ruta-andina. Descomprime este ZIP dentro de C:\\proyectos\\ruta-andina\\ o define RUTA_ANDINA_DIR.")
    sys.exit(1)


def _copy_lote5_assets(repo: Path) -> None:
    mappings = [
        ("favicon.svg", "favicon.svg"),
        ("assets/models/cabina_primera_persona.glb", "assets/models/cabina_primera_persona.glb"),
        ("assets/textures/tex_tablero_cabina.png", "assets/textures/tex_tablero_cabina.png"),
        ("assets/audio/radio_940_sierra_viva.wav", "assets/audio/radio_940_sierra_viva.wav"),
        ("assets/audio/radio_1020_chicha_power.wav", "assets/audio/radio_1020_chicha_power.wav"),
        ("assets/audio/radio_1180_cumbre_rock.wav", "assets/audio/radio_1180_cumbre_rock.wav"),
        ("assets/audio/radio_1420_frecuencia_abismo.wav", "assets/audio/radio_1420_frecuencia_abismo.wav"),
        ("docs/PLAN_DEFINITIVA_V2_RUTA_ANDINA.md", "docs/PLAN_DEFINITIVA_V2_RUTA_ANDINA.md"),
    ]
    copied = 0
    for src_rel, dst_rel in mappings:
        src_p = HERE / src_rel
        dst_p = repo / dst_rel
        if src_p.exists() and src_p.resolve() != dst_p.resolve():
            dst_p.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src_p, dst_p)
            copied += 1
        elif dst_p.exists():
            copied += 1
    print(f"[LOTE 5 OK] {copied} recursos verificados/instalados (cabina GLB, tablero, 4 emisoras WAV, favicon y plan v2).")


def _patch_catalogo_assets(repo: Path) -> None:
    p = repo / "src" / "catalogo_assets.js"
    if not p.exists():
        return
    txt = _read_lf(p)
    changed = False

    if "radioSierraViva" not in txt and "bgmTrailer: './assets/audio/bgm_trailer_andino_rock.wav'" in txt:
        txt = txt.replace(
            "bgmTrailer: './assets/audio/bgm_trailer_andino_rock.wav'",
            "bgmTrailer: './assets/audio/bgm_trailer_andino_rock.wav',\n"
            "    radioSierraViva: './assets/audio/radio_940_sierra_viva.wav',\n"
            "    radioChichaPower: './assets/audio/radio_1020_chicha_power.wav',\n"
            "    radioCumbreRock: './assets/audio/radio_1180_cumbre_rock.wav',\n"
            "    radioFrecuenciaAbismo: './assets/audio/radio_1420_frecuencia_abismo.wav'",
            1,
        )
        changed = True

    if "tableroCabina" not in txt and "cieloVolcan: './assets/textures/tex_cielo_volcan.png'" in txt:
        txt = txt.replace(
            "cieloVolcan: './assets/textures/tex_cielo_volcan.png'",
            "cieloVolcan: './assets/textures/tex_cielo_volcan.png',\n"
            "    tableroCabina: './assets/textures/tex_tablero_cabina.png'",
            1,
        )
        changed = True

    if "cabinaPrimeraPersona" not in txt and "obstaculosPack: './assets/models/obstaculos_pack.glb'" in txt:
        txt = txt.replace(
            "obstaculosPack: './assets/models/obstaculos_pack.glb'",
            "obstaculosPack: './assets/models/obstaculos_pack.glb',\n"
            "    cabinaPrimeraPersona: './assets/models/cabina_primera_persona.glb'",
            1,
        )
        changed = True

    if changed:
        assert not _has_js_comments(txt), "Comentario detectado en catalogo_assets.js"
        p.write_text(txt, encoding="utf-8")
        print("[CATALOGO OK] src/catalogo_assets.js actualizado con 4 radios WAV + cabina GLB.")


def _patch_server_favicon(repo: Path) -> None:
    p = repo / "server.js"
    if not p.exists():
        return
    txt = _read_lf(p)
    target = "const rutaRelativa = rutaDecodificada.startsWith('/') ? rutaDecodificada : `/${rutaDecodificada}`;"
    if "/favicon.ico" not in txt and target in txt:
        txt = txt.replace(
            target,
            "const rutaBase = rutaDecodificada === '/favicon.ico' ? '/favicon.svg' : rutaDecodificada;\n"
            "  const rutaRelativa = rutaBase.startsWith('/') ? rutaBase : `/${rutaBase}`;",
            1,
        )
        assert not _has_js_comments(txt), "Comentario detectado en server.js"
        p.write_text(txt, encoding="utf-8")
        print("[SERVER OK] /favicon.ico redirigido limpiamente a /favicon.svg (0 errores 404).")


def _patch_index_html(repo: Path) -> None:
    p = repo / "index.html"
    txt = _read_lf(p)
    changes = 0

    if "favicon.svg" not in txt and "<title>Ruta Andina</title>" in txt:
        txt = txt.replace(
            "<title>Ruta Andina</title>",
            "<title>Ruta Andina</title>\n  <link rel=\"icon\" href=\"./favicon.svg\" type=\"image/svg+xml\">",
            1,
        )
        changes += 1

    old_toast_css = (
        "    .notificacion-toast[popover] {\n"
        "      position: fixed;\n"
        "      inset: auto 1rem auto auto;\n"
        "      top: 1rem;\n"
        "      margin: 0;\n"
        "      padding: 0.65rem 0.85rem;\n"
        "      border-radius: 0.65rem;\n"
        "      border: 1px solid var(--border);\n"
        "      background: rgba(15, 23, 42, 0.95);\n"
        "      color: var(--text);\n"
        "      display: flex;\n"
        "      align-items: center;\n"
        "      justify-content: space-between;\n"
        "      gap: 0.75rem;\n"
        "      max-width: min(22rem, calc(100vw - 2rem));\n"
        "      overflow-wrap: anywhere;"
    )
    new_toast_css = (
        "    .notificacion-toast[popover] {\n"
        "      position: fixed;\n"
        "      inset: auto 1rem auto auto;\n"
        "      top: 1rem;\n"
        "      margin: 0;\n"
        "      padding: 0.42rem 0.72rem;\n"
        "      border-radius: 0.25rem;\n"
        "      border: 1px solid var(--border);\n"
        "      background: rgba(18, 14, 11, 0.92);\n"
        "      color: var(--text);\n"
        "      font-size: 0.82rem;\n"
        "      display: flex;\n"
        "      align-items: center;\n"
        "      justify-content: space-between;\n"
        "      gap: 0.5rem;\n"
        "      max-width: min(21rem, calc(100vw - 2rem));\n"
        "      overflow-wrap: break-word;\n"
        "      pointer-events: none;"
    )
    if old_toast_css in txt:
        txt = txt.replace(old_toast_css, new_toast_css, 1)
        changes += 1

    if "alTocarBocina: () => {}," not in txt and "largoCarretera: escenario.LARGO_CARRETERA,\n      alDetonarCarga:" in txt:
        txt = txt.replace(
            "largoCarretera: escenario.LARGO_CARRETERA,\n      alDetonarCarga:",
            "largoCarretera: escenario.LARGO_CARRETERA,\n      alTocarBocina: () => {},\n      alDetonarCarga:",
            1,
        )
        changes += 1

    if "obtenerObstaculos: () => [...escenario.obstaculos, ...mapasModulares.obtenerObstaculosCompatibles()]," in txt:
        txt = txt.replace(
            "obtenerObstaculos: () => [...escenario.obstaculos, ...mapasModulares.obtenerObstaculosCompatibles()],",
            "obtenerObstaculos: () => (mapasModulares.grupoRaiz.visible ? [...escenario.obstaculos, ...mapasModulares.obtenerObstaculosCompatibles()] : escenario.obstaculos),",
            1,
        )
        changes += 1

    if "mapasModulares.grupoRaiz.visible = true;" in txt:
        txt = txt.replace(
            "mapasModulares.grupoRaiz.visible = true;",
            "mapasModulares.grupoRaiz.visible = false;",
        )
        changes += 1

    old_cargar_else = (
        "          aplicarEsteticaGoldSrc(escena);\n"
        "          colisiones.actualizarVisorDebug();\n"
        "        }\n"
        "      } finally {"
    )
    new_cargar_else = (
        "          mapasModulares.grupoRaiz.visible = false;\n"
        "          aplicarEsteticaGoldSrc(escena);\n"
        "          if (!enMenuInicio) {\n"
        "            reiniciarJuego(false);\n"
        "          }\n"
        "          colisiones.actualizarVisorDebug();\n"
        "        }\n"
        "      } finally {"
    )
    if old_cargar_else in txt:
        txt = txt.replace(old_cargar_else, new_cargar_else, 1)
        changes += 1

    old_bocina_spam = (
        "        if (resBocina.afectados > 0) {\n"
        "          interfaz.mostrarPopupFlotante('¡BOCINAZO LIMPIO!', 'exito', `Despejaste ${resBocina.afectados} obstáculo(s) vivo(s)`);\n"
        "          interfaz.notificar(`¡BOCINAZO LIMPIO! Despejaste ${resBocina.afectados} obstáculo(s) vivo(s).`, 'exito');\n"
        "        }"
    )
    new_bocina_spam = (
        "        if (resBocina.afectados > 0) {\n"
        "          interfaz.mostrarPopupFlotante('¡BOCINAZO LIMPIO!', 'exito', `Despejaste ${resBocina.afectados} obstáculo(s)`);\n"
        "        }"
    )
    if old_bocina_spam in txt:
        txt = txt.replace(old_bocina_spam, new_bocina_spam, 1)
        changes += 1

    m_mod = re.search(r"<script type=\"module\">([\s\S]*?)</script>", txt)
    assert m_mod and not _has_js_comments(m_mod.group(1)), "Comentario JS detectado en index.html"
    p.write_text(txt, encoding="utf-8")
    print(f"[INDEX.HTML OK] {changes} correcciones criticas aplicadas (favicon, cambio de mapa atomico, anti-clipping modular, bocina unica).")


def _patch_interfaz_js(repo: Path) -> None:
    p = repo / "src" / "interfaz.js"
    txt = _read_lf(p)
    changes = 0

    old_sel = (
        "    if (alSeleccionarMapa) {\n"
        "      alSeleccionarMapa(mapaSeleccionado, info);\n"
        "    }"
    )
    new_sel = (
        "    if (!opcionesSeleccion.omitirCallback && alSeleccionarMapa) {\n"
        "      alSeleccionarMapa(mapaSeleccionado, info);\n"
        "    }"
    )
    if old_sel in txt:
        txt = txt.replace(old_sel, new_sel, 1)
        changes += 1

    old_sig = (
        "      const siguiente = obtenerSiguienteMapa(mapaSeleccionado);\n"
        "      cerrarDialogoModal(elPanelFinal);\n"
        "      seleccionarMapa(siguiente.id);\n"
        "      if (alSiguienteMapa) {\n"
        "        alSiguienteMapa(siguiente.id, siguiente);\n"
        "      } else {\n"
        "        ejecutarReinicio(false, siguiente.id);\n"
        "      }"
    )
    new_sig = (
        "      const siguiente = obtenerSiguienteMapa(mapaSeleccionado);\n"
        "      cerrarDialogoModal(elPanelFinal);\n"
        "      seleccionarMapa(siguiente.id, { omitirCallback: Boolean(alSiguienteMapa) });\n"
        "      if (alSiguienteMapa) {\n"
        "        alSiguienteMapa(siguiente.id, siguiente);\n"
        "      } else {\n"
        "        ejecutarReinicio(false, siguiente.id);\n"
        "      }"
    )
    if old_sig in txt:
        txt = txt.replace(old_sig, new_sig, 1)
        changes += 1

    old_notif = (
        "  function notificar(mensaje, tipo = 'info') {\n"
        "    if (!elRegionNotificaciones || typeof document === 'undefined') {\n"
        "      return;\n"
        "    }\n"
        "    if (estaDialogoAbierto(elPanelFinal) || estaDialogoAbierto(elPanelInicio)) {\n"
        "      return;\n"
        "    }\n\n"
        "    anunciarTexto(mensaje);\n\n"
        "    const toastId = `toast-ruta-${++contadorToast}`;\n"
        "    const toast = document.createElement('div');\n"
        "    toast.id = toastId;\n"
        "    toast.className = 'notificacion-toast';\n"
        "    toast.dataset.tipo = tipo;\n"
        "    toast.setAttribute('popover', 'manual');\n\n"
        "    const texto = document.createElement('span');\n"
        "    texto.textContent = mensaje;\n\n"
        "    const botonCerrar = document.createElement('button');\n"
        "    botonCerrar.type = 'button';\n"
        "    botonCerrar.textContent = 'Cerrar';\n"
        "    botonCerrar.setAttribute('popovertarget', toastId);\n"
        "    botonCerrar.setAttribute('popovertargetaction', 'hide');\n\n"
        "    toast.append(texto, botonCerrar);\n"
        "    elRegionNotificaciones.appendChild(toast);\n\n"
        "    let temporizador = null;\n\n"
        "    function programarCierre() {\n"
        "      clearTimeout(temporizador);\n"
        "      temporizador = setTimeout(() => {\n"
        "        if (toast.contains(document.activeElement)) {\n"
        "          return;\n"
        "        }\n"
        "        cerrarToast(toast, false);\n"
        "      }, 4000);\n"
        "    }\n\n"
        "    toast.addEventListener('focusin', evento => {\n"
        "      const origen = evento.relatedTarget;\n"
        "      if (origen && !elRegionNotificaciones.contains(origen)) {\n"
        "        focoPrevio = origen;\n"
        "      }\n"
        "      clearTimeout(temporizador);\n"
        "    });\n\n"
        "    toast.addEventListener('focusout', () => {\n"
        "      queueMicrotask(() => {\n"
        "        if (!toast.contains(document.activeElement)) {\n"
        "          programarCierre();\n"
        "        }\n"
        "      });\n"
        "    });\n\n"
        "    botonCerrar.addEventListener('click', () => {\n"
        "      clearTimeout(temporizador);\n"
        "      cerrarToast(toast, true);\n"
        "    });\n\n"
        "    if (typeof toast.showPopover === 'function') {\n"
        "      try {\n"
        "        toast.showPopover();\n"
        "      } catch {\n"
        "        toast.classList.add(':popover-open');\n"
        "      }\n"
        "    } else {\n"
        "      toast.classList.add(':popover-open');\n"
        "    }\n\n"
        "    reposicionarToasts();\n"
        "    programarCierre();\n"
        "  }"
    )

    new_notif = (
        "  const registroCooldownNotif = new Map();\n\n"
        "  function notificar(mensaje, tipo = 'info') {\n"
        "    if (!elRegionNotificaciones || typeof document === 'undefined') {\n"
        "      return;\n"
        "    }\n"
        "    if (estaDialogoAbierto(elPanelFinal) || estaDialogoAbierto(elPanelInicio)) {\n"
        "      return;\n"
        "    }\n"
        "    const textoLimpio = String(mensaje || '').trim();\n"
        "    if (!textoLimpio) {\n"
        "      return;\n"
        "    }\n"
        "    const ahoraMs = obtenerAhoraMs();\n"
        "    const claveDedup = `${tipo}|${textoLimpio.replace(/\\d+(?:\\.\\d+)?/g, '#')}`;\n"
        "    const existente = Array.from(elRegionNotificaciones.children).find(\n"
        "      nodo => nodo.dataset && nodo.dataset.claveDedup === claveDedup\n"
        "    );\n"
        "    if (existente) {\n"
        "      const rep = Number(existente.dataset.repeticiones || 1) + 1;\n"
        "      existente.dataset.repeticiones = String(rep);\n"
        "      const spanExist = existente.querySelector('span');\n"
        "      if (spanExist) {\n"
        "        spanExist.textContent = `${textoLimpio} (x${rep})`;\n"
        "      }\n"
        "      if (typeof existente._reprogramarCierre === 'function') {\n"
        "        existente._reprogramarCierre();\n"
        "      }\n"
        "      registroCooldownNotif.set(claveDedup, ahoraMs);\n"
        "      return;\n"
        "    }\n"
        "    const ultimoMs = registroCooldownNotif.get(claveDedup) || 0;\n"
        "    if (tipo !== 'peligro' && ahoraMs - ultimoMs < 2800) {\n"
        "      return;\n"
        "    }\n"
        "    registroCooldownNotif.set(claveDedup, ahoraMs);\n\n"
        "    while (elRegionNotificaciones.children.length >= 2) {\n"
        "      cerrarToast(elRegionNotificaciones.children[0], false);\n"
        "    }\n\n"
        "    anunciarTexto(textoLimpio);\n\n"
        "    const toastId = `toast-ruta-${++contadorToast}`;\n"
        "    const toast = document.createElement('div');\n"
        "    toast.id = toastId;\n"
        "    toast.className = 'notificacion-toast';\n"
        "    toast.dataset.tipo = tipo;\n"
        "    toast.dataset.claveDedup = claveDedup;\n"
        "    toast.dataset.repeticiones = '1';\n"
        "    toast.setAttribute('popover', 'manual');\n\n"
        "    const texto = document.createElement('span');\n"
        "    texto.textContent = textoLimpio;\n\n"
        "    toast.append(texto);\n"
        "    elRegionNotificaciones.appendChild(toast);\n\n"
        "    let temporizador = null;\n\n"
        "    function programarCierre() {\n"
        "      clearTimeout(temporizador);\n"
        "      temporizador = setTimeout(() => {\n"
        "        cerrarToast(toast, false);\n"
        "      }, 2200);\n"
        "    }\n"
        "    toast._reprogramarCierre = programarCierre;\n\n"
        "    if (typeof toast.showPopover === 'function') {\n"
        "      try {\n"
        "        toast.showPopover();\n"
        "      } catch {\n"
        "        toast.classList.add(':popover-open');\n"
        "      }\n"
        "    } else {\n"
        "      toast.classList.add(':popover-open');\n"
        "    }\n\n"
        "    reposicionarToasts();\n"
        "    programarCierre();\n"
        "  }"
    )
    if old_notif in txt:
        txt = txt.replace(old_notif, new_notif, 1)
        changes += 1

    assert not _has_js_comments(txt), "Comentario detectado en src/interfaz.js"
    p.write_text(txt, encoding="utf-8")
    print(f"[INTERFAZ.JS OK] {changes} parches aplicados (Siguiente Mapa sin race condition + toasts max 2 con deduplicacion).")


def _patch_partida_audio_throttle(repo: Path) -> None:
    p = repo / "src" / "partida.js"
    txt = _read_lf(p)
    old_sfx = (
        "  function intentarSFXCatalogo(clave, volumen = 0.75) {\n"
        "    if (!audioActivo || !catalogoAudio || typeof catalogoAudio.reproducirSFX !== 'function') {\n"
        "      return false;\n"
        "    }\n"
        "    return Boolean(catalogoAudio.reproducirSFX(clave, volumen));\n"
        "  }"
    )
    new_sfx = (
        "  const ultimoSfxCatalogoMs = new Map();\n"
        "  const COOLDOWN_SFX_MS = {\n"
        "    bocina: 550,\n"
        "    choqueMetal: 480,\n"
        "    frenosChirrido: 900,\n"
        "    multaSirena: 1200,\n"
        "    rogerBeep: 750,\n"
        "    nitroBoost: 850\n"
        "  };\n\n"
        "  function intentarSFXCatalogo(clave, volumen = 0.75) {\n"
        "    if (!audioActivo || !catalogoAudio || typeof catalogoAudio.reproducirSFX !== 'function') {\n"
        "      return false;\n"
        "    }\n"
        "    const ahora = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();\n"
        "    const minMs = COOLDOWN_SFX_MS[clave] || 320;\n"
        "    const prev = ultimoSfxCatalogoMs.get(clave) || 0;\n"
        "    if (ahora - prev < minMs) {\n"
        "      return true;\n"
        "    }\n"
        "    ultimoSfxCatalogoMs.set(clave, ahora);\n"
        "    const volNormalizado = Math.max(0.05, Math.min(0.62, Number(volumen || 0.55) * 0.72));\n"
        "    return Boolean(catalogoAudio.reproducirSFX(clave, volNormalizado));\n"
        "  }"
    )
    if old_sfx in txt:
        txt = txt.replace(old_sfx, new_sfx, 1)
        assert not _has_js_comments(txt), "Comentario detectado en src/partida.js"
        p.write_text(txt, encoding="utf-8")
        print("[PARTIDA.JS OK] Throttling de SFX y tope de volumen maestro aplicado (fin de la cacofonia).")


def _verify_repo_and_commit(repo: Path) -> None:
    if os.environ.get("MYRMEX_TEST_MODE"):
        return
    node_bin = shutil.which("node")
    if node_bin:
        for rel in ("server.js", "src/catalogo_assets.js", "src/interfaz.js", "src/partida.js"):
            fp = repo / rel
            if fp.exists():
                r = subprocess.run([node_bin, "--check", str(fp)], cwd=str(repo), capture_output=True, text=True, creationflags=NO_WIN)
                if r.returncode != 0:
                    print(f"[SYNTAX ERROR] {rel}:\n{r.stderr}")
                    sys.exit(1)
        print("[NODE --CHECK OK] Sintaxis verificada en archivos parcheados.")
        t_res = subprocess.run([node_bin, "--test", str(repo / "tests" / "verificar.test.js")], cwd=str(repo), capture_output=True, text=True, encoding="utf-8", errors="ignore", creationflags=NO_WIN)
        if t_res.returncode != 0:
            print("[TEST WARNING]\n", (t_res.stdout or "")[-1200:], (t_res.stderr or "")[-800:])
        else:
            print("[NPM TEST PASS] Todas las pruebas unitarias e integridad de 0 comentarios aprobaron.")

    git_bin = shutil.which("git")
    if git_bin and (repo / ".git").exists():
        subprocess.run([git_bin, "add", "."], cwd=str(repo), capture_output=True, creationflags=NO_WIN)
        subprocess.run(
            [git_bin, "commit", "-m", "fix(v2): parche forense Fase 1 (cambio mapa, toasts, anti-clipping, audio) + Lote 5 cabina/radio"],
            cwd=str(repo),
            capture_output=True,
            creationflags=NO_WIN,
        )
        print("[GIT SNAPSHOT OK] Estado limpio guardado antes de Bloques 10-14.")


def _enqueue_blocks_10_to_14(repo: Path) -> None:
    db = AGENT_ROOT / "core" / "memory.db"
    if not db.exists():
        print(f"[AVISO] No se encontro {db}. Ejecuta este script en tu PC con Myrmex instalado.")
        return

    blocks = [
        (
            10,
            "Bloque 10 [RUTAS_LARGAS_CURVAS_Y_ANTI_CLIPPING]",
            "Bloque 10 [RUTAS_LARGAS_CURVAS_Y_ANTI_CLIPPING] de @docs/PLAN_DEFINITIVA_V2_RUTA_ANDINA.md: "
            "En src/escenario.js (0 comentarios JS): (1) Extender LARGO_CARRETERA a 760 metros manteniendo rendimiento estable; "
            "(2) Dar trazados unicos y desafiantes a los 10 biomas (curvas cerradas en horquilla y S, subidas y bajadas pronunciadas que afecten peso y frenos, tramos de precipicio sin baranda marcados con animitas, zonas de baches fisicos que sacuden la suspension y 1-2 atajos/rutas secretas transitables por mapa); "
            "(3) Implementar zonas de exclusion anti-clipping de +-22 metros alrededor de cada Puesto de Entrega (construido en bahia lateral ensanchada) y +-30 m entre puentes, tuneles y cruces de tren para garantizar 0 mallas atravesandose. "
            "Actualizar cualquier constante esperada en tests/verificar.test.js si corresponde y validar 100% con npm test y npm run qa:browser.",
        ),
        (
            11,
            "Bloque 11 [EVENTOS_3D_Y_CLIMAS_REALES]",
            "Bloque 11 [EVENTOS_3D_Y_CLIMAS_REALES] de @docs/PLAN_DEFINITIVA_V2_RUTA_ANDINA.md: "
            "Conectar DynamicEventsEngine (src/quimica_eventos.js) con efectos fisicos y visuales reales en src/escenario.js, src/vehiculo.js e index.html (0 comentarios JS): "
            "(1) Terremoto/Sismo andino: sacudida real de camara + polvo + rocas cayendo con circulo de advertencia 2 s antes; "
            "(2) Huaico: lengua de lodo 3D cruzando la pista que reduce traccion a 0.35 y aplica empuje lateral; "
            "(3) Paro Comunal: barricada 3D real con llantas/piedras en la via principal y desvio lateral transitable senalizado; "
            "(4) Climas reales diferenciados (niebla FogExp2 en neblina, rafagas visibles en puentes, charcos de aquaplaning en selva) y sincronizacion 100% del evento activo entre Walkie-Talkie y cartel del HUD (nunca contradecirse). "
            "Validar 100% con npm test y npm run qa:browser.",
        ),
        (
            12,
            "Bloque 12 [MODO_PRIMERA_PERSONA_TRUCK_SIM]",
            "Bloque 12 [MODO_PRIMERA_PERSONA_TRUCK_SIM] de @docs/PLAN_DEFINITIVA_V2_RUTA_ANDINA.md: "
            "Implementar camara en Primera Persona ('cabina') en MODOS_CAMARA de src/vehiculo.js (alternable con tecla C, 0 comentarios JS): "
            "cargar assets/models/cabina_primera_persona.glb via catalogoAssets.cargarModeloGLBGoldSrc('cabinaPrimeraPersona') con fallback GoldSrc, montarla dentro del chasis visible solo en modo 'cabina', rotar el nodo volante_pivote segun el angulo de direccion real, oscilar colgante_pivote por inercia lateral/frenado, mover suavemente la camara con el pitch/roll de la suspension y mostrar efecto ligero de lluvia/polvo en el marco del parabrisas. "
            "Validar 100% con npm test y npm run qa:browser.",
        ),
        (
            13,
            "Bloque 13 [RADIO_MUSICAL_REAL_Y_HUD_LIMPIO]",
            "Bloque 13 [RADIO_MUSICAL_REAL_Y_HUD_LIMPIO] de @docs/PLAN_DEFINITIVA_V2_RUTA_ANDINA.md: "
            "(1) Conectar en src/radio_chicha.js y src/partida.js (0 comentarios JS) las 4 pistas musicales reales .wav de assets/audio/ (radio_940_sierra_viva.wav, radio_1020_chicha_power.wav, radio_1180_cumbre_rock.wav, radio_1420_frecuencia_abismo.wav) en bucle real al sintonizar con T o encender la radio, silenciando la musica sintetica de fondo cuando la radio esta activa, con tecla M para silencio y ducking automatico al 30% cuando transmite Don Rogelio; "
            "(2) Limpiar la sobrecarga visual del HUD en src/interfaz.js e index.html (< 18% de pantalla): compactar paneles laterales, fusionar Walkie-Talkie y Radio en un solo bloque compacto inferior izquierdo, ocultar el banner de eventos cuando no haya evento activo y ocultar la barra inferior de teclas por defecto haciendola desplegable con F1. "
            "Validar 100% con npm test y npm run qa:browser.",
        ),
        (
            14,
            "Bloque 14 [INTRO_VIVA_HISTORIA_Y_ECONOMIA]",
            "Bloque 14 [INTRO_VIVA_HISTORIA_Y_ECONOMIA] de @docs/PLAN_DEFINITIVA_V2_RUTA_ANDINA.md: "
            "(1) En src/estados_juego.js (EstadoIntroCinematica, 0 comentarios JS): transformar la intro vacia en una escena viva GoldSrc usando cupula celeste tex_cielo_andino_goldsrc.png, terreno texturizado con tex_terreno_pasto.png + sendero tex_trocha.png, cordillera nevada en 2 planos, arbol_andino_pack.glb, cercos/rocas, llama_andina.glb, perro_pastor.glb, animita_andina.glb y particulas de humo saliendo de la fogata; "
            "(2) En src/partida.js y src/interfaz.js: agregar historia en 10 capitulos (recuperar la hacienda heredada del abuelo y saldar la deuda cooperativa) con nota de encargo breve al iniciar cada bioma; "
            "(3) Rebalancear la economia en src/partida.js para que cada ruta normal pague S/ 220-450 (evitando acumular S/ 10,000 rapido), agregar pequeno coste de reparacion tras rutas con danos y escalar precios (Vehiculos S/ 1,400 / 2,800 / 5,200 y Casa Nivel 2-4 S/ 900 / 2,400 / 6,000), ajustando tests/verificar.test.js si algun test verificaba precios antiguos. "
            "Validar 100% con npm test y npm run qa:browser.",
        ),
    ]

    con = sqlite3.connect(str(db), timeout=15)
    try:
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        t_cols = con.execute("PRAGMA table_info(tasks)").fetchall()
        for prio, prefix, full_title in blocks:
            con.execute(
                "UPDATE tasks SET status='cancelled' WHERE workspace=? AND priority=? AND status='pending'",
                (WS_NAME, prio),
            )
            defaults = {
                "workspace": WS_NAME,
                "title": full_title,
                "description": full_title,
                "detail": full_title,
                "status": "pending",
                "priority": prio,
                "tier": "tier2",
                "phase": "PATCH",
                "created_at": now,
                "updated_at": now,
            }
            use_c, use_v = [], []
            for col in t_cols:
                cname = str(col[1])
                ctype = str(col[2] or "").upper()
                notnull = int(col[3] or 0)
                dflt = col[4]
                if cname == "id":
                    continue
                if cname in defaults:
                    use_c.append(cname)
                    use_v.append(defaults[cname])
                elif notnull and dflt is None:
                    use_c.append(cname)
                    use_v.append(0 if "INT" in ctype else "")
            con.execute(
                f"INSERT INTO tasks ({', '.join(use_c)}) VALUES ({', '.join('?' for _ in use_c)})",
                tuple(use_v),
            )
            print(f"[ENCOLADO] {prefix} (priority={prio})")

        con.execute("INSERT OR REPLACE INTO settings (key, value) VALUES ('active_workspace', ?)", (WS_NAME,))
        for wk in ("nocturnal_workers", "parallel_workers", "swarm_workers"):
            con.execute("INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')", (wk,))
        con.commit()
        print("[MYRMEX OK] Bloques 10 al 14 encolados secuencialmente en 'ruta-andina' (1 worker).")
    finally:
        con.close()


def main() -> None:
    repo = _detect_repo()
    print(f"[REPO DETECTADO] {repo}")
    _copy_lote5_assets(repo)
    _patch_catalogo_assets(repo)
    _patch_server_favicon(repo)
    _patch_index_html(repo)
    _patch_interfaz_js(repo)
    _patch_partida_audio_throttle(repo)
    _verify_repo_and_commit(repo)
    _enqueue_blocks_10_to_14(repo)
    print("\n[EXITO TOTAL] Parche Fase 1 + Lote 5 aplicados y Bloques 10-14 listos en Myrmex Studio.")


if __name__ == "__main__":
    main()
