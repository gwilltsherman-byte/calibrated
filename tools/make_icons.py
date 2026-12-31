#!/usr/bin/env python3
"""Draws the app icons from one description of a 25 kg plate, seen face on. Needs nothing but Python.
Writes favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png and icon-maskable-512.png."""
import math, os, struct, zlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RED, INK, WHITE, STEEL = (200, 32, 47), (20, 20, 20), (255, 255, 255), (214, 214, 209)
# Discs from the outside in: radius as a share of the plate's, and color. A 450 mm plate has a 50 mm hole.
PLATE = [(1, RED), (.74, WHITE), (.70, RED), (.38, STEEL), (.115, INK)]

def draw(size, share, back):
    """share: how much of the square the plate fills. back: background color, or None for see-through."""
    mid, rad, out = size / 2, size * share / 2, bytearray()
    for y in range(size):
        out.append(0)
        for x in range(size):
            d = math.hypot(x + .5 - mid, y + .5 - mid); c, a = (back or (0, 0, 0)), (1.0 if back else 0.0)
            for r, col in PLATE:
                k = max(0.0, min(1.0, r * rad - d + .5))
                if k:
                    n = k + a * (1 - k); c = tuple((p * k + q * a * (1 - k)) / n for p, q in zip(col, c)); a = n
            out += bytes((round(c[0]), round(c[1]), round(c[2]), round(a * 255)))
    return out

def png(name, size, share, back):
    raw = draw(size, share, back); part = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t + b))
    with open(os.path.join(ROOT, name), 'wb') as f: f.write(b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + part(b'IDAT', zlib.compress(bytes(raw), 9)) + part(b'IEND', b''))
    print(name, size)

if __name__ == '__main__':
    hexa = lambda c: '#%02x%02x%02x' % c
    with open(os.path.join(ROOT, 'favicon.svg'), 'w') as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' + ''.join(f'<circle cx="32" cy="32" r="{round(r * 31, 2):g}" fill="{hexa(c)}"/>' for r, c in PLATE) + '</svg>\n')
    png('favicon-32.png', 32, .97, None)
    png('apple-touch-icon.png', 180, .80, INK); png('icon-192.png', 192, .80, INK); png('icon-512.png', 512, .80, INK)
    png('icon-maskable-512.png', 512, .70, INK)   # Android may cut away everything outside the middle 80%
