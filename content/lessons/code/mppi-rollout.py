# Keep a pole upright with MPPI while planning delays every command.
import numpy as np

plans = 60  # Try 120
planning_ms = 0.48 * plans  # Measured with 5 threads: 14.4 ms for 30 plans
late = int(np.ceil(planning_ms / 10))  # Ticks of 10 ms before the command

rng = np.random.default_rng(1)
steps, dt = 40, 0.01
cart, pole, half, inertia = 10.47198, 5.018592, 0.3, 0.18875
terminal = np.array([
    [1073.7, 1326.8, 521.1, 235.5],
    [1326.8, 3806.5, 1086.1, 542.0],
    [521.1, 1086.1, 425.1, 195.3],
    [235.5, 542.0, 195.3, 97.1],
])
# Four knots fix one cubic. Each row mixes them into the force of one step.
knots = [0, 13, 26, 39]
t = np.arange(steps) / 39
mix = np.vander(t, 4) @ np.linalg.inv(np.vander(t[knots], 4))


def advance(state, force):
    x, lean, v, w = state
    link = pole * half * np.cos(lean)
    push = force + pole * half * np.sin(lean) * w**2 - v
    tip = pole * half * 9.81 * np.sin(lean) - w
    a, b = cart + pole + dt, inertia + pole * half**2 + dt
    v = v + dt * (b * push - link * tip) / (a * b - link**2)
    w = w + dt * (a * tip - link * push) / (a * b - link**2)
    return np.array([x + dt * v, lean + dt * w, v, w])


def costs_of(state, forces):
    states = np.tile(state[:, None], len(forces))  # One column per plan
    total = np.zeros(len(forces))
    for force in forces.T:
        states = advance(states, force)
        total += np.array([10, 50, 1, 1]) @ states**2 + 1e-4 * force**2
    return total + np.sum(states * (terminal @ states), axis=0)


state = np.array([0, 0.03, 0, 0])  # Position, lean, and their rates
nominal, force, ready = np.zeros(steps), 0.0, 0.0
print(f"{plans} plans take {planning_ms:.0f} ms: {late} ticks late")
for tick in range(401):
    if tick == 100:
        state[3] += 0.6  # Knock the pole after 1 s
    if abs(state[1]) > 0.2:
        print(f"The pole fell after {tick * dt:.2f} s")
        break
    if tick % late == 0:
        force = ready  # The plan of the previous round is finished
        around = nominal[knots] + 20 * rng.normal(size=(plans, 4))
        forces = np.clip(around @ mix.T, -300, 300)
        cost = costs_of(state, forces)
        weight = np.exp(-(cost - cost.min()) / np.ptp(cost) / 0.1)
        plan = weight @ forces / weight.sum()
        ready = plan[0]
        nominal = plan[np.minimum(np.arange(steps) + late, steps - 1)]
    state = advance(state, force)
else:
    print("The pole stood for 4 s")
