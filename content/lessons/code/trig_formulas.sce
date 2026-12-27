rad = %pi / 180;
a = 45*rad; b = 30*rad;
sin75 = sin(a)*cos(b) + cos(a)*sin(b);
cos15 = cos(a)*cos(b) + sin(a)*sin(b);
tan15 = (tan(a)-tan(b))/(1+tan(a)*tan(b));
mprintf("sin(75 deg) = %.6f\n", sin75);
mprintf("cos(15 deg) = %.6f\n", cos15);
mprintf("tan(15 deg) = %.6f\n", tan15);
errors = [sin75-sin(a+b), cos15-cos(a-b), tan15-tan(a-b)];

s = 3/5; c = 4/5; t = s/c;
u = atan(s,c);
s2 = 2*s*c; c2 = c^2-s^2; t2 = 2*t/(1-t^2);
mprintf("sin(2u) = %.6f, cos(2u) = %.6f\n", s2, c2);
mprintf("tan(2u) = %.6f\n", t2);
errors = [errors, s2-sin(2*u), c2-cos(2*u), t2-tan(2*u)];

for theta = [60, 300, 420, 180]
    h = pmodulo(theta/2, 360);
    x = cos(theta*rad);
    sh = sqrt((1-x)/2);
    ch = sqrt((1+x)/2);
    if h > 180 then
        sh = -sh;
    end
    if h > 90 & h < 270 then
        ch = -ch;
    end
    errors = [errors, sh-sin(h*rad), ch-cos(h*rad)];
    mprintf("Half of %d deg = %d deg\n", theta, h);
    mprintf("  sin = %.6f, cos = %.6f\n", sh, ch);
    if h == 90 | h == 270 then
        mprintf("  tan = undefined\n");
    else
        mprintf("  tan = %.6f\n", sh/ch);
        errors = [errors, sh/ch-tan(h*rad)];
    end
end
if max(abs(errors)) >= 1e-12 then
    error("Identity check failed");
end
mprintf("All absolute errors < 1e-12\n");
