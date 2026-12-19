# Change the temperature to compare one choice with three yes/no decisions.
import numpy as np

temperature = 1.0
scores = [2.0, 1.0, 0.1]  # Candidates A, B and C
if temperature <= 0:
    raise ValueError("Temperature must be positive.")

# Subtract the highest score before exponentiating.
values = np.array(scores)
weights = np.exp((values - values.max()) / temperature)
softmax = weights / weights.sum()

# Use exp(-abs(z)) so even a very negative score cannot overflow.
t = np.exp(-np.abs(values))
sigmoids = np.where(values >= 0, 1 / (1 + t), t / (1 + t))
print("Choice  softmax  sigmoid")
for name, probability, sigmoid in zip("ABC", softmax, sigmoids):
    print(f"{name}       {probability:.4f}   {sigmoid:.4f}")
