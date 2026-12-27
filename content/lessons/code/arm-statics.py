import numpy as np

# World forces at the tip, applied by the arm to the environment.
cases = [(90, 2, 3, 0), (90, 2, 3, 1), (90, 0, 3, 0), (0, 2, 0, 0)]
print(" b  fx fy m | tau1 tau2")
for b, fx, fy, m in cases:
    t = np.deg2rad(b)
    elbow = np.array([1, 0])  # a = 0 deg
    tip = elbow + 0.8 * np.array([np.cos(t), np.sin(t)])
    arms = np.column_stack((tip, tip - elbow))
    jp = np.array([-arms[1], arms[0]])
    tau = jp.T @ [fx, fy] + m
    print(f"{b:2d}  {fx}  {fy}  {m} |{tau[0]:5.1f}{tau[1]:5.1f}")
