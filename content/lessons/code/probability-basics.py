import numpy as np

prior = 0.1
false_rate = 0.1
x = np.array([98, 100, 100, 102])
y = np.array([98, 98, 102, 102])
dx = x - x.mean()
dy = y - y.mean()
covariance = np.mean(dx * dy)
correlation = covariance / (x.std() * y.std())

hit = prior * 0.9
false_alarm = (1 - prior) * false_rate
alarm = hit + false_alarm

print(f"Mean: {x.mean():.2f} cm")
print(f"Variance: {np.mean(dx**2):.2f} cm^2")
print(f"SD: {x.std():.4f} cm")
print(f"Covariance: {covariance:.2f} cm^2")
print(f"Correlation: {correlation:.4f}")
print(f"Alarm: {alarm:.4f}")
print(f"Posterior: {hit / alarm:.4f}")
