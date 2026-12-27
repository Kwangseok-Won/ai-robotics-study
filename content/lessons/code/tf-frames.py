# One laser sample from 10 s, displayed with a delayed pose.
import numpy as np

delay = 1.0  # Try 0.5 s or 0.0 s
T_bl = np.eye(4)
T_bl[:3, 3] = [0.25, 0, 0.4]
T_mb = np.eye(4)
T_mb[:3, 3] = [1, 1, 0]
sample = np.array([2.75, 0, 0, 1])
hit = T_mb @ T_bl @ sample
print("Stamped x = %.2f m" % hit[0])
T_mb[0, 3] += 1.0 * delay  # Robot moves at 1 m/s
late = T_mb @ T_bl @ sample
print("Displayed x = %.2f m" % late[0])
print("Error = %.2f m" % (late[0] - hit[0]))
