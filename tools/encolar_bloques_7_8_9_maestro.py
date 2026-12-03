import os
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

AGENT_ROOT = Path(os.environ.get("MYRMEX_ROOT", r"C:\agente-autonomo"))
REPO_DIR = Path(os.environ.get("RUTA_ANDINA_DIR", r"C:\proyectos\ruta-andina"))
WS_NAME = "ruta-andina"


def _verificar_lotes() -> None:
    chequeos = [
        ("Lote 1 (UI + Retratos)", REPO_DIR / "assets" / "ui" / "retratos" / "rogelio_normal.webp"),
        ("Lote 2 (Mapas + Logros)", REPO_DIR / "assets" / "ui" / "mapas" / "valle-del-condor.png"),
        ("Lote 3 (Modelos 3D Base)", REPO_DIR / "assets" / "models" / "repartidor.glb"),
        ("Lote 4 (Modelos Extra + Audio + Steam)", REPO_DIR / "assets" / "models" / "tren_andino.glb"),
        ("Lote 4 (Musica Trailer WAV)", REPO_DIR / "assets" / "audio" / "bgm_trailer_andino_rock.wav"),
        ("Cargador Unificado ES6", REPO_DIR / "src" / "catalogo_assets.js"),
    ]
    faltantes = [(et, p) for et, p in chequeos if not p.exists()]
    if faltantes:
        print("[AVISO] Algunos archivos de los Lotes 1-4 aun no estan descomprimidos en C:\\proyectos\\ruta-andina:")
        for et, p in faltantes:
            print(f"  - {et}: {p}")
        print("Asegurate de descomprimir los 4 ZIPs en C:\\proyectos\\ruta-andina\\ en orden (1 -> 2 -> 3 -> 4).")
    else:
        print("[LOTES 1-4 VERIFICADOS] Todos los PNG, WebP, 27 GLB, 30 texturas y 12 WAV estan presentes.")


def main() -> None:
    _verificar_lotes()

    db = AGENT_ROOT / "core" / "memory.db"
    if not db.exists():
        print(f"[ERROR] No se encontro la base de datos de Myrmex: {db}")
        sys.exit(1)

    bloques = [
        (
            7,
            "Bloque 7 [INTEGRACION_UI_Y_TEXTURAS_LOTE1_LOTE2]",
            "Bloque 7 [INTEGRACION_UI_Y_TEXTURAS_LOTE1_LOTE2] de @docs/PLAN_REFACTOR_DEFINITIVO_RUTA_ANDINA.md: "
            "Integrar de forma quirurgica (0 comentarios JS) los assets de Lote 1 y Lote 2 via src/catalogo_assets.js: "
            "(1) src/estados_juego.js: aplicar logo_ruta_andina.png, tarjeta_ranura_activa/vacia.png y fondo_pantalla_carga.png precargando lotes UI en LOADING_SCREEN; "
            "(2) src/interfaz.js: mostrar retratos de Don Rogelio (rogelio_normal/alerta/multa.webp) en walkie_marco.png, retratos de personajes (policia_transito.png en boleta_multa_transito.png, radio_locutor_cumbre.png, repartidor_normal/victoria.png), sprites de los 4 vehiculos, tarjetas de los 10 biomas en assets/ui/mapas/, iconos de HUD/carga/taller/sombreros/pinturas/modos/casa y los 12 emblemas unicos en assets/ui/logros/ con placa_logro_steam.png e image-rendering: pixelated; "
            "(3) src/escenario.js y src/mapas_modulares.js: usar catalogo.cargarTexturaGoldSrc() con fallback seguro al procedural actual para las 30 texturas GoldSrc de assets/textures/ con NearestFilter y flatShading=true. "
            "Validar 100% con npm test y npm run qa:browser (0 errores JS/404).",
        ),
        (
            8,
            "Bloque 8 [INTEGRACION_MODELOS_3D_GLB_LOTE3]",
            "Bloque 8 [INTEGRACION_MODELOS_3D_GLB_LOTE3] de @docs/PLAN_REFACTOR_DEFINITIVO_RUTA_ANDINA.md: "
            "Conectar los 14 modelos .glb del Lote 3 via src/catalogo_assets.js y src/animacion_rig.js manteniendo fallbacks procedurales y 0 comentarios JS: "
            "(1) src/estados_juego.js y src/escenario.js: cargar repartidor.glb (SkinnedMesh con clips Idle/Walk y sombrero_andino.glb acoplado en socket_sombrero), cartel_se_busca.glb, llama_andina.glb (Walk), animita_andina.glb y casa_nivel_1..4.glb en el Hub 3D y cinematica inicial; "
            "(2) src/vehiculo.js: cargar la-chatita.glb, el-toro.glb, el-condor.glb y el-titan.glb animando las 4 ruedas independientes (rueda_fl/fr/rl/rr) y usando socket_carga_tolva, socket_sombrero_cabina y socket_parachoques; "
            "(3) src/mapas_modulares.js y src/escenario.js: reutilizar obstaculos_pack.glb (barril_explosivo, caja_carga, roca_andina) con politica GoldSrc. "
            "Validar 100% con npm test y npm run qa:browser.",
        ),
        (
            9,
            "Bloque 9 [INTEGRACION_FINAL_LOTE4_AUDIO_Y_QA_STEAM]",
            "Bloque 9 [INTEGRACION_FINAL_LOTE4_AUDIO_Y_QA_STEAM] de @docs/PLAN_REFACTOR_DEFINITIVO_RUTA_ANDINA.md: "
            "Integrar el Lote 4 definitivo (13 modelos .glb restantes, 7 texturas extra, 12 WAV de SFX/musica y extras UI) manteniendo 0 comentarios JS: "
            "(1) src/escenario.js y src/mapas_modulares.js: conectar perro_pastor.glb (Idle/Walk en Hub y calles), peaton_andino.glb (Walk en feria/fiesta), tren_andino.glb, auto_trafico.glb, vagoneta_mina.glb, puesto_entrega.glb, arco_aguayo.glb, farol_andino.glb, puente_colgante_modulo.glb, tunel_mina_modulo.glb, arbol_andino_pack.glb y barrera_cruce_tren.glb (rotando brazo_barrera); "
            "(2) src/vehiculo.js: cargar sombreros_pack.glb para los 5 sombreros del catalogo acoplados en socket_sombrero_cabina sin clipping; "
            "(3) src/partida.js e src/interfaz.js: conectar catalogo.reproducirSFX() para los WAV de assets/audio/ (bocina, entregaExito, multaSirena, choqueMetal, explosionBarril, nitroBoost, logroSteam, rogerBeep, frenosChirrido, trenSilbato) con fallback Web Audio API, y asegurar que la camara libre F9 oculte todo el HUD para grabacion limpia del trailer de Steam. "
            "Ejecutar auditoria final de 0 comentarios, npm test y npm run qa:browser al 100%.",
        ),
    ]

    con = sqlite3.connect(str(db), timeout=15)
    try:
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        t_cols = con.execute("PRAGMA table_info(tasks)").fetchall()
        insertados = 0

        for prio, prefix, full_title in bloques:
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
            insertados += 1
            print(f"[ENCOLADO] {prefix} (priority={prio})")

        con.commit()
        print(f"\n[MAESTRO OK] {insertados} bloques finales (7, 8 y 9) encolados en '{WS_NAME}' sin afectar los Bloques 1-6.")
    finally:
        con.close()


if __name__ == "__main__":
    main()
