import os
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

AGENT_ROOT = Path(os.environ.get("MYRMEX_ROOT", r"C:\agente-autonomo"))
REPO_DIR = Path(os.environ.get("RUTA_ANDINA_DIR", r"C:\proyectos\ruta-andina"))
WS_NAME = "ruta-andina"

def main() -> None:
    required_checks = [
        REPO_DIR / "src" / "catalogo_assets.js",
        REPO_DIR / "assets" / "ui" / "retratos" / "rogelio_normal.webp",
        REPO_DIR / "assets" / "ui" / "mapas" / "valle-del-condor.png",
        REPO_DIR / "assets" / "ui" / "logros" / "logro_primer-sueldo.png",
    ]
    missing = [str(p) for p in required_checks if not p.exists()]
    if missing:
        print("[AVISO] Faltan algunos archivos de Lote 1 o Lote 2 en C:\\proyectos\\ruta-andina:")
        for m in missing:
            print("  -", m)
        print("Descomprime primero ruta_andina_assets_goldsrc_pack.zip y ruta_andina_assets_goldsrc_lote2.zip en C:\\proyectos\\ruta-andina\\")

    db = AGENT_ROOT / "core" / "memory.db"
    if not db.exists():
        print(f"[ERROR] No se encontro {db}")
        sys.exit(1)

    title = (
        "Bloque 7 [INTEGRACION_ASSETS_GOLDSRC_LOTE1_Y_LOTE2] de @docs/PLAN_REFACTOR_DEFINITIVO_RUTA_ANDINA.md: "
        "Conectar src/catalogo_assets.js (Lote 1 y Lote 2 en assets/ui/ y assets/textures/) de forma quirurgica y sin comentarios JS en: "
        "(1) src/estados_juego.js: usar logo_ruta_andina.png, tarjeta_ranura_activa/vacia.png y fondo_pantalla_carga.png precargando lotes UI en LOADING_SCREEN; "
        "(2) src/interfaz.js: mostrar retratos de Don Rogelio (rogelio_normal/alerta/multa.webp) con walkie_marco.png, retratos de personajes (policia_transito.png en boleta_multa_transito.png, radio_locutor_cumbre.png en radio, repartidor_normal/victoria.png), sprites de vehiculos (la-chatita/el-toro/el-condor/el-titan.webp), tarjetas de los 10 mapas en assets/ui/mapas/, iconos de carga/taller/sombreros/casa y los 12 emblemas unicos en assets/ui/logros/ con placa_logro_steam.png y image-rendering: pixelated; "
        "(3) src/escenario.js y src/mapas_modulares.js: usar catalogo.cargarTexturaGoldSrc() con fallback seguro al procedural actual para adobe, trocha, aguayo, calamina, asfalto, piedraInca, arenaDunas, lodoSelva, rocaMinaCristal, rielesTren, lavaVolcan y hieloGrietas con NearestFilter y flatShading=true. "
        "Validar 100% con npm test y npm run qa:browser asegurando 0 errores de consola y 0 errores HTTP 404."
    )

    con = sqlite3.connect(str(db), timeout=15)
    try:
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        existing = con.execute(
            "SELECT id, status FROM tasks WHERE workspace=? AND title LIKE 'Bloque 7 [INTEGRACION_ASSETS_GOLDSRC%'",
            (WS_NAME,),
        ).fetchone()
        if existing and existing[1] == "pending":
            print(f"[INFO] Bloque 7 ya estaba en cola (id={existing[0]}). No se duplico.")
            return

        t_cols = con.execute("PRAGMA table_info(tasks)").fetchall()
        defaults = {
            "workspace": WS_NAME,
            "title": title,
            "description": title,
            "detail": title,
            "status": "pending",
            "priority": 7,
            "tier": "tier2",
            "phase": "PATCH",
            "created_at": now,
            "updated_at": now,
        }
        use_c = []
        use_v = []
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
        con.commit()
        print("[MYRMEX BLOQUE 7 OK] Fase de integracion visual (Lote 1 + Lote 2) agregada a la cola de 'ruta-andina' sin interrumpir los bloques 1-6.")
    finally:
        con.close()

if __name__ == "__main__":
    main()
