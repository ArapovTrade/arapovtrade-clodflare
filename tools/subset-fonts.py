"""Run with fonttools 4.69.1 and brotli 1.2.0+ to rebuild the small UI fonts."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1] / "public/assets/fonts/Lato"
# Latin, Russian, Ukrainian, punctuation, currencies and the symbols in lessons.
# styles.scss falls back to the unchanged full face for all other characters.
RANGES = "0020-00FF,0100-017F,02BC,0300-0308,0327,0391-03C9,0400-045F,0490-0491,2000-206F,2080-2089,20A0-20CF,2116,2122,2190-2199,2212,221A,221E,2248,2260,2264-2265"
CHARSET = subset.parse_unicodes(RANGES)


def make_subset(style):
    font = TTFont(ROOT / f"Lato-{style}.woff2", recalcTimestamp=False)
    original = {c: font["hmtx"][name] for c, name in font.getBestCmap().items() if c in CHARSET}
    options = subset.Options()
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.layout_features = ["*"]
    options.recalc_timestamp = False
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=CHARSET)
    subsetter.subset(font)
    # Retain original copyright and OFL notices, give modified fonts a new name.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 18, 21, 25):
            family = "ArapovUI" if record.nameID in (3, 6, 25) else "Arapov UI"
            record.string = record.toUnicode().replace("Lato", family).encode(record.getEncoding())
    target = ROOT / f"ArapovUI-{style}.woff2"
    font.save(target)
    result = TTFont(target)
    assert {c: result["hmtx"][name] for c, name in result.getBestCmap().items()} == original
    print(target.name, target.stat().st_size, "bytes")


if __name__ == "__main__":
    for face in ("Regular", "SemiBold", "Light", "LightItalic", "SemiBoldItalic"):
        make_subset(face)
