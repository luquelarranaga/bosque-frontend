"""Soft, toy-like shapes for the plant markers, in the style of 3D-tree.png.

x is right, z is up and the camera looks along +y, so -y is the front.
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector

V = Vector
UP = V((0, 0, 1))
TILT = math.radians(10)
LOOK = V((0, math.cos(TILT), -math.sin(TILT)))  # the way the camera faces
SEEN_UP = V((0, math.sin(TILT), math.cos(TILT)))

rng = random.Random(0)
_parts = {}  # colour -> (vertices, faces)
_materials = {}
_taken = []  # places where leaves would hide a flower or fruit


def reset(seed):
    rng.seed(seed)
    _parts.clear()
    _materials.clear()
    _taken.clear()
    for block in (bpy.data.objects, bpy.data.meshes, bpy.data.materials):
        for item in list(block):
            block.remove(item)


def _linear(value):
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def material(colour):
    if colour not in _materials:
        mat = bpy.data.materials.new(colour)
        mat.use_nodes = True
        shader = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        rgb = [_linear(int(colour[i : i + 2], 16) / 255) for i in (1, 3, 5)]
        shader.inputs["Base Color"].default_value = (*rgb, 1)
        shader.inputs["Roughness"].default_value = 0.5
        shader.inputs["Specular IOR Level"].default_value = 0.35
        _materials[colour] = mat
    return _materials[colour]


def _add(colour, verts, faces):
    all_verts, all_faces = _parts.setdefault(colour, ([], []))
    start = len(all_verts)
    all_verts.extend(verts)
    all_faces.extend([tuple(i + start for i in face) for face in faces])


def _object(name, verts, faces, colour):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.materials.append(material(colour))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def finish():
    """Turns everything drawn so far into objects, one per colour."""
    for colour, (verts, faces) in _parts.items():
        _object(colour, verts, faces, colour)


def _sphere(detail):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=1)
    bm.verts.ensure_lookup_table()
    verts = [v.co.copy() for v in bm.verts]
    faces = [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return verts, faces


_ball = {}


def ball(pos, r, colour, axis=None, stretch=1, detail=3):
    """A ball, or an egg stretched along `axis`."""
    if detail not in _ball:
        _ball[detail] = _sphere(detail)
    verts, faces = _ball[detail]
    turn = UP.rotation_difference(V(axis)) if axis is not None else None
    out = []
    for v in verts:
        p = V((v.x * r, v.y * r, v.z * r * stretch))
        out.append((turn @ p if turn else p) + V(pos))
    _add(colour, out, faces)


def sweep(points, widths, colour, thick=None, normal=None, sides=10):
    """A tube along `points`. Give `thick` and `normal` to flatten it into a leaf."""
    thick = thick or widths
    verts, faces = [], []
    count = len(points)
    for i, p in enumerate(points):
        along = points[min(i + 1, count - 1)] - points[max(i - 1, 0)]
        if along.length < 1e-6:
            along = UP.copy()
        along.normalize()
        ref = V(normal) if normal is not None else V((0.13, -1, 0.07))
        side = along.cross(ref)
        if side.length < 1e-3:
            side = along.cross(V((1, 0.2, 0)))
        side.normalize()
        out = side.cross(along)
        for k in range(sides):
            a = 2 * math.pi * k / sides
            verts.append(
                p + side * math.cos(a) * widths[i] + out * math.sin(a) * thick[i]
            )
    for i in range(count - 1):
        for k in range(sides):
            n = (k + 1) % sides
            faces.append(
                (i * sides + k, i * sides + n, (i + 1) * sides + n, (i + 1) * sides + k)
            )
    faces.append(tuple(range(sides))[::-1])
    faces.append(tuple(range((count - 1) * sides, count * sides)))
    _add(colour, verts, faces)


def curve(start, end, bow=(0, 0, 0), steps=10):
    """Points from start to end, pushed towards `bow` in the middle."""
    start, end, bow = V(start), V(end), V(bow)
    return [
        start.lerp(end, t) + bow * (4 * t * (1 - t))
        for t in (i / steps for i in range(steps + 1))
    ]


def stem(start, end, r, colour, bow=(0, 0, 0), tip=0.7):
    """A rounded stem. Returns its end and the way it points there."""
    points = curve(start, end, bow)
    n = len(points) - 1
    widths = [r * (1 + (tip - 1) * i / n) for i in range(n + 1)]
    sweep(points, widths, colour)
    ball(points[-1], widths[-1], colour, detail=2)
    return points[-1], (points[-1] - points[-2]).normalized()


PROFILES = {
    "lance": lambda s: math.sin(math.pi * s**0.8) ** 0.9,
    "oval": lambda s: math.sin(math.pi * s) ** 0.65,
    "petal": lambda s: (s**0.75) * (1 - s**7) ** 0.5 * 1.05,
    "heart": lambda s: (1 - s) ** 0.75 * min(1, (s * 7 + 0.35)) * 1.15,
    "needle": lambda s: min(1, s * 6 + 0.5) * (1 - s**3) ** 0.5,
    "spine": lambda s: 1 - s,
}


def leaf(base, way, length, width, colour, normal=None, droop=0.0, shape="lance", thick=0.16):
    """A plump leaf or petal. `droop` bends it away from its upper side."""
    way = V(way).normalized()
    normal = V(normal) if normal is not None else UP + V((0, -0.6, 0))
    face = normal - way * normal.dot(way)
    face = face.normalized() if face.length > 1e-3 else V((0, -1, 0))
    steps = 12
    points, widths = [], []
    for i in range(steps + 1):
        s = (1 - math.cos(math.pi * i / steps)) / 2
        points.append(V(base) + way * length * s - face * droop * length * s * s)
        widths.append(max(0.004, PROFILES[shape](min(max(s, 1e-4), 0.9999)) * width / 2))
    top = max(widths)
    sweep(points, widths, colour, [top * 2 * thick * (w / top) ** 0.7 for w in widths], face)


def _basis(axis):
    axis = V(axis).normalized()
    u = axis.cross(UP if abs(axis.z) < 0.9 else V((0, 1, 0))).normalized()
    return axis, u, axis.cross(u)


def flower(pos, axis, r, colour, centre=None, petals=5, width=1.1, cup=0.25, spot=None,
           shape="petal", centre_size=0.24, notched=False, turn=None):
    """A flower facing `axis`, with an optional dark spot on each petal."""
    axis, u, v = _basis(axis)
    pos = V(pos)
    turn = rng.random() * 6 if turn is None else turn
    for k in range(petals):
        a = turn + 2 * math.pi * k / petals
        ways = [a - 0.17, a + 0.17] if notched else [a]
        for b in ways:
            out = u * math.cos(b) + v * math.sin(b)
            leaf(pos, out + axis * cup, r, r * width * (0.62 if notched else 1), colour,
                 axis, droop=0.12, shape=shape, thick=0.07)
        if spot:
            out = u * math.cos(a) + v * math.sin(a)
            ball(pos + out * r * 0.44 + axis * r * (0.44 * cup + 0.07), r * 0.15, spot,
                 (out + axis * cup).normalized(), 1.25, 2)
    if centre:
        ball(pos + axis * r * 0.1, r * centre_size, centre, detail=2)


def clover_leaf(pos, axis, r, colour):
    flower(pos, axis, r, colour, None, 3, 0.95, 0.12)


def feather_leaf(base, way, length, pairs, size, colour, width=0.45, droop=0.25,
                 normal=None, stalk=None, tip=True, shape="oval", start=0.25):
    """A leaf made of pairs of leaflets along a stalk."""
    way = V(way).normalized()
    normal = V(normal) if normal is not None else V((0, -1, 0.5))
    face = (normal - way * normal.dot(way)).normalized()
    side = way.cross(face)
    at = lambda s: V(base) + way * length * s - face * droop * length * s * s
    points = [at(i / 10) for i in range(11)]
    sweep(points, [0.016 * (1 - 0.4 * i / 10) for i in range(11)], stalk or colour)
    for i in range(pairs):
        s = start + (0.94 - start) * i / max(1, pairs - 1)
        for k in (-1, 1):
            leaf(at(s), side * k + way * 0.45, size * (1 - 0.3 * s), size * width, colour,
                 face, 0.1, shape)
    if tip:
        leaf(at(0.98), way - face * droop, size * 0.8, size * width, colour, face, 0.1, shape)


def crown(blobs, colour, voxel=0.045, smooth=6):
    """Balls melted together into one soft shape. Returns the object, for `spots_on`."""
    verts, faces = [], []
    ball_verts, ball_faces = _sphere(3)
    for x, y, z, r, *squash in blobs:
        start = len(verts)
        k = squash[0] if squash else 1
        verts += [(x + v.x * r, y + v.y * r, z + v.z * r * k) for v in ball_verts]
        faces += [tuple(i + start for i in f) for f in ball_faces]
    rough = _object("rough", verts, faces, colour)
    remesh = rough.modifiers.new("remesh", "REMESH")
    remesh.mode, remesh.voxel_size, remesh.use_smooth_shade = "VOXEL", voxel, True
    soft = rough.modifiers.new("soft", "SMOOTH")
    soft.factor, soft.iterations = 0.5, smooth
    graph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(rough.evaluated_get(graph))
    mesh.materials.clear()
    mesh.materials.append(material(colour))
    bpy.data.objects.remove(rough)
    obj = bpy.data.objects.new("crown", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.update()
    return obj


def spots_on(obj, count, facing=0.35, low=0.0, high=1.0):
    """Evenly spread places on the side the camera sees, as (place, outward way)."""
    xs = [v.co.x for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
    z0, z1 = z0 + (z1 - z0) * low, z0 + (z1 - z0) * high
    found = []
    for _ in range(count):
        best, best_gap = None, -1
        for _ in range(25):
            target = V((rng.uniform(x0, x1), 0, rng.uniform(z0, z1)))
            hit, place, normal, _ = obj.ray_cast(target - LOOK * 10, LOOK)
            if not hit or normal.dot(-LOOK) < facing:
                continue
            gap = min(((place - p).length for p, _ in found), default=9)
            if gap > best_gap:
                best, best_gap = (place.copy(), normal.copy()), gap
        if best:
            found.append(best)
    return found


def keep_clear(place, r):
    """Stops leaves from growing through a flower or fruit."""
    _taken.append((place, r))


def resting_leaves(obj, count, length, low=0.0, high=1.0, lift=0.6, out_by=0.3):
    """Places for leaves that lie along a crown, as (base, way, outward way)."""
    for place, out in spots_on(obj, count, 0.05, low, high):
        way = out * out_by + V((place.x * 1.1 + rng.uniform(-0.35, 0.35), 0, lift))
        way.normalize()
        middle = place + way * length * 0.5
        if all((middle - p).length > r + length * 0.15 for p, r in _taken):
            yield place + out * 0.015, way, out


def leafy(obj, count, length, width, colour, lift=0.6, low=0.0, high=1.0, **kwargs):
    """Covers a crown in leaves. Draw flowers and fruit first so leaves avoid them."""
    for base, way, out in resting_leaves(obj, count, length, low, high, lift):
        leaf(base, way, length, width, colour, out, **kwargs)


def fan(count, spread, height, r, colour, base=0.06, vary=0.15, depth=0.3, bow=0.12, tip=0.7):
    """Stems rising from one place and leaning outwards. Returns their tips."""
    tips = []
    for i in range(count):
        t = (i + 0.5) / count * 2 - 1 if count > 1 else 0
        y = (-1) ** i * depth * rng.uniform(0.3, 1)
        h = height * (1 - 0.25 * t * t) * (1 - vary * ((i * 7) % 5) / 4)
        tips.append(
            stem((t * base, y * 0.15, 0), (t * spread, y, h), r, colour,
                 (-t * spread * bow, 0, h * bow * 0.6), tip)
        )
    return tips
