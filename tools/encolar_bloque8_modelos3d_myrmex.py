import os
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

AGENT_ROOT = Path(os.environ.get("MYRMEX_ROOT", r"C:\agente-autonomo"))
REPO_DIR = Path(os.environ.get("RUTA_ANDINA_DIR", r"C:\proyectos\ruta-andina"))
WS_NAME = "ruta-andina"

def main() -> None:
    required = [
        REPO_DIR / "assets" / "models" / "repartidor.glb",
        REPO_DIR / "assets" / "models" / "la-chatita.glb",
        REPO_DIR / "assets" / "models" / "casa_nivel_1.glb",
        REPO_DIR / "assets" / "models" / "llama_andina.glb",
    ]
    missing = [str(p) for p in required if not p.exists()]
    if missing:
        print("[AVISO] Aun faltan modelos .glb del Lote 3 en C:\\proyectos\\ruta-andina\\assets\\models\\:")
        for m in missing:
            print("  -", m)
        print("Descomprime primero ruta_andina_assets_goldsrc_lote3_modelos3d.zip en C:\\proyectos\\ruta-andina\\")

    db = AGENT_ROOT / "core" / "memory.db"
    if not db.exists():
        print(f"[ERROR] No se encontro {db}")
        sys.exit(1)

    title = (
        "Bloque 8 [INTEGRACION_MODELOS_3D_GLB_LOTE3] de @docs/PLAN_REFACTOR_DEFINITIVO_RUTA_ANDINA.md: "
        "Conectar los 14 modelos .glb GoldSrc de assets/models/ (manifest_modelos3d.json) y las 6 texturas extra via src/catalogo_assets.js y src/animacion_rig.js sin romper los fallbacks procedurales ni npm test: "
        "(1) En src/estados_juego.js y src/escenario.js: cargar repartidor.glb (SkinnedMesh con animaciones Idle/Walk y acoplar sombrero_andino.glb en socket_sombrero), cartel_se_busca.glb, llama_andina.glb (animacion Walk), animita_andina.glb y casa_nivel_1..4.glb en el Hub 3D y cinematica inicial; "
        "(2) En src/vehiculo.js: cargar la-chatita.glb, el-toro.glb, el-condor.glb y el-titan.glb vinculando la rotacion de rueda_fl/rueda_fr/rueda_rl/rueda_rr y acoplando la carga fisica en socket_carga_tolva y sombrero en socket_sombrero_cabina; "
        "(3) En src/mapas_modulares.js y src/escenario.js: reutilizar obstaculos_pack.glb (barril_explosivo, caja_carga, roca_andina) y las 23 texturas GoldSrc de assets/textures/ con NearestFilter y flatShading=true. "
        "Validar 100% con 0 comentarios JS, npm test y npm run qa:browser (0 errores WebGL/404 en Chromium real)."
    )

    con = sqlite3.connect(str(db), timeout=15)
    try:
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        existing = con.execute(
            "SELECT id, status FROM tasks WHERE workspace=? AND title LIKE 'Bloque 8 [INTEGRACION_MODELOS_3D_GLB%'",
            (WS_NAME,),
        ).fetchone()
        if existing and existing[1] == "pending":
            print(f"[INFO] Bloque 8 ya estaba en cola (id={existing[0]}). No se duplico.")
            return

        t_cols = con.execute("PRAGMA table_info(tasks)").fetchall()
        defaults = {
            "workspace": WS_NAME,
            "title": title,
            "description": title,
            "detail": title,
            "status": "pending",
            "priority": 8,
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
        print("[MYRMEX BLOQUE 8 OK] Fase de integracion 3D (.glb Lote 3) agregada al final de la cola de 'ruta-andina' sin interrumpir los bloques anteriores.")
    finally:
        con.close()

if __name__ == "__main__":
    main()
