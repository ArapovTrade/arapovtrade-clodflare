"""Generate content-addressed full Lato fallback appended to the original Google font stylesheet.
Run after subset-fonts.py; retain all old immutable CSS assets. This only describes
glyph coverage, preserving the original complete font files.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from hashlib import sha256

ROOT = Path(__file__).resolve().parents[1]
LATO = ROOT / "public/assets/fonts/Lato"
GOOGLE = ROOT / "public/assets/fonts/google-webfonts"
FACES = [("Regular",400,"normal"),("SemiBold",700,"normal"),("LightItalic",400,"italic"),("Light",300,"normal"),("SemiBoldItalic",500,"italic")]

def ranges(codepoints):
    groups = []
    for point in sorted(codepoints):
        if groups and point == groups[-1][-1] + 1:
            groups[-1].append(point)
        else:
            groups.append([point])
    return ",".join("U+"+format(g[0],"X")+("-"+format(g[-1],"X") if len(g)>1 else "") for g in groups)

def bundle():
    result = (GOOGLE/"webfonts.css").read_bytes()+b"\n"
    for face, weight, style in FACES:
        full=set(TTFont(LATO/f"Lato-{face}.woff2").getBestCmap())
        small=set(TTFont(LATO/f"ArapovUI-v3-{face}.woff2").getBestCmap())
        assert small <= full
        result += (f"@font-face{{font-family:'Lato';src:url(/assets/fonts/Lato/Lato-{face}.woff2) format('woff2');"
                   f"font-weight:{weight};font-style:{style};font-display:swap;unicode-range:{ranges(full-small)};}}\n").encode()
    return result

if __name__ == "__main__":
    import sys
    data=bundle(); name="webfonts-"+sha256(data).hexdigest()[:12]+".css"; dest=GOOGLE/name
    if "--check" in sys.argv:
        assert dest.read_bytes()==data and name in (ROOT/"src/index.html").read_text()
    else:
        dest.write_bytes(data)
    print(name,len(data))
