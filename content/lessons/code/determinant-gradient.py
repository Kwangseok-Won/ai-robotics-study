# Change the learning rate and watch the cost over five steps.
learning_rate = 0.10
x, y = 1.0, 1.0

print("step        x        y    cost")
for step in range(6):
    if step > 0:
        grad_x, grad_y = 8 * x, 2 * y
        x -= learning_rate * grad_x
        y -= learning_rate * grad_y
    cost = 4 * x**2 + y**2
    print(f"{step:4d}  {x:7.4f}  {y:7.4f}  {cost:6.3f}")
