import io
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "assets" / "img" / "_raw"
OUT = ROOT / "assets" / "img"

TARGETS = {
    "living-room-after-clean": (1200, 760),
    "kitchen-deep-clean": (1600, 700),
    "move-out-empty-room": (900, 1100),
    "office-cleaning-desks": (1400, 900),
    "team-folding-towels": (1000, 1250),
}


def main():
    if not RAW.exists():
        raise SystemExit(f"Missing folder: {RAW}")
    for stem, size in TARGETS.items():
        matches = sorted(
            p
            for p in RAW.iterdir()
            if p.is_file()
            and p.stem.lower() == stem
            and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
        )
        if not matches:
            raise SystemExit(f"Missing source for {stem}")
        image = Image.open(matches[0]).convert("RGB")
        image = ImageOps.fit(image, size, Image.Resampling.LANCZOS, centering=(0.5, 0.5))
        buffer = io.BytesIO()
        image.save(buffer, format="WEBP", quality=85, method=6)
        (OUT / f"{stem}.webp").write_bytes(buffer.getvalue())
        print(f"Wrote {stem}.webp {size[0]}x{size[1]}")


if __name__ == "__main__":
    main()
