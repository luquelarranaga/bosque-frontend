"""Makes the plant models used on the 3D land, from the same shapes as the markers.

    blender -b --factory-startup -P scripts/markers/make_models.py -- [name ...]

Without names it makes every species in species.py. The shapes are drawn with far
fewer faces than in the markers, and are filled in all the way round: the markers
only have leaves, flowers and fruit on the side that faces the camera.
"""
import math
import os
import sys

import bpy
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shapes  # noqa: E402

OUT = os.environ.get("MODELS_OUT", os.path.join(HERE, "../../assets/land/plants"))
# The most a plant of each kind can measure on the land, in metres: height, width.
SIZES = {"TREE": (2.7, 2.8), "SHRUB": (1.05, 1.35), "HERB": (0.65, 0.8)}
CROWN_FACES = 700
SHORT = 0.11  # leaves and petals smaller than this get the fewest faces
MAX_FACES = 6000

V = shapes.V
_parts = []  # (colour, vertices, faces)


# ---- simpler versions of the shapes ----

TETRA = ([V((1, 1, 1)), V((1, -1, -1)), V((-1, 1, -1)), V((-1, -1, 1))],
         [(0, 1, 2), (0, 3, 1), (0, 2, 3), (1, 3, 2)])
OCTA = ([V(p) for p in ((1, 0, 0), (0, 1, 0), (-1, 0, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))],
        [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)])
ICO = shapes._sphere(1)


def add(colour, verts, faces):
    _parts.append((colour, verts, faces))


def ball(pos, r, colour, axis=None, stretch=1, detail=3):
    if r < 0.035:
        (verts, faces), r = TETRA, r * 0.75
    else:
        verts, faces = OCTA if r < 0.065 else ICO
    turn = shapes.UP.rotation_difference(V(axis)) if axis is not None else None
    out = []
    for v in verts:
        p = V((v.x * r, v.y * r, v.z * r * stretch))
        out.append((turn @ p if turn else p) + V(pos))
    add(colour, out, faces)


def sweep(points, widths, colour, thick=None, normal=None, sides=10):
    last = len(points) - 1
    long = sum((b - a).length for a, b in zip(points, points[1:]))
    if normal is not None:
        # A leaf: a strip folded along the middle.
        stops = (0, 0.5, 1) if long < SHORT else (0, 0.4, 0.75, 1)
    else:
        pieces = max(2 if long < 0.3 else 3, last // 3)
        stops = [i / pieces for i in range(pieces + 1)]
    picked = [round(s * last) for s in stops]
    widest = max(widths)
    sides = 7 if widest > 0.06 else 4 if widest > 0.025 else 3
    rows = []
    for i in picked:
        along = (points[min(i + 1, last)] - points[max(i - 1, 0)]).normalized()
        side = along.cross(V(normal) if normal is not None else V((0.13, -1, 0.07)))
        if side.length < 1e-3:
            side = along.cross(V((1, 0.2, 0)))
        side.normalize()
        out = side.cross(along)
        p, w = points[i], widths[i]
        if normal is None:
            angles = [2 * math.pi * k / sides for k in range(sides)]
            rows.append([p + (side * math.cos(a) + out * math.sin(a)) * w for a in angles])
        elif w < widest * 0.3:
            rows.append([p])
        elif long < SHORT:
            rows.append([p - side * w, p + side * w])
        else:
            rows.append([p - side * w, p + out * w * 0.35, p + side * w])
    verts = [v for row in rows for v in row]
    faces, start = [], 0
    for a, b in zip(rows, rows[1:]):
        next_start = start + len(a)
        count = max(len(a), len(b))
        for k in range(count if normal is None else count - 1):
            n = (k + 1) % count
            corners = [start + (k if len(a) > 1 else 0), start + (n if len(a) > 1 else 0),
                       next_start + (n if len(b) > 1 else 0), next_start + (k if len(b) > 1 else 0)]
            faces.append(tuple(dict.fromkeys(corners)))
        start = next_start
    if normal is None and widest > 0.03:
        faces.append(tuple(range(sides))[::-1])
        faces.append(tuple(range(start, start + sides)))
    add(colour, verts, [f for f in faces if len(f) > 2])


# species.py takes its shapes from here, so this has to come before it.
shapes.ball, shapes.sweep = ball, sweep
from species import HERB, SHRUB, SPECIES, TREE  # noqa: E402

KINDS = {TREE: "TREE", SHRUB: "SHRUB", HERB: "HERB"}


# ---- putting a plant together ----

def count_faces(parts):
    return sum(len(f) - 2 for _, _, faces in parts for f in faces)


def mirrored(parts):
    """Copies what is on the front to the back."""
    copies = []
    for colour, verts, faces in parts:
        if sum(v.y for v in verts) / len(verts) < -0.03:
            copies.append((colour, [V((v.x, -v.y, v.z)) for v in verts], [f[::-1] for f in faces]))
    return parts + copies


def turned(parts):
    """Repeats the plant around its middle."""
    copies = 3 if count_faces(parts) * 3 <= MAX_FACES else 2
    result = []
    for i in range(copies):
        turn = Matrix.Rotation(2 * math.pi * i / copies + (0.5 if copies == 2 and i else 0), 3, "Z")
        result += [(colour, [turn @ v for v in verts], faces) for colour, verts, faces in parts]
    return result


def is_trunk(verts):
    middle = sum(verts, V((0, 0, 0))) / len(verts)
    return abs(middle.x) < 0.2 and abs(middle.y) < 0.02


def crown_parts():
    parts = []
    crowns = [o for o in bpy.context.scene.objects if o.name.startswith("crown")]
    for obj in crowns:
        simple = obj.modifiers.new("simple", "DECIMATE")
        simple.ratio = min(1, CROWN_FACES / len(crowns) / (len(obj.data.polygons) * 2))
        mesh = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        parts.append((obj.data.materials[0].name, [v.co.copy() for v in mesh.vertices],
                      [tuple(p.vertices) for p in mesh.polygons]))
    return parts


def build(name):
    kind, draw = KINDS[SPECIES[name][0]], SPECIES[name][1]
    shapes.reset(name)
    _parts.clear()
    draw()
    crowns = crown_parts()
    parts = mirrored(_parts) + crowns if crowns else turned(_parts)

    def spread(axis):
        values = [v[axis] for _, verts, _ in parts for v in verts]
        return max(values) - min(values)

    # Crowns are drawn in a row facing the camera, so they are thin from the side.
    deepen = min(1.5, max(1, 0.8 * spread(0) / spread(1))) if crowns else 1
    tall, wide = SIZES[kind]
    top = max(v.z for _, verts, _ in parts for v in verts)
    scale = min(tall / top, wide / max(spread(0), spread(1) * deepen))

    verts, faces, colours = [], [], []
    for colour, part_verts, part_faces in parts:
        start = len(verts)
        # Trunks are round already.
        is_round = kind == "TREE" and len(part_verts) < 50 and is_trunk(part_verts)
        deep = 1 if is_round else deepen
        verts += [(v.x * scale, v.y * scale * deep, v.z * scale) for v in part_verts]
        faces += [tuple(i + start for i in f) for f in part_faces]
        rgb = [shapes._linear(int(colour[i : i + 2], 16) / 255) for i in (1, 3, 5)]
        colours += [*rgb, 1] * len(part_verts)
    for item in list(bpy.data.objects):
        bpy.data.objects.remove(item)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.color_attributes.new("Color", "FLOAT_COLOR", "POINT").data.foreach_set("color", colours)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    print(f"MODEL {name}: {count_faces(parts)} faces, {top * scale:.2f} m tall, "
          f"{spread(0) * scale:.2f} x {spread(1) * scale * deepen:.2f} m wide")


def main():
    names = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    os.makedirs(OUT, exist_ok=True)
    for name in names or SPECIES:
        build(name)
        bpy.ops.export_scene.gltf(
            filepath=os.path.join(OUT, name + ".glb"),
            export_format="GLB",
            export_materials="NONE",
            export_normals=False,
            export_texcoords=False,
            export_vertex_color="ACTIVE",
            export_animations=False,
        )


main()
