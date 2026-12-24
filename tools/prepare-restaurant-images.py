"""Turn the five pages downloaded from Canva into the files the restaurant page uses.

    python tools/prepare-restaurant-images.py <download.zip or folder>

The download must hold 1..5 (jpg or png) in this order: hero, flatbread, burrata, tomatoes, stacked ingredients.
The three ingredient pages get their black background cut away (only black that touches the edge or the middle of
the picture, so charred crust stays). Needs Pillow: pip install pillow
"""
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "examples" / "demo" / "public" / "restaurant"


def pages(source: Path):
    if source.suffix.lower() == ".zip":
        archive = zipfile.ZipFile(source)
        names = {Path(n).stem: n for n in archive.namelist() if n.lower().endswith((".jpg", ".jpeg", ".png"))}
        read = lambda n: Image.open(archive.open(n))
    else:
        names = {p.stem: p for p in source.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png")}
        read = Image.open
    if "Photo" in names:  # Canva names a page after its title when it has one, and page 1 is titled "Photo"
        names.setdefault("1", names["Photo"])
    missing = [str(i) for i in range(1, 6) if str(i) not in names]
    if missing:
        sys.exit(f"Missing page(s) {', '.join(missing)} in {source}")
    return [read(names[str(i)]).convert("RGB") for i in range(1, 6)]


def centre(image: Image.Image, ratio: float):
    """Crop the middle of the page to width = height * ratio."""
    width = round(image.height * ratio)
    left = (image.width - width) // 2
    return image.crop((left, 0, left + width, image.height))


def cutout(image: Image.Image, threshold=26):
    mask = image.convert("L").point(lambda v: 255 if v > threshold else 0)
    w, h = mask.size
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (w // 2, h // 2)]:
        if mask.getpixel(seed) == 0:
            ImageDraw.floodfill(mask, seed, 128)
    alpha = mask.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    result = image.convert("RGBA")
    result.putalpha(alpha)
    return result.crop(alpha.getbbox())


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    hero, flatbread, burrata, tomatoes, stack = pages(Path(sys.argv[1]))
    OUT.mkdir(parents=True, exist_ok=True)
    hero.save(OUT / "hero.jpg", quality=82, optimize=True, progressive=True)
    centre(stack, 1760 / 2336).save(OUT / "stack.jpg", quality=84, optimize=True, progressive=True)
    for name, page in (("flatbread", flatbread), ("burrata", burrata), ("tomatoes", tomatoes)):
        layer = cutout(centre(page, 1))
        layer.thumbnail((900, 900))
        layer.save(OUT / f"{name}.webp", quality=86)
    for f in sorted(OUT.iterdir()):
        print(f.name, f.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
