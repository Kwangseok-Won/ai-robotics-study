# Turn an arrow around in small steps and see what is left over.
import numpy as np

rule = "simple"  # try "normalized", "half" and "exact"
turns = 1  # try 10

QUARTER = np.array([[0.0, -1.0], [1.0, 0.0]])  # turns an arrow by 90 degrees
UNIT = np.eye(2)


def step_matrix(d, rule):
    """The matrix by which one step of the angle d (rad) turns the arrow."""
    simple = UNIT + d * QUARTER  # cos d = 1 and sin d = d
    if rule == "simple":
        return simple
    if rule == "normalized":  # the simple step, then the old length again
        return simple / np.sqrt(1 + d * d)
    if rule == "half":  # tangent half-angle formulas with tan(angle / 2) = u
        u = d / 2
        return ((1 - u * u) * UNIT + 2 * u * QUARTER) / (1 + u * u)
    return np.cos(d) * UNIT + np.sin(d) * QUARTER  # the rotation matrix


print(f"rule: {rule}, turns: {turns}")
print("steps per turn   too long by   angle short by")
for steps in (36, 360, 3600):
    matrix = step_matrix(2 * np.pi / steps, rule)
    arrow = np.array([1.0, 0.0])
    turned = 0.0
    for _ in range(steps * turns):
        new = matrix @ arrow
        cross = arrow[0] * new[1] - arrow[1] * new[0]
        turned += np.arctan2(cross, arrow @ new)  # angle of this step
        arrow = new
    # Adding 0.0 turns a rounded -0.0 into 0.0.
    too_long = round(100 * (np.linalg.norm(arrow) - 1), 3) + 0.0
    short = round(360 * turns - np.degrees(turned), 4) + 0.0
    print(f"{steps:14d} {too_long:11.3f} % {short:12.4f} deg")
