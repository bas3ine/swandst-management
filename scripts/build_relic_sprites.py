"""Pack relic icons into one sprite sheet per kingdom.

Run from web/: python3 scripts/build_relic_sprites.py
Reads assets/relic-icons/<id>.webp and src/data/relics.json, writes
public/relics/sprites/<kingdom>.webp and src/data/relic-sprites.json.
"""

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "assets" / "relic-icons"
OUT_DIR = ROOT / "public" / "relics" / "sprites"
META = ROOT / "src" / "data" / "relic-sprites.json"
TILE = 128
COLUMNS = 10


def main() -> None:
    relics = json.loads((ROOT / "src" / "data" / "relics.json").read_text())["relics"]
    kingdoms: dict[str, list[str]] = {}
    for relic in relics:
        kingdoms.setdefault(relic["kingdom"], []).append(relic["id"])

    OUT_DIR.mkdir(exist_ok=True)
    meta: dict = {"tile": TILE, "columns": COLUMNS, "sheets": {}, "index": {}}
    for kingdom, ids in kingdoms.items():
        rows = -(-len(ids) // COLUMNS)
        sheet = Image.new("RGBA", (COLUMNS * TILE, rows * TILE), (0, 0, 0, 0))
        for i, relic_id in enumerate(ids):
            icon = Image.open(ICONS / f"{relic_id}.webp").convert("RGBA")
            icon.thumbnail((TILE, TILE))
            x = (i % COLUMNS) * TILE + (TILE - icon.width) // 2
            y = (i // COLUMNS) * TILE + (TILE - icon.height) // 2
            sheet.paste(icon, (x, y), icon)
            meta["index"][relic_id] = [kingdom, i]
        sheet.save(OUT_DIR / f"{kingdom}.webp", "WEBP", quality=88, method=6)
        meta["sheets"][kingdom] = {"file": f"/relics/sprites/{kingdom}.webp", "rows": rows}
        print(kingdom, len(ids), "icons ->", (OUT_DIR / f"{kingdom}.webp").stat().st_size // 1024, "KB")

    META.write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    main()
