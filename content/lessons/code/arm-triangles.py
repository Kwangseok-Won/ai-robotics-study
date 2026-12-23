# Move the hand of a two-link arm along a straight line and watch the elbow.
import numpy as np

line_distance = 0.40  # m from the shoulder to the line, try 0.54
hand_speed = 0.10  # m/s along the line
upper_arm, forearm = 0.30, 0.25  # link lengths in m

time = np.linspace(0.0, 1.0, 10001)  # s
along = hand_speed * time  # m, from the point nearest to the shoulder
distance = np.hypot(line_distance, along)  # shoulder to hand

# Law of cosines with the three sides upper arm, forearm and distance.
cos_elbow = (distance**2 - upper_arm**2 - forearm**2) / (
    2 * upper_arm * forearm
)
elbow = np.degrees(np.arccos(cos_elbow))  # 0 when the arm is stretched out
elbow_speed = np.gradient(elbow, time)  # degrees per second

print(f"Line {line_distance:.2f} m away, reach {upper_arm + forearm:.2f} m")
for step in (2000, 5000, 8000, 10000):
    print(
        f"{100 * along[step]:3.0f} cm along the line: elbow {elbow[step]:5.1f}"
        f" deg, opening at {-elbow_speed[step]:5.1f} deg/s"
    )
