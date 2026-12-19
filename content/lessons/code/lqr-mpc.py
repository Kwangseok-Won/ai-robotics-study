# Change the terminal weight to compare two-step MPC with infinite-horizon LQR.
error_deg = 4.0
input_weight = 2.0
terminal_weight = 0.0

# Compute the gains backward from the end of the plan.
last_gain = terminal_weight / (input_weight + terminal_weight)
next_weight = 1 + input_weight * last_gain
first_gain = next_weight / (input_weight + next_weight)

command_deg = -first_gain * error_deg
print(f"First gain = {first_gain:.4f}")
print(f"First move = {command_deg:.4f} deg")
print(f"Next error = {error_deg + command_deg:.4f} deg")
