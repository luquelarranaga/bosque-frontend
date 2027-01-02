"""One small model per species: the 50 most common plants recorded in Obejo, and
others that are grown there.

Each draws the features people know the plant by, larger than life so they
still read at map size. SPECIES gives each one's height within the picture.
"""
from shapes import (UP, V, ball, clover_leaf, crown, curve, fan, feather_leaf, flower,
                    keep_clear, leaf, leafy, math, resting_leaves, rng, spots_on, stem, sweep)

TRUNK = "#8d6e63"
GREY_TRUNK = "#94857b"
GREEN = "#8fc65a"
MID = "#6fa04c"
DARK = "#55823f"
GREY_GREEN = "#a3b892"
WHITE = "#fbf8f2"
YELLOW = "#f8cf2f"
FRONT = V((0, -1, 0.25))


# ---- pieces shared by several plants ----

def trunk(height, r, colour=TRUNK, lean=0.0):
    points = curve((0, 0, 0), (lean, 0, height), (-lean * 0.4, 0, 0))
    sweep(points, [r * (1.25 - 0.4 * (i / 10) ** 0.5) for i in range(11)], colour)


def acorn(place, out, size, nut="#cf9a5b", cup="#7d5a42"):
    at = place + out * size * 0.5
    ball(at - UP * size * 0.5, size * 0.75, nut, None, 1.3)
    ball(at + UP * size * 0.25, size * 0.88, cup, None, 0.6)
    keep_clear(at, size)


def berries(top, count, size, colours, low=0.1, high=1.0):
    for i, (place, out) in enumerate(spots_on(top, count, 0.3, low, high)):
        ball(place + out * size * 0.5, size, colours[i % len(colours)])
        keep_clear(place, size)


def blooms(top, count, size, colour, low=0.25, **kwargs):
    """Flowers on a crown, turned towards the viewer."""
    for place, out in spots_on(top, count, 0.35, low):
        flower(place + out * size * 0.45, out + V((0, -0.9, 0.25)), size, colour, **kwargs)
        keep_clear(place, size * 0.8)


def rosette(count, length, width, colour, rise=0.45, shape="lance"):
    for i in range(count):
        a = math.pi * (i + 0.5) / count
        for side, lift in ((-1, rise * 0.55), (1, rise)):
            x = math.cos(a + side * 0.08)
            y = side * (0.35 + 0.5 * math.sin(a))
            leaf((0, 0, 0.03), (x, y, lift + 0.55 * math.sin(a) * (side > 0)), length, width,
                 colour, droop=0.25, shape=shape)


def round_head(place, r, colours, count=40, size=0.3, stretch=1.0, petal="oval"):
    """A flower head packed with tiny florets."""
    ball(place, r * 0.8, colours[0], None, stretch)
    for i in range(count):
        z = 1 - 2 * (i + 0.5) / count
        a = i * 2.39996
        flat = math.sqrt(1 - z * z)
        out = V((flat * math.cos(a), flat * math.sin(a), z))
        at = V((out.x, out.y, out.z * stretch)) * r * 0.72
        leaf(V(place) + at, out + UP * 0.35, r * size * 1.6, r * size, colours[i % len(colours)],
             out.cross(V((0.3, 0.2, 1))), 0, petal, 0.3)


# ---- trees ----

def quercus_rotundifolia():
    trunk(1.0, 0.15, GREY_TRUNK)
    top = crown([(0, 0, 1.4, 0.62), (-0.55, 0, 1.28, 0.46), (0.55, 0, 1.28, 0.46),
                 (-0.24, -0.1, 1.72, 0.42), (0.28, 0, 1.7, 0.42)], "#64894f")
    for place, out in spots_on(top, 8):
        acorn(place, out, 0.11)


def arbutus_unedo():
    stem((0, 0, 0), (-0.25, 0, 0.95), 0.1, "#b5654a", (-0.1, 0, 0))
    stem((0.03, 0, 0), (0.28, 0, 0.95), 0.09, "#b5654a", (0.1, 0, 0))
    top = crown([(0, 0, 1.35, 0.58), (-0.42, 0, 1.15, 0.4), (0.42, 0, 1.15, 0.4),
                 (0, 0, 1.75, 0.38)], DARK)
    berries(top, 9, 0.11, ["#e2452f", "#e2452f", "#f59a2f"])
    for place, out in spots_on(top, 4, 0.4, 0.3):
        for k in range(3):
            ball(place + out * 0.07 + V(((k - 1) * 0.08, -0.05, -0.05 * (k % 2))), 0.05, WHITE, None, 1.3)
        keep_clear(place, 0.12)
    leafy(top, 40, 0.22, 0.11, "#6b9c49")


def pinus_pinea():
    trunk(1.35, 0.1, "#a8705a")
    for x in (-0.42, 0.42):
        stem((0, 0, 1.0), (x, 0, 1.45), 0.05, "#a8705a", (x * 0.2, 0, -0.06))
    crown([(0, 0, 1.68, 0.5, 0.62), (-0.48, 0, 1.58, 0.4, 0.58), (0.48, 0, 1.58, 0.4, 0.58),
           (-0.84, 0, 1.5, 0.24, 0.6), (0.84, 0, 1.5, 0.24, 0.6)], "#6d9f48")


def quercus_faginea():
    trunk(0.95, 0.12, GREY_TRUNK)
    top = crown([(0, 0, 1.3, 0.55), (-0.25, 0, 1.3, 0.42), (0.25, 0, 1.3, 0.42),
                 (0, 0, 1.7, 0.48), (-0.03, 0, 1.95, 0.34)], "#9cc463")
    # The round galls it is known for.
    berries(top, 7, 0.1, ["#c98a4b", "#b97b42"])


def quercus_suber():
    # Bare red trunk where the cork has been taken, grey cork above.
    sweep(curve((0, 0, 0), (0, 0, 0.72)), [0.17 - 0.003 * i for i in range(11)], "#b4552f")
    sweep(curve((0, 0, 0.66), (0, 0, 1.15)), [0.2] * 11, "#a39486")
    for x in (-0.42, 0.45):
        stem((0, 0, 0.98), (x, 0, 1.4), 0.1, "#a39486", (x * 0.15, 0, -0.06))
    top = crown([(-0.5, 0, 1.55, 0.42), (0.52, 0, 1.6, 0.42), (0, 0, 1.72, 0.5),
                 (0.1, 0, 2.0, 0.34)], "#7ba457")
    for place, out in spots_on(top, 5):
        acorn(place, out, 0.1)


def pinus_pinaster():
    trunk(1.2, 0.1, "#9c5f48")
    top = crown([(0, 0, 1.05, 0.5, 0.62), (0.05, 0, 1.45, 0.42, 0.72), (-0.03, 0, 1.85, 0.32, 0.9),
                 (0, 0, 2.2, 0.18, 1.3)], "#5f8d48", smooth=3)
    for place, out in spots_on(top, 6, 0.3, 0.05, 0.75):
        ball(place + out * 0.05 - UP * 0.04, 0.095, "#a5713f", (0.1, 0, -1), 1.6)


def fraxinus_angustifolia():
    trunk(0.9, 0.1, GREY_TRUNK)
    top = crown([(0, 0, 1.35, 0.52), (-0.25, 0, 1.25, 0.38), (0.25, 0, 1.25, 0.38), (0, 0, 1.8, 0.42)], "#86b454")
    # Hanging bunches of winged seeds.
    for place, out in spots_on(top, 5, 0.3, 0.2, 0.85):
        for k in range(5):
            leaf(place + out * 0.08, V(((k - 2) * 0.22, -0.2, -1)), 0.26, 0.075, "#e0bb62", FRONT, 0, "oval")
        keep_clear(place - UP * 0.12, 0.13)
    # Leaves made of narrow leaflets.
    for base, way, out in resting_leaves(top, 17, 0.3, out_by=0.4):
        feather_leaf(base, way, 0.3, 3, 0.16, "#b0d876", 0.34, 0.1, normal=out)


def populus_nigra():
    trunk(0.6, 0.085, GREY_TRUNK)
    top = crown([(0, 0, 0.75, 0.27, 1.2), (0, 0, 1.15, 0.33, 1.3), (0, 0, 1.7, 0.29, 1.4), (0, 0, 2.2, 0.17, 1.7)], "#7cae4a")
    leafy(top, 46, 0.17, 0.17, "#a6d468", lift=0.9, shape="heart", thick=0.08)


def eucalyptus_camaldulensis():
    pale = "#e3d6c6"
    trunk(1.35, 0.1, pale, 0.08)
    stem((0.02, 0, 0.9), (-0.4, 0, 1.45), 0.055, pale, (-0.05, 0, -0.06))
    stem((0.04, 0, 1.0), (0.45, 0, 1.6), 0.05, pale, (0.08, 0, -0.06))
    for x, z, w in ((0, 0.3, 0.05), (0.03, 0.62, 0.045), (-0.02, 0.8, 0.035)):
        ball((x, -0.07, z), w, "#b58d74", None, 1.9)
    for blobs in ([(-0.45, 0, 1.55, 0.3, 0.8)], [(0.5, 0, 1.68, 0.3, 0.8)], [(0.05, 0, 1.95, 0.4, 0.8)]):
        top = crown(blobs, "#7fa583")
        for place, out in spots_on(top, 15, 0.0, 0, 0.75):
            leaf(place, out * 0.35 - UP, 0.34, 0.07, "#96b997", out + FRONT, 0, "lance")


def olea_europaea():
    for x, bow in ((-0.28, -0.1), (0.3, 0.12)):
        stem((x * 0.25, 0, 0), (x, 0, 0.85), 0.13, GREY_TRUNK, (bow, 0, 0))
    ball((0, 0, 0.1), 0.19, GREY_TRUNK, None, 0.6)
    top = crown([(-0.42, 0, 1.1, 0.42), (0.45, 0, 1.1, 0.42), (0, 0, 1.35, 0.46)], "#8fa57d")
    for i, (place, out) in enumerate(spots_on(top, 9)):
        ball(place + out * 0.06, 0.07, ["#4b3a55", "#7f9440"][i % 2], None, 1.35)
    leafy(top, 70, 0.23, 0.065, "#b4c6a2")


def citrus_limon():
    trunk(0.8, 0.1, GREY_TRUNK)
    top = crown([(0, 0, 1.2, 0.55), (-0.38, 0, 1.1, 0.4), (0.38, 0, 1.1, 0.4), (0, 0, 1.6, 0.42)], "#5f9440")
    # Lemons hang down and end in a small point.
    for place, out in spots_on(top, 9, 0.3, 0.05, 0.9):
        at = place + out * 0.08 - UP * 0.03
        way = V((out.x * 0.35, -0.15, -1)).normalized()
        ball(at, 0.105, "#fbdc35", way, 1.3)
        ball(at + way * 0.135, 0.036, "#fbdc35", way, 1.3)
        keep_clear(at, 0.14)
    leafy(top, 50, 0.24, 0.115, "#8cc356", shape="oval")


def citrus_sinensis():
    trunk(0.75, 0.11)
    top = crown([(0, 0, 1.3, 0.66), (-0.3, 0, 1.2, 0.48), (0.3, 0, 1.2, 0.48)], "#467a38")
    berries(top, 10, 0.135, ["#f58a1f", "#fb9d2c"], 0.05, 0.92)
    blooms(top, 4, 0.12, WHITE, centre="#f7cf4a", width=0.7)
    leafy(top, 46, 0.22, 0.115, "#64a047", shape="oval")


def phoenix_dactylifera():
    # A tall trunk ringed with the stubs of old leaves.
    trunk(1.5, 0.095, "#9b7653")
    for i in range(9):
        ball((0, 0, 0.1 + 0.165 * i), 0.128, ["#a98561", "#8d6a4a"][i % 2], None, 0.55)
    for base, way, length in (((0, 0.05, 1.5), (-0.5, 0.2, 1), 0.85), ((0, 0.05, 1.5), (0.5, 0.2, 1), 0.85), ((0, 0.05, 1.5), (0.05, 0.15, 1), 0.8),
                              ((0, 0, 1.5), (-1, 0, 0.55), 0.95), ((0, 0, 1.5), (1, 0, 0.55), 0.95),
                              ((0, -0.03, 1.48), (-1, -0.1, -0.05), 0.8), ((0, -0.03, 1.48), (1, -0.1, -0.05), 0.8)):
        feather_leaf(base, way, length, 9, 0.3, "#7fa65a" if way[2] > 0.9 else "#93b968", 0.25, 0.4,
                     normal=UP + V((0, -0.7, 0)), stalk="#b3b66a", shape="lance", start=0.16)
    # Heavy bunches of dates under the leaves.
    for x in (-0.24, 0.02, 0.27):
        top = V((x, -0.16, 1.38))
        stem((0, -0.04, 1.5), top, 0.022, "#e5a73c", (x * 0.2, -0.04, 0.05))
        for i in range(17):
            z, a = i / 16, i * 2.4
            r = 0.095 * math.sin(math.pi * (0.18 + 0.72 * z))
            ball(top + V((math.cos(a) * r, math.sin(a) * r, -0.32 * z)), 0.043, ["#b5622b", "#8f4522", "#d08a35"][i % 3], None, 1.35, 2)


def ceratonia_siliqua():
    trunk(0.8, 0.15)
    for x in (-0.35, 0.35):
        stem((0, 0, 0.5), (x, 0, 1.0), 0.08, TRUNK, (x * 0.15, 0, -0.06))
    top = crown([(0, 0, 1.3, 0.56), (-0.55, 0, 1.15, 0.42), (0.55, 0, 1.15, 0.42), (-0.2, 0, 1.58, 0.38), (0.25, 0, 1.55, 0.38)], "#4d7d3c")
    # Long brown pods, hanging in bunches.
    for place, out in spots_on(top, 7, 0.3, 0.12, 0.85):
        for k in (-1, 0, 1):
            start = place + out * 0.07 + V((k * 0.05, -0.03, 0))
            points = curve(start, start + V((k * 0.12, -0.05, -0.34 + 0.04 * abs(k))), (k * 0.05, 0, 0))
            sweep(points, [0.045 * min(1, 0.35 + i * 0.3, 0.35 + (10 - i) * 0.3) for i in range(11)], ["#6b3a26", "#854a2e"][k == 0])
        keep_clear(place - UP * 0.15, 0.18)
    for base, way, out in resting_leaves(top, 20, 0.28, high=0.9, lift=0.1, out_by=0.3):
        feather_leaf(base, way, 0.28, 3, 0.14, "#78ac54", 0.75, 0.1, normal=out)


# ---- shrubs ----

def cistus_ladanifer():
    top = crown([(0, 0, 0.6, 0.5), (-0.38, 0, 0.42, 0.38), (0.38, 0, 0.42, 0.38), (0, 0, 1.0, 0.36)], DARK)
    blooms(top, 6, 0.27, WHITE, centre="#f7c325", spot="#8a1f45", width=1.3)
    leafy(top, 75, 0.36, 0.085, "#6f9c4b")


def pistacia_lentiscus():
    top = crown([(0, 0, 0.5, 0.5), (-0.5, 0, 0.36, 0.38), (0.5, 0, 0.36, 0.38), (-0.2, 0, 0.72, 0.34),
                 (0.25, 0, 0.7, 0.34)], "#4f8042")
    for place, out in spots_on(top, 7, 0.35, 0.1):
        for k in range(5):
            a = k * 2.4
            ball(place + out * 0.05 + V((math.cos(a), -0.3, math.sin(a))) * 0.06, 0.048,
                 "#3a2c33" if k == 4 else "#d8402f", detail=2)
        keep_clear(place, 0.1)
    leafy(top, 46, 0.19, 0.095, "#69a04f", shape="oval")


def cistus_albidus():
    top = crown([(0, 0, 0.5, 0.48), (-0.42, 0, 0.38, 0.37), (0.42, 0, 0.38, 0.37), (0.05, 0, 0.78, 0.35)], "#8fa97e")
    blooms(top, 6, 0.26, "#e07bb5", centre="#f7b925", width=1.3)
    leafy(top, 60, 0.25, 0.14, "#b1c59f", shape="oval")


def salvia_rosmarinus():
    for tip, way in fan(9, 0.62, 1.25, 0.03, "#7b8a5a", base=0.16):
        root = tip - way * 0.9
        for i in range(11):
            at = root.lerp(tip, 0.12 + 0.86 * i / 10)
            for k in range(3):
                a = i * 1.3 + k * 2.1
                leaf(at, way * 0.9 + V((math.cos(a), math.sin(a) - 0.3, 0)), 0.19, 0.04, ["#5f8a58", "#7ba36e"][k % 2],
                     FRONT, 0, "needle", 0.4)
            if i in (4, 6, 8, 9):
                flower(at + V((0, -0.1, 0.02)), V(((-1) ** i * 0.5, -1, 0.3)), 0.095, "#8fa6ee", "#dfe5ff", 4, 0.9, centre_size=0.3)


def quercus_coccifera():
    top = crown([(0, 0, 0.45, 0.46), (-0.45, 0, 0.34, 0.36), (0.45, 0, 0.34, 0.36), (0.1, 0, 0.72, 0.32)], "#477638")
    for place, out in spots_on(top, 6, 0.4, 0.2):
        acorn(place, out, 0.1, "#c99a50", "#8a7a55")
    for base, way, face in resting_leaves(top, 24, 0.26, out_by=0.45):
        leaf(base, way, 0.26, 0.15, "#6fab48", face, shape="oval")
        side = way.cross(face).normalized()
        # Prickles around the edge, like holly.
        for s in (0.3, 0.55, 0.8):
            for k in (-1, 1):
                leaf(base + way * 0.26 * s + side * k * 0.05, side * k + way * 0.3, 0.075, 0.055, "#6fab48", face, 0, "spine")


def nerium_oleander():
    for i, (tip, way) in enumerate(fan(7, 0.62, 1.3, 0.035, "#8a9a68", base=0.14)):
        for j in range(8):
            at = tip - way * (0.95 - 0.12 * j)
            for k in (-1, 1):
                leaf(at, way * 0.9 + V((k * 0.8, -0.2 * (j % 2), 0)), 0.36, 0.075, ["#5c9150", "#74a860"][j % 2], FRONT, 0.15)
        for k in range(3):
            a = k * 2.1 + i
            flower(tip + V((math.cos(a) * 0.12, -0.16, math.sin(a) * 0.1)), V((math.cos(a) * 0.4, -1, 0.3)), 0.16,
                   "#f0679b", "#ffd0df", width=1.0)


def _lavender(stalk, head, tuft, colours, count, leaves):
    dark, light = colours
    for tip, way in fan(count, 0.62, stalk, 0.022, "#93ad7a", base=0.14):
        ball(tip + way * head, head, dark, way, 1.6)
        for k in range(8):
            a = k * 2.4
            ball(tip + way * head * (0.1 + 0.25 * k) + V((math.cos(a), -0.8, 0.2)) * head * 0.62, head * 0.3, "#9a74cf", detail=2)
        for a in (-0.55, 0, 0.55):
            leaf(tip + way * head * 2.3, way + V((a, 0, 0)), tuft, tuft * 0.45, light, FRONT, shape="petal")
    for tip, way in fan(15, 0.55, leaves, 0.018, "#9db487", base=0.14):
        for k in (-1, 0, 1):
            leaf(tip - way * 0.18, way + V((k * 0.6, 0, 0)), 0.26, 0.055, "#a9bf93", FRONT, 0, "needle")


def lavandula_pedunculata():
    _lavender(1.2, 0.085, 0.3, ("#6f4aa8", "#c193ee"), 7, 0.42)


def lavandula_stoechas():
    _lavender(0.78, 0.115, 0.17, ("#55337f", "#a765d6"), 6, 0.5)


def genista_hirsuta():
    top = crown([(0, 0, 0.3, 0.34), (-0.36, 0, 0.24, 0.26), (0.36, 0, 0.24, 0.26)], "#7d9a55")
    # Long spikes of yellow flowers over a spiny cushion.
    for tip, way in fan(8, 0.72, 1.05, 0.035, "#7d9a55", base=0.3, vary=0.2):
        for k in range(16):
            a = k * 2.4
            r = 0.1 - 0.0045 * k
            ball(tip - way * (0.46 - 0.033 * k) + V((math.cos(a), math.sin(a), 0)) * r * 0.8, r * 0.75,
                 ["#fbd838", "#f0b91c"][k % 2], way, 1.2, 2)
    for place, out in spots_on(top, 34, 0.1, 0.25):
        leaf(place, out + UP * 0.5, 0.2, 0.05, "#b4c584", FRONT, 0, "spine", 0.5)


def thymus_mastichina():
    for tip, way in fan(10, 0.62, 0.95, 0.022, "#a98a6a", base=0.12):
        round_head(tip, 0.135, ["#dfe6cf", "#ffffff", "#f3f0e6"], 30, 0.33)
        for j in range(5):
            at = tip - way * (0.2 + 0.12 * j)
            for k in (-1, 1):
                leaf(at, way * 0.5 + V((k, -0.3, 0)), 0.13, 0.065, "#94b077", FRONT, shape="oval")


def phlomis_purpurea():
    for i, (tip, way) in enumerate(fan(5, 0.62, 1.25, 0.035, "#b7bfa0", base=0.12, vary=0.3)):
        # Rings of hooded flowers, one above the other.
        for j, back in enumerate((0.0, 0.3)):
            at = tip - way * back
            ball(at, 0.1, "#a5b38f", way, 0.8)
            for k in range(7):
                a = math.pi * (1 + k / 6)
                out = V((math.cos(a), math.sin(a), 0))
                base = at + out * 0.08
                leaf(base, out + UP * 0.9, 0.15, 0.12, "#e29acb", out, 0.45, "petal", 0.25)
                leaf(base, out - UP * 0.35, 0.12, 0.11, "#c96fae", UP, 0.3, "petal", 0.15)
        for back in (0.17, 0.5, 0.72):
            for k in (-1, 1):
                leaf(tip - way * back, V((k, -0.35, 0.3)), 0.27, 0.11, ["#b9c9a4", "#9fb48a"][i % 2], UP + FRONT, 0.3)


def cistus_monspeliensis():
    for i, (tip, way) in enumerate(fan(8, 0.6, 1.05, 0.03, "#8a6a4e", base=0.14)):
        for j in range(8):
            at = tip - way * (0.04 + 0.11 * j)
            for k in (-1, 1):
                leaf(at, way * 0.7 + V((k * 0.8, -0.3, 0)), 0.27, 0.05, ["#4f7f3c", "#69994c"][j % 2], FRONT, 0.1)
        for k in range(2):
            flower(tip + V(((k - 0.5) * 0.2, -0.13, 0.05 - 0.14 * k)), V(((k - 0.5) * 0.5, -1, 0.35)), 0.125, WHITE, "#f7c325", width=1.25, centre_size=0.32)


def retama_sphaerocarpa():
    for tip, way in fan(21, 0.85, 1.25, 0.017, "#93ad72", base=0.1, bow=0.25, depth=0.35):
        for j in range(5):
            ball(tip - way * 0.13 * j + V((rng.uniform(-0.05, 0.05), -0.04, 0)), 0.042, "#f8d23a", detail=2)
    for tip, way in fan(16, 0.5, 0.95, 0.016, "#a8c088", base=0.1, bow=0.2, depth=0.35):
        pass


def erica_arborea():
    for i, (tip, way) in enumerate(fan(9, 0.62, 1.4, 0.03, "#8b6b52", base=0.12, vary=0.25)):
        # Feathery green below, tapering plumes of tiny white bells above.
        for j in range(26):
            a = j * 2.4
            at = tip - way * (0.42 + 0.022 * j)
            leaf(at, way * 0.9 + V((math.cos(a), math.sin(a) - 0.2, 0)), 0.17, 0.04, ["#6f9c50", "#8ab765"][j % 2], FRONT, 0, "needle", 0.4)
        for j in range(34):
            a = j * 2.4
            r = 0.03 + 0.1 * (j / 34) ** 0.7
            ball(tip - way * (0.016 * j - 0.04) + V((math.cos(a), math.sin(a) - 0.2, 0)) * r, 0.032,
                 ["#ffffff", "#f4e6e4", "#fdf8f0"][j % 3], None, 1.35, 2)


def pistacia_terebinthus():
    for x, h in ((-0.3, 0.85), (0.3, 0.9), (0, 1.15)):
        stem((x * 0.2, 0, 0), (x, 0, h * 0.75), 0.05, TRUNK, (x * 0.1, 0, 0))
    for base, way in (((-0.25, 0, 0.5), (-1, 0, 0.35)), ((0.25, 0, 0.5), (1, 0, 0.35)), ((-0.28, 0, 0.62), (-0.75, -0.2, 0.9)),
                      ((0.28, 0, 0.65), (0.75, -0.2, 0.9)), ((0, 0, 0.8), (-0.25, -0.1, 1)), ((0, 0, 0.8), (0.3, -0.1, 1))):
        feather_leaf(base, way, 0.72, 4, 0.27, "#6fa34b", 0.5, 0.15, stalk="#a4553f")
    # The red, horn-shaped galls that give it the name "cornicabra".
    for x, z, k in ((-0.42, 0.72, -1), (0.46, 0.78, 1), (0.04, 1.02, 1)):
        points = curve((x, -0.2, z), (x + k * 0.24, -0.26, z + 0.3), (k * 0.11, 0, -0.07))
        sweep(points, [0.07 * (1 - (i / 10) ** 2) + 0.012 for i in range(11)], "#d9402f")


def myrtus_communis():
    top = crown([(0, 0, 0.55, 0.5), (-0.38, 0, 0.42, 0.38), (0.38, 0, 0.42, 0.38), (0, 0, 0.9, 0.34)], "#4b7f3f")
    for place, out in spots_on(top, 6, 0.4, 0.3):
        axis = (out + V((0, -0.9, 0.25))).normalized()
        at = place + out * 0.07
        flower(at, axis, 0.17, WHITE, width=1.0)
        # Its starburst of stamens.
        for k in range(12):
            a = k * math.pi / 6
            end = at + axis * 0.15 + V((math.cos(a), 0, math.sin(a))) * 0.115
            sweep([at, end], [0.007, 0.007], "#f4ecc8", sides=5)
            ball(end, 0.017, "#f3cf4a", detail=1)
    berries(top, 7, 0.065, ["#2f3560"], 0.05, 0.8)
    leafy(top, 60, 0.2, 0.09, "#68a24c")


def daphne_gnidium():
    for i, (tip, way) in enumerate(fan(7, 0.5, 1.15, 0.03, "#a87c58", base=0.1)):
        for j in range(13):
            for k in (-1, 1):
                leaf(tip - way * (0.06 + 0.07 * j), way * 1.1 + V((k * 0.75, -0.3 * (j % 2), 0)), 0.23, 0.05, ["#7fa562", "#9bbd78"][j % 2], FRONT)
        for k in range(5):
            a = k * 2.4
            at = tip + V((math.cos(a) * 0.085, -0.09, 0.05 + math.sin(a) * 0.085))
            if i % 2:
                flower(at, V((math.cos(a) * 0.5, -1, 0.5)), 0.085, "#fdf6e3", "#f0dfa8", 4, 0.8)
            else:
                ball(at, 0.062, "#e8492b")


def cytisus_scoparius():
    for i, (tip, way) in enumerate(fan(11, 0.78, 1.2, 0.022, "#6f9f4c", base=0.1, bow=0.2)):
        for j in range(4):
            at = tip - way * (0.16 * j) + V((0, -0.05, 0))
            k = (-1) ** (i + j)
            # A pea flower: one tall petal, two wings and a keel.
            leaf(at, V((k * 0.35, -0.1, 1)), 0.15, 0.17, "#fbd531", FRONT, -0.1, "petal", 0.1)
            for w in (-1, 1):
                leaf(at, V((k * 0.5 + w * 0.5, -0.8, 0.05)), 0.12, 0.09, "#f2bb1c", UP, 0.1, "petal")


def cistus_salviifolius():
    top = crown([(0, 0, 0.34, 0.36), (-0.45, 0, 0.27, 0.29), (0.45, 0, 0.27, 0.29), (0.8, 0, 0.17, 0.19), (-0.8, 0, 0.17, 0.19)], "#6d9a52")
    blooms(top, 8, 0.2, WHITE, centre="#f9c01f", width=1.3, centre_size=0.36)
    leafy(top, 60, 0.2, 0.13, "#93ba70", shape="oval")


def cistus_crispus():
    top = crown([(0, 0, 0.36, 0.38), (-0.4, 0, 0.28, 0.3), (0.4, 0, 0.28, 0.3), (0.68, 0, 0.18, 0.2), (-0.68, 0, 0.18, 0.2)], "#7f9c66")
    blooms(top, 6, 0.21, "#c93a86", centre="#f9c62b", width=1.3)
    # Long leaves with wavy edges.
    for base, way, out in resting_leaves(top, 60, 0.28, out_by=0.5):
        side = way.cross(out).normalized()
        points = [base + way * 0.28 * i / 24 + side * 0.012 * math.sin(i * 0.9) for i in range(25)]
        widths = [0.055 * math.sin(math.pi * (i + 0.4) / 25) ** 0.6 * (1 + 0.2 * math.sin(i * 1.3)) for i in range(25)]
        sweep(points, widths, "#adc692", [0.014] * 25, out)


def cistus_populifolius():
    top = crown([(0, 0, 0.6, 0.45), (-0.35, 0, 0.45, 0.36), (0.35, 0, 0.45, 0.36), (0, 0, 0.95, 0.32)], "#568a3e")
    blooms(top, 5, 0.23, WHITE, centre="#f7c325", width=1.3)
    for place, out in spots_on(top, 5, 0.3, 0.3):
        ball(place + out * 0.12, 0.065, "#d0504a", out + UP, 1.4)
        keep_clear(place, 0.06)
    leafy(top, 40, 0.3, 0.27, "#86bb5b", lift=-0.5, shape="heart", thick=0.07)


def rhamnus_alaternus():
    stem((0, 0, 0), (0, 0, 0.5), 0.075, TRUNK)
    top = crown([(0, 0, 0.72, 0.42), (-0.28, 0, 0.8, 0.34), (0.28, 0, 0.8, 0.34), (0, 0, 1.15, 0.44), (0.02, 0, 1.4, 0.3)], "#437537")
    # Small bunches of berries ripening from red to black.
    for place, out in spots_on(top, 7, 0.35, 0.1):
        for k in range(4):
            a = k * 1.7
            ball(place + out * 0.05 + V((math.cos(a), -0.3, math.sin(a))) * 0.065, 0.055, "#2f2430" if k == 3 else "#c9302c", detail=2)
        keep_clear(place, 0.1)
    leafy(top, 46, 0.19, 0.12, "#68a84a", shape="oval")


def teucrium_fruticans():
    for i, (tip, way) in enumerate(fan(8, 0.65, 1.05, 0.026, "#dfe3dc", base=0.14)):
        for j in range(7):
            at = tip - way * (0.05 + 0.12 * j)
            for k in (-1, 1):
                leaf(at, way * 0.5 + V((k, -0.3, 0)), 0.18, 0.085, ["#b9c9b8", "#93ad96"][j % 2], FRONT, 0.1)
        for j in (0, 1, 3):
            at = tip - way * (0.02 + 0.13 * j) + V(((-1) ** j * 0.06, -0.12, 0))
            # One long lower lip with two small lobes on each side.
            leaf(at, V((0, -0.5, -1)), 0.17, 0.12, "#a9a4ee", FRONT, -0.1, "petal", 0.1)
            for a in (-1, 1):
                leaf(at, V((a, -0.4, 0.15)), 0.1, 0.06, "#bcb8f5", FRONT, 0, "petal")
                leaf(at, V((a * 0.6, -0.4, 0.8)), 0.1, 0.06, "#bcb8f5", FRONT, 0, "petal")
                sweep(curve(at, at + V((a * 0.02, -0.1, 0.13)), (0, -0.03, 0.03)), [0.008] * 11, "#7168c4", sides=5)


def vitis_vinifera():
    # An old, twisted vine with an arm to each side.
    for k in (-1, 1):
        stem((k * 0.03, 0, 0), (-k * 0.03, 0, 0.62), 0.075, TRUNK, (k * 0.07, 0, 0))
        stem((0, 0, 0.58), (k * 0.68, 0, 0.82), 0.055, TRUNK, (0, 0, 0.07))
    def vine_leaf(at, axis, r, colour):
        """Broad, with five points: the middle one is the longest."""
        axis = axis.normalized()
        u = axis.cross(UP).normalized()
        v = u.cross(axis)
        for a, long in ((0, 1), (-1.05, 0.88), (1.05, 0.88), (-2.1, 0.66), (2.1, 0.66)):
            out = u * math.sin(a) - v * math.cos(a)
            leaf(at - out * r * 0.12, out, r * long * 1.12, r * long * 1.05, colour, axis, 0.08, "heart", 0.07)

    for i, (x, z) in enumerate(((-0.78, 0.98), (-0.47, 1.14), (-0.15, 1.02), (0.17, 1.16), (0.48, 1.04), (0.8, 1.0),
                                (-0.64, 0.72), (-0.02, 0.76), (0.64, 0.74), (-0.3, 1.36), (0.36, 1.38), (0.03, 1.4))):
        stem((x * 0.85, 0, 0.78), (x, -0.06, z), 0.018, "#a3b765")
        vine_leaf(V((x, -0.1 - 0.03 * (i % 3), z)), V((x * 0.35, -1, 0.35)), 0.23, ["#7fb450", "#9ccb63"][i % 2])
    for x, z in ((-0.42, 0.78), (0.3, 0.8), (0.86, 0.7), (-0.9, 0.66)):
        big = 1 if abs(x) < 0.5 else 0.75
        stem((x, -0.1, z + 0.08), (x, -0.24, z), 0.016, "#a3b765")
        # Rows of grapes that narrow towards the bottom.
        for row, (count, r) in enumerate(((5, 0.1), (6, 0.115), (5, 0.095), (3, 0.06), (1, 0))):
            for i in range(count):
                a = 2 * math.pi * i / count + row * 0.6
                ball(V((x, -0.25, z)) + V((math.cos(a) * r, math.sin(a) * r, -0.095 * row)) * big, 0.066 * big,
                     ["#6b3f8f", "#82519f", "#573279"][(i + row) % 3], detail=2)


def opuntia_ficus_indica():
    def pad(base, way, length, colour, turn=0.0):
        """One flat, oval piece, with its spines. Returns its top and the way it points."""
        way = V(way).normalized()
        face = V((turn, -1, 0.12))
        face = (face - way * face.dot(way)).normalized()
        side = way.cross(face)
        leaf(V(base) - way * length * 0.04, way, length * 1.04, length * 0.72, colour, face, 0, "oval", 0.13)
        for s, across in ((0.25, 0), (0.42, -0.17), (0.42, 0.17), (0.6, 0), (0.77, -0.15), (0.77, 0.15)):
            at = V(base) + way * length * s + side * length * across + face * length * 0.085
            ball(at, 0.017, "#f6efcf", detail=1)
            for k in (-1, 1):
                leaf(at, face + side * k * 0.6 + way * 0.5, 0.075, 0.014, "#f6efcf", FRONT, 0, "spine", 0.5)
        return V(base), way, side, length

    def on_edge(part, angle):
        """A place on the rim of a piece, and the way out of it. 0 is the top."""
        base, way, side, length = part
        out = way * math.cos(angle) + side * math.sin(angle)
        return base + way * length * 0.5 + way * math.cos(angle) * length * 0.48 + side * math.sin(angle) * length * 0.35, out

    # Starts below the ground, so it does not stand on its tip.
    low = pad((0, 0, -0.08), (0, 0, 1), 0.66, "#6f9f5c")
    left = pad((-0.13, -0.04, 0.46), (-0.75, 0, 0.85), 0.52, "#7fb069", -0.2)
    right = pad((0.13, -0.02, 0.44), (0.85, 0, 0.75), 0.5, "#7fb069", 0.2)
    middle = pad((0.02, 0.03, 0.54), (0.1, 0, 1), 0.54, "#8cbb73")
    far = pad((-0.44, -0.06, 0.84), (-0.15, 0, 1), 0.42, "#98c67d", -0.15)
    near = pad((0.47, -0.05, 0.74), (0.3, 0, 1), 0.42, "#98c67d", 0.15)
    # Prickly pears along the edges, some still in flower.
    for part, angles in ((middle, (-0.55, 0.0, 0.55)), (far, (-0.5, 0.3)), (near, (-0.35, 0.45)), (left, (-0.95,)), (right, (0.95,))):
        for i, angle in enumerate(angles):
            at, out = on_edge(part, angle)
            ball(at + out * 0.07, 0.066, ["#d8423f", "#ea6a3a"][i % 2], out, 1.4)
            if i == 1:
                flower(at + out * 0.15, out + V((0, -0.7, 0)), 0.12, "#fbd531", "#f2a51f", 6, 0.9, 0.45)


# ---- herbs ----

def trifolium_campestre():
    for x, h in ((-0.42, 0.62), (0, 0.95), (0.42, 0.7)):
        tip, _ = stem((x * 0.2, 0, 0), (x, -0.05, h), 0.022, "#7fae50", (-x * 0.15, 0, 0))
        round_head(tip + UP * 0.1, 0.165, ["#f3c623", "#fbdc4a"], 46, 0.34)
    for x, z in ((-0.6, 0.28), (-0.25, 0.36), (0.22, 0.34), (0.62, 0.3), (0, 0.16)):
        stem((0, 0, 0), (x, -0.12, z), 0.018, "#7fae50", tip=0.9)
        clover_leaf((x, -0.14, z), (x * 0.3, -0.8, 0.7), 0.2, "#86bf55")


def thapsia_villosa():
    tip, _ = stem((0, 0, 0), (0, 0, 1.15), 0.045, "#8fb35f")
    for x, z in ((-0.55, 1.15), (0.55, 1.15), (-0.3, 1.45), (0.3, 1.45), (0, 1.58)):
        end, way = stem(tip, (x, -0.05, z), 0.02, "#a3c069", (x * 0.1, 0, -0.03))
        for i in range(19):
            z2, a = 1 - 1.25 * (i + 0.5) / 19, i * 2.4
            flat = math.sqrt(max(0, 1 - z2 * z2))
            ball(end + V((flat * math.cos(a), flat * math.sin(a), z2 * 0.85)) * 0.155, 0.058, ["#f4d83a", "#e6c024"][i % 2], detail=2)
    for base, way in (((0, 0, 0.1), (-1, -0.1, 0.55)), ((0, 0, 0.1), (1, -0.1, 0.55)), ((0, 0, 0.25), (-0.8, -0.3, 1)), ((0, 0, 0.3), (0.8, -0.3, 1))):
        feather_leaf(base, way, 0.68, 6, 0.24, "#8db870", 0.3, 0.3)


def tuberaria_guttata():
    tip, _ = stem((0, 0, 0), (0, 0, 0.85), 0.024, "#9c7a55")
    for end, size in (((0, -0.08, 1.08), 0.24), ((-0.42, -0.06, 0.86), 0.21), ((0.42, -0.06, 0.78), 0.21)):
        stem((0, 0, 0.6), end, 0.018, "#9c7a55", (end[0] * 0.15, 0, -0.05))
        flower(V(end) + V((0, -0.04, 0)), (end[0] * 0.4, -1, 0.35), size, "#fbe04a", "#f2ab1d", width=1.2, spot="#6e1a2c", centre_size=0.2)
    for x, z in ((0.17, 1.02), (-0.2, 0.62)):
        stem((0, 0, z - 0.2), (x, -0.03, z), 0.014, "#9c7a55")
        ball((x, -0.03, z), 0.05, "#8fa556", None, 1.3)
    rosette(5, 0.45, 0.17, "#86b25c", shape="oval")


def plantago_lagopus():
    for x, h in ((-0.5, 0.75), (-0.2, 1.0), (0.16, 1.1), (0.48, 0.82)):
        tip, way = stem((x * 0.15, 0, 0), (x, -0.05, h), 0.02, "#9ab070", (-x * 0.15, 0, 0))
        # Silky, hare's-foot heads.
        ball(tip + way * 0.12, 0.1, "#cfc3a5", way, 1.5)
        for i in range(44):
            z, a = 1 - 2 * (i + 0.5) / 44, i * 2.4
            flat = math.sqrt(1 - z * z)
            out = V((flat * math.cos(a), flat * math.sin(a), z))
            leaf(tip + way * 0.12 + V((out.x * 0.09, out.y * 0.09, out.z * 0.14)), out + UP * 0.6, 0.095, 0.03,
                 ["#f1ead8", "#ddd2b8"][i % 2], FRONT, 0, "needle", 0.5)
    rosette(6, 0.62, 0.12, "#82b458", 0.6)


def _trumpet(at, way, size, colour, inside):
    way = V(way).normalized()
    points = [V(at) + way * size * i / 10 for i in range(11)]
    sweep(points, [size * (0.13 + 0.3 * (i / 10) ** 1.6) for i in range(11)], colour, sides=14)
    flower(points[-1] - way * size * 0.05, way, size * 0.52, colour, inside, 5, 1.1, 0.15, centre_size=0.5)


def echium_plantagineum():
    for x, h in ((-0.36, 0.85), (0.05, 1.25), (0.42, 0.92)):
        tip, way = stem((x * 0.2, 0, 0), (x, 0, h), 0.03, "#8aa765", (-x * 0.1, 0, 0))
        for j in range(5 if h > 1 else 4):
            k = (-1) ** j
            _trumpet(tip - way * (0.155 * j - 0.02) + V((k * 0.03, -0.04, 0)), V((k * 0.85, -0.75, 0.4)), 0.24,
                     ["#7457c9", "#8b62d6", "#a45fc9"][j % 3], "#5a3fa6")
        ball(tip + way * 0.06, 0.06, "#c0568f", way, 1.3)
    rosette(5, 0.6, 0.17, "#83ad60", 0.5)


def _cranesbill(leaves, blooms_at, leaf_maker, stalk, petal, size, notched=False, width=0.8, centre="#f6e3b0"):
    for x, z in leaves:
        stem((0, 0, 0.02), (x, -0.08, z), 0.018, stalk, (x * 0.1, 0, 0), 0.9)
        leaf_maker(V((x, -0.1, z)), V((x * 0.3, -0.85, 0.55)))
    for x, z in blooms_at:
        stem((0, 0, 0.02), (x, -0.16, z), 0.018, stalk, (-x * 0.12, 0, 0), 0.8)
        flower((x, -0.2, z), (x * 0.3, -1, 0.3), size, petal, centre, 5, width, 0.15, notched=notched, centre_size=0.2)


def _lobed_leaf(r, colour, lobes, width, cut=0.0):
    def draw(at, axis):
        axis = axis.normalized()
        u = axis.cross(UP).normalized()
        v = u.cross(axis)
        for k in range(lobes):
            a = -math.pi / 2 + (k + 1) * 2 * math.pi / (lobes + 1)
            out = u * math.cos(a) + v * math.sin(a)
            leaf(at, out, r, r * width, colour, axis, 0.08, "petal", 0.08)
            if cut:
                side = axis.cross(out)
                for s in (0.45, 0.7):
                    for w in (-1, 1):
                        leaf(at + out * r * s, out + side * w * 0.9, r * cut, r * cut * 0.5, colour, axis, 0, "oval")
    return draw


def geranium_purpureum():
    _cranesbill([(-0.62, 0.3), (0.62, 0.34), (-0.3, 0.58), (0.34, 0.6), (0, 0.24)],
                [(-0.45, 0.85), (0, 1.05), (0.45, 0.88)],
                _lobed_leaf(0.26, "#7cae54", 5, 0.3, 0.42), "#c2473f", "#e26aa8", 0.15, width=0.7)
    for x in (-0.2, 0.25):
        # The long "stork's bill" seed pods.
        tip, _ = stem((0, -0.1, 0.5), (x, -0.16, 0.8), 0.014, "#c2473f")
        ball(tip, 0.045, "#a8503f")
        leaf(tip, (x * 0.4, 0, 1), 0.24, 0.05, "#c2473f", FRONT, 0, "spine", 0.5)


def geranium_molle():
    _cranesbill([(-0.62, 0.24), (0.62, 0.26), (-0.34, 0.5), (0.36, 0.48), (0, 0.2)],
                [(-0.5, 0.78), (0.02, 0.84), (0.52, 0.74)],
                _lobed_leaf(0.25, "#8dbd63", 7, 0.72), "#93b873", "#e08ad0", 0.17, notched=True, width=0.75)


def geranium_lucidum():
    _cranesbill([(-0.6, 0.28), (0.02, 0.42)], [(-0.34, 0.86), (0.36, 0.92)],
                _lobed_leaf(0.27, "#4fa04a", 5, 0.95), "#d23b3b", "#f0559a", 0.14, width=0.75)
    _cranesbill([(0.6, 0.34), (0.3, 0.16)], [(0.02, 0.76)],
                _lobed_leaf(0.25, "#d2503c", 5, 0.95), "#d23b3b", "#f0559a", 0.14, width=0.75)


def trifolium_arvense():
    for x, h in ((-0.45, 0.72), (-0.12, 1.0), (0.24, 0.9), (0.52, 0.62)):
        tip, way = stem((x * 0.2, 0, 0), (x, -0.04, h), 0.02, "#a5875f", (-x * 0.12, 0, 0))
        ball(tip + way * 0.12, 0.095, "#c9a3a0", way, 1.8)
        for i in range(56):
            z, a = 1 - 2 * (i + 0.5) / 56, i * 2.4
            flat = math.sqrt(1 - z * z)
            leaf(tip + way * 0.12 + V((flat * math.cos(a) * 0.08, flat * math.sin(a) * 0.08, z * 0.16)),
                 V((flat * math.cos(a), flat * math.sin(a), z + 0.35)), 0.1, 0.022, ["#eed9d5", "#dcb6b4"][i % 2], FRONT, 0, "needle", 0.5)
        for k in (-1, 1):
            at = tip - way * 0.3
            flower(at, V((k * 0.7, -0.6, 0.5)), 0.17, "#8fb56b", None, 3, 0.42, 0.3, shape="oval")
    for x in (-0.28, 0.3):
        flower((x, -0.1, 0.24), (x, -0.8, 0.5), 0.19, "#8fb56b", None, 3, 0.42, 0.3, shape="oval")


def ornithopus_compressus():
    for way, length in (((-1, -0.1, 0.2), 0.75), ((1, -0.1, 0.2), 0.75), ((-0.8, -0.2, 0.75), 0.66), ((0.8, -0.2, 0.75), 0.66)):
        feather_leaf((0, 0, 0.03), way, length, 7, 0.16, "#8fbd70", 0.55, 0.25)
    for x, z in ((-0.36, 0.84), (0.36, 0.86)):
        stem((0, 0, 0), (x, -0.1, z), 0.022, "#85ab60", (-x * 0.1, 0, 0))
        for k in range(4):
            a = math.pi * (0.06 + 0.293 * k)
            way = V((math.cos(a), -0.6, math.sin(a)))
            leaf((x, -0.1, z), way, 0.22, 0.2, "#fcd631", FRONT, -0.1, "petal")
            leaf((x, -0.15, z), way, 0.12, 0.09, "#ee9f24", FRONT, 0, "petal")
    # Jointed pods that curve up like the toes of a bird's foot.
    stem((0, 0, 0), (0, -0.2, 0.62), 0.022, "#85ab60")
    for k in (-1, 0, 1):
        points = curve((0, -0.2, 0.6), (k * 0.2, -0.25, 1.02 - abs(k) * 0.05), (k * 0.12, 0, -0.02), 16)
        sweep(points, [(0.034 + 0.009 * (-1) ** i) * (1 - (i / 16) ** 4) + 0.008 for i in range(17)], "#c99a5c")


def trifolium_stellatum():
    for x, h in ((-0.5, 0.68), (0.02, 1.0), (0.52, 0.74)):
        tip, _ = stem((x * 0.2, 0, 0), (x, -0.05, h), 0.024, "#93b56c", (-x * 0.15, 0, 0))
        centre = tip + UP * 0.14
        ball(centre, 0.15, "#a8453f")
        # Each floret opens into a five-pointed star.
        for i in range(15):
            z, a = 1 - 1.75 * (i + 0.5) / 15, i * 2.4 + 0.6
            flat = math.sqrt(max(0, 1 - z * z))
            out = V((flat * math.cos(a), flat * math.sin(a), z))
            if out.y < 0.4:
                flower(centre + out * 0.16, out, 0.125, ["#e2685c", "#ee9482"][i % 2], "#fff3e6", 5, 0.62, 0.1,
                       shape="spine", centre_size=0.3)
    for x, z in ((-0.62, 0.28), (0.62, 0.3), (-0.22, 0.3), (0.24, 0.26)):
        stem((0, 0, 0), (x, -0.12, z), 0.018, "#93b56c", tip=0.9)
        clover_leaf((x, -0.14, z), (x * 0.3, -0.8, 0.7), 0.19, "#92c069")


def trifolium_glomeratum():
    # Stalkless pink heads tucked into the leaves along low stems.
    for end, heads in (((-0.62, -0.05, 0.42), (0.55, 1)), ((0.62, -0.05, 0.44), (0.55, 1)), ((0.03, -0.1, 0.78), (0.55, 1))):
        points = curve((0, 0, 0.0), end, (0, 0, 0.06 if abs(end[0]) > 0.5 else 0))
        sweep(points, [0.022] * 11, "#a07a5c")
        for s in heads:
            at = points[round(s * 10)]
            for k in (-1, 1):
                clover_leaf(at + V((k * 0.17, -0.02, 0.05)), (k * 0.4, -0.8, 0.6), 0.15, ["#7fb757", "#93c96a"][k > 0])
            round_head(at + V((0, -0.14, 0.06)), 0.125, ["#d4699f", "#f0a8ca"], 34, 0.4)
    for k in (-1, 1):
        clover_leaf((k * 0.2, -0.18, 0.12), (k * 0.2, -0.8, 0.6), 0.16, "#8cc463")


def plantago_coronopus():
    for x, h in ((-0.6, 0.5), (-0.3, 0.74), (0.06, 0.86), (0.38, 0.7), (0.66, 0.46)):
        tip, way = stem((x * 0.1, 0, 0), (x, -0.05, h), 0.022, "#a9b873", (x * 0.18, 0, -0.05))
        points = curve(tip, tip + way * 0.36 + V((-x * 0.12, 0, 0.03)), (x * 0.05, 0, 0))
        sweep(points, [0.058 * min(1, 1.3 - i / 11) for i in range(11)], "#b7a35a")
        for i in range(36):
            a = i * 2.4
            ball(points[i * 10 // 36] + (points[10] - points[0]) * (i % 4) * 0.025 + V((math.cos(a), math.sin(a), 0)) * 0.05 * min(1, 1.3 - i / 36),
                 0.022, ["#e6d994", "#9a8f4a"][i % 2], detail=1)
    # A star of narrow leaves with pointed side teeth, like a stag's horn.
    for i in range(11):
        a = math.pi * (i / 10)
        way = V((math.cos(a), -0.45, 0.16 + 0.42 * math.sin(a) * (i % 2))).normalized()
        colour = ["#7cb052", "#96c76a"][i % 2]
        face = V((0, -0.8, 1))
        leaf((0, 0, 0.04), way, 0.7, 0.1, colour, face, 0.1)
        side = way.cross(face).normalized()
        for s in (0.38, 0.56, 0.74):
            for k in (-1, 1):
                leaf(V((0, 0, 0.04)) + way * 0.7 * s, side * k + way * 0.8, 0.17, 0.065, colour, face, 0, "spine", 0.3)


def erophaca_baetica():
    for base, way, length in (((0, 0, 0.1), (-1, -0.1, 0.45), 0.8), ((0, 0, 0.1), (1, -0.1, 0.45), 0.8),
                              ((0, 0, 0.3), (-0.7, -0.1, 1), 0.75), ((0, 0, 0.3), (0.7, -0.1, 1), 0.75)):
        feather_leaf(base, way, length, 6, 0.21, "#7dab62", 0.5, 0.2)
    for x, h in ((-0.16, 1.05), (0.2, 1.2)):
        tip, way = stem((0, 0, 0), (x, -0.1, h), 0.032, "#8fb06c")
        for j in range(6):
            k = (-1) ** j
            at = tip - way * 0.085 * j + V((0, -0.05, 0))
            leaf(at, V((k, -0.6, 0.1)), 0.17, 0.08, "#fbf3dc", UP, 0.1, "oval", 0.35)
            leaf(at + V((k * 0.05, 0, 0.02)), V((k * 0.7, -0.5, 0.9)), 0.14, 0.11, "#fffbef", FRONT, 0, "petal")
            ball(at + V((k * 0.03, -0.02, 0)), 0.034, "#a7b57a", detail=2)
    # Fat, bean-like pods.
    for x in (-0.13, 0.12):
        leaf((x * 0.4, -0.16, 0.46), (x * 3.2, -0.3, -0.75), 0.33, 0.13, "#b5bf6a", FRONT, 0, "oval", 0.42)


def poterium_sanguisorba():
    for x, h in ((-0.42, 0.85), (-0.05, 1.15), (0.36, 0.95)):
        tip, _ = stem((x * 0.15, 0, 0), (x, -0.05, h), 0.02, "#a8674f", (-x * 0.1, 0, 0))
        at = tip + UP * 0.1
        ball(at, 0.12, "#86a557")
        for i in range(40):
            z, a = 1 - 2 * (i + 0.5) / 40, i * 2.4
            flat = math.sqrt(1 - z * z)
            ball(at + V((flat * math.cos(a), flat * math.sin(a), z)) * 0.115, 0.032, "#c8384f" if z > 0.1 else "#9cba66", detail=1)
    for way, length in (((-1, -0.1, 0.35), 0.78), ((1, -0.1, 0.35), 0.78), ((-0.6, -0.2, 0.75), 0.62), ((0.65, -0.2, 0.75), 0.62)):
        feather_leaf((0, 0, 0.03), way, length, 5, 0.155, "#83b65c", 0.9, 0.3, shape="oval")


def rumex_induratus():
    for x, h in ((-0.35, 1.0), (0.02, 1.2), (0.38, 1.02)):
        tip, way = stem((x * 0.3, 0, 0), (x, -0.02, h), 0.022, "#b0715c", (-x * 0.1, 0, 0))
        # Papery, round fruits.
        for j in range(8):
            k = (-1) ** j
            at = tip - way * 0.068 * j + V((k * (0.05 + 0.004 * j), -0.05, 0))
            leaf(at, V((k * 0.6, -0.15, -0.6)), 0.125, 0.125, ["#eb9a8d", "#f3bfa8"][j % 2], FRONT, 0, "oval", 0.08)
            ball(at + V((k * 0.04, -0.02, -0.04)), 0.02, "#b5473f", detail=1)
    # Blue-green, arrow-shaped leaves.
    for x, z in ((-0.62, 0.34), (0.62, 0.36), (-0.32, 0.5), (0.3, 0.54), (-0.02, 0.28)):
        at = V((x, -0.14, z))
        stem((x * 0.2, 0, 0), at, 0.018, "#a6a886", tip=0.9)
        face = V((x * 0.3, -1, 0.3))
        leaf(at - UP * 0.02, (x * 0.5, -0.1, 1), 0.3, 0.2, "#8fb5a0", face, 0.1, "heart", 0.08)
        for k in (-1, 1):
            leaf(at, (k, -0.1, -0.45), 0.15, 0.09, "#8fb5a0", face, 0, "lance", 0.12)


def medicago_polymorpha():
    for x, z in ((-0.62, 0.36), (0.62, 0.38), (-0.3, 0.66), (0.32, 0.7), (0, 0.26)):
        stem((0, 0, 0), (x, -0.1, z), 0.02, "#86b257", (0, 0, 0.03), 0.9)
        clover_leaf((x, -0.12, z), (x * 0.3, -0.85, 0.55), 0.22, "#8ac652")
    for x, z in ((0.02, 0.98), (-0.6, 0.86), (0.62, 0.9)):
        stem((0, 0, 0.1), (x, -0.05, z), 0.016, "#86b257", (-x * 0.1, 0, 0))
        for k in range(3):
            leaf((x, -0.06, z), (k - 1, -0.3, 0.9), 0.17, 0.15, "#fbd02c", FRONT, 0, "petal", 0.2)
    # Coiled seed pods ringed with hooks.
    for x, z, r in ((0.34, 0.3, 0.14), (-0.3, 0.27, 0.13), (0.03, 0.62, 0.13)):
        at = V((x, -0.32, z))
        for i in range(15):
            a = i * 2 * math.pi / 15
            leaf(at + V((math.cos(a), 0, math.sin(a))) * r * 0.85, (math.cos(a), -0.15, math.sin(a)), r * 0.6, r * 0.24, "#8f9c3d", FRONT, 0, "spine", 0.5)
        turns = [i / 40 for i in range(41)]
        points = [at + V((math.cos(t * 15) * r * (0.95 - 0.9 * t), -0.05 * t, math.sin(t * 15) * r * (0.95 - 0.9 * t))) for t in turns]
        sweep(points, [r * 0.2] * 41, "#bcc75e")


def helianthus_annuus():
    for x, h, size in ((0.1, 1.2, 0.4), (-0.42, 0.72, 0.25)):
        tip, _ = stem((x * 0.2, 0, 0), (x, 0, h), 0.04, "#7fa84e", (-x * 0.15, 0, 0), 0.8)
        axis = V((x * 0.35, -1, 0.22)).normalized()
        at = tip + axis * 0.06
        flower(at - axis * 0.03, axis, size, "#f2b01e", None, 15, 0.34, 0.05, shape="oval", turn=0.2)
        flower(at, axis, size * 0.92, "#fdd231", None, 15, 0.34, 0.16, shape="oval", turn=0.41)
        # The seeds follow a spiral, as in the real flower.
        u = axis.cross(UP).normalized()
        v = u.cross(axis)
        r = size * 0.46
        leaf(at - v * r + axis * 0.03, v, r * 2, r * 2, "#5b3a24", axis, 0, "oval", 0.1)
        for i in range(60):
            a, out = i * 2.39996, r * math.sqrt((i + 0.5) / 60)
            ball(at + (u * math.cos(a) + v * math.sin(a)) * out + axis * (0.1 - 0.05 * (out / r) ** 2) * size / 0.4,
                 size * 0.045, "#8a5a2e" if i > 24 else "#4a2e1e", detail=1)
    for base, way, length in (((0.05, -0.02, 0.62), (1, -0.25, 0.3), 0.46), ((0.03, -0.02, 0.42), (-1, -0.35, 0.15), 0.4),
                              ((0.02, -0.02, 0.24), (0.9, -0.4, 0.1), 0.42), ((-0.2, -0.02, 0.36), (-1, -0.2, 0.25), 0.3)):
        leaf(base, way, length, length * 0.72, "#86b954", UP + V((0, -0.8, 0)), 0.25, "heart", 0.08)


TREE, SHRUB, HERB = 0.94, 0.84, 0.86

SPECIES = {
    # In order of how common they are in Obejo.
    "quercus-rotundifolia": (TREE, quercus_rotundifolia),
    "cistus-ladanifer": (SHRUB, cistus_ladanifer),
    "pistacia-lentiscus": (SHRUB, pistacia_lentiscus),
    "cistus-albidus": (SHRUB, cistus_albidus),
    "salvia-rosmarinus": (SHRUB, salvia_rosmarinus),
    "arbutus-unedo": (TREE, arbutus_unedo),
    "quercus-coccifera": (SHRUB, quercus_coccifera),
    "pinus-pinea": (TREE, pinus_pinea),
    "nerium-oleander": (SHRUB, nerium_oleander),
    "lavandula-pedunculata": (SHRUB, lavandula_pedunculata),
    "genista-hirsuta": (SHRUB, genista_hirsuta),
    "quercus-faginea": (TREE, quercus_faginea),
    "cistus-salviifolius": (SHRUB, cistus_salviifolius),
    "thymus-mastichina": (SHRUB, thymus_mastichina),
    "phlomis-purpurea": (SHRUB, phlomis_purpurea),
    "cistus-monspeliensis": (SHRUB, cistus_monspeliensis),
    "lavandula-stoechas": (SHRUB, lavandula_stoechas),
    "retama-sphaerocarpa": (SHRUB, retama_sphaerocarpa),
    "trifolium-campestre": (HERB, trifolium_campestre),
    "quercus-suber": (TREE, quercus_suber),
    "pinus-pinaster": (TREE, pinus_pinaster),
    "fraxinus-angustifolia": (TREE, fraxinus_angustifolia),
    "populus-nigra": (TREE, populus_nigra),
    "thapsia-villosa": (HERB, thapsia_villosa),
    "tuberaria-guttata": (HERB, tuberaria_guttata),
    "plantago-lagopus": (HERB, plantago_lagopus),
    "echium-plantagineum": (HERB, echium_plantagineum),
    "geranium-purpureum": (HERB, geranium_purpureum),
    "erica-arborea": (SHRUB, erica_arborea),
    "pistacia-terebinthus": (SHRUB, pistacia_terebinthus),
    "myrtus-communis": (SHRUB, myrtus_communis),
    "daphne-gnidium": (SHRUB, daphne_gnidium),
    "cytisus-scoparius": (SHRUB, cytisus_scoparius),
    "trifolium-arvense": (HERB, trifolium_arvense),
    "geranium-molle": (HERB, geranium_molle),
    "eucalyptus-camaldulensis": (TREE, eucalyptus_camaldulensis),
    "ornithopus-compressus": (HERB, ornithopus_compressus),
    "trifolium-stellatum": (HERB, trifolium_stellatum),
    "trifolium-glomeratum": (HERB, trifolium_glomeratum),
    "plantago-coronopus": (HERB, plantago_coronopus),
    "olea-europaea": (TREE, olea_europaea),
    "cistus-crispus": (SHRUB, cistus_crispus),
    "cistus-populifolius": (SHRUB, cistus_populifolius),
    "rhamnus-alaternus": (SHRUB, rhamnus_alaternus),
    "erophaca-baetica": (HERB, erophaca_baetica),
    "poterium-sanguisorba": (HERB, poterium_sanguisorba),
    "rumex-induratus": (HERB, rumex_induratus),
    "geranium-lucidum": (HERB, geranium_lucidum),
    "medicago-polymorpha": (HERB, medicago_polymorpha),
    "teucrium-fruticans": (SHRUB, teucrium_fruticans),
    # Grown there.
    "citrus-limon": (TREE, citrus_limon),
    "citrus-sinensis": (TREE, citrus_sinensis),
    "phoenix-dactylifera": (TREE, phoenix_dactylifera),
    "ceratonia-siliqua": (TREE, ceratonia_siliqua),
    "vitis-vinifera": (SHRUB, vitis_vinifera),
    "opuntia-ficus-indica": (SHRUB, opuntia_ficus_indica),
    "helianthus-annuus": (HERB, helianthus_annuus),
}
