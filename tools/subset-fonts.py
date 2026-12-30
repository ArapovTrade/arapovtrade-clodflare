"""Run with fonttools 4.69.1 and brotli 1.2.0+ to rebuild the small UI fonts."""
from pathlib import Path
from io import BytesIO
from fontTools import subset
from fontTools.ttLib import TTFont

REPO = Path(__file__).resolve().parents[1]
ROOT = REPO / "public/assets/fonts/Lato"
# Keep one source of truth for the browser and the subset. Uncommon characters
# still use the complete original face with disjoint ranges in the external CSS.
CSS = (REPO / "src/styles.scss").read_text()
RANGES = CSS.split("$lato-ui-range:", 1)[1].split(";", 1)[0]
CHARSET = subset.parse_unicodes(RANGES.replace("U+", ""))


def make_subset(style):
    font = TTFont(ROOT / f"Lato-{style}.woff2", recalcTimestamp=False)
    original = {c: font["hmtx"][name] for c, name in font.getBestCmap().items() if c in CHARSET}
    options = subset.Options()
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    # Preserve normal shaping, kerning, hinting and tabular numbers used by the course.
    options.layout_features.append("tnum")
    options.recalc_timestamp = False
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=CHARSET)
    subsetter.subset(font)
    # Retain original copyright and OFL notices, give modified fonts a new name.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 18, 21, 25):
            family = "ArapovUI" if record.nameID in (3, 6, 25) else "Arapov UI"
            record.string = record.toUnicode().replace("Lato", family).encode(record.getEncoding())
    target = ROOT / f"ArapovUI-v3-{style}.woff2"
    buffer = BytesIO()
    font.save(buffer)
    data = buffer.getvalue()
    if target.exists() and target.read_bytes() != data:
        raise ValueError(f"Immutable font {target.name} changed; create a new font version")
    if not target.exists():
        target.write_bytes(data)
    result = TTFont(target)
    assert {c: result["hmtx"][name] for c, name in result.getBestCmap().items()} == original
    print(target.name, target.stat().st_size, "bytes")


if __name__ == "__main__":
    for face in ("Regular", "SemiBold", "Light", "LightItalic", "SemiBoldItalic"):
        make_subset(face)
