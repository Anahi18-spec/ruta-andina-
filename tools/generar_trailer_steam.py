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

ROOT = Path(__file__).resolve().parent.parent
EXPORTS = ROOT / "exports"
AUDIO_DIR = ROOT / "assets" / "audio"
STEAM_UI = ROOT / "assets" / "ui" / "steam"
PORT = int(os.environ.get("TRAILER_PORT", "5185"))
NO_WIN = 0x08000000 if os.name == "nt" else 0
HTTP = "http:" + chr(47) * 2


def _esperar_servidor(url: str, timeout_s: float = 15.0) -> bool:
    fin = time.time() + timeout_s
    while time.time() < fin:
        try:
            with urllib.request.urlopen(url, timeout=1.5) as r:
                if r.status == 200:
                    return True
        except Exception:
            pass
        time.sleep(0.25)
    return False


def _generar_locucion_wav(texto: str, destino_mp3_o_wav: Path, ffmpeg_bin: str) -> Path | None:
    wav_final = destino_mp3_o_wav.with_suffix(".wav")
    tmp_mp3 = destino_mp3_o_wav.with_suffix(".mp3")

    try:
        import edge_tts

        async def _synth() -> None:
            voz = os.environ.get("TRAILER_VOICE", "es-PE-AlexNeural")
            comm = edge_tts.Communicate(texto, voz, rate="+6%", pitch="-2Hz")
            await comm.save(str(tmp_mp3))

        asyncio.run(_synth())
        if tmp_mp3.exists() and tmp_mp3.stat().st_size > 1000:
            subprocess.run(
                [ffmpeg_bin, "-y", "-i", str(tmp_mp3), "-ar", "44100", "-ac", "2", str(wav_final)],
                capture_output=True,
                creationflags=NO_WIN,
                check=True,
            )
            tmp_mp3.unlink(missing_ok=True)
            print("[LOCUCION OK] Voz neuronal generada con edge-tts (es-PE-AlexNeural).")
            return wav_final
    except Exception as exc:
        print(f"[AVISO LOCUCION] edge-tts no disponible ({exc}), intentando voz local de Windows SAPI...")

    if os.name == "nt":
        ps_text = texto.replace("'", "''")
        ps_cmd = (
            "Add-Type -AssemblyName System.Speech; "
            "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            "$v = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'es-*' } | Select-Object -First 1; "
            "if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }; "
            "$s.Rate = 1; "
            f"$s.SetOutputToWaveFile('{str(wav_final)}'); "
            f"$s.Speak('{ps_text}'); "
            "$s.Dispose();"
        )
        res = subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], capture_output=True, creationflags=NO_WIN)
        if res.returncode == 0 and wav_final.exists() and wav_final.stat().st_size > 1000:
            print("[LOCUCION OK] Voz local en espanol generada con Windows SAPI.")
            return wav_final

    print("[AVISO LOCUCION] Sin motor TTS disponible; el trailer se ensamblara con musica + SFX + titulos cineticos.")
    return None


def _grabar_tomas_reales_gameplay(tmp_dir: Path) -> list[Path]:
    node_bin = shutil.which("node")
    if not node_bin:
        raise RuntimeError("Node.js no encontrado en PATH.")

    rec_script = tmp_dir / "record_trailer_clips.mjs"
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

  const clips = [];
  const grabacion = async (nombre, accionFn) => {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: OUT_DIR, size: { width: 1280, height: 720 } }
    });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(1200);
    await accionFn(page);
    const vid = page.video();
    await ctx.close();
    const ruta = await vid.path();
    const destino = path.join(OUT_DIR, `${nombre}.webm`);
    fs.renameSync(ruta, destino);
    clips.push(destino);
  };

  await grabacion('clip_01_intro_choza', async (page) => {
    const btn = page.locator('[data-slot-id="SLOT_1"], button:has-text("Nueva Partida"), button:has-text("Cargar Partida"), button:has-text("Jugar")').first();
    if (await btn.count()) {
      try { await btn.click({ timeout: 2500 }); } catch {}
    }
    await page.waitForTimeout(5200);
  });

  await grabacion('clip_02_conduccion_valle', async (page) => {
    const btn = page.locator('[data-slot-id="SLOT_1"], button:has-text("Nueva Partida"), button:has-text("Cargar Partida"), button:has-text("Jugar")').first();
    if (await btn.count()) {
      try { await btn.click({ timeout: 2500 }); } catch {}
    }
    await page.waitForTimeout(700);
    await page.keyboard.press('Space');
    await page.waitForTimeout(1400);
    await page.keyboard.press('F9');
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1600);
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(900);
    await page.keyboard.up('KeyA');
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1100);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('KeyH');
    await page.waitForTimeout(1400);
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');
  });

  await grabacion('clip_03_accion_hud_y_curvas', async (page) => {
    const btn = page.locator('[data-slot-id="SLOT_1"], button:has-text("Nueva Partida"), button:has-text("Cargar Partida"), button:has-text("Jugar")').first();
    if (await btn.count()) {
      try { await btn.click({ timeout: 2500 }); } catch {}
    }
    await page.waitForTimeout(700);
    await page.keyboard.press('Space');
    await page.waitForTimeout(1400);
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await page.waitForTimeout(1800);
    await page.keyboard.press('KeyC');
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1200);
    await page.keyboard.up('KeyD');
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(1200);
    await page.keyboard.up('KeyA');
    await page.keyboard.press('KeyH');
    await page.waitForTimeout(1000);
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');
  });

  await browser.close();
  console.log(JSON.stringify(clips));
}

run().catch((err) => { console.error(err); process.exit(1); });
"""
    rec_script.write_text(rec_code, encoding="utf-8")

    srv = subprocess.Popen(
        [node_bin, str(ROOT / "server.js")],
        cwd=str(ROOT),
        env={**os.environ, "PORT": str(PORT)},
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=NO_WIN,
    )
    url = f"{HTTP}127.0.0.1:{PORT}/"
    try:
        if not _esperar_servidor(url):
            raise RuntimeError(f"server.js no respondio en {url}")
        print("[GRABACION] Capturando gameplay real en Chromium (Intro + Camara F9 + Accion HUD)...")
        res = subprocess.run(
            [node_bin, str(rec_script), str(ROOT), str(tmp_dir), url],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="ignore",
            creationflags=NO_WIN,
        )
        if res.returncode != 0:
            raise RuntimeError(f"Error grabando clips: {res.stderr or res.stdout}")
        lines = [ln.strip() for ln in res.stdout.splitlines() if ln.strip().startswith("[")]
        clip_paths = [Path(p) for p in json.loads(lines[-1])]
        print(f"[GRABACION OK] {len(clip_paths)} clips WebGL grabados.")
        return clip_paths
    finally:
        srv.terminate()


def _preparar_segmento_imagen(ffmpeg_bin: str, img_path: Path, dur: float, out_mp4: Path, zoom_dir: str = "in") -> None:
    z_expr = "min(zoom+0.0012,1.12)" if zoom_dir == "in" else "max(1.12-0.0012*on,1.0)"
    vf = (
        f"scale=1920:1080:flags=neighbor,"
        f"zoompan=z='{z_expr}':d={int(dur * 30)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080:fps=30,"
        f"fade=t=in:st=0:d=0.35,fade=t=out:st={max(0.1, dur - 0.35):.2f}:d=0.35,format=yuv420p"
    )
    subprocess.run(
        [ffmpeg_bin, "-y", "-loop", "1", "-i", str(img_path), "-t", str(dur), "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-an", str(out_mp4)],
        check=True,
        capture_output=True,
        creationflags=NO_WIN,
    )


def _preparar_segmento_video(ffmpeg_bin: str, clip_path: Path, inicio: float, dur: float, out_mp4: Path, banner_texto: str = "") -> None:
    vf_parts = [
        "scale=1920:1080:flags=neighbor",
        "fps=30",
        "eq=contrast=1.08:saturation=1.12",
        "fade=t=in:st=0:d=0.25",
        f"fade=t=out:st={max(0.1, dur - 0.25):.2f}:d=0.25",
    ]
    if banner_texto:
        limpio = banner_texto.replace(":", " ").replace("'", "")
        vf_parts.append(
            f"drawbox=x=0:y=930:w=1920:h=92:color=black@0.72:t=fill"
        )
        vf_parts.append(
            f"drawtext=text='{limpio}':fontcolor=0xFFD040:fontsize=46:x=(w-text_w)/2:y=952:borderw=3:bordercolor=black"
        )
    vf_parts.append("format=yuv420p")
    subprocess.run(
        [ffmpeg_bin, "-y", "-ss", str(inicio), "-i", str(clip_path), "-t", str(dur), "-vf", ",".join(vf_parts), "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-an", str(out_mp4)],
        check=True,
        capture_output=True,
        creationflags=NO_WIN,
    )


def main() -> None:
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        print("[ERROR] FFmpeg no encontrado en PATH. Instala FFmpeg (ej: winget install Gyan.FFmpeg) y vuelve a ejecutar.")
        sys.exit(1)

    EXPORTS.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        clips = _grabar_tomas_reales_gameplay(tmp)

        segs = []
        c1, c2, c3, endc = (
            STEAM_UI / "steam_title_card_1.png",
            STEAM_UI / "steam_title_card_2.png",
            STEAM_UI / "steam_title_card_3.png",
            STEAM_UI / "steam_trailer_endcard.png",
        )

        s0 = tmp / "seg00.mp4"
        _preparar_segmento_imagen(ffmpeg_bin, c1, 2.8, s0, "in")
        segs.append(s0)

        s1 = tmp / "seg01.mp4"
        _preparar_segmento_video(ffmpeg_bin, clips[0], 0.5, 4.5, s1, "COMIENZA EN TU CHOZA CON S/ 50")
        segs.append(s1)

        s2 = tmp / "seg02.mp4"
        _preparar_segmento_imagen(ffmpeg_bin, c2, 2.4, s2, "out")
        segs.append(s2)

        s3 = tmp / "seg03.mp4"
        _preparar_segmento_video(ffmpeg_bin, clips[1], 1.5, 5.2, s3, "FISICA DE CARGA Y SUSPENSION ARCADE")
        segs.append(s3)

        s4 = tmp / "seg04.mp4"
        _preparar_segmento_imagen(ffmpeg_bin, c3, 2.4, s4, "in")
        segs.append(s4)

        s5 = tmp / "seg05.mp4"
        _preparar_segmento_video(ffmpeg_bin, clips[2], 1.5, 5.5, s5, "10 BIOMAS - 4 VEHICULOS - ESTILO GOLDSRC 1998")
        segs.append(s5)

        s6 = tmp / "seg06.mp4"
        _preparar_segmento_imagen(ffmpeg_bin, endc, 4.2, s6, "in")
        segs.append(s6)

        concat_list = tmp / "concat.txt"
        concat_list.write_text("\n".join(f"file '{p.as_posix()}'" for p in segs) + "\n", encoding="utf-8")

        video_mudo = tmp / "video_mudo.mp4"
        subprocess.run(
            [ffmpeg_bin, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(video_mudo)],
            check=True,
            capture_output=True,
            creationflags=NO_WIN,
        )

        guion_locutor = (
            "En las carreteras mas extremas de los Andes peruanos, cada entrega cuenta. "
            "Arranca desde tu humilde choza de adobe con cincuenta soles en el bolsillo. "
            "Domina la carga viva en tu tolva, controla los frenos termicos y vence al soroche en la altura. "
            "Esquiva trenes, huaicos, llamas y radares de transito en diez biomas unicos con estetica clasica GoldSrc. "
            "Ruta Andina, Edicion Definitiva. Anadelo hoy a tu lista de deseados en Steam."
        )
        voz_wav = _generar_locucion_wav(guion_locutor, tmp / "locutor", ffmpeg_bin)

        bgm_wav = AUDIO_DIR / "bgm_trailer_andino_rock.wav"
        sfx_whoosh = AUDIO_DIR / "sfx_trailer_whoosh_hit.wav"
        sfx_horn = AUDIO_DIR / "sfx_bocina_andina.wav"
        sfx_nitro = AUDIO_DIR / "sfx_nitro_boost.wav"
        sfx_logro = AUDIO_DIR / "sfx_logro_steam.wav"

        inputs = ["-i", str(video_mudo), "-i", str(bgm_wav), "-i", str(sfx_whoosh), "-i", str(sfx_horn), "-i", str(sfx_nitro), "-i", str(sfx_logro)]
        f_chains = [
            "[1:a]volume=0.45[bgm]",
            "[2:a]adelay=2600|2600,volume=0.75[w1]",
            "[3:a]adelay=11200|11200,volume=0.80[horn]",
            "[4:a]adelay=17500|17500,volume=0.72[nitro]",
            "[5:a]adelay=23200|23200,volume=0.85[logro]",
        ]
        mix_labels = "[bgm][w1][horn][nitro][logro]"
        mix_n = 5

        if voz_wav and voz_wav.exists():
            inputs.extend(["-i", str(voz_wav)])
            f_chains.append("[6:a]adelay=600|600,volume=1.35[voz]")
            mix_labels += "[voz]"
            mix_n = 6

        f_chains.append(f"{mix_labels}amix=inputs={mix_n}:duration=first:dropout_transition=2,loudnorm[aout]")

        out_16x9 = EXPORTS / "TRAILER_STEAM_16x9_1080p.mp4"
        subprocess.run(
            [
                ffmpeg_bin, "-y",
                *inputs,
                "-filter_complex", ";".join(f_chains),
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
                str(out_16x9),
            ],
            check=True,
            capture_output=True,
            creationflags=NO_WIN,
        )
        print(f"[TRAILER STEAM 16:9 OK] {out_16x9}")

        out_9x16 = EXPORTS / "TRAILER_REDES_9x16_VERTICAL.mp4"
        vf_vert = (
            "[0:v]split=2[bg][fg];"
            "[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=16:2[bgb];"
            "[fg]scale=1080:-1:flags=neighbor[fgs];"
            "[bgb][fgs]overlay=(W-w)/2:(H-h)/2,format=yuv420p[vout]"
        )
        subprocess.run(
            [
                ffmpeg_bin, "-y",
                "-i", str(out_16x9),
                "-filter_complex", vf_vert,
                "-map", "[vout]", "-map", "0:a",
                "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-c:a", "copy",
                str(out_9x16),
            ],
            check=True,
            capture_output=True,
            creationflags=NO_WIN,
        )
        print(f"[TRAILER REDES 9:16 OK] {out_9x16}")


if __name__ == "__main__":
    main()
