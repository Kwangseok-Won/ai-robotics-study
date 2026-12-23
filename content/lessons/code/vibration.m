% An arm behind an elastic gear, and two rotors on one shaft.
zeta = 0.2; % try 0.5 and 1
wn = 4; % natural frequency in rad/s
target = 60; % command in degrees

% Error equation (11.8) as a first-order system: x = [error; rate of the error].
A1 = [0 1; -wn^2 -2 * zeta * wn];
roots_of_11_9 = eig(A1);
printf("zeta = %.2f: roots %.4f %+.4fi and %.4f %+.4fi\n", zeta, ...
       real(roots_of_11_9(1)), imag(roots_of_11_9(1)), ...
       real(roots_of_11_9(2)), imag(roots_of_11_9(2)));
if zeta < 1
  wd = wn * sqrt(1 - zeta^2); % damped frequency
  tp = pi / wd; % time of the first peak
  x = expm(A1 * tp) * [1; 0]; % the error starts at 1 and at rest
  formula = -exp(-pi * zeta / sqrt(1 - zeta^2));
  printf("peak at %.4f s: error %.4f by expm, %.4f by the formula\n", tp, x(1), formula);
  printf("arm at the peak: %.2f degrees\n", target * (1 - x(1)));
else
  printf("no peak: the arm does not pass %d degrees\n", target);
end

% Two rotors: x'' = -A x, released at rest from x0 (degrees).
A = [200 -100; -100 100];
x0 = [10; 0];
t = 0.25;
[V, L] = eig(A);
printf("mode frequencies: %.3f and %.3f rad/s\n", sqrt(L(1, 1)), sqrt(L(2, 2)));
printf("mode shapes: (1, %.3f) and (1, %.3f)\n", V(2, 1) / V(1, 1), V(2, 2) / V(1, 2));
C = real(expm(1i * sqrtm(A) * t)); % the matrix cosine cos(sqrt(A) t)
printf("matrix cosine:   x(%.2f) = (%.3f, %.3f)\n", t, C * x0);
E = cos(sqrtm(A) * t); % the cosine of each entry, which is something else
printf("entry by entry:  x(%.2f) = (%.3f, %.3f)\n", t, E * x0);
