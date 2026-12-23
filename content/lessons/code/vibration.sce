// An arm behind an elastic gear, and two rotors on one shaft.
zeta = 0.2; // try 0.5 and 1
wn = 4; // natural frequency in rad/s
target = 60; // command in degrees

// Error equation (11.8) as a first-order system: x = [error; rate of the error].
A1 = [0 1; -wn^2 -2 * zeta * wn];
r = spec(A1);
mprintf("zeta = %.2f: roots %.4f %+.4fi and %.4f %+.4fi\n", zeta, real(r(1)), imag(r(1)), real(r(2)), imag(r(2)));
if zeta < 1 then
    wd = wn * sqrt(1 - zeta^2); // damped frequency
    tp = %pi / wd; // time of the first peak
    x = expm(A1 * tp) * [1; 0]; // the error starts at 1 and at rest
    formula = -exp(-%pi * zeta / sqrt(1 - zeta^2));
    mprintf("peak at %.4f s: error %.4f by expm, %.4f by the formula\n", tp, x(1), formula);
    mprintf("arm at the peak: %.2f degrees\n", target * (1 - x(1)));
else
    mprintf("no peak: the arm does not pass %d degrees\n", target);
end

// Two rotors: x'' = -A x, released at rest from x0 (degrees).
A = [200 -100; -100 100];
x0 = [10; 0];
t = 0.25;
[V, L] = spec(A);
mprintf("mode frequencies: %.3f and %.3f rad/s\n", sqrt(L(1, 1)), sqrt(L(2, 2)));
mprintf("mode shapes: (1, %.3f) and (1, %.3f)\n", V(2, 1) / V(1, 1), V(2, 2) / V(1, 2));
C = real(cosm(sqrtm(A) * t)); // the matrix cosine cos(sqrt(A) t)
p = C * x0;
mprintf("matrix cosine:   x(%.2f) = (%.3f, %.3f)\n", t, p(1), p(2));
E = cos(sqrtm(A) * t); // the cosine of each entry, which is something else
q = real(E * x0);
mprintf("entry by entry:  x(%.2f) = (%.3f, %.3f)\n", t, q(1), q(2));
