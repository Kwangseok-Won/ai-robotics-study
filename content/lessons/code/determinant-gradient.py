# Change the learning rate and watch the cost over five steps.
import numpy as np

learning_rate = 0.10
x, y = 1.0, 1.0
point = np.array([x, y])

print("step        x        y    cost")
for step in range(6):
    if step > 0:
        gradient = np.array([8, 2]) * point
        point = point - learning_rate * gradient
    x, y = point
    cost = 4 * x**2 + y**2
    print(f"{step:4d}  {x:7.4f}  {y:7.4f}  {cost:6.3f}")
