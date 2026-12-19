"""Rebuild synthetic fixtures from the same overhead rectangles. Requires Pillow."""

from pathlib import Path
from xml.etree import ElementTree as ET

from PIL import Image, ImageDraw

DATA = Path(__file__).parent / "data"
BOXES = {"shelf": (400, 200, 600, 500), "cart": (400, 100, 500, 200)}
HEIGHT = {"shelf": 1.5, "cart": 0.75}


def scene():
    image = Image.new("RGB", (1000, 700), "#e7eeef")
    draw = ImageDraw.Draw(image)
    for u in range(0, 1000, 100):
        for v in range(0, 700, 100):
            draw.rectangle((u, v, u + 99, v + 99), outline="#ccd9dd")
            draw.ellipse((u + 47, v + 47, u + 52, v + 52), fill="#c5d3d9")
    for name, (l, t, r, b) in BOXES.items():
        cart = name == "cart"
        draw.rectangle((l, t, r - 1, b - 1), fill="#953c1c" if cart else "#203f5a")
        for x in range(l, r, 100):
            for y in range(t, b, 100):
                draw.rounded_rectangle((x+6, y+6, x+93, y+93), 7,
                                       fill="#f0983f" if cart else "#5681a3")
                if cart:
                    draw.rectangle((x+19, y+18, x+81, y+81), fill="#ffcf86")
                    draw.line((x+50, y+18, x+50, y+81), fill="#af502a", width=7)
                else:
                    for dy in (22, 46, 70):
                        draw.rectangle((x+19, y+dy, x+80, y+dy+7), fill="#b8d6df")
    image.save(DATA / "warehouse.png")

    annotations = ET.Element("annotations")
    ET.SubElement(annotations, "version").text = "1.1"
    task = ET.SubElement(ET.SubElement(annotations, "meta"), "task")
    for key, value in (("name", "warehouse"), ("size", "1"), ("mode", "annotation")):
        ET.SubElement(task, key).text = value
    labels = ET.SubElement(task, "labels")
    frame = ET.SubElement(annotations, "image", id="0", name="warehouse.png",
                          width="1000", height="700")
    for name, (l, t, r, b) in BOXES.items():
        label = ET.SubElement(labels, "label")
        ET.SubElement(label, "name").text = name
        ET.SubElement(label, "type").text = "rectangle"
        ET.SubElement(label, "attributes")
        ET.SubElement(frame, "box", label=name, source="manual", occluded="0",
                      xtl=str(l), ytl=str(t), xbr=str(r), ybr=str(b), z_order="0")
    ET.indent(annotations)
    xml = ET.tostring(annotations, encoding="utf-8", xml_declaration=True)
    (DATA / "annotations.xml").write_bytes(xml + b"\n")

    # The movable cart never enters the static map. Rows run north to south.
    pgm = Image.new("L", (100, 70), 254)
    pgm.paste(0, tuple(v // 10 for v in BOXES["shelf"]))
    pgm.save(DATA / "warehouse.pgm")


def cloud():
    points = []
    for j in range(7):
        for i in range(10):
            u, v = i * 100 + 50, 650 - j * 100
            for name, (left, top, right, bottom) in BOXES.items():
                if left <= u < right and top <= v < bottom:
                    points.extend((i + x, j + y, HEIGHT[name])
                                  for x in (0.25, 0.75) for y in (0.25, 0.75))
                    break
            else:
                points.append((i + 0.5, j + 0.5, 0))
    xyz = "".join(f"{x} {y} {z}\n" for x, y, z in points)
    for suffix, header in {
        "ply": f"""ply
format ascii 1.0
element vertex {len(points)}
property float x
property float y
property float z
end_header
""",
        "pcd": f"""# .PCD v0.7
VERSION 0.7
FIELDS x y z
SIZE 4 4 4
TYPE F F F
COUNT 1 1 1
WIDTH {len(points)}
HEIGHT 1
VIEWPOINT 0 0 0 1 0 0 0
POINTS {len(points)}
DATA ascii
""",
    }.items():
        (DATA / f"warehouse.{suffix}").write_bytes((header + xyz).encode("ascii"))


if __name__ == "__main__":
    DATA.mkdir(exist_ok=True)
    scene()
    cloud()
