degrees = 30;
r = 2;
theta = degrees * %pi / 180;
x = r * cos(theta);
y = r * sin(theta);
mprintf("Tip = %.3f %.3f\n", x, y);
mprintf("Arc = %.3f m\n", r * theta);
if r > 0 then
    mprintf("asin = %.1f deg\n", asin(y / r) * 180 / %pi);
    mprintf("atan2 = %.1f deg\n", atan(y, x) * 180 / %pi);
else
    mprintf("No direction from the origin\n");
end
