# Find the distance to a pillar from two noisy angles, ten thousand times.
import numpy as np

distance = 5.0  # m to the pillar, try 1.0, 10.0 and 20.0
baseline = 0.5  # m between the two places of the camera
noise = 0.5  # degrees, standard deviation of each measured angle
pairs = 10000

# Both places see the pillar under the same angle against the baseline.
true_angle = np.arctan2(distance, baseline / 2)
apex = np.degrees(np.pi - 2 * true_angle)
print(f"pillar {distance:.1f} m away: the directions meet at {apex:.2f} deg")

rng = np.random.default_rng(1)
alpha = true_angle + np.radians(noise) * rng.standard_normal(pairs)
beta = true_angle + np.radians(noise) * rng.standard_normal(pairs)

# Two directions meet in front of the robot only if the angles add up to
# less than 180 degrees.
meet = alpha + beta < np.pi
print(f"pairs whose directions never meet: {pairs - meet.sum()} of {pairs}")

# Law of sines: the side opposite the third angle is the baseline.
found = (baseline * np.sin(alpha[meet]) * np.sin(beta[meet])
         / np.sin(alpha[meet] + beta[meet]))
low, high = np.percentile(found, [16, 84])
print(f"middle 68 % of the answers: {low:.2f} m to {high:.2f} m, "
      f"half of that {(high - low) / 2:.3f} m")

# Small-error rule: each angle moves the answer by distance^2 / baseline
# + baseline / 4 per radian, and two independent errors add as squares.
slope = distance**2 / baseline + baseline / 4
rule = np.sqrt(2) * np.radians(noise) * slope
print(f"rule for small errors: {rule:.3f} m")
print(f"farthest answer: {found.max():.1f} m")
