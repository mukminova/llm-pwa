#!/usr/bin/env python3
"""Генерирует PNG-иконки PWA без внешних зависимостей (чистый zlib).

Запуск: python3 scripts/gen_icons.py
"""

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "icons")

BLUE = (45, 86, 198)
WHITE = (255, 255, 255)


def write_png(path, size, pixels):
    """pixels: list of rows, каждый пиксель (r, g, b, a)."""
    raw = bytearray()
    for row in pixels:
        raw.append(0)
        for r, g, b, a in row:
            raw.extend((r, g, b, a))

    def chunk(tag, data):
        out = struct.pack(">I", len(data)) + tag + data
        out += struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        return out

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", ihdr)
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)


def dist_segment(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    c1 = vx * wx + vy * wy
    if c1 <= 0:
        return math.hypot(px - ax, py - ay)
    c2 = vx * vx + vy * vy
    if c2 <= c1:
        return math.hypot(px - bx, py - by)
    t = c1 / c2
    return math.hypot(px - (ax + t * vx), py - (ay + t * vy))


def render(size, margin, line_w, node_r, nodes, edges):
    pixels = []
    for y in range(size):
        row = []
        for x in range(size):
            r, g, b = BLUE
            px, py = x + 0.5, y + 0.5
            d = min(dist_segment(px, py, *e) for e in edges)
            d = min(d, min(math.hypot(px - nx, py - ny) - node_r for nx, ny in nodes))
            if d <= 0:
                r, g, b = WHITE
            else:
                alpha = max(0.0, 1.0 - d / 1.5)
                if alpha > 0:
                    r = int(BLUE[0] + (WHITE[0] - BLUE[0]) * alpha)
                    g = int(BLUE[1] + (WHITE[1] - BLUE[1]) * alpha)
                    b = int(BLUE[2] + (WHITE[2] - BLUE[2]) * alpha)
            row.append((r, g, b, 255))
        pixels.append(row)
    return pixels


def motif(size):
    m = size * 0.24
    c = size / 2
    nodes = [
        (c, m),
        (m, size - m),
        (size - m, size - m),
        (c, size * 0.62),
    ]
    edges = [
        (nodes[0][0], nodes[0][1], nodes[1][0], nodes[1][1]),
        (nodes[0][0], nodes[0][1], nodes[2][0], nodes[2][1]),
        (nodes[1][0], nodes[1][1], nodes[2][0], nodes[2][1]),
        (nodes[0][0], nodes[0][1], nodes[3][0], nodes[3][1]),
    ]
    return render(size, size * 0.04, size * 0.045, size * 0.09, nodes, edges)


def main():
    os.makedirs(OUT, exist_ok=True)
    for size in (192, 512):
        pixels = motif(size)
        write_png(os.path.join(OUT, f"icon-{size}.png"), size, pixels)
        write_png(os.path.join(OUT, f"icon-maskable-{size}.png"), size, pixels)
    print("иконки сгенерированы в", OUT)


if __name__ == "__main__":
    main()

