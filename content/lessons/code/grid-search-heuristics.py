# Compare two ways to count steps from one joint angle to another.
import numpy as np

start_deg = 300
goal_deg = 60
step_deg = 10

if step_deg <= 0 or 360 % step_deg:
    raise ValueError("Use a positive step that divides a full turn.")
if start_deg % step_deg or goal_deg % step_deg:
    raise ValueError("Use angles on the grid.")

cells = 360 // step_deg
start = (start_deg % 360) // step_deg
goal = (goal_deg % 360) // step_deg
# On a torus, count steps around the circle in both directions.
turns = np.array([goal - start, start - goal])
steps = np.mod(turns, cells)

print(f"Square grid = {abs(start - goal)} steps")
print(f"Torus = {np.min(steps)} steps")
