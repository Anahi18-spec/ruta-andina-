from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
EXPORTS_DIR = ROOT / "exports"
MANIFEST_PATH = EXPORTS_DIR / "trailer_manifest.json"


def _check_ffmpeg() -> str:
    ff = shutil.which("ffmpeg")
    if not ff:
        print("[ERROR] FFmpeg no esta instalado en PATH. Instala con: winget install Gyan.FFmpeg")
        sys.exit(1)
    return ff


def _resolve_media_path(raw_path: str, base_dirs: list[Path]) -> Path:
    candidate = Path(raw_path)
    if candidate.is_absolute():
        return candidate
    for base in base_dirs:
        resolved = base / candidate
        if resolved.exists():
            return resolved
    return base_dirs[0] / candidate


def _build_trailer(
    ffmpeg_bin: str,
    clips: list[dict],
    audio_path: Path | None,
    out_file: Path,
    width: int,
    height: int,
    base_dirs: list[Path],
    dry_run: bool = False,
) -> list[str]:
    valid_clips: list[Path] = []
    for c in clips:
        raw = c.get("file", "") if isinstance(c, dict) else ""
        if not raw:
            continue
        resolved = _resolve_media_path(raw, base_dirs)
        if resolved.exists():
            valid_clips.append(resolved)

    if not valid_clips:
        print(f"[AVISO] Ningun clip existe en disco para {out_file.name}.")
        return []

    cmd = [ffmpeg_bin, "-y"]
    for clip_path in valid_clips:
        cmd.extend(["-i", str(clip_path)])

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
    if dry_run:
        print(f"[DRY-RUN] {' '.join(cmd)}")
        return cmd

    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    if res.returncode != 0:
        print(f"[ERROR FFMPEG] {res.stderr[-800:]}")
        sys.exit(1)
    print(f"[TRAILER OK] Generado {out_file} ({width}x{height} @ 60 FPS)")
    return cmd


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description="Ensamblador FFmpeg de trailers para Ruta Andina")
    parser.add_argument("--manifest", type=Path, default=MANIFEST_PATH)
    parser.add_argument("--output-dir", type=Path, default=None)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)

    manifest_path = args.manifest.resolve()
    out_dir = (args.output_dir or manifest_path.parent).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    ffmpeg_bin = _check_ffmpeg()
    if args.check:
        print(f"[CHECK OK] root={ROOT} exports={EXPORTS_DIR} ffmpeg={ffmpeg_bin}")
        return

    if not manifest_path.exists():
        print(f"[INFO] Aun no existe {manifest_path}. Graba clips con camara F9 y registra el manifiesto segun docs/GUIA_TRAILER_F9.md")
        return

    data = json.loads(manifest_path.read_text(encoding="utf-8-sig"))
    clips = data.get("clips", [])
    audio_raw = data.get("music_track", "")
    base_dirs = [manifest_path.parent, EXPORTS_DIR, ROOT]
    audio_path = _resolve_media_path(audio_raw, base_dirs) if audio_raw else None

    _build_trailer(ffmpeg_bin, clips, audio_path, out_dir / "trailer_steam_16x9.mp4", 1920, 1080, base_dirs, dry_run=args.dry_run)
    _build_trailer(ffmpeg_bin, clips, audio_path, out_dir / "trailer_redes_9x16.mp4", 1080, 1920, base_dirs, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
