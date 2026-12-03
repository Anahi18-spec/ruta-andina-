from __future__ import annotations

import asyncio
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
NO_WIN = 0x08000000 if os.name == "nt" else 0
HTTP = "http:" + chr(47) * 2
PORT = int(os.environ.get("TRAILER_PORT", "5186"))

TRAILER_CONFIG = {
    "voz": os.environ.get("TRAILER_VOICE", "es-PE-AlexNeural"),
    "velocidad_voz": "+6%",
    "tono_voz": "-2Hz",
    "volumen_musica": 0.34,
    "volumen_voz": 1.55,
    "duraciones": {
        "card_1": 2.6,
        "intro": 4.8,
        "valle_f9": 5.0,
        "card_2": 2.4,
        "cabina": 5.2,
        "canon": 4.6,
        "card_3": 2.4,
        "ticlio": 4.8,
        "titicaca": 5.0,
        "endcard": 4.6,
    },
    "dialogos": [
        "Todo gran repartidor empieza desde abajo: una choza de adobe, cincuenta soles y una promesa que cumplir.",
        "Encresta tu camioneta y conquista doce biomas extremos de los Andes peruanos.",
        "Siente cada curva desde la cabina en primera persona, controla tus frenos termicos y sintoniza la radio andina.",
        "Cruza canones nocturnos, esquiva el trafico y descubre atajos secretos.",
        "Sobrevive al hielo, al soroche en el Abra de Ticlio y a la tormenta sobre el Espejo del Titicaca.",
        "Ruta Andina, Edicion Definitiva. Sube a la tolva, que la cordillera no espera.",
    ],
}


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
        if cand and (cand / "server.js").exists() and (cand / "index.html").exists():
            return cand.resolve()
    raise RuntimeError(
        "No se encontro server.js en C:\\proyectos\\ruta-andina. "
        "Descomprime el ZIP dentro de C:\\proyectos\\ruta-andina\\ o define RUTA_ANDINA_DIR."
    )


def _sync_steam_overlays(repo: Path) -> None:
    src_dir = HERE / "assets" / "ui" / "steam"
    dst_dir = repo / "assets" / "ui" / "steam"
    if src_dir.exists() and src_dir.resolve() != dst_dir.resolve():
        dst_dir.mkdir(parents=True, exist_ok=True)
        for png in src_dir.glob("*.png"):
            shutil.copy2(png, dst_dir / png.name)


def _ensure_ffmpeg() -> str:
    direct = shutil.which("ffmpeg")
    if direct:
        print(f"[FFMPEG OK] Detectado en sistema: {direct}")
        return direct
    try:
        import imageio_ffmpeg
        exe = imageio_ffmpeg.get_ffmpeg_exe()
        if exe and Path(exe).exists():
            print(f"[FFMPEG OK] Usando FFmpeg portable: {exe}")
            return exe
    except Exception:
        pass
    print("[INSTALANDO] Instalando imageio-ffmpeg portable automaticamente...")
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "imageio-ffmpeg"], check=True)
    import imageio_ffmpeg
    exe = imageio_ffmpeg.get_ffmpeg_exe()
    print(f"[FFMPEG OK] FFmpeg portable listo: {exe}")
    return exe


def _ensure_edge_tts() -> bool:
    try:
        import edge_tts
        return True
    except Exception:
        pass
    print("[INSTALANDO] Instalando edge-tts para voz neuronal peruana (es-PE-AlexNeural)...")
    r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "edge-tts"], capture_output=True)
    if r.returncode == 0:
        try:
            import edge_tts
            return True
        except Exception:
            return False
    return False


def _esperar_servidor(url: str, proc: subprocess.Popen, timeout_s: float = 18.0) -> bool:
    fin = time.time() + timeout_s
    while time.time() < fin:
        if proc.poll() is not None:
            return False
        try:
            with urllib.request.urlopen(url, timeout=1.5) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            pass
        time.sleep(0.25)
    return False


def _sintetizar_linea_voz(texto: str, destino_wav: Path, ffmpeg_bin: str, usar_edge: bool) -> Path | None:
    tmp_mp3 = destino_wav.with_suffix(".mp3")
    if usar_edge:
        try:
            import edge_tts

            async def _go() -> None:
                comm = edge_tts.Communicate(
                    texto,
                    TRAILER_CONFIG["voz"],
                    rate=TRAILER_CONFIG["velocidad_voz"],
                    pitch=TRAILER_CONFIG["tono_voz"],
                )
                await comm.save(str(tmp_mp3))

            asyncio.run(_go())
            if tmp_mp3.exists() and tmp_mp3.stat().st_size > 800:
                subprocess.run(
                    [ffmpeg_bin, "-y", "-i", str(tmp_mp3), "-ar", "44100", "-ac", "2", str(destino_wav)],
                    capture_output=True,
                    creationflags=NO_WIN,
                    check=True,
                )
                tmp_mp3.unlink(missing_ok=True)
                return destino_wav
        except Exception as exc:
            print(f"[AVISO VOZ] edge-tts fallo ({exc}), probando Windows SAPI...")

    if os.name == "nt":
        ps_txt = texto.replace("'", "''")
        ps_cmd = (
            "Add-Type -AssemblyName System.Speech; "
            "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            "$v = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'es-*' } | Select-Object -First 1; "
            "if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }; "
            "$s.Rate = 1; "
            f"$s.SetOutputToWaveFile('{str(destino_wav)}'); "
            f"$s.Speak('{ps_txt}'); "
            "$s.Dispose();"
        )
        res = subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], capture_output=True, creationflags=NO_WIN)
        if res.returncode == 0 and destino_wav.exists() and destino_wav.stat().st_size > 1000:
            return destino_wav
    return None


def _grabar_6_clips_reales(repo: Path, tmp_dir: Path) -> dict[str, Path]:
    node_bin = shutil.which("node")
    if not node_bin:
        raise RuntimeError("Node.js no encontrado en PATH.")

    rec_mjs = tmp_dir / "grabar_6_clips.mjs"
    rec_code = """import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.argv[2];
const OUT_DIR = process.argv[3];
const URL = process.argv[4];

async function cargarPlaywright() {
  try { return await import('playwright'); } catch {}
  const cands = [
    path.join(ROOT, 'node_modules', 'playwright', 'index.mjs'),
    path.join(ROOT, '..', 'chicha-overdrive-greenfield', 'node_modules', 'playwright', 'index.mjs'),
    'C:\\\\Proyectos\\\\chicha-overdrive-greenfield\\\\node_modules\\\\playwright\\\\index.mjs'
  ];
  for (const c of cands) {
    if (fs.existsSync(c)) {
      const m = await import(pathToFileURL(c).href);
      return m.default || m;
    }
  }
  throw new Error('Playwright no encontrado. Ejecuta: npm install -D playwright');
}

async function run() {
  const pw = await cargarPlaywright();
  const browser = await pw.chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']
  });

  const resultados = {};

  async function grabarEscena(nombre, cfg, accionFn) {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: OUT_DIR, size: { width: 1280, height: 720 } }
    });
    const page = await ctx.newPage();
    await page.addInitScript(({ mapaId, vehId, sombreroId }) => {
      try {
        localStorage.setItem('ruta-andina-mapa-actual-v1', mapaId);
        const slot = {
          slotId: 'ruta_andina_slot_1',
          creadoEn: Date.now(),
          actualizadoEn: Date.now(),
          progresoCasa: 4,
          nivelCasa: 4,
          dinero: 450,
          economiaVersionV4: true,
          mapaActual: mapaId,
          entregasTotales: 12,
          vehiculoActual: vehId,
          logrosDesbloqueados: ['primer-sueldo', 'intocable'],
          recordsMapas: {},
          garaje: {}
        };
        localStorage.setItem('ruta_andina_slot_1', JSON.stringify(slot));
        localStorage.setItem('ruta_andina_perfil_activo', 'ruta_andina_slot_1');
        const prog = {
          dinero: 450,
          economiaVersionV3: true,
          economiaVersionV4: true,
          nivelCasa: 4,
          cinematicaVista: false,
          garaje: {
            vehiculoActual: vehId,
            vehiculosDesbloqueados: ['la-chatita', 'el-toro', 'el-condor', 'el-titan'],
            pinturaActual: 'naranja-andino',
            pinturasDesbloqueadas: ['naranja-andino', 'oro-inca'],
            sombreroActual: sombreroId,
            sombrerosDesbloqueados: ['gorra-clasica', 'chullo-andino', 'corona-dorada'],
            tipoCargaActual: 'estandar',
            mejoras: { 'red-sujecion': 2, 'parachoques-reforzado': 2, 'neumaticos-todo-clima': 2, 'tanque-nitro': 2, 'bocina-sonica': 2 }
          }
        };
        localStorage.setItem('ruta-andina-progreso-v2', JSON.stringify(prog));
      } catch {}
    }, cfg);

    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(1100);
    const btnSlot = page.locator('[data-slot-id="SLOT_1"]').first();
    if (await btnSlot.count()) {
      await btnSlot.click({ timeout: 4000 });
    }
    await accionFn(page);
    const vid = page.video();
    await ctx.close();
    const rutaOrig = await vid.path();
    const destino = path.join(OUT_DIR, `${nombre}.webm`);
    fs.renameSync(rutaOrig, destino);
    resultados[nombre] = destino;
  }

  await grabarEscena('clip_01_intro', { mapaId: 'valle-del-condor', vehId: 'la-chatita', sombreroId: 'chullo-andino' }, async (page) => {
    await page.waitForTimeout(6800);
  });

  await grabarEscena('clip_02_valle_f9', { mapaId: 'valle-del-condor', vehId: 'la-chatita', sombreroId: 'chullo-andino' }, async (page) => {
    await page.waitForTimeout(700);
    await page.keyboard.press('Space');
    await page.waitForTimeout(2100);
    await page.keyboard.press('F9');
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await page.waitForTimeout(2200);
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1000);
    await page.keyboard.up('KeyD');
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(1400);
    await page.keyboard.up('KeyA');
    await page.waitForTimeout(1400);
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');
  });

  await grabarEscena('clip_03_cabina', { mapaId: 'nevado-huascaran', vehId: 'el-toro', sombreroId: 'chullo-andino' }, async (page) => {
    await page.waitForTimeout(700);
    await page.keyboard.press('Space');
    await page.waitForTimeout(2100);
    await page.keyboard.press('KeyC');
    await page.keyboard.press('KeyC');
    await page.keyboard.press('KeyC');
    await page.keyboard.press('KeyB');
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1600);
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(1200);
    await page.keyboard.up('KeyA');
    await page.keyboard.press('KeyH');
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1400);
    await page.keyboard.up('KeyD');
    await page.waitForTimeout(1600);
    await page.keyboard.up('KeyW');
  });

  await grabarEscena('clip_04_canon', { mapaId: 'canon-de-los-faroles', vehId: 'el-condor', sombreroId: 'gorra-clasica' }, async (page) => {
    await page.waitForTimeout(700);
    await page.keyboard.press('Space');
    await page.waitForTimeout(2100);
    await page.keyboard.press('KeyT');
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await page.waitForTimeout(2000);
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(1100);
    await page.keyboard.up('KeyA');
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1200);
    await page.keyboard.up('KeyD');
    await page.waitForTimeout(1300);
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');
  });

  await grabarEscena('clip_05_ticlio', { mapaId: 'abra-de-ticlio', vehId: 'el-toro', sombreroId: 'chullo-andino' }, async (page) => {
    await page.waitForTimeout(700);
    await page.keyboard.press('Space');
    await page.waitForTimeout(2100);
    await page.keyboard.press('F9');
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await page.waitForTimeout(1700);
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1300);
    await page.keyboard.up('KeyD');
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(1300);
    await page.keyboard.up('KeyA');
    await page.waitForTimeout(1300);
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');
  });

  await grabarEscena('clip_06_titicaca', { mapaId: 'espejo-del-titicaca', vehId: 'el-titan', sombreroId: 'corona-dorada' }, async (page) => {
    await page.waitForTimeout(700);
    await page.keyboard.press('Space');
    await page.waitForTimeout(2100);
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await page.waitForTimeout(2200);
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(1000);
    await page.keyboard.up('KeyA');
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1200);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('KeyH');
    await page.waitForTimeout(1400);
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');
  });

  await browser.close();
  console.log('CLIPS_JSON:' + JSON.stringify(resultados));
}

run().catch((err) => { console.error(err); process.exit(1); });
"""
    rec_mjs.write_text(rec_code, encoding="utf-8")

    srv = subprocess.Popen(
        [node_bin, str(repo / "server.js")],
        cwd=str(repo),
        env={**os.environ, "PORT": str(PORT)},
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        creationflags=NO_WIN,
    )
    url = f"{HTTP}127.0.0.1:{PORT}/"
    try:
        if not _esperar_servidor(url, srv):
            err_msg = ""
            try:
                _, err_msg = srv.communicate(timeout=2)
            except Exception:
                pass
            raise RuntimeError(f"server.js en {repo} no respondio en {url}. Detalle: {err_msg}")
        print(f"[SERVIDOR OK] Corriendo desde {repo} en {url}")
        print("[GRABACION WEBGL] Capturando 6 escenas 3D en vivo (Intro, Valle F9, Cabina, Canon, Ticlio y Titicaca)...")
        res = subprocess.run(
            [node_bin, str(rec_mjs), str(repo), str(tmp_dir), url],
            cwd=str(repo),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="ignore",
            creationflags=NO_WIN,
        )
        if res.returncode != 0:
            raise RuntimeError(f"Error grabando clips WebGL:\n{res.stderr}\n{res.stdout}")
        json_line = [ln for ln in res.stdout.splitlines() if ln.startswith("CLIPS_JSON:")][-1]
        raw_map = json.loads(json_line.split("CLIPS_JSON:", 1)[1])
        out = {k: Path(v) for k, v in raw_map.items()}
        print(f"[GRABACION OK] {len(out)} clips reales WebGL grabados con exito.")
        return out
    finally:
        srv.terminate()


def _render_card_segment(ffmpeg_bin: str, img_path: Path, dur: float, out_mp4: Path, zoom_in: bool = True) -> None:
    frames = max(15, int(dur * 30))
    z_expr = "min(zoom+0.0014,1.12)" if zoom_in else "max(1.12-0.0014*on,1.0)"
    vf = (
        f"scale=1920:1080:flags=neighbor,"
        f"zoompan=z='{z_expr}':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080:fps=30,"
        f"fade=t=in:st=0:d=0.30,fade=t=out:st={max(0.1, dur - 0.30):.2f}:d=0.30,format=yuv420p"
    )
    subprocess.run(
        [ffmpeg_bin, "-y", "-loop", "1", "-i", str(img_path), "-t", f"{dur:.2f}", "-vf", vf,
         "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-an", str(out_mp4)],
        check=True,
        capture_output=True,
        creationflags=NO_WIN,
    )


def _render_clip_with_overlay(ffmpeg_bin: str, clip_path: Path, start_s: float, dur: float, overlay_png: Path, out_mp4: Path) -> None:
    fc = (
        f"[0:v]scale=1920:1080:flags=lanczos,fps=30,eq=contrast=1.08:saturation=1.14[base];"
        f"[1:v]scale=1920:1080:flags=neighbor[ovr];"
        f"[base][ovr]overlay=0:0:enable='between(t,0.35,{max(0.6, dur - 0.35):.2f})',"
        f"fade=t=in:st=0:d=0.25,fade=t=out:st={max(0.1, dur - 0.25):.2f}:d=0.25,format=yuv420p[vout]"
    )
    subprocess.run(
        [ffmpeg_bin, "-y", "-ss", f"{start_s:.2f}", "-i", str(clip_path), "-i", str(overlay_png),
         "-t", f"{dur:.2f}", "-filter_complex", fc, "-map", "[vout]",
         "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-an", str(out_mp4)],
        check=True,
        capture_output=True,
        creationflags=NO_WIN,
    )


def main() -> None:
    print("==========================================================================")
    print("  RUTA ANDINA - PRODUCTOR AUTOMATICO DE TRAILER OFICIAL STEAM (1080p PRO)")
    print("==========================================================================\n")
    repo = _detect_repo()
    print(f"[REPO DETECTADO] {repo}")
    _sync_steam_overlays(repo)

    exports_dir = repo / "exports"
    audio_dir = repo / "assets" / "audio"
    steam_ui = repo / "assets" / "ui" / "steam"
    exports_dir.mkdir(parents=True, exist_ok=True)

    ffmpeg_bin = _ensure_ffmpeg()
    usar_edge = _ensure_edge_tts()
    durs = TRAILER_CONFIG["duraciones"]

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        clips = _grabar_6_clips_reales(repo, tmp)

        print("[EDICION VIDEO] Ensamblando 10 bloques cinematograficos 1080p...")
        plan_video = [
            ("card", steam_ui / "steam_title_card_1.png", durs["card_1"], True),
            ("clip", clips["clip_01_intro"], 1.4, durs["intro"], steam_ui / "overlay_01_intro.png"),
            ("clip", clips["clip_02_valle_f9"], 4.0, durs["valle_f9"], steam_ui / "overlay_02_valle.png"),
            ("card", steam_ui / "steam_title_card_2.png", durs["card_2"], False),
            ("clip", clips["clip_03_cabina"], 4.0, durs["cabina"], steam_ui / "overlay_03_cabina.png"),
            ("clip", clips["clip_04_canon"], 4.0, durs["canon"], steam_ui / "overlay_04_canon.png"),
            ("card", steam_ui / "steam_title_card_3.png", durs["card_3"], True),
            ("clip", clips["clip_05_ticlio"], 4.0, durs["ticlio"], steam_ui / "overlay_05_ticlio.png"),
            ("clip", clips["clip_06_titicaca"], 4.0, durs["titicaca"], steam_ui / "overlay_06_titicaca.png"),
            ("card", steam_ui / "steam_trailer_endcard.png", durs["endcard"], True),
        ]

        segs: list[Path] = []
        marcas_t: list[float] = []
        t_acum = 0.0
        for idx_s, item in enumerate(plan_video):
            marcas_t.append(t_acum)
            out_s = tmp / f"seg_{idx_s:02d}.mp4"
            if item[0] == "card":
                _, img_p, dur_s, z_in = item
                _render_card_segment(ffmpeg_bin, img_p, dur_s, out_s, z_in)
                t_acum += dur_s
            else:
                _, cl_p, st_s, dur_s, ov_p = item
                _render_clip_with_overlay(ffmpeg_bin, cl_p, st_s, dur_s, ov_p, out_s)
                t_acum += dur_s
            segs.append(out_s)

        concat_txt = tmp / "concat.txt"
        concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in segs) + "\n", encoding="utf-8")
        video_mudo = tmp / "trailer_video_1080p.mp4"
        subprocess.run(
            [ffmpeg_bin, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(video_mudo)],
            check=True,
            capture_output=True,
            creationflags=NO_WIN,
        )
        print(f"[VIDEO 1080p OK] Duracion total: {t_acum:.1f} segundos.")

        print("[LOCUCION] Generando 6 dialogos sincronizados en espanol peruano...")
        tiempos_voz = [marcas_t[1] + 0.2, marcas_t[2] + 0.2, marcas_t[4] + 0.2, marcas_t[5] + 0.2, marcas_t[7] + 0.2, marcas_t[9] + 0.3]
        voces_listas: list[tuple[int, Path]] = []
        for idx_v, (t_sec, frase) in enumerate(zip(tiempos_voz, TRAILER_CONFIG["dialogos"])):
            w_out = _sintetizar_linea_voz(frase, tmp / f"voz_{idx_v:02d}.wav", ffmpeg_bin, usar_edge)
            if w_out and w_out.exists():
                voces_listas.append((int(t_sec * 1000), w_out))
        print(f"[LOCUCION OK] {len(voces_listas)}/{len(TRAILER_CONFIG['dialogos'])} pistas de voz listas.")

        print("[MEZCLA MASTER] Mezclando musica rock andino + 8 SFX + locucion con loudnorm...")
        bgm_wav = audio_dir / "bgm_trailer_andino_rock.wav"
        sfx_events = [
            (int((marcas_t[1] + 0.1) * 1000), audio_dir / "sfx_roger_beep.wav", 0.72),
            (int((marcas_t[2] - 0.3) * 1000), audio_dir / "sfx_trailer_whoosh_hit.wav", 0.78),
            (int((marcas_t[4] + 2.4) * 1000), audio_dir / "sfx_bocina_andina.wav", 0.85),
            (int((marcas_t[5] + 0.4) * 1000), audio_dir / "sfx_nitro_boost.wav", 0.70),
            (int((marcas_t[6] - 0.2) * 1000), audio_dir / "sfx_trailer_whoosh_hit.wav", 0.80),
            (int((marcas_t[7] + 1.8) * 1000), audio_dir / "sfx_frenos_chirrido.wav", 0.65),
            (int((marcas_t[8] + 2.2) * 1000), audio_dir / "sfx_entrega_exito.wav", 0.78),
            (int((marcas_t[9] + 0.2) * 1000), audio_dir / "sfx_logro_steam.wav", 0.90),
        ]

        ff_inputs = ["-i", str(video_mudo), "-stream_loop", "-1", "-i", str(bgm_wav)]
        f_chains = [
            f"[1:a]atrim=0:{t_acum:.2f},afade=t=in:st=0:d=0.4,afade=t=out:st={max(1.0, t_acum - 2.0):.2f}:d=2.0,volume={TRAILER_CONFIG['volumen_musica']:.2f}[bgm]"
        ]
        mix_tags = ["[bgm]"]
        in_idx = 2

        for delay_ms, sfx_p, vol in sfx_events:
            if sfx_p.exists():
                ff_inputs.extend(["-i", str(sfx_p)])
                tag = f"sfx{in_idx}"
                d_safe = max(0, delay_ms)
                f_chains.append(f"[{in_idx}:a]adelay={d_safe}|{d_safe},volume={vol:.2f}[{tag}]")
                mix_tags.append(f"[{tag}]")
                in_idx += 1

        for delay_ms, voz_p in voces_listas:
            ff_inputs.extend(["-i", str(voz_p)])
            tag = f"voz{in_idx}"
            d_safe = max(0, delay_ms)
            f_chains.append(f"[{in_idx}:a]adelay={d_safe}|{d_safe},volume={TRAILER_CONFIG['volumen_voz']:.2f}[{tag}]")
            mix_tags.append(f"[{tag}]")
            in_idx += 1

        f_chains.append(
            f"{''.join(mix_tags)}amix=inputs={len(mix_tags)}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9[aout]"
        )

        out_16x9 = exports_dir / "TRAILER_STEAM_OFICIAL_16x9_1080p.mp4"
        subprocess.run(
            [
                ffmpeg_bin, "-y",
                *ff_inputs,
                "-filter_complex", ";".join(f_chains),
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest",
                str(out_16x9),
            ],
            check=True,
            capture_output=True,
            creationflags=NO_WIN,
        )
        print(f"\n[TRAILER STEAM 16:9 1080p LISTO] {out_16x9}")

        out_9x16 = exports_dir / "TRAILER_REDES_9x16_VERTICAL.mp4"
        vf_vert = (
            "[0:v]split=2[bg][fg];"
            "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=18:2[bgb];"
            "[fg]scale=1080:-1:flags=lanczos[fgs];"
            "[bgb][fgs]overlay=(W-w)/2:(H-h)/2,format=yuv420p[vout]"
        )
        subprocess.run(
            [
                ffmpeg_bin, "-y",
                "-i", str(out_16x9),
                "-filter_complex", vf_vert,
                "-map", "[vout]", "-map", "0:a",
                "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-c:a", "copy", "-movflags", "+faststart",
                str(out_9x16),
            ],
            check=True,
            capture_output=True,
            creationflags=NO_WIN,
        )
        print(f"[TRAILER REDES 9:16 VERTICAL LISTO] {out_9x16}")
        print(f"\n[EXITO TOTAL] Ambos trailers guardados en {exports_dir}")


if __name__ == "__main__":
    main()
