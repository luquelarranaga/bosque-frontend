"""Draws the plant markers used on the map.

    blender -b --factory-startup -P scripts/markers/make_markers.py -- [name ...]

Without names it draws every species in species.py.
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shapes  # noqa: E402
from species import SPECIES  # noqa: E402

OUT = os.environ.get("MARKERS_OUT", os.path.join(HERE, "../../assets/images/markers"))
SIZE = 210  # three times the size on the map, for sharp phone screens


def light(name, middle, offset, size, power):
    """A soft light pointing at the middle of the plant."""
    data = bpy.data.lights.new(name, "AREA")
    data.size, data.energy = size, power
    obj = bpy.data.objects.new(name, data)
    obj.location = middle + offset
    obj.rotation_euler = (-offset).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(obj)


def set_up():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = SIZE
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.compression = 100
    scene.view_settings.view_transform = "Standard"
    world = scene.world or bpy.data.worlds.new("world")
    scene.world = world
    world.use_nodes = True
    sky = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    sky.inputs["Color"].default_value = (1, 1, 1, 1)
    sky.inputs["Strength"].default_value = 0.55


def frame(height):
    """Points the camera so the plant is centred and fills `height` of the picture."""
    xs, us = [], []
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            for v in obj.data.vertices:
                xs.append(v.co.x)
                us.append(v.co.dot(shapes.SEEN_UP))
    data = bpy.data.cameras.new("camera")
    data.type = "ORTHO"
    data.ortho_scale = max((max(us) - min(us)) / height, (max(xs) - min(xs)) / 0.94)
    cam = bpy.data.objects.new("camera", data)
    bpy.context.scene.collection.objects.link(cam)
    middle = shapes.SEEN_UP * (max(us) + min(us)) / 2
    middle.x = (max(xs) + min(xs)) / 2
    cam.location = middle - shapes.LOOK * 20
    cam.rotation_euler = (math.pi / 2 - shapes.TILT, 0, 0)
    bpy.context.scene.camera = cam
    return middle, data.ortho_scale


def main():
    names = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    os.makedirs(OUT, exist_ok=True)
    for name in names or SPECIES:
        height, draw = SPECIES[name]
        shapes.reset(name)
        for lamp in list(bpy.data.lights):
            bpy.data.lights.remove(lamp)
        set_up()
        draw()
        shapes.finish()
        middle, size = frame(height)
        # The lights grow with the plant so every marker is lit the same way.
        k = size / 2
        light("key", middle, shapes.V((-3, -4, 4)) * k, 2.2 * k, 330 * k * k)
        light("fill", middle, shapes.V((4, -4, 0.5)) * k, 4 * k, 60 * k * k)
        bpy.context.scene.render.filepath = os.path.join(OUT, name + ".png")
        bpy.ops.render.render(write_still=True)


main()
