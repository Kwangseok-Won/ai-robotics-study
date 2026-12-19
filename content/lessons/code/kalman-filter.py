# Change the sensor uncertainty while keeping the wall reading fixed.
sensor_sd = 0.5  # Standard deviation in metres
wall_reading = 3.0  # Metres
if sensor_sd < 0:
    raise ValueError("Standard deviation cannot be negative.")

# Start at 3 m and travel 1 m. Independent variances add.
prediction = 3.0 + 1.0
variance = 0.8**2 + 0.6**2
gain = variance / (variance + sensor_sd**2)
correction = gain * (wall_reading - prediction)
position = prediction + correction

print(f"Kalman gain = {gain:.4f}")
print(f"Correction = {correction:.4f} m")
print(f"Position = {position:.4f} m")
print(f"Variance = {(1 - gain) * variance:.4f} m^2")
