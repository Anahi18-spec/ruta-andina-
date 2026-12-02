from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXPORTS_DIR = ROOT / "exports"
MANIFEST_PATH = EXPORTS_DIR / "trailer_manifest.json"


def _check_ffmpeg() -> str:
    ff = shutil.which("ffmpeg")
    if not ff:
        print("[ERROR] FFmpeg no esta instalado en PATH. Instala con: winget install Gyan.FFmpeg")
        sys.exit(1)
    return ff


def _build_trailer(ffmpeg_bin: str, clips: list[dict], audio_path: Path | None, out_file: Path, width: int, height: int) -> None:
    valid_clips = [c for c in clips if Path(c["file"]).exists()]
    if not valid_clips:
        print(f"[AVISO] Ningun clip existe en disco para {out_file.name}.")
        return

    cmd = [ffmpeg_bin, "-y"]
    for c in valid_clips:
        cmd.extend(["-i", str(Path(c["file"]))])

    has_audio = bool(audio_path and audio_path.exists())
    if has_audio:
        cmd.extend(["-i", str(audio_path)])

    filter_parts = []
    concat_inputs = []
    for idx, _ in enumerate(valid_clips):
        filter_parts.append(
            f"[{idx}:v]scale={width}:{height}:force_original_aspect_ratio=increase,"
            f"crop={width}:{height},fps=60,setsar=1[v{idx}]"
        )
        concat_inputs.append(f"[v{idx}]")

    filter_parts.append(f"{''.join(concat_inputs)}concat=n={len(valid_clips)}:v=1:a=0[vout]")
    cmd.extend(["-filter_complex", ";".join(filter_parts), "-map", "[vout]"])

    if has_audio:
        cmd.extend(["-map", f"{len(valid_clips)}:a", "-shortest", "-c:a", "aac", "-b:a", "192k"])

    cmd.extend(["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-r", "60", str(out_file)])
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    if res.returncode != 0:
        print(f"[ERROR FFMPEG] {res.stderr[-800:]}")
        sys.exit(1)
    print(f"[TRAILER OK] Generado {out_file} ({width}x{height} @ 60 FPS)")


def main() -> None:
    ffmpeg_bin = _check_ffmpeg()
    EXPORTS_DIR.mkdir(parents=True, exist_ok=True)
    if not MANIFEST_PATH.exists():
        print(f"[INFO] Aun no existe {MANIFEST_PATH}. Ejecuta primero: npm run trailer:auto")
        return

    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    clips = data.get("clips", [])
    audio_raw = data.get("music_track", "")
    audio_path = (EXPORTS_DIR / audio_raw) if audio_raw else None

    _build_trailer(ffmpeg_bin, clips, audio_path, EXPORTS_DIR / "trailer_steam_16x9.mp4", 1920, 1080)
    _build_trailer(ffmpeg_bin, clips, audio_path, EXPORTS_DIR / "trailer_redes_9x16.mp4", 1080, 1920)


if __name__ == "__main__":
    main()
