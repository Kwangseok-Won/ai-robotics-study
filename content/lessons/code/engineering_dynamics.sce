height = 0.6;
mass = 100; g = 10; mu = 0.3; b = 0.15;
for a = [2, 2.5, 3]
    normals = [1 1; -b b] \ [mass*g; mass*a*height];
    mprintf("Trial %.1f: A = %.0f N, B = %.0f N\n", a, normals(1), normals(2));
end
mprintf("Limit = %.2f m/s^2\n", min(mu*g, b*g/height));
