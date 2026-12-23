% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_great_circle_fixtures.m
%
% Reference values for src/great-circle.ts, worked out another way:
%   - distance of a route as the angle between two unit vectors, atan2(|u x v|, u . v)
%     (the module uses the law of cosines and the haversine form),
%   - points and courses on the route by turning the start about the normal of the route with
%     MatrixExp3 of the Modern Robotics library; the course from the tangent n x w,
%   - the constant course from the Mercator height as the integral of 1 / cos (quadgk), and a
%     walk with ode45 that has to end at the goal,
%   - a flight with a given first course as a rotation about u x t,
%   - the flat map error from positions made with the same rotations,
%   - the values that the arccos form can return from the series of arccos near 1,
%   - two turns of a gripper as the product of two rotation matrices, axis and angle with
%     MatrixLog3 and AxisAng3, the corners of the triangle on the sphere from tangent vectors,
%   - the turn of a camera's line of sight as the angle between two direction vectors.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function u = unit_vector(place)
  u = [cosd(place(1)) * cosd(place(2)); cosd(place(1)) * sind(place(2)); sind(place(1))];
end

function place = place_of(u)
  place = [atan2d(u(3), hypot(u(1), u(2))), atan2d(u(2), u(1))];
end

function a = angle_between(u, v)
  a = atan2(norm(cross(u, v)), dot(u, v));
end

% Course of the tangent t at the point w, degrees clockwise from north.
function c = course_of(w, t)
  east = cross([0; 0; 1], w);
  east = east / norm(east);
  north = cross(w, east);
  c = mod(atan2d(dot(t, east), dot(t, north)), 360);
end

% Corner of a spherical triangle at p between the arcs to q and to r, degrees.
function c = corner(p, q, r)
  tq = q - dot(q, p) * p;
  tr = r - dot(r, p) * p;
  c = atan2d(norm(cross(tq, tr)), dot(tq, tr));
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
fid = fopen(fullfile(here, 'great-circle.json'), 'wb');
R = 6371;

places = struct('seoul', [37.567 126.967], 'busan', [35.100 129.033], ...
                'incheon', [37.469 126.451], 'jeju', [33.511 126.493], ...
                'losAngeles', [33.938 -118.387]);
routes = {'seoul', 'busan'; 'incheon', 'jeju'; 'incheon', 'losAngeles'};

fprintf(fid, '{\n  "routes": [\n');
for i = 1:rows(routes)
  A = places.(routes{i, 1});
  B = places.(routes{i, 2});
  u = unit_vector(A);
  v = unit_vector(B);
  c = angle_between(u, v);
  n = cross(u, v) / norm(cross(u, v));
  fractions = [0 0.25 0.47 0.5 0.75 1];
  along = zeros(numel(fractions), 3);
  for k = 1:numel(fractions)
    w = MatrixExp3(VecToso3(n * fractions(k) * c)) * u;
    along(k, :) = [place_of(w), course_of(w, cross(n, w))];
  end
  % Constant course: Mercator height as an integral.
  psi = @(lat) quadgk(@(t) 1 ./ cos(t), 0, lat * pi / 180, 'AbsTol', 1e-13, 'RelTol', 1e-12);
  dlon = mod(B(2) - A(2) + 180, 360) - 180;
  theta = atan2(dlon * pi / 180, psi(B(1)) - psi(A(1)));
  len = R * abs(B(1) - A(1)) * pi / 180 / abs(cos(theta));
  % Walk with this course and check that the walk ends at the goal.
  walk = @(s, y) [cos(theta) / R; sin(theta) / (R * cos(y(1)))];
  [~, y] = ode45(walk, [0 len], [A(1); A(2)] * pi / 180, ...
                 odeset('RelTol', 1e-11, 'AbsTol', 1e-13));
  goal = y(end, :) * 180 / pi;
  assert(abs(goal(1) - B(1)) < 1e-7 && abs(mod(goal(2) - B(2) + 180, 360) - 180) < 1e-7);
  % The corners of the triangle with the pole, from tangent vectors.
  pole = [0; 0; 1];
  corners = [corner(u, pole, v), corner(v, pole, u), corner(pole, u, v)];
  fprintf(fid, '    {"from": "%s", "to": "%s", "km": %s, "centralDegrees": %s,\n', ...
          routes{i, 1}, routes{i, 2}, num(R * c), num(c * 180 / pi));
  fprintf(fid, '     "fractions": [%s],\n', num(fractions));
  fprintf(fid, '     "latitudes": [%s],\n', num(along(:, 1)));
  fprintf(fid, '     "longitudes": [%s],\n', num(along(:, 2)));
  fprintf(fid, '     "courses": [%s],\n', num(along(:, 3)));
  fprintf(fid, '     "corners": [%s],\n', num(corners));
  fprintf(fid, '     "constantCourse": %s, "constantKm": %s}%s\n', ...
          num(mod(theta * 180 / pi, 360)), num(len), merge(i < rows(routes), ',', ''));
end
fprintf(fid, '  ],\n');

% A flight from `start` with a first course for the central angle c (radians).
function place = fly(start, course, c)
  u = unit_vector(start);
  east = cross([0; 0; 1], u);
  east = east / norm(east);
  north = cross(u, east);
  t = cosd(course) * north + sind(course) * east;
  place = place_of(MatrixExp3(VecToso3(cross(u, t) * c)) * u);
end

% Flights from Incheon over the length of the route to Los Angeles, and from Seoul over the
% length of the route to Busan: [course, latitude, longitude, km from the goal].
fprintf(fid, '  "flights": [\n');
cases = {'incheon', 'losAngeles', [0 48 49 50 90 92 180]; 'seoul', 'busan', [140.06 145.38]};
for i = 1:rows(cases)
  A = places.(cases{i, 1});
  B = places.(cases{i, 2});
  c = angle_between(unit_vector(A), unit_vector(B));
  list = cases{i, 3};
  for k = 1:numel(list)
    end_place = fly(A, list(k), c);
    miss = R * angle_between(unit_vector(end_place), unit_vector(B));
    fprintf(fid, '    {"from": "%s", "to": "%s", "course": %s, "end": [%s], "missKm": %s}%s\n', ...
            cases{i, 1}, cases{i, 2}, num(list(k)), num(end_place), num(miss), ...
            merge(i == rows(cases) && k == numel(list), '', ','));
  end
end
fprintf(fid, '  ],\n');

% Flat map against the true distance: a drone s metres from Seoul City on course 45 degrees.
fprintf(fid, '  "flatMap": [\n');
distances = [1e3 1e4 1e5 3e5 1e6];
pad = places.seoul;
for k = 1:numel(distances)
  s = distances(k);
  drone = fly(pad, 45, s / (R * 1e3));
  x = (drone(2) - pad(2)) * pi / 180 * cosd((pad(1) + drone(1)) / 2);
  flat = R * 1e3 * hypot(x, (drone(1) - pad(1)) * pi / 180);
  fprintf(fid, '    {"metres": %s, "error": %s}%s\n', num(s), num(flat - s), ...
          merge(k < numel(distances), ',', ''));
end
fprintf(fid, '  ],\n');

% Values of R arccos(1 - k 2^-53) from the series arccos(1 - e) = sqrt(2e) (1 + e/12 + ...).
k = 1:6;
e = k * 2^-53;
fprintf(fid, '  "arccosValues": [%s],\n', num(R * 1e3 * sqrt(2 * e) .* (1 + e / 12)));

% Two turns about world axes: [alpha, beta, x first] -> angle, axis, sides, corners.
fprintf(fid, '  "turns": [\n');
turns = [90 90 1; 90 90 0; 180 180 1; 30 40 1; 3 4 1; 60 60 1; 180 90 1; 30 40 0; 120 75 1; 10 170 0];
X = [1; 0; 0];
Y = [0; 1; 0];
for i = 1:rows(turns)
  alpha = turns(i, 1);
  beta = turns(i, 2);
  Rx = MatrixExp3(VecToso3(X * alpha * pi / 180));
  Ry = MatrixExp3(VecToso3(Y * beta * pi / 180));
  if turns(i, 3)
    Rm = Ry * Rx;
  else
    Rm = Rx * Ry;
  end
  [axis, gamma] = AxisAng3(so3ToVec(MatrixLog3(Rm)));
  if abs(gamma - pi) < 1e-9
    % At 180 degrees the sign of the axis is free: take the side of second x first.
    side = merge(turns(i, 3) == 1, cross(Y, X), cross(X, Y));
    if dot(axis, side) < 0
      axis = -axis;
    end
  end
  corners = [corner(X, Y, axis), corner(Y, X, axis), corner(axis, X, Y)];
  % The pose that adding the turns as vectors predicts, against the real pose.
  guess = MatrixExp3(VecToso3([alpha; beta; 0] * pi / 180));
  [~, apart] = AxisAng3(so3ToVec(MatrixLog3(Rm' * guess)));
  fprintf(fid, '    {"alpha": %s, "beta": %s, "xFirst": %s, "gamma": %s, "axis": [%s],\n', ...
          num(alpha), num(beta), merge(turns(i, 3) == 1, 'true', 'false'), ...
          num(gamma * 180 / pi), num(axis));
  fprintf(fid, '     "sides": [%s], "corners": [%s], "vectorSumApart": %s}%s\n', ...
          num([angle_between(X, axis), angle_between(Y, axis)] * 180 / pi), num(corners), ...
          num(apart * 180 / pi), merge(i < rows(turns), ',', ''));
end
fprintf(fid, '  ],\n');

% A camera that pans by 40 degrees at a fixed tilt: angle between the two lines of sight.
tilts = [0 30 60 80];
view = zeros(size(tilts));
for k = 1:numel(tilts)
  view(k) = angle_between(unit_vector([tilts(k) 0]), unit_vector([tilts(k) 40])) * 180 / pi;
end
fprintf(fid, '  "viewTurns": {"pan": 40, "tilts": [%s], "degrees": [%s]}\n}\n', num(tilts), num(view));
assert(fclose(fid) == 0);
