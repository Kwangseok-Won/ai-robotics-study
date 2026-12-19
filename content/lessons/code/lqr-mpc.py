# Change the terminal weight to compare two-step MPC with infinite-horizon LQR.
import numpy as np

error_deg = 4.0
input_weight = 2.0
terminal_weight = 0.0

# Set both derivatives of the two-step cost to zero for a 1-degree error.
r, p = input_weight, terminal_weight
matrix = np.array([[1 + r + p, p], [p, r + p]])
moves = np.linalg.solve(matrix, [-1 - p, -p])

# Scale the plan by the measured error and apply only the first move.
first_gain = -moves[0]
command_deg = -first_gain * error_deg
print(f"First gain = {first_gain:.4f}")
print(f"First move = {command_deg:.4f} deg")
print(f"Next error = {error_deg + command_deg:.4f} deg")
