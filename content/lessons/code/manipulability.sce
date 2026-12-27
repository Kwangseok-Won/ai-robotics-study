// a = 0 deg. Joint rates in rad/s, tip velocity in m/s.
mprintf("  b   major   minor   scale\n");
for b = [0 30 45 90 135 180]
    angle = b * %pi / 180;
    x = 0.8 * cos(angle);
    y = 0.8 * sin(angle);
    Jp = [-y, -y; 1 + x, x];
    sigma = svd(Jp);
    mprintf("%3d %7.4f %7.4f %7.4f\n", b, sigma(1), sigma(2), prod(sigma));
end
