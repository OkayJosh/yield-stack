#!/usr/bin/env python3
"""
Local .drawio to high-DPI PNG renderer for The Yield Stack.
Parses diagrams.net (.drawio) XML files, builds a crisp SVG/HTML canvas,
and renders 2x Retina PNGs locally using headless Google Chrome.

Usage:
    python3 scripts/render_drawio.py articles/diagrams/ys16_fig1_three_tier_fx_topology.drawio
    python3 scripts/render_drawio.py articles/diagrams/ys16_*.drawio articles/diagrams/ys17_*.drawio
"""

import html
import math
import os
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path


def parse_style(style_str: str) -> dict:
    style = {}
    if not style_str:
        return style
    for part in style_str.split(";"):
        if "=" in part:
            k, v = part.split("=", 1)
            style[k.strip()] = v.strip()
        elif part.strip():
            style[part.strip()] = "1"
    return style


def wrap_lines(text: str, max_chars: int) -> list[str]:
    lines = []
    for raw_line in text.replace("&#xa;", "\n").split("\n"):
        raw_line = raw_line.strip()
        if not raw_line:
            lines.append("")
            continue
        if len(raw_line) <= max_chars:
            lines.append(raw_line)
        else:
            words = raw_line.split(" ")
            cur = ""
            for w in words:
                if not cur:
                    cur = w
                elif len(cur) + 1 + len(w) <= max_chars:
                    cur += " " + w
                else:
                    lines.append(cur)
                    cur = w
            if cur:
                lines.append(cur)
    return lines


def get_edge_anchor(src: dict, dst: dict):
    sx, sy, sw, sh = src["x"], src["y"], src["w"], src["h"]
    dx, dy, dw, dh = dst["x"], dst["y"], dst["w"], dst["h"]
    scx, scy = sx + sw / 2.0, sy + sh / 2.0
    dcx, dcy = dx + dw / 2.0, dy + dh / 2.0

    # Check clean vertical separation first (target below or above source)
    if dy >= sy + sh - 2:
        # Target is cleanly below source
        # If source center X lies within target X span, drop straight down
        if dx + 16 <= scx <= dx + dw - 16:
            return (scx, sy + sh), (scx, dy), "v"
        # If target center X lies within source X span, drop straight down at dcx
        if sx + 16 <= dcx <= sx + sw - 16:
            return (dcx, sy + sh), (dcx, dy), "v"
        # Otherwise exit bottom of src -> top of dst (clamped cleanly inside top edge)
        tx = max(dx + 28, min(dx + dw - 28, scx))
        return (scx, sy + sh), (tx, dy), "v"

    if sy >= dy + dh - 2:
        # Target is cleanly above source
        if dx + 16 <= scx <= dx + dw - 16:
            return (scx, sy), (scx, dy + dh), "v"
        # Diagonal upward (e.g., s5a -> s5b): exit side toward target, enter bottom of target
        if dcx > scx:
            return (sx + sw, scy), (dx + dw * 0.28, dy + dh), "L_hv"
        return (sx, scy), (dx + dw * 0.72, dy + dh), "L_hv"

    # Side-by-side horizontal routing
    if dcx >= scx:
        return (sx + sw, scy), (dx, dcy), "h"
    return (sx, scy), (dx + dw, dcy), "h"


def build_orthogonal_path(p1, p2, orient):
    x1, y1 = p1
    x2, y2 = p2
    if orient == "L_hv":
        d = f"M {x1:.1f} {y1:.1f} L {x2:.1f} {y1:.1f} L {x2:.1f} {y2:.1f}"
        return d, (x2, (y1 + y2) / 2.0)
    if abs(x1 - x2) < 4 or abs(y1 - y2) < 4:
        return f"M {x1:.1f} {y1:.1f} L {x2:.1f} {y2:.1f}", ((x1 + x2) / 2, (y1 + y2) / 2)
    if orient == "h":
        mx = (x1 + x2) / 2.0
        d = f"M {x1:.1f} {y1:.1f} L {mx:.1f} {y1:.1f} L {mx:.1f} {y2:.1f} L {x2:.1f} {y2:.1f}"
        label_pos = (mx, (y1 + y2) / 2.0)
    else:
        my = (y1 + y2) / 2.0
        d = f"M {x1:.1f} {y1:.1f} L {x1:.1f} {my:.1f} L {x2:.1f} {my:.1f} L {x2:.1f} {y2:.1f}"
        label_pos = ((x1 + x2) / 2.0, my)
    return d, label_pos


def drawio_to_svg(drawio_path: Path) -> tuple[str, int, int]:
    tree = ET.parse(drawio_path)
    root = tree.getroot()
    model = root.find(".//mxGraphModel")
    page_w = int(float(model.attrib.get("pageWidth", "1200")))
    page_h = int(float(model.attrib.get("pageHeight", "760")))

    vertices = {}
    vertex_order = []
    edges = []

    for cell in root.findall(".//mxCell"):
        cid = cell.attrib.get("id", "")
        if cid in ("0", "1"):
            continue
        style = parse_style(cell.attrib.get("style", ""))
        val = cell.attrib.get("value", "")
        if cell.attrib.get("vertex") == "1":
            geom = cell.find("mxGeometry")
            if geom is None:
                continue
            v = {
                "id": cid,
                "value": val,
                "style": style,
                "x": float(geom.attrib.get("x", 0)),
                "y": float(geom.attrib.get("y", 0)),
                "w": float(geom.attrib.get("width", 100)),
                "h": float(geom.attrib.get("height", 50)),
            }
            vertices[cid] = v
            vertex_order.append(v)
        elif cell.attrib.get("edge") == "1":
            edges.append({
                "id": cid,
                "value": val,
                "style": style,
                "source": cell.attrib.get("source"),
                "target": cell.attrib.get("target"),
            })

    # Compute tight bounding box with generous padding
    pad = 24
    max_x = max((v["x"] + v["w"] for v in vertex_order), default=page_w)
    max_y = max((v["y"] + v["h"] for v in vertex_order), default=page_h)
    svg_w = max(page_w, int(math.ceil(max_x + pad)))
    svg_h = max(page_h, int(math.ceil(max_y + pad)))

    # Collect distinct arrow colors for SVG markers
    arrow_colors = set()
    for e in edges:
        arrow_colors.add(e["style"].get("strokeColor", "#0F172A"))

    defs = [
        '<defs>',
        '  <filter id="cardShadow" x="-5%" y="-5%" width="110%" height="115%">',
        '    <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0F172A" flood-opacity="0.08"/>',
        '  </filter>',
    ]
    for color in sorted(arrow_colors):
        mid = "arrow-" + color.replace("#", "")
        defs.append(
            f'  <marker id="{mid}" viewBox="0 0 10 10" refX="8.5" refY="5" '
            f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M 0 1 L 10 5 L 0 9 z" fill="{color}"/></marker>'
        )
    defs.append('</defs>')

    svg_parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{svg_w}" height="{svg_h}" viewBox="0 0 {svg_w} {svg_h}">',
        *defs,
        f'<rect width="{svg_w}" height="{svg_h}" fill="#FFFFFF"/>',
    ]

    # Render vertices in document order (so background containers render beneath child boxes)
    for v in vertex_order:
        st = v["style"]
        x, y, w, h = v["x"], v["y"], v["w"], v["h"]
        fill = st.get("fillColor", "#FFFFFF")
        stroke = st.get("strokeColor", "none")
        stroke_w = st.get("strokeWidth", "1.5")
        font_color = st.get("fontColor", "#0F172A")
        font_size = float(st.get("fontSize", "12"))
        is_bold = st.get("fontStyle", "0") in ("1", "3")
        font_weight = "700" if is_bold else "400"
        align = st.get("align", "center")
        valign = st.get("verticalAlign", "middle")
        spacing_top = float(st.get("spacingTop", "6"))
        spacing_left = float(st.get("spacingLeft", "10"))
        is_text_only = "text" in st and fill == "none"
        is_rhombus = "rhombus" in st
        rx = "10" if st.get("rounded") == "1" else "0"

        if not is_text_only:
            shadow = ' filter="url(#cardShadow)"' if fill != "none" else ""
            if is_rhombus:
                pts = f"{x + w/2:.1f},{y:.1f} {x + w:.1f},{y + h/2:.1f} {x + w/2:.1f},{y + h:.1f} {x:.1f},{y + h/2:.1f}"
                svg_parts.append(
                    f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="{stroke_w}"{shadow}/>'
                )
            else:
                svg_parts.append(
                    f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" '
                    f'fill="{fill}" stroke="{stroke}" stroke-width="{stroke_w}"{shadow}/>'
                )

        # Render text lines
        val_text = v["value"]
        if val_text:
            usable_w = (w * 0.72) if is_rhombus else (w - 2 * spacing_left)
            max_chars = max(14, int(usable_w / (font_size * 0.56)))
            lines = wrap_lines(val_text, max_chars)
            line_h = font_size * 1.38
            total_text_h = len(lines) * line_h

            if valign == "top":
                start_y = y + spacing_top + font_size * 0.95
            else:
                start_y = y + (h - total_text_h) / 2.0 + font_size * 0.88

            if align == "left":
                tx = x + spacing_left
                anchor = "start"
            elif align == "right":
                tx = x + w - spacing_left
                anchor = "end"
            else:
                tx = x + w / 2.0
                anchor = "middle"

            svg_parts.append(
                f'<text font-family="Inter, -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, \'DejaVu Sans\', sans-serif" '
                f'font-size="{font_size:.1f}" font-weight="{font_weight}" fill="{font_color}" text-anchor="{anchor}">'
            )
            for i, line in enumerate(lines):
                ly = start_y + i * line_h
                # Make the first line of left-aligned card boxes bold for visual hierarchy
                lw = ' font-weight="700"' if (align == "left" and i == 0 and not is_bold) else ""
                svg_parts.append(f'  <tspan x="{tx:.1f}" y="{ly:.1f}"{lw}>{html.escape(line)}</tspan>')
            svg_parts.append('</text>')

    # Render edges on top
    for e in edges:
        src = vertices.get(e["source"])
        dst = vertices.get(e["target"])
        if not src or not dst:
            continue
        st = e["style"]
        color = st.get("strokeColor", "#0F172A")
        stroke_w = st.get("strokeWidth", "2")
        dash = ' stroke-dasharray="6,4"' if st.get("dashed") == "1" else ""
        mid = "arrow-" + color.replace("#", "")

        p1, p2, orient = get_edge_anchor(src, dst)
        path_d, (lx, ly) = build_orthogonal_path(p1, p2, orient)
        svg_parts.append(
            f'<path d="{path_d}" fill="none" stroke="{color}" stroke-width="{stroke_w}"'
            f'{dash} stroke-linejoin="round" marker-end="url(#{mid})"/>'
        )

        if e["value"]:
            lbl_lines = wrap_lines(e["value"], 24)
            lbl_fs = float(st.get("fontSize", "10.5"))
            lbl_color = st.get("fontColor", color)
            lh = lbl_fs * 1.3
            max_len = max(len(l) for l in lbl_lines)
            bw = max_len * lbl_fs * 0.60 + 14
            bh = len(lbl_lines) * lh + 8
            svg_parts.append(
                f'<rect x="{lx - bw/2:.1f}" y="{ly - bh/2:.1f}" width="{bw:.1f}" height="{bh:.1f}" '
                f'rx="5" fill="#FFFFFF" stroke="{color}" stroke-width="1" fill-opacity="0.96"/>'
            )
            svg_parts.append(
                f'<text font-family="Inter, -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, \'DejaVu Sans\', sans-serif" '
                f'font-size="{lbl_fs:.1f}" font-weight="700" fill="{lbl_color}" text-anchor="middle">'
            )
            sy_lbl = ly - (len(lbl_lines) * lh) / 2.0 + lbl_fs * 0.9
            for i, line in enumerate(lbl_lines):
                svg_parts.append(f'  <tspan x="{lx:.1f}" y="{sy_lbl + i * lh:.1f}">{html.escape(line)}</tspan>')
            svg_parts.append('</text>')

    svg_parts.append("</svg>")
    return "\n".join(svg_parts), svg_w, svg_h


def render_file(drawio_path: Path):
    svg_str, w, h = drawio_to_svg(drawio_path)
    out_png = drawio_path.with_suffix(".png")
    html_doc = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  html, body {{ width: {w}px; height: {h}px; background: #FFFFFF; overflow: hidden; }}
</style>
</head>
<body>{svg_str}</body>
</html>"""

    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as f:
        f.write(html_doc)
        tmp_html = f.name

    try:
        cmd = [
            "google-chrome",
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--hide-scrollbars",
            "--force-device-scale-factor=2",
            f"--window-size={w},{h}",
            f"--screenshot={str(out_png)}",
            f"file://{tmp_html}",
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            print(f"ERROR rendering {drawio_path.name}: {res.stderr}", file=sys.stderr)
            sys.exit(1)
        print(f"Rendered: {out_png} ({w*2}x{h*2}px @2x)")
    finally:
        if os.path.exists(tmp_html):
            os.unlink(tmp_html)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/render_drawio.py <file1.drawio> [file2.drawio ...]")
        sys.exit(1)
    for arg in sys.argv[1:]:
        p = Path(arg).resolve()
        if not p.exists():
            print(f"Not found: {p}", file=sys.stderr)
            continue
        render_file(p)
