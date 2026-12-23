import numpy as np

real = np.float64
# Change float64 to float32: the small computer of a drone often
# stores numbers with about seven digits.

R = 6371000.0  # mean radius of the Earth in metres
pad = np.radians([37.567, 126.967])  # latitude, longitude of the pad


def fly(start, course, metres):
    """Point reached on a great circle (computed with full digits)."""
    lat, lon = start
    c = metres / R
    lat2 = np.arcsin(np.sin(lat) * np.cos(c)
                     + np.cos(lat) * np.sin(c) * np.cos(course))
    lon2 = lon + np.arctan2(np.sin(course) * np.sin(c) * np.cos(lat),
                            np.cos(c) - np.sin(lat) * np.sin(lat2))
    return np.array([lat2, lon2])


def by_arccos(p, q):
    cos_c = (np.sin(p[0]) * np.sin(q[0])
             + np.cos(p[0]) * np.cos(q[0]) * np.cos(q[1] - p[1]))
    return real(R) * np.arccos(np.minimum(real(1), cos_c))


def by_haversine(p, q):
    two = real(2)
    h = (np.sin((q[0] - p[0]) / two) ** 2 + np.cos(p[0]) * np.cos(q[0])
         * np.sin((q[1] - p[1]) / two) ** 2)
    return real(R) * two * np.arcsin(np.sqrt(h))


print("numbers stored as", real.__name__)
for metres in (100.0, 1000.0, 10000.0, 100000.0):
    drone = fly(pad, np.radians(45.0), metres)
    p, q = pad.astype(real), drone.astype(real)
    print(f"true {metres:8.0f} m: arccos {by_arccos(p, q):9.1f} m,"
          f" haversine {by_haversine(p, q):9.1f} m")
