v0 = 1;
force = 0;
center = force / 8;
offset = 0.5 - center;

mprintf("t, x, v, a\n");
for t = [0, 0.5, 1, 2]
    c = cos(2*t);
    s = sin(2*t);
    x = center + offset*c + (v0/2)*s;
    v = -2*offset*s + v0*c;
    a = force/2 - 4*x;
    mprintf("%.1f, %.6f, %.6f, %.6f\n", t, x, v, a);
end
