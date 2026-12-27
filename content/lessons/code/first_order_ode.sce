initial = 40;
for ramp = [0, 1]
    for t = [0, 1, 2]
        room = 25 + ramp*t;
        gap = (initial - 25 + ramp/2) * exp(-2*t) - ramp/2;
        reading = room + gap;
        slope = 2 * (room - reading);
        mprintf("%d %d %.6f %.6f\n", ramp, t, reading, slope);
    end
end

k = log(74/59) / 3;
mprintf("k = %.6f, minutes = %.6f\n", k, log(37)/k);
