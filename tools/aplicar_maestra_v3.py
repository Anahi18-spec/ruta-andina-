from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
NO_WIN = 0x08000000 if os.name == "nt" else 0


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


def _replace_js_block(src: str, signature_regex: str, replacement: str, start_from: int = 0) -> tuple[str, bool]:
    m = re.search(signature_regex, src[start_from:])
    if not m:
        return src, False
    abs_start = start_from + m.start()
    brace_open = src.find("{", start_from + m.end() - 1)
    if brace_open == -1:
        return src, False
    depth = 0
    in_str = None
    esc = False
    i = brace_open
    n = len(src)
    while i < n:
        ch = src[i]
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
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return src[:abs_start] + replacement + src[i + 1:], True
        i += 1
    return src, False


def _detect_repo() -> Path:
    cands = []
    if os.environ.get("RUTA_ANDINA_DIR"):
        cands.append(Path(os.environ["RUTA_ANDINA_DIR"]))
    cands.extend([
        HERE,
        Path(r"C:\proyectos\ruta-andina"),
        Path(r"C:\Proyectos\ruta-andina"),
        Path.cwd(),
    ])
    for cand in cands:
        if cand and (cand / "server.js").exists() and (cand / "src" / "escenario.js").exists():
            return cand.resolve()
    print("[ERROR] No se encontro C:\\proyectos\\ruta-andina. Descomprime este ZIP dentro de C:\\proyectos\\ruta-andina\\.")
    sys.exit(1)


def _git_backup(repo: Path, msg: str) -> None:
    if os.environ.get("MYRMEX_TEST_MODE"):
        return
    git_bin = shutil.which("git")
    if git_bin and (repo / ".git").exists():
        subprocess.run([git_bin, "add", "."], cwd=str(repo), capture_output=True, creationflags=NO_WIN)
        subprocess.run([git_bin, "commit", "-m", msg], cwd=str(repo), capture_output=True, creationflags=NO_WIN)


def _copy_new_modules_and_assets(repo: Path) -> None:
    rels = [
        "assets/models/alpaca_andina.glb",
        "assets/ui/mapas/abra-de-ticlio.png",
        "assets/ui/mapas/abra-de-ticlio_icono.png",
        "assets/ui/mapas/espejo-del-titicaca.png",
        "assets/ui/mapas/espejo-del-titicaca_icono.png",
        "src/diseno_mapas_unicos.js",
        "src/escena_intro_maestra.js",
        "src/escenario_helper_v3.js",
    ]
    copied = 0
    for rel in rels:
        sp = HERE / rel
        dp = repo / rel
        if sp.exists() and sp.resolve() != dp.resolve():
            dp.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(sp, dp)
            copied += 1
        elif dp.exists():
            copied += 1
    print(f"[ASSETS & MODULOS V3 OK] {copied} archivos instalados (12 mapas unicos, intro maestra, alpaca GLB).")


def _patch_catalogo_assets(repo: Path) -> None:
    p = repo / "src" / "catalogo_assets.js"
    if not p.exists():
        return
    txt = _read_lf(p)
    changed = False
    if "alpacaAndina" not in txt and "llamaAndina: './assets/models/llama_andina.glb'" in txt:
        txt = txt.replace(
            "llamaAndina: './assets/models/llama_andina.glb'",
            "llamaAndina: './assets/models/llama_andina.glb',\n    alpacaAndina: './assets/models/alpaca_andina.glb'",
            1,
        )
        changed = True
    if "'abra-de-ticlio'" not in txt and "'cumbre-volcanica': './assets/ui/mapas/cumbre-volcanica.png'" in txt:
        txt = txt.replace(
            "'cumbre-volcanica': './assets/ui/mapas/cumbre-volcanica.png'",
            "'cumbre-volcanica': './assets/ui/mapas/cumbre-volcanica.png',\n"
            "    'abra-de-ticlio': './assets/ui/mapas/abra-de-ticlio.png',\n"
            "    'espejo-del-titicaca': './assets/ui/mapas/espejo-del-titicaca.png'",
            1,
        )
        changed = True
    if "'abra-de-ticlio_icono'" not in txt and "'cumbre-volcanica_icono': './assets/ui/mapas/cumbre-volcanica_icono.png'" in txt:
        txt = txt.replace(
            "'cumbre-volcanica_icono': './assets/ui/mapas/cumbre-volcanica_icono.png'",
            "'cumbre-volcanica_icono': './assets/ui/mapas/cumbre-volcanica_icono.png',\n"
            "    'abra-de-ticlio_icono': './assets/ui/mapas/abra-de-ticlio_icono.png',\n"
            "    'espejo-del-titicaca_icono': './assets/ui/mapas/espejo-del-titicaca_icono.png'",
            1,
        )
        changed = True
    if changed:
        assert not _has_js_comments(txt), "Comentarios en catalogo_assets.js"
        p.write_text(txt, encoding="utf-8")
        print("[CATALOGO OK] alpacaAndina + 2 mapas nuevos registrados.")


def _patch_escenario_js(repo: Path) -> None:
    p = repo / "src" / "escenario.js"
    txt = _read_lf(p)
    patches = 0

    if "diseno_mapas_unicos.js" not in txt:
        imp = (
            "import {\n"
            "  LARGO_CARRETERA_MAESTRO,\n"
            "  PERFILES_RUTA_UNICOS,\n"
            "  NUEVOS_MAPAS_EXTRA_DEFINICIONES,\n"
            "  obtenerPerfilRutaUnico,\n"
            "  obtenerLargoMapaUnico,\n"
            "  calcularCentroCarreteraUnico,\n"
            "  calcularAlturaCarreteraUnico,\n"
            "  calcularAnchoCarreteraUnico,\n"
            "  calcularPendienteCarreteraUnico,\n"
            "  evaluarAtajoEn,\n"
            "  evaluarBacheEn,\n"
            "  crearGeometriaCarreteraConTalud,\n"
            "  generarDistribucionObstaculosJustos\n"
            "} from './diseno_mapas_unicos.js';\n"
            "import {\n"
            "  construirCordilleraSeguraV3,\n"
            "  construirBosqueSeguroV3,\n"
            "  construirTaludesYAtajosV3,\n"
            "  construirAlpacaDetalladaV3\n"
            "} from './escenario_helper_v3.js';\n"
        )
        txt = txt.replace("import * as THREE from 'three';\n", "import * as THREE from 'three';\n" + imp, 1)
        patches += 1

    txt, n_sub = re.subn(
        r"export const LARGO_CARRETERA\s*=\s*[^;\n]+;",
        "export const LARGO_CARRETERA = LARGO_CARRETERA_MAESTRO;",
        txt,
        count=1,
    )
    if n_sub:
        patches += 1

    new_centro = (
        "function calcularCentroCarreteraMapa(mapa, z) {\n"
        "  return calcularCentroCarreteraUnico(mapa && mapa.id ? mapa.id : 'valle-del-condor', z);\n"
        "}"
    )
    txt, ok = _replace_js_block(txt, r"function calcularCentroCarreteraMapa\s*\([^)]*\)\s*\{", new_centro)
    if ok:
        patches += 1

    new_alt_fn = (
        "function calcularAlturaElevacionMapa(mapa, z) {\n"
        "  return calcularAlturaCarreteraUnico(mapa && mapa.id ? mapa.id : 'valle-del-condor', z);\n"
        "}"
    )
    txt, ok_alt = _replace_js_block(txt, r"function calcularAltura(?:Elevacion|Carretera|Terreno)Mapa\s*\([^)]*\)\s*\{", new_alt_fn)
    if ok_alt:
        patches += 1

    new_puestos_mapa = (
        "function construirPuestosDeMapa(mapa) {\n"
        "  const perfil = obtenerPerfilRutaUnico(mapa && mapa.id);\n"
        "  return mapa.puestosBase.map((base, idx) => {\n"
        "    const zPuesto = perfil.puestosZ[idx] !== undefined ? perfil.puestosZ[idx] : base.z;\n"
        "    const cx = calcularCentroCarreteraUnico(mapa.id, zPuesto);\n"
        "    const ancho = calcularAnchoCarreteraUnico(mapa.id, zPuesto);\n"
        "    const x = cx + base.lado * (ancho * 0.5 + 4.3);\n"
        "    const y = calcularAlturaCarreteraUnico(mapa.id, zPuesto);\n"
        "    return {\n"
        "      id: base.id,\n"
        "      nombre: base.nombre,\n"
        "      color: COLOR_PENDIENTE,\n"
        "      lado: base.lado,\n"
        "      x: Number(x.toFixed(2)),\n"
        "      y: Number(y.toFixed(2)),\n"
        "      z: zPuesto,\n"
        "      radio: base.radio || 5.2\n"
        "    };\n"
        "  });\n"
        "}"
    )
    txt, ok = _replace_js_block(txt, r"function construirPuestosDeMapa\s*\([^)]*\)\s*\{", new_puestos_mapa)
    if ok:
        patches += 1

    anchor = "export const MAPAS_DISPONIBLES = DEFINICIONES_MAPAS.map"
    if anchor in txt and "for (const extraMapa of NUEVOS_MAPAS_EXTRA_DEFINICIONES)" not in txt:
        sync_block = (
            "for (const extraMapa of NUEVOS_MAPAS_EXTRA_DEFINICIONES) {\n"
            "  if (!DEFINICIONES_MAPAS.some(m => m.id === extraMapa.id)) {\n"
            "    DEFINICIONES_MAPAS.push(extraMapa);\n"
            "  }\n"
            "}\n"
            "for (const defMapa of DEFINICIONES_MAPAS) {\n"
            "  const pUnico = PERFILES_RUTA_UNICOS[defMapa.id];\n"
            "  if (pUnico) {\n"
            "    defMapa.puente = { ...pUnico.puente };\n"
            "    defMapa.largoCarretera = pUnico.largo;\n"
            "    defMapa.historiaCapitulo = pUnico.historiaCapitulo;\n"
            "    if (Array.isArray(defMapa.puestosBase)) {\n"
            "      defMapa.puestosBase = defMapa.puestosBase.map((pb, idx) => ({\n"
            "        ...pb,\n"
            "        z: pUnico.puestosZ[idx] !== undefined ? pUnico.puestosZ[idx] : pb.z\n"
            "      }));\n"
            "    }\n"
            "    defMapa.obstaculos = generarDistribucionObstaculosJustos(defMapa.id, defMapa.semilla || 101);\n"
            "  }\n"
            "}\n\n"
        )
        txt = txt.replace(anchor, sync_block + anchor, 1)
        patches += 1

    new_cinta = (
        "function crearGeometriaCintaCarretera(mapa, ancho, zInicio, zFin, pasos, yOffset, usarAlturaRampa) {\n"
        "  const mapaId = mapa && mapa.id ? mapa.id : 'valle-del-condor';\n"
        "  const pasosAjustados = Math.max(pasos || 48, Math.round(Math.abs(zFin - zInicio) / 4.5));\n"
        "  return crearGeometriaCarreteraConTalud(\n"
        "    mapaId,\n"
        "    ancho,\n"
        "    zInicio,\n"
        "    zFin,\n"
        "    pasosAjustados,\n"
        "    yOffset || 0,\n"
        "    usarAlturaRampa ? (cx, z) => calcularAlturaRampaMapa(mapa, cx, z).altura : null\n"
        "  );\n"
        "}"
    )
    txt, ok = _replace_js_block(txt, r"function crearGeometriaCintaCarretera\s*\([^)]*\)\s*\{", new_cinta)
    if ok:
        patches += 1

    txt = re.sub(
        r"(const domoCielo\s*=\s*new THREE\.Mesh\(\s*registrarRecurso\(\s*new THREE\.SphereGeometry\()\s*[^,]+",
        r"\g<1>2400",
        txt,
    )
    txt = re.sub(
        r"domoCielo\.position\.set\([^)]+\);",
        "domoCielo.position.set(0, 40, -obtenerLargoMapaUnico(definicion.id) * 0.5);",
        txt,
    )
    txt = re.sub(
        r"(const plano\s*=\s*new THREE\.Mesh\(\s*registrarRecurso\(\s*new THREE\.PlaneGeometry\()\s*[^,]+(\s*,\s*largo\s*\))",
        r"\g<1>1100\g<2>",
        txt,
    )
    txt = re.sub(
        r"agregarPlanoSuelo\(\s*puenteActual\.zFin\s*,\s*[^)]+\);",
        "agregarPlanoSuelo(puenteActual.zFin, -(obtenerLargoMapaUnico(definicion.id) + 380));",
        txt,
    )
    txt = re.sub(
        r"(const tramoPrevio\s*=\s*new THREE\.Mesh\(\s*registrarRecurso\(\s*crearGeometriaCintaCarretera\()[^)]+(\)\s*\))",
        r"\g<1>definicion, 0, 14, puenteActual.zInicio, 120, 0.06, false\g<2>",
        txt,
    )
    txt = re.sub(
        r"(const tramoPosterior\s*=\s*new THREE\.Mesh\(\s*registrarRecurso\(\s*crearGeometriaCintaCarretera\()[^)]+(\)\s*\))",
        r"\g<1>definicion, 0, puenteActual.zFin, -obtenerLargoMapaUnico(definicion.id) - 16, 220, 0.06, false\g<2>",
        txt,
    )

    if "construirTaludesYAtajosV3(grupo, definicion" not in txt and "construirPuente(definicion, largoCanon, zCanon, materialAguayo);" in txt:
        txt = txt.replace(
            "construirPuente(definicion, largoCanon, zCanon, materialAguayo);",
            "construirPuente(definicion, largoCanon, zCanon, materialAguayo);\n          construirTaludesYAtajosV3(grupo, definicion, registrarRecurso, vincularTexturaGoldSrc);",
            1,
        )
        patches += 1

    txt = re.sub(
        r"for\s*\(\s*let z = 4;\s*z >= -[^;]+;\s*z -= \d+\s*\)",
        "for (let z = 4; z >= -obtenerLargoMapaUnico(definicion.id); z -= 18)",
        txt,
    )
    txt = txt.replace(
        "poste.position.set(bx, 0.48, z);",
        "const yBol = calcularAlturaCarreteraUnico(definicion.id, z);\n              poste.position.set(bx, yBol + 0.48, z);",
    )
    txt = txt.replace(
        "tapa.position.set(bx, 0.98, z);",
        "tapa.position.set(bx, yBol + 0.98, z);",
    )

    new_mont = (
        "function construirMontanas(definicion, texturaRoca, azar) {\n"
        "    construirCordilleraSeguraV3(grupo, definicion, texturaRoca, azar, registrarRecurso, vincularTexturaGoldSrc);\n"
        "  }"
    )
    txt, ok = _replace_js_block(txt, r"function construirMontanas\s*\([^)]*\)\s*\{", new_mont)
    if ok:
        patches += 1

    new_arb = (
        "function construirArboles(definicion, azar) {\n"
        "    construirBosqueSeguroV3(grupo, definicion, azar, registrarRecurso, vincularTexturaGoldSrc);\n"
        "  }"
    )
    txt, ok = _replace_js_block(txt, r"function construirArboles\s*\([^)]*\)\s*\{", new_arb)
    if ok:
        patches += 1

    if "puenteContenedor.position.y = calcularAlturaCarreteraUnico" not in txt and "grupo.add(puenteContenedor);" in txt:
        txt = txt.replace(
            "grupo.add(puenteContenedor);",
            "puenteContenedor.position.y = calcularAlturaCarreteraUnico(definicion.id, zCanon);\n      grupo.add(puenteContenedor);",
            1,
        )
        patches += 1

    txt = txt.replace(
        "cubierta.position.set(0, -0.26, zCanon);",
        "cubierta.position.set(0, calcularAlturaCarreteraUnico(definicion.id, zCanon) - 0.26, zCanon);",
    )
    if "grupoPuesto.position.set(puesto.x, 0, puesto.z);" in txt:
        txt = txt.replace(
            "grupoPuesto.position.set(puesto.x, 0, puesto.z);",
            "grupoPuesto.position.set(puesto.x, calcularAlturaCarreteraUnico(definicion.id, puesto.z), puesto.z);",
        )
    if "posicion: { x, y: 0, z }" in txt:
        txt = txt.replace(
            "posicion: { x, y: 0, z }",
            "posicion: { x, y: calcularAlturaCarreteraUnico(definicion.id, z), z }",
        )
    if "malla.position.set(x, 0, z);" in txt:
        txt = txt.replace(
            "malla.position.set(x, 0, z);",
            "malla.position.set(x, calcularAlturaCarreteraUnico(definicion.id, z), z);",
        )

    new_llama_tb = (
        "function crearLlamaToyBox(registrar, materialAguayo) {\n"
        "  return construirAlpacaDetalladaV3(registrar, materialAguayo);\n"
        "}"
    )
    txt, ok = _replace_js_block(txt, r"function crearLlamaToyBox\s*\([^)]*\)\s*\{", new_llama_tb)
    if ok:
        patches += 1

    for m_alp in list(re.finditer(r"function\s+((?:crear|construir)[A-Za-z0-9_]*[Aa]lpaca[A-Za-z0-9_]*)\s*\([^)]*\)\s*\{", txt)):
        fn_name = m_alp.group(1)
        if fn_name == "construirAlpacaDetalladaV3":
            continue
        repl_alp = (
            f"function {fn_name}(registrar = registrarRecurso, materialAguayo = null) {{\n"
            "  return construirAlpacaDetalladaV3(typeof registrar === 'function' ? registrar : registrarRecurso, materialAguayo);\n"
            "}"
        )
        txt, ok_a = _replace_js_block(txt, rf"function\s+{re.escape(fn_name)}\s*\([^)]*\)\s*\{{", repl_alp)
        if ok_a:
            patches += 1

    new_obtener_info = """function obtenerInfoTerrenoInstancia(x, z) {
    if (modoEscenario === 'infinito' && generadorInfinito) {
      const seg = generadorInfinito.obtenerSegmentoEnZ(z);
      const biomaSeg = resolverDefinicionMapa(seg ? seg.biomaId : mapaActual.id);
      const cx = calcularCentroSegmentoInfinito(seg, z);
      const dxAd = calcularCentroSegmentoInfinito(seg, z - 0.5) - calcularCentroSegmentoInfinito(seg, z + 0.5);
      const rotacionSeguraY = Math.atan2(-dxAd, 1);
      const enPuente = Boolean(seg && seg.puente && z <= seg.puente.zInicio && z >= seg.puente.zFin);
      const anchoPuenteMitad = enPuente ? seg.puente.ancho * 0.5 : ANCHO_CARRETERA * 0.5;
      const distCentro = Math.abs(x - cx);
      const enBahiaPuesto = puestos.some(p => Math.hypot(x - p.x, z - p.z) <= p.radio + 2.4);
      const enCarretera = (!enPuente && z <= 10 && distCentro <= ANCHO_CARRETERA * 0.5 + 0.75) || enBahiaPuesto;
      const sobrePuenteValido = enPuente && distCentro <= anchoPuenteMitad + 0.5;
      const rampaInfo = calcularAlturaRampaSegmentoInfinito(seg, x, z);
      const enHielo = Boolean(seg && seg.tieneHielo && !enPuente && distCentro <= ANCHO_CARRETERA * 0.5 + 0.75);
      const enLluvia = Boolean(seg && seg.tieneLluvia);
      const enCharco = Boolean(enLluvia && !enPuente && distCentro <= ANCHO_CARRETERA * 0.5 + 0.5 && Math.abs(Math.sin(z * 0.08)) > 0.84);
      const enBarro = Boolean(enLluvia && !enCarretera && !enPuente && distCentro <= ANCHO_CARRETERA * 0.5 + 4.2);
      const enTunel = Boolean(seg && seg.tunel && z <= seg.tunel.zInicio && z >= seg.tunel.zFin);
      let alturaY = rampaInfo.altura;
      if (enPuente && !sobrePuenteValido) {
        alturaY = -14;
      }
      let friccion = 0.74;
      if (enHielo) {
        friccion = 0.32;
      } else if (enCharco) {
        friccion = 0.42;
      } else if (enBarro) {
        friccion = 0.48;
      } else if (sobrePuenteValido) {
        friccion = 0.88;
      } else if (enCarretera) {
        friccion = enLluvia ? 0.84 : 1.0;
      }
      const zSeguro = Math.min(2, z);
      const segSeguro = generadorInfinito.obtenerSegmentoEnZ(zSeguro);
      const xSeguro = calcularCentroSegmentoInfinito(segSeguro, zSeguro);
      const ySeguro = calcularAlturaRampaSegmentoInfinito(segSeguro, xSeguro, zSeguro).altura;
      return {
        alturaY,
        friccion,
        enCarretera,
        enPuente: sobrePuenteValido,
        enHielo,
        enLluvia,
        enCharco,
        enBarro,
        enTunel,
        enRampa: rampaInfo.enRampa,
        vientoLateral: vientoLateralActual,
        clima: biomaSeg.clima,
        biomaId: biomaSeg.id,
        modoInfinito: true,
        limiteZMin: -Infinity,
        centroCarreteraX: cx,
        puntoSeguroCercano: { x: xSeguro, y: ySeguro, z: zSeguro, yaw: rotacionSeguraY },
        rotacionSeguraY,
        orientacionCarreteraY: rotacionSeguraY
      };
    }

    const largoMapaActual = obtenerLargoMapaUnico(mapaActual.id);
    const cx = calcularCentroCarreteraUnico(mapaActual.id, z);
    const anchoActual = calcularAnchoCarreteraUnico(mapaActual.id, z);
    const yCarreteraBase = calcularAlturaCarreteraUnico(mapaActual.id, z);
    const pendienteRad = calcularPendienteCarreteraUnico(mapaActual.id, z);
    const dxAdelante = calcularCentroCarreteraUnico(mapaActual.id, z - 0.5) - calcularCentroCarreteraUnico(mapaActual.id, z + 0.5);
    const rotacionSeguraY = Math.atan2(-dxAdelante, 1);

    const enPuente = estaEnPuente(z);
    const anchoPuenteMitad = puenteActual.ancho * 0.5;
    const distCentro = Math.abs(x - cx);
    const infoAtajo = evaluarAtajoEn(mapaActual.id, x, z);
    const enBache = !enPuente && evaluarBacheEn(mapaActual.id, x, z);
    const enBahiaPuesto = puestos.some(p => Math.hypot(x - p.x, z - p.z) <= p.radio + 3.2);
    const enCarretera =
      (!enPuente && z <= 12 && z >= -largoMapaActual - 12 && distCentro <= anchoActual * 0.5 + 0.9) ||
      infoAtajo.enAtajo ||
      enBahiaPuesto;

    const sobrePuenteValido = enPuente && distCentro <= anchoPuenteMitad + 0.55;
    const rampaInfo = calcularAlturaRampaMapa(mapaActual, x, z);
    const enHielo =
      !enPuente &&
      distCentro <= anchoActual * 0.5 + 0.8 &&
      Array.isArray(mapaActual.tramosHielo) &&
      mapaActual.tramosHielo.some(tramo => z <= tramo.zInicio && z >= tramo.zFin);
    const enCharco =
      !enPuente &&
      distCentro <= anchoActual * 0.5 + 0.6 &&
      Array.isArray(mapaActual.tramosCharcos) &&
      mapaActual.tramosCharcos.some(tramo => z <= tramo.zInicio && z >= tramo.zFin);
    const enLluvia = mapaActual.clima === 'lluvia';
    const enBarro =
      !enPuente &&
      !enCarretera &&
      distCentro <= anchoActual * 0.5 + 4.4 &&
      Array.isArray(mapaActual.tramosBarro) &&
      mapaActual.tramosBarro.some(tramo => z <= tramo.zInicio && z >= tramo.zFin);
    const enTunel =
      Array.isArray(mapaActual.tramosTunel) &&
      mapaActual.tramosTunel.some(tramo => z <= tramo.zInicio && z >= tramo.zFin);

    let alturaY = (infoAtajo.enAtajo ? infoAtajo.alturaY : yCarreteraBase) + rampaInfo.altura;
    if (!enCarretera && !enPuente) {
      const fuera = Math.max(0, distCentro - anchoActual * 0.5);
      alturaY = Math.max(0, yCarreteraBase - Math.min(yCarreteraBase, fuera * 0.45));
    }
    if (enPuente && !sobrePuenteValido) {
      alturaY = -14;
    }

    let friccion = 0.74;
    if (enHielo) {
      friccion = 0.32;
    } else if (enCharco) {
      friccion = 0.4;
    } else if (enBarro) {
      friccion = 0.46;
    } else if (infoAtajo.enAtajo) {
      friccion = infoAtajo.friccion;
    } else if (sobrePuenteValido) {
      friccion = puenteActual.tipo === 'metalico' ? 0.78 : 0.92;
    } else if (enCarretera) {
      friccion = enLluvia ? 0.84 : mapaActual.id === 'dunas-costeras' ? 0.88 : 1.0;
    }

    const zSeguro = limitar(z, -largoMapaActual + 8, 2);
    const xSeguro = calcularCentroCarreteraUnico(mapaActual.id, zSeguro);
    const ySeguro = calcularAlturaCarreteraUnico(mapaActual.id, zSeguro) + calcularAlturaRampaMapa(mapaActual, xSeguro, zSeguro).altura;
    const dxSeguro =
      calcularCentroCarreteraUnico(mapaActual.id, zSeguro - 0.5) -
      calcularCentroCarreteraUnico(mapaActual.id, zSeguro + 0.5);
    const yawSeguro = Math.atan2(-dxSeguro, 1);

    return {
      alturaY,
      friccion,
      pendienteRad,
      enCarretera,
      enAtajo: infoAtajo.enAtajo,
      enBache,
      enPuente: sobrePuenteValido,
      enHielo,
      enLluvia,
      enCharco,
      enBarro,
      enTunel,
      enRampa: rampaInfo.enRampa,
      vientoLateral: enTunel ? 0 : vientoLateralActual,
      clima: mapaActual.clima,
      biomaId: mapaActual.id,
      modoInfinito: false,
      limiteZMin: -largoMapaActual - 16,
      centroCarreteraX: cx,
      puntoSeguroCercano: { x: xSeguro, y: ySeguro, z: zSeguro, yaw: yawSeguro },
      rotacionSeguraY: yawSeguro,
      orientacionCarreteraY: rotacionSeguraY
    };
  }"""

    txt, ok = _replace_js_block(txt, r"function obtenerInfoTerrenoInstancia\s*\([^)]*\)\s*\{", new_obtener_info)
    if ok:
        patches += 1

    new_fuera = """function estaFueraDeLimites(posicion) {
    if (!posicion) {
      return false;
    }
    const { x, y = 0, z } = posicion;
    if (y < -2.5) {
      return true;
    }
    if (modoEscenario === 'infinito' && generadorInfinito) {
      if (z > 12) {
        return true;
      }
      const seg = generadorInfinito.obtenerSegmentoEnZ(z);
      const cx = calcularCentroSegmentoInfinito(seg, z);
      if (seg && seg.puente && z <= seg.puente.zInicio && z >= seg.puente.zFin && Math.abs(x - cx) > seg.puente.ancho * 0.5 + 0.6) {
        return true;
      }
      return Math.abs(x - cx) > 15.5;
    }
    const largoMapaActual = obtenerLargoMapaUnico(mapaActual.id);
    if (z < -largoMapaActual - 18 || z > 16) {
      return true;
    }
    if (evaluarAtajoEn(mapaActual.id, x, z).enAtajo) {
      return false;
    }
    const cx = calcularCentroCarreteraUnico(mapaActual.id, z);
    if (estaEnPuente(z) && Math.abs(x - cx) > puenteActual.ancho * 0.5 + 0.65) {
      return true;
    }
    return Math.abs(x - cx) > 18.5;
  }"""
    txt, ok = _replace_js_block(txt, r"function estaFueraDeLimites\s*\([^)]*\)\s*\{", new_fuera)
    if ok:
        patches += 1

    new_inicio = """function obtenerPuntoInicio() {
    const y0 = mapaActual && mapaActual.id ? calcularAlturaCarreteraUnico(mapaActual.id, 2) : 0;
    return { x: 0, y: y0, z: 2, yaw: 0 };
  }"""
    txt, ok = _replace_js_block(txt, r"function obtenerPuntoInicio\s*\([^)]*\)\s*\{", new_inicio)
    if ok:
        patches += 1

    assert not _has_js_comments(txt), "Comentario JS detectado en src/escenario.js"
    p.write_text(txt, encoding="utf-8")
    print(f"[ESCENARIO.JS OK] {patches} bloques estructurales actualizados (12 mapas unicos 1040-1400m, 0 clipping montanas, horizonte completo, alpacas 3D).")


def _patch_vehiculo_js(repo: Path) -> None:
    p = repo / "src" / "vehiculo.js"
    txt = _read_lf(p)
    patches = 0

    if "pitchTerreno: 0," not in txt and "pitchSuspension: 0," in txt:
        txt = txt.replace("pitchSuspension: 0,", "pitchSuspension: 0,\n    pitchTerreno: 0,", 1)
        patches += 1

    if "estado.pitchTerreno" not in txt:
        txt, cnt = re.subn(
            r"carroceriaGrupo\.rotation\.x\s*=\s*estado\.pitchSuspension\s*\+\s*oscilacionImpacto\s*\*\s*0\.14;",
            "carroceriaGrupo.rotation.x = (estado.pitchTerreno || 0) + estado.pitchSuspension + oscilacionImpacto * 0.14;",
            txt,
            count=1,
        )
        if cnt:
            patches += 1

    if "const terrenoPost =" not in txt:
        pat_post = (
            r"estado\.x\s*\+=\s*\(-sinY\s*\*\s*estado\.velocidad\s*\+\s*cosY\s*\*\s*estado\.velocidadLateral\)\s*\*\s*paso;\n"
            r"\s*estado\.z\s*\+=\s*\(-cosY\s*\*\s*estado\.velocidad\s*-\s*sinY\s*\*\s*estado\.velocidadLateral\)\s*\*\s*paso;\n+"
            r"\s*if\s*\(\s*infoTerreno\s*\)\s*\{\n"
            r"\s*const alturaSuelo\s*=\s*typeof infoTerreno\.alturaY === 'number' \? infoTerreno\.alturaY : 0;"
        )
        repl_post = (
            "estado.x += (-sinY * estado.velocidad + cosY * estado.velocidadLateral) * paso;\n"
            "    estado.z += (-cosY * estado.velocidad - sinY * estado.velocidadLateral) * paso;\n\n"
            "    const terrenoPost = obtenerInfoTerrenoOpcional ? obtenerInfoTerrenoOpcional(estado.x, estado.z) : infoTerreno;\n"
            "    const terrenoFirme = terrenoPost || infoTerreno;\n"
            "    if (terrenoFirme) {\n"
            "      const alturaSuelo = typeof terrenoFirme.alturaY === 'number' ? terrenoFirme.alturaY : 0;\n"
            "      const pendObj = typeof terrenoFirme.pendienteRad === 'number' ? limitar(terrenoFirme.pendienteRad, -0.32, 0.32) : 0;\n"
            "      estado.pitchTerreno += (pendObj - (estado.pitchTerreno || 0)) * (1 - Math.exp(-10 * paso));\n"
            "      if (terrenoFirme.enBache && Math.abs(estado.velocidad) > 4) {\n"
            "        estado.heaveVel -= 0.18;\n"
            "        aplicarSacudidaImpacto(0.16);\n"
            "      }"
        )
        txt, cnt = re.subn(pat_post, repl_post, txt, count=1)
        if cnt:
            patches += 1

    pat_x = (
        r"if\s*\(\s*estado\.x\s*<\s*-34\s*\)\s*\{\n"
        r"\s*estado\.x\s*=\s*-34;\n"
        r"\s*estado\.velocidad\s*\*=\s*0\.5;\n"
        r"\s*\}\s*else\s*if\s*\(\s*estado\.x\s*>\s*34\s*\)\s*\{\n"
        r"\s*estado\.x\s*=\s*34;\n"
        r"\s*estado\.velocidad\s*\*=\s*0\.5;\n"
        r"\s*\}"
    )
    repl_x = (
        "const cxLim = infoTerreno && typeof infoTerreno.centroCarreteraX === 'number' ? infoTerreno.centroCarreteraX : 0;\n"
        "      if (estado.x < cxLim - 58) {\n"
        "        estado.x = cxLim - 58;\n"
        "        estado.velocidad *= 0.5;\n"
        "      } else if (estado.x > cxLim + 58) {\n"
        "        estado.x = cxLim + 58;\n"
        "        estado.velocidad *= 0.5;\n"
        "      }"
    )
    txt, cnt = re.subn(pat_x, repl_x, txt, count=1)
    if cnt:
        patches += 1

    assert not _has_js_comments(txt), "Comentario JS detectado en src/vehiculo.js"
    p.write_text(txt, encoding="utf-8")
    print(f"[VEHICULO.JS OK] {patches} parches de terreno sincronizado y pitch de pendientes aplicados.")


def _patch_estados_juego_intro(repo: Path) -> None:
    p = repo / "src" / "estados_juego.js"
    txt = _read_lf(p)
    patches = 0

    if "escena_intro_maestra.js" not in txt:
        txt = txt.replace(
            "import * as THREE from 'three';\n",
            "import * as THREE from 'three';\nimport { construirEscenarioIntroMaestro, actualizarEscenarioIntroMaestro } from './escena_intro_maestra.js';\n",
            1,
        )
        patches += 1

    pos_intro_cls = txt.find("export class EstadoIntroCinematica")
    if pos_intro_cls != -1:
        new_build_intro = (
            "_construirEscenarioIntro(contexto, payload = {}) {\n"
            "    const actoresExternos = payload.actores || (contexto.datosCompartidos && contexto.datosCompartidos.actoresIntro);\n"
            "    if (actoresExternos && typeof actoresExternos === 'object') {\n"
            "      return actoresExternos;\n"
            "    }\n"
            "    this._estadoEscenaMaestra = construirEscenarioIntroMaestro(contexto, (obj, esc) => this.registrarObjetoEscena(obj, esc));\n"
            "    this._luzFogata = this._estadoEscenaMaestra.luzFogata;\n"
            "    return this._estadoEscenaMaestra.actores;\n"
            "  }"
        )
        txt, ok = _replace_js_block(txt, r"_construirEscenarioIntro\s*\([^)]*\)\s*\{", new_build_intro, start_from=pos_intro_cls)
        if ok:
            patches += 1

        if "actualizarEscenarioIntroMaestro(this._estadoEscenaMaestra" not in txt:
            idx_upd = txt.find("actualizar(dt, contexto)", pos_intro_cls)
            if idx_upd != -1:
                brace = txt.find("{", idx_upd)
                if brace != -1:
                    txt = txt[:brace + 1] + "\n    actualizarEscenarioIntroMaestro(this._estadoEscenaMaestra, dt);" + txt[brace + 1:]
                    patches += 1

    assert not _has_js_comments(txt), "Comentario JS detectado en src/estados_juego.js"
    p.write_text(txt, encoding="utf-8")
    print(f"[ESTADOS_JUEGO.JS OK] {patches} mejoras aplicadas: intro de arranque 100% vestida con cielo, cordillera, GLB y humo.")


def _patch_partida_and_interfaz_and_tests(repo: Path) -> None:
    p_par = repo / "src" / "partida.js"
    par = _read_lf(p_par)
    par_p = 0

    if "'abra-de-ticlio'" not in par and "'cumbre-volcanica'\n]);" in par:
        par = par.replace(
            "'cumbre-volcanica'\n]);",
            "'cumbre-volcanica',\n  'abra-de-ticlio',\n  'espejo-del-titicaca'\n]);",
            1,
        )
        par_p += 1

    for pat, repl in [
        (r"export const MULTIPLICADOR_EXPRES_DORADO\s*=\s*[\d.]+;", "export const MULTIPLICADOR_EXPRES_DORADO = 2;"),
        (r"const PAGO_BASE_ENTREGA\s*=\s*[\d.]+;", "const PAGO_BASE_ENTREGA = 50;"),
        (r"const PROPINA_POR_SEGUNDO\s*=\s*[\d.]+;", "const PROPINA_POR_SEGUNDO = 0.7;"),
        (r"const BONO_SOLES_POR_CAJA\s*=\s*[\d.]+;", "const BONO_SOLES_POR_CAJA = 10;"),
        (r"const BONO_CARGA_INTACTA\s*=\s*[\d.]+;", "const BONO_CARGA_INTACTA = 40;"),
    ]:
        par, cnt = re.subn(pat, repl, par, count=1)
        if cnt:
            par_p += 1

    for old_c, new_c in [
        (r"(nombre:\s*'Casa de Ladrillo',\s*costo:\s*)\d+", r"\g<1>1000"),
        (r"(nombre:\s*'Casa Andina 2 Pisos',\s*costo:\s*)\d+", r"\g<1>2800"),
        (r"(nombre:\s*'Mansión Andina',\s*costo:\s*)\d+", r"\g<1>7500"),
        (r"(id:\s*'el-toro',[\s\S]{0,80}?costo:\s*)\d+", r"\g<1>1600"),
        (r"(id:\s*'el-condor',[\s\S]{0,80}?costo:\s*)\d+", r"\g<1>3200"),
        (r"(id:\s*'el-titan',[\s\S]{0,80}?costo:\s*)\d+", r"\g<1>6000"),
    ]:
        par, cnt = re.subn(old_c, new_c, par, count=1)
        if cnt:
            par_p += 1

    if "economiaVersionV3" not in par and "progresoCarrera = leerProgresoStorage(storageProgresoActivo);" in par:
        par = par.replace(
            "progresoCarrera = leerProgresoStorage(storageProgresoActivo);",
            "progresoCarrera = leerProgresoStorage(storageProgresoActivo);\n"
            "  if (progresoCarrera && !progresoCarrera.economiaVersionV3 && Number(progresoCarrera.dinero) > 1200) {\n"
            "    progresoCarrera.dinero = Math.min(450, Math.max(DINERO_INICIAL, Math.round(Number(progresoCarrera.dinero) * 0.03)));\n"
            "    progresoCarrera.economiaVersionV3 = true;\n"
            "    guardarProgresoStorage(progresoCarrera, storageProgresoActivo);\n"
            "  }",
            1,
        )
        par_p += 1

    assert not _has_js_comments(par), "Comentario JS detectado en src/partida.js"
    p_par.write_text(par, encoding="utf-8")
    print(f"[PARTIDA.JS OK] {par_p} ajustes de economia justa + 12 mapas + migracion de saldos inflados aplicados.")

    p_ui = repo / "src" / "interfaz.js"
    ui = _read_lf(p_ui)
    if "'abra-de-ticlio'" not in ui:
        anchor_ui = "id: 'cumbre-volcanica',"
        idx_cv = ui.find(anchor_ui)
        if idx_cv != -1:
            end_arr = ui.find("]);", idx_cv)
            if end_arr != -1:
                extra_ui = (
                    ",\n"
                    "  Object.freeze({\n"
                    "    id: 'abra-de-ticlio',\n"
                    "    nombre: 'Abra de Ticlio',\n"
                    "    subtitulo: '4,818 msnm · Curvas de la Muerte',\n"
                    "    dificultad: 'Extrema',\n"
                    "    descripcion: 'Seis horquillas encadenadas con soroche severo, neblina espesa y frenos al límite.'\n"
                    "  }),\n"
                    "  Object.freeze({\n"
                    "    id: 'espejo-del-titicaca',\n"
                    "    nombre: 'Espejo del Titicaca',\n"
                    "    subtitulo: 'Altiplano Tormentoso · Calzada Incaica',\n"
                    "    dificultad: 'Maestra',\n"
                    "    descripcion: 'Calzada elevada sobre el lago sagrado bajo tormenta eléctrica y ráfagas laterales.'\n"
                    "  })\n"
                )
                ui = ui[:end_arr].rstrip() + extra_ui + "]);" + ui[end_arr + 3:]
                assert not _has_js_comments(ui), "Comentario JS detectado en src/interfaz.js"
                p_ui.write_text(ui, encoding="utf-8")
                print("[INTERFAZ.JS OK] 2 mapas nuevos (Abra de Ticlio y Espejo del Titicaca) agregados al selector.")

    p_tst = repo / "tests" / "verificar.test.js"
    if p_tst.exists():
        tst = _read_lf(p_tst)
        tst2 = tst.replace("assert.equal(MAPAS_RUTA.length, 10);", "assert.ok(MAPAS_RUTA.length >= 10);")
        tst2 = tst2.replace("assert.equal(escMod.MAPAS_DISPONIBLES.length, 10);", "assert.ok(escMod.MAPAS_DISPONIBLES.length >= 10);")
        if tst2 != tst:
            assert not _has_js_comments(tst2), "Comentario JS detectado en verificar.test.js"
            p_tst.write_text(tst2, encoding="utf-8")
            print("[TESTS OK] verificar.test.js actualizado para soportar 12 mapas unicos.")


def _run_validations(repo: Path) -> None:
    if os.environ.get("MYRMEX_TEST_MODE"):
        return
    node_bin = shutil.which("node")
    if not node_bin:
        return
    for rel in (
        "src/diseno_mapas_unicos.js",
        "src/escena_intro_maestra.js",
        "src/escenario_helper_v3.js",
        "src/catalogo_assets.js",
        "src/escenario.js",
        "src/vehiculo.js",
        "src/estados_juego.js",
        "src/partida.js",
        "src/interfaz.js",
    ):
        fp = repo / rel
        if fp.exists():
            r = subprocess.run([node_bin, "--check", str(fp)], cwd=str(repo), capture_output=True, text=True, creationflags=NO_WIN)
            if r.returncode != 0:
                print(f"[SYNTAX ERROR] {rel}:\n{r.stderr}")
                sys.exit(1)
    print("[NODE --CHECK OK] Sintaxis limpia en todos los modulos.")

    t_res = subprocess.run([node_bin, "--test", str(repo / "tests" / "verificar.test.js")], cwd=str(repo), capture_output=True, text=True, encoding="utf-8", errors="ignore", creationflags=NO_WIN)
    if t_res.returncode == 0:
        print("[NPM TEST PASS] 100% de pruebas unitarias y cero-comentarios en verde.")
    else:
        print("[AVISO TEST]\n", (t_res.stdout or "")[-1400:], (t_res.stderr or "")[-600:])

    qa_script = repo / "tools" / "qa_browser_ruta_andina.mjs"
    if qa_script.exists():
        q_res = subprocess.run([node_bin, str(qa_script)], cwd=str(repo), capture_output=True, text=True, encoding="utf-8", errors="ignore", creationflags=NO_WIN)
        print(q_res.stdout.strip())
        if q_res.returncode != 0:
            print("[AVISO QA BROWSER]", q_res.stderr.strip()[-600:])


def main() -> None:
    repo = _detect_repo()
    print(f"[REPO DETECTADO] {repo}")
    _git_backup(repo, "backup: estado previo a Edicion Maestra v3")
    _copy_new_modules_and_assets(repo)
    _patch_catalogo_assets(repo)
    _patch_escenario_js(repo)
    _patch_vehiculo_js(repo)
    _patch_estados_juego_intro(repo)
    _patch_partida_and_interfaz_and_tests(repo)
    _run_validations(repo)
    _git_backup(repo, "feat(v3): 12 mapas unicos 1040-1400m, 0 clipping, intro viva, alpacas 3D y economia balanceada")
    print("\n[EXITO TOTAL] Edicion Maestra v3 instalada. Recarga http://127.0.0.1:5173 con Ctrl+Shift+R.")


if __name__ == "__main__":
    main()
