# Change the temperature to compare one choice with three yes/no decisions.
from math import exp

temperature = 1.0
scores = [2.0, 1.0, 0.1]  # Candidates A, B and C
if temperature <= 0:
    raise ValueError("Temperature must be positive.")

# Subtract the highest score before exponentiating.
peak = max(scores)
weights = [exp((z - peak) / temperature) for z in scores]
total = sum(weights)
print("Choice  softmax  sigmoid")
for name, z, weight in zip("ABC", scores, weights):
    probability = weight / total
    # Keep the exponent nonpositive, even for very negative scores.
    if z >= 0:
        sigmoid = 1 / (1 + exp(-z))
    else:
        sigmoid = exp(z) / (1 + exp(z))
    print(f"{name}       {probability:.4f}   {sigmoid:.4f}")
