// MuJoCo 4.2.0: time (s) and measured joint angles (deg).
samples = [0.0  0 0 0;
           0.1 -0.019925566 10.756122959 -19.984844587;
           1.0 35.552959888 46.296108231 -58.666664873;
           5.0 29.999912675 44.999969105 -60.000003718];
L = [1; 0.8; 0.4];
angles = cumsum([30 45 -60]) * %pi / 180;
goal = [cos(angles); sin(angles)] * L;
mprintf("target (%.4f, %.4f) m\n", goal(1), goal(2));
for i = 1:4
    angles = cumsum(samples(i, 2:4)) * %pi / 180;
    tip = [cos(angles); sin(angles)] * L;
    gap = 1000 * norm(tip - goal);
    mprintf("%.1f s (%.4f, %.4f) m\n", samples(i, 1), tip(1), tip(2));
    mprintf("  gap %.4f mm\n", gap);
end
