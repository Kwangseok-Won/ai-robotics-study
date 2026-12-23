// Five ways to turn the direction of light into a distance on the picture, over f.
mprintf("theta  pinhole  stereographic  equidistant  equisolid  orthographic\n");
for degrees = [15 30 45 60 75]
    t = degrees * %pi / 180;
    r = [tan(t), 2 * tan(t / 2), t, 2 * sin(t / 2), sin(t)];
    mprintf("%5d %8.3f %14.3f %12.3f %10.3f %13.3f\n", degrees, r);
end

// Perseverance: 5120 x 3840 pixels, 0.46 mrad for each of them.
half = [5120 3840] / 2 * 0.46e-3;
mprintf("r = f theta: %.1f x %.1f degrees\n", 2 * half * 180 / %pi);
mprintf("pinhole:     %.1f x %.1f degrees\n", 2 * atan(half) * 180 / %pi);

// The hand sees the cup 174.4 pixels from the middle, 30 cm below the camera.
f = 240 / (77.5 * %pi / 180);
mprintf("r = f theta: %.1f cm, pinhole formula: %.1f cm\n", 30 * tan(174.4 / f), 30 * 174.4 / f);
