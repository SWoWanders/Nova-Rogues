"""Where the painted pictures hold fire, light, steam or water, so src/glow.js can lay moving light over them.
usage: glow_spots.py <game folder> [check folder]
Writes src/glow_data.json. The places below were read off the pictures by eye; each light is then moved to the brightest point
beside it and takes its colour from the paint there. The check folder gets every room with its places marked.
Rooms are measured in plan units (900 wide, the ship 1240). Street pieces and story pictures are measured in hundredths of their width.
Kinds: F open fire [x,y,w,h]   G fire behind bars [x,y,w,h]   K coals [x,y,w,h]   L flame lamp   C steady lamp or glowing thing
       N neon tube [x,y,w,h]   B warning beacon   P window on the stars [x,y,r]   V steam [x,y]   S radar screen [x,y,r]
       Z body scanner [x,y,r]  J jukebox [x,y,w,h]   W fountain [x,y,w,h]"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter
root, check = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
CITY = ['cinder', 'halfway', 'hollow', 'moss', 'rime', 'vesper']
# Per kind of room, places on a sheet of six rooms: two across (889 each), three down (667 each), in the order of CITY
ROOMS = {
 'food': '''F 104 135 68 58;L 265 108;L 592 110;V 330 165;V 425 160;V 505 168
  G 980 133 60 55;C 1095 65;C 1332 55;C 1726 85;C 1214 412;C 1444 412;P 1162 72 36;P 1506 72 36;V 1216 185;V 1276 183
  F 100 820 52 50;L 290 752;L 513 752;L 543 1068;V 326 843;V 462 843
  F 985 845 52 50;L 1157 760;L 1504 760;L 1720 765;L 1334 1068;V 1200 830;V 1275 835
  G 88 1505 46 45;L 217 1398;L 631 1398;L 840 1452;L 52 1500;L 415 1727;V 328 1518;V 398 1518
  F 975 1485 64 48;C 1047 1395;C 1156 1395;C 1519 1395;L 1237 1745;V 1194 1515;V 1274 1518;N 930 1655 15 75;N 1722 1655 15 75;N 930 1880 15 70;N 1722 1880 15 70''',
 'tavern': '''L 95 70;L 477 70;L 817 72;J 707 88 84 130
  C 955 70;C 1316 68;C 1540 65;C 1718 68;C 1333 133;C 1044 420;C 1270 605;C 1396 605;P 1089 67 30;P 1421 69 30;J 1600 62 98 150
  L 84 745;L 457 745;L 530 752;L 692 752;L 773 745;L 124 830;L 145 1090;J 727 778 92 140
  L 1018 742;L 1395 758;L 1529 748;L 1014 1100;C 1184 740;C 1245 793;C 1127 792;C 1283 738;C 1320 795;C 1700 880;J 1600 768 92 150
  L 52 1422;L 179 1402;L 390 1402;L 565 1422;L 839 1422;L 121 1470;L 151 1750;V 225 1445;J 712 1430 98 150
  C 1342 1465;C 1057 1742;C 1580 1430;C 1683 1430;N 955 1370 14 100;N 995 1370 12 80;N 1372 1365 10 100;N 1545 1370 12 100;N 1712 1370 14 100;J 1592 1405 84 150''',
 'hotel': '''L 95 98;L 286 98;L 614 98;L 743 430
  C 935 92;C 1233 88;C 1432 85;C 1730 92;C 1635 415;P 1338 82 42
  L 73 750;L 342 750;L 826 752;L 743 1098
  L 956 765;L 1720 765;L 1622 1098
  C 62 1425;C 340 1425;C 548 1425;C 750 1760
  C 988 1425;C 1195 1425;C 1350 1430;C 1205 1497;C 1633 1755;N 1232 1375 12 105;N 1463 1375 12 105;N 1497 1375 10 105;N 1720 1375 12 105''',
 'parts': '''G 115 48 92 82;L 396 80;L 838 80
  C 950 85;C 1270 85;C 1568 85;C 1722 95;P 1018 85 34;P 1676 82 32
  L 67 770;L 293 770;L 838 770;L 231 840
  L 957 752;L 1283 752;L 1726 775;L 1275 852
  C 127 1420;C 375 1420
  C 1025 1470;C 1246 1497;N 950 1375 14 100;N 1285 1375 12 150;N 1728 1375 12 90;N 932 1560 12 90;N 1730 1650 12 90''',
 'clinic': '''L 270 108;L 610 108;C 680 208;Z 757 440 36
  C 1171 95;C 1491 95;C 1690 195;P 1042 95 36;P 1621 95 36;Z 1631 424 37
  L 254 748;L 618 748;C 648 862;S 749 1092 35
  L 984 762;L 1688 762;L 1541 858;L 1728 1110;C 1271 768;C 1370 768;C 1300 818;C 1383 820;S 1650 1108 44
  C 243 1415;C 635 1415;C 790 1498;C 693 1775;S 770 1752 38
  C 1665 1535;N 940 1385 12 110;N 1158 1385 12 90;N 1496 1385 12 90;N 1716 1385 12 110;Z 1660 1748 45''',
 'bank': '''L 209 108;L 638 108;L 543 157
  C 938 80;C 1146 72;C 1478 75;C 1465 185;P 1004 103 34;P 1328 85 38
  L 213 742;L 580 742
  L 1156 750;L 1502 750
  C 189 1433;C 629 1433;C 236 1462;C 612 1462;C 60 1592;C 828 1592
  N 937 1375 14 90;N 1079 1375 14 90;N 1503 1375 14 90;N 1000 1452 70 8;N 1112 1452 100 8;N 1382 1452 100 8''',
 'school': '''L 57 108;L 681 85;L 517 212
  C 1138 75;C 1527 75;C 1405 222;P 1635 90 34;P 1035 137 20
  L 252 768;L 644 768
  L 1130 733;L 1542 733;L 1714 1003
  C 249 1420;C 647 1420;C 523 1550
  N 930 1375 14 115;N 1132 1370 14 125;N 1525 1370 14 125;N 1718 1375 14 115;P 1030 1385 24;P 1632 1400 32;P 1335 1437 66''',
 'exchange': '''G 104 118 46 52;L 232 78;L 657 78
  C 949 115;C 1138 72;C 1528 75;C 1716 115;P 1040 95 34;P 1637 95 34
  L 227 748;L 667 748
  L 1005 748;L 1669 762;C 957 775;C 1587 800;C 1715 793;C 958 1110;C 1714 1120
  C 249 1437;C 637 1437;C 603 1540
  N 962 1365 12 110;N 1125 1365 16 80;N 1528 1365 16 80;N 1690 1365 12 110;C 1634 1703;C 1689 1703''',
 'outfitter': '''L 95 75;L 612 108
  C 937 95;C 1208 95;C 1727 92;C 1264 615;C 1401 615;P 1146 84 20;P 1395 92 42
  L 333 752;L 831 778
  L 963 747;L 1488 767;L 1711 747
  C 306 1430;C 582 1430
  C 1181 1455;C 1483 1455;N 975 1378 165 8;N 1225 1378 220 8''',
 'tithe': '''L 324 92;L 567 92;G 420 45 68 68
  C 967 65;C 1139 78;C 1540 78;C 1703 62;P 1385 65 48
  L 374 738;L 542 738
  L 1335 735;L 1475 832
  C 340 1395;C 554 1395
  N 934 1370 14 145;N 1717 1370 14 145;N 1225 1460 250 8;N 1555 1472 130 8''',
 'warehouse': '''L 65 108;L 828 125;L 696 182;G 543 60 55 62
  C 959 95;C 1439 92;C 1702 90;C 1580 188;C 947 352;C 1719 352
  L 652 772;L 789 875
  L 942 805;L 1523 770;L 1689 882
  C 82 1420;C 726 1420;C 692 1545
  N 934 1395 10 110;N 1489 1395 10 110;N 1722 1395 10 110;N 1515 1485 180 6;N 1420 1485 45 6;C 1610 1542'''}
SINGLE = {   # places on one picture: its width on the sheet they were read from, then the places
 'hollow_warehouseB': (667, 'C 449 46;L 599 145'),
 'ship': (900, 'L 330 130;L 568 130;L 337 282;L 562 282;L 305 415;L 573 415;L 222 620;L 645 617;L 682 705;L 359 642;L 540 642;L 270 840;L 591 835;L 311 1080;L 532 1068;C 372 130 14;C 432 122 16;C 482 122 16;C 391 1178 16;C 419 1178 16;C 479 1178 16;C 507 1178 16;P 227 430 27;P 450 85 30')}
# Street pieces and story pictures: folder, name, width on the sheet, places. A third number after a lamp is the reach of its light.
PIECES = '''desert lamp 98 L 77 90 48
jungle lamp 98 L 76 72 56
ice lamp 129 C 111 73 48
ice brazier 190 F 52 5 88 74;G 15 92 160 60
ice stall 188 L 30 82 14;L 172 82 14;V 57 98
ice crystal 180 C 78 95 60
industrial lamp 80 L 62 82 60
industrial slag 190 K 40 25 115 95
industrial stack 50 V 24 6 60
industrial vent 128 V 64 10 30
industrial parts 480 G 50 355 80 100;G 312 355 80 100;V 97 14 12;V 163 14 12;V 233 14 12
industrial exchange 217 G 80 25 62 80
neon lamp 54 N 14 45 26 85
neon holo 88 N 24 45 38 120
neon board 148 C 74 88 60
neon cocoa 200 L 186 68 24;V 95 100
neon shroomlamp 150 C 74 52 56
neon post 107 C 48 50 26
neon arcade 123 C 65 68 46
neon fountain 229 W 105 72 42 160
neon stall 188 L 11 75 16;L 34 70 16;L 154 72 16;L 177 75 16
station lamp 110 C 86 80 50
station barrier 190 B 19 9;B 171 9
station mast 95 B 55 10
station coral 188 C 100 10 26;C 40 42 26;C 175 75 24;C 112 95 26;C 133 45 24
station stall 188 C 8 85 16;C 181 88 16
station cards 200 C 20 63 16
station bank 218 B 18 33;B 192 33
station home0 205 B 27 53;B 183 45
station home1 205 B 171 11
station home3 212 B 14 11;B 183 11
station home4 200 B 13 11;B 160 11
station home5 156 B 13 11;B 141 11
station home6 174 B 128 11
station home7 174 B 22 57
station tithe 215 B 31 21;B 185 21
story f_hearth 400 F 62 105 104 68
story d_cart 126 K 14 8 98 44
story v_lantern 50 L 25 85 60'''
RAD = dict(L=34, C=30)

def blur(im, r): return im.convert('RGB').filter(ImageFilter.GaussianBlur(r))
def hue(im, soft, x, y, r):
    """colour of the light at a place: the paint around it, weighted to the bright and the strongly coloured"""
    t = [0, 0, 0]; n = 0
    for b in range(max(0, int(y - r)), min(im.height, int(y + r) + 1), 2):
        for a in range(max(0, int(x - r)), min(im.width, int(x + r) + 1), 2):
            p = im.getpixel((a, b)); hi, lo = max(p), min(p); w = (hi / 255) ** 3 * (.05 + (hi - lo) / 255)
            n += w; t = [q + v * w for q, v in zip(t, p)]
    t = [v / max(n, 1e-6) for v in t]; hi, lo = max(t), min(t)
    if hi - lo < 1: return 'ffe6b0'
    return ''.join('%02x' % round(70 + 185 * (v - lo) / (hi - lo)) for v in t)   # full brightness, never pure: it is added to the paint
def places(im, text, k, u, dx=0, dy=0):
    """k: picture pixels for one pixel of the sheet; u: units for one picture pixel"""
    soft = blur(im, max(1.5, im.width / 420)); rgb = im.convert('RGB'); out = []
    for s in text.split(';'):
        t, *v = s.split(); v = [float(q) for q in v]; x, y = (v[0] - dx) * k, (v[1] - dy) * k; r = lambda q: round(q * u, 1)
        if t in 'LC':
            reach = im.width * (.011 if im.width > 900 else .05); best = (-1, x, y)
            for b in range(int(y - reach), int(y + reach) + 1, 2):
                for a in range(int(x - reach), int(x + reach) + 1, 2):
                    if 0 <= a < im.width and 0 <= b < im.height:
                        p = soft.getpixel((a, b)); q = sum(p) - .12 * ((a - x) ** 2 + (b - y) ** 2) ** .5 * 400 / im.width
                        if q > best[0]: best = (q, a, b)
            _, x, y = best; out.append([t, r(x), r(y), r(v[2] * k) if len(v) > 2 else RAD[t], hue(rgb, soft, x, y, im.width * (.012 if im.width > 900 else .07))])
        elif t in 'NJ': w, h = v[2] * k, v[3] * k; out.append([t, r(x), r(y), r(w), r(h), hue(rgb, soft, x + w / 2, y + h / 2, max(3, min(w, h) / 2))])
        elif t == 'B':   # the reddest point beside it
            q = im.width * .07; box = [(a, b) for b in range(max(0, int(y - q)), min(im.height, int(y + q)), 2) for a in range(max(0, int(x - q)), min(im.width, int(x + q)), 2)]
            x, y = max(box, key=lambda c: soft.getpixel(c)[0] - soft.getpixel(c)[1]); out.append([t, r(x), r(y)])
        else: out.append([t, r(x), r(y), *[r(q * k) for q in v[2:]]])
    return out

def main():
    data = dict(rooms={}, pieces={})
    def mark(im, key, L, u):
        if not check: return
        c = im.convert('RGB'); d = ImageDraw.Draw(c)
        for t, x, y, *z in L:
            x /= u; y /= u; col = '#' + z[-1] if isinstance(z[-1] if z else 0, str) else 'white'
            if t in 'FGKNJW': d.rectangle([x, y, x + z[0] / u, y + z[1] / u], outline=col, width=3)
            else: q = (z[0] / u if t in 'PSZ' else 12); d.ellipse([x - q, y - q, x + q, y + q], outline=col, width=3)
            d.text((x + 6, y - 24), t, fill='white', stroke_width=2, stroke_fill='black')
        c.save(os.path.join(check, key + '.jpg'))
    for kind, text in ROOMS.items():
        rows = [q.strip() for q in text.split('\n')]; assert len(rows) == 6, kind
        for i, row in enumerate(rows):
            key = f'{CITY[i]}_{kind}'; im = Image.open(f'{root}/art/rooms/{key}.webp').convert('RGB'); u = 900 / im.width
            data['rooms'][key] = places(im, row, im.width / 889, u, i % 2 * 889, i // 2 * 667); mark(im, key, data['rooms'][key], u)
    for key, (w, text) in SINGLE.items():
        im = Image.open(f'{root}/art/rooms/{key}.webp').convert('RGB'); u = (1240 if key == 'ship' else 900) / im.width
        data['rooms'][key] = places(im, text, im.width / w, u); mark(im, key, data['rooms'][key], u)
    SET = dict(desert='hollow', jungle='moss', ice='rime', industrial='cinder', neon='vesper', station='halfway', story='story')
    for line in PIECES.split('\n'):
        f, n, w, text = line.split(' ', 3); im = Image.open(f'{root}/art/{f}/{n}.webp').convert('RGBA'); bg = Image.new('RGB', im.size, (60, 60, 70)); bg.paste(im, (0, 0), im)
        L = places(bg, text, im.width / float(w), 100 / im.width); data['pieces'].setdefault(SET[f], {})[n] = L; mark(bg, f'{f}_{n}', L, 100 / im.width)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'glow_data.json')
    with open(out, 'w') as o: json.dump(data, o, separators=(',', ':'))
    print(sum(map(len, data['rooms'].values())), 'places in', len(data['rooms']), 'rooms,', sum(len(L) for s in data['pieces'].values() for L in s.values()), 'on street pieces,', os.path.getsize(out), 'bytes')
main()
