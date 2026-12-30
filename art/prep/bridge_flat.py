"""The Mosswater bridge without its corner lanterns, for bridges that run side to side.
The game turns the bridge picture a quarter turn for those, which left the lanterns hanging sideways.
usage (in the game folder): python3 art/prep/bridge_flat.py
Reads art/jungle/bridge.webp, writes art/jungle/bridge_flat.webp and its line in art_meta.json."""
import json
from PIL import Image, ImageChops, ImageDraw, ImageFilter
D = 'art/jungle/'
im = Image.open(D + 'bridge.webp').convert('RGBA')
# what goes at each corner: lantern, its arm, and the loose ribbons and leaves tangled up with them
CUT = [
    [(0, 0), (50, 0), (50, 70), (53, 80), (57, 100), (57, 122), (50, 165), (36, 165), (36, 130), (0, 130)],
    [(330, 0), (279, 0), (279, 62), (278, 80), (272, 92), (272, 125), (276, 165), (292, 165), (292, 130), (330, 130)],
    [(0, 812), (24, 815), (45, 836), (46, 850), (44, 870), (50, 885), (51, 947), (0, 947)],
    [(330, 812), (305, 812), (283, 836), (281, 850), (281, 868), (278, 885), (278, 947), (330, 947)],
]
S = 4
m = Image.new('L', (im.width * S, im.height * S), 255)
for p in CUT:
    ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in p], fill=0)
im.putalpha(ImageChops.multiply(im.getchannel('A'), m.resize(im.size, Image.LANCZOS)))
im.save(D + 'bridge_flat.webp', quality=88, method=6, alpha_quality=90)
meta = json.load(open(D + 'art_meta.json'))
meta['bridge_flat'] = [im.width, im.height, im.width]
json.dump(meta, open(D + 'art_meta.json', 'w'))
