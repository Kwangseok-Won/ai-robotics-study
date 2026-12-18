% Run with octave-cli --quiet content/lessons/code/non-euclidean.m
start = 170;
goal = -170;
% Clockwise and counterclockwise travel, in degrees.
travel = [goal - start, goal + 360 - start];
[~, shortest] = min(abs(travel));
printf('Open joint: %+.0f deg\n', travel(shortest));
% The second arc crosses the forbidden interval [175, 185].
printf('Blocked joint: %+.0f deg\n', travel(1));

% Right triangles with equal leg lengths. Curvatures are +1, 0, -1.
r = pi / 2;
names = {'Sphere', 'Plane', 'Hyperbolic'};
side = [acos(cos(r)^2), sqrt(2)*r, acosh(cosh(r)^2)];
base = [atan2(1, cos(r)), pi/4, atan2(1, cosh(r))];
total = pi/2 + 2*base;
area = [total(1) - pi, r^2/2, pi - total(3)];

printf('Space          Side   Sum(deg)     Area\n');
for i = 1:3
  printf('%-10s %8.4f %10.4f %8.4f\n', names{i}, side(i), total(i)*180/pi, area(i));
end
