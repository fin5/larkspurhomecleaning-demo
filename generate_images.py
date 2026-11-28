import base64
import io
import json
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parent
ENV = ROOT / ".env"
OUT = ROOT / "assets" / "img"
MODEL = "gpt-image-2.5-sunburst"
ENDPOINT = "https://api.openai.com/v1/images/generations"

STYLE = (
    "Editorial interior photograph for \"Larkspur Home Cleaning\", a family-run "
    "cleaning service in Ann Arbor, Michigan. Warm cream and sand tones, soft "
    "forest-green accents, natural late-morning daylight, calm believable real "
    "home, 35mm lens, gentle film grain, shallow depth of field, no text, no "
    "watermark, no logos, no purple or blue glow, no harsh cleaning chemicals. "
)

IMAGES = [
    (
        "living-room-after-clean.webp",
        (1200, 760),
        (1216, 768),
        "Sunlit living room after cleaning: tidy linen sofa, woven jute rug, clean oak floor, neatly stacked books, soft curtains, airy and calm, no people.",
    ),
    (
        "kitchen-deep-clean.webp",
        (1600, 700),
        (1600, 704),
        "Deep-cleaned kitchen: wiped counters, gleaming stainless sink, tiled backsplash, warm wood cabinets, neutral ceramics on an open shelf, soft daylight, no people.",
    ),
    (
        "move-out-empty-room.webp",
        (900, 1100),
        (896, 1104),
        "Empty apartment room before handover: freshly cleaned hardwood floor, bare walls, two neat moving boxes in the corner, vertical composition, no people.",
    ),
    (
        "office-cleaning-desks.webp",
        (1400, 900),
        (1392, 896),
        "Small tidy office after an after-hours clean: aligned desks, wiped surfaces, two modest plants, warm neutral palette, soft window light, no people, no brand logos.",
    ),
    (
        "team-folding-towels.webp",
        (1000, 1250),
        (992, 1248),
        "Close-up of two cleaners folding crisp white and sage towels in a bright utility room, no faces, vertical editorial crop.",
    ),
]


def load_key():
    if ENV.exists():
        for line in ENV.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("OPENAI_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def generate(key, prompt, size):
    body = json.dumps(
        {
            "model": MODEL,
            "prompt": STYLE + prompt,
            "n": 1,
            "size": f"{size[0]}x{size[1]}",
            "quality": "high",
            "output_format": "webp",
            "output_compression": 85,
            "background": "opaque",
        }
    ).encode("utf-8")
    request = Request(
        ENDPOINT,
        data=body,
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    for attempt in range(3):
        try:
            with urlopen(request, timeout=240) as response:
                payload = json.loads(response.read().decode("utf-8"))
            return base64.b64decode(payload["data"][0]["b64_json"])
        except HTTPError as error:
            detail = error.read().decode("utf-8", "replace")
            if error.code in (429, 500, 502, 503, 504) and attempt < 2:
                time.sleep(2**attempt * 3)
                continue
            raise RuntimeError(f"HTTP {error.code}: {detail[:400]}") from error
        except URLError as error:
            if attempt < 2:
                time.sleep(2**attempt * 3)
                continue
            raise RuntimeError(f"Network error: {error}") from error
    raise RuntimeError("Generation failed")


def main():
    key = load_key()
    if not key:
        raise SystemExit("Missing OPENAI_API_KEY in .env")
    results = {}
    for name, target, request_size, prompt in IMAGES:
        print(f"Generating {name}...")
        raw = generate(key, prompt, request_size)
        image = Image.open(io.BytesIO(raw)).convert("RGB")
        image = image.resize(target, Image.Resampling.LANCZOS)
        buffer = io.BytesIO()
        image.save(buffer, format="WEBP", quality=85, method=6)
        results[name] = buffer.getvalue()
    OUT.mkdir(parents=True, exist_ok=True)
    for name, data in results.items():
        (OUT / name).write_bytes(data)
        print(f"Wrote {name} ({len(data) // 1024} KB)")


if __name__ == "__main__":
    main()
