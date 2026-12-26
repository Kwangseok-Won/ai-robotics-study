# Two steps per episode. Only the upper route pays a terminal reward.
import numpy as np

gamma = 0.9
alpha = 0.5
eta = 0.5
epsilon = 0.2
reward = 4.0

# Three recorded upper routes. Update S before seeing the reward at U.
s, u = 0.0, 0.0
print("episode V(S) V(U)")
for episode in range(1, 4):
    s += alpha * (gamma * u - s)
    u += alpha * (reward - u)
    print(f"{episode} {s:.2f} {u:.2f}")

# Separate experiment: exact baseline of the old policy.
theta = 0.0
p_old = 1 / (1 + np.exp(-theta))
old = np.array([p_old, 1 - p_old])
returns = np.array([gamma * reward, 0.0])
baseline = old @ returns
adv = returns - baseline
score = np.array([1 - p_old, -p_old])
grad = old @ (score * adv)
theta_new = theta + eta * grad
p_new = 1 / (1 + np.exp(-theta_new))
print(f"baseline = {baseline:.2f}, gradient = {grad:.2f}")
print(f"theta_new = {theta_new:.2f}, p_new = {p_new:.6f}")

# Freeze the old policy and both advantages for every candidate.
print("p rU rD LU LD mean")
for p in [0.2, 0.4, 0.5, 0.6, 0.8]:
    ratio = np.array([p, 1 - p]) / old
    clipped = np.clip(ratio, 1 - epsilon, 1 + epsilon)
    values = np.minimum(ratio * adv, clipped * adv)
    print(f"{p:.1f} {ratio[0]:.2f} {ratio[1]:.2f} "
          f"{values[0]:.2f} {values[1]:.2f} {values.mean():.2f}")
