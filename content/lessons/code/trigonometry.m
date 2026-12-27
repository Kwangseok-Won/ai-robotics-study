degrees = 30;
r = 2;
theta = degrees * pi / 180;
x = r * cos(theta);
y = r * sin(theta);
printf("Tip = %.3f %.3f\n", x, y);
printf("Arc = %.3f m\n", r * theta);
if r > 0
    printf("asin = %.1f deg\n", asin(y / r) * 180 / pi);
    printf("atan2 = %.1f deg\n", atan2(y, x) * 180 / pi);
else
    printf("No direction from the origin\n");
end
