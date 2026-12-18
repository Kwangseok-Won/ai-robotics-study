// Run with scilab-cli -nb -quit -f content/lessons/code/non-euclidean.sce
start = 170;
goal = -170;
// Clockwise and counterclockwise travel, in degrees.
travel = [goal - start, goal + 360 - start];
[minimum, shortest] = min(abs(travel));
mprintf('Open joint: %+.0f deg\n', travel(shortest));
// The second arc crosses the forbidden interval [175, 185].
mprintf('Blocked joint: %+.0f deg\n', travel(1));

// Right triangles with equal leg lengths. Curvatures are +1, 0, -1.
r = %pi / 2;
names = ['Sphere', 'Plane', 'Hyperbolic'];
side = [acos(cos(r)^2), sqrt(2)*r, acosh(cosh(r)^2)];
base = [atan(1, cos(r)), %pi/4, atan(1, cosh(r))];
total = %pi/2 + 2*base;
area = [total(1) - %pi, r^2/2, %pi - total(3)];

mprintf('Space          Side   Sum(deg)     Area\n');
for i = 1:3
    mprintf('%-10s %8.4f %10.4f %8.4f\n', names(i), side(i), total(i)*180/%pi, area(i));
end
