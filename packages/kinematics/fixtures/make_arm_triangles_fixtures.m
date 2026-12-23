% From the root folder: octave-cli --no-gui --quiet packages/kinematics/fixtures/make_arm_triangles_fixtures.m
%
% Reference values for src/arm-triangles.ts, worked out another way:
%   - the angles of a triangle from the inscribed circle (law of cotangents) where the module
%     uses the law of cosines,
%   - both postures of the two-link arm by root finding on FKinSpace of the Modern Robotics
%     library where the module uses the formulas of page 220,
%   - the slope of the elbow angle and the elbow speed on a line from the Jacobian
%     (JacobianSpace and the backslash operator) where the module uses a derivative,
%   - the angles of a cos q + b sin q = h by a search over a full turn, and the roots of the
%     half-angle quadratic with roots(),
%   - the boom angle by placing the pivots and measuring the cylinder.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function out = rows_json(M)
  lines = cell(1, rows(M));
  for i = 1:rows(M)
    lines{i} = ['[' num(M(i, :)) ']'];
  end
  out = ['[' strjoin(lines, ', ') ']'];
end

% Hand of the planar 2R arm through the product of exponentials.
function p = hand(l1, l2, theta)
  M = [1 0 0 l1 + l2; 0 1 0 0; 0 0 1 0; 0 0 0 1];
  Slist = [0 0 1 0 0 0; 0 0 1 0 -l1 0]';
  T = FKinSpace(M, Slist, theta(:));
  p = T(1:2, 4);
end

% [theta1 theta2] of the posture whose elbow angle has the given sign.
function theta = posture(l1, l2, target, side)
  d = norm(target);
  options = optimset('TolX', 1e-15);
  bend = fzero(@(t) norm(hand(l1, l2, [0; t])) - d, [0 pi], options);
  bend = side * bend;
  p = hand(l1, l2, [0; bend]);
  theta = [atan2(target(2), target(1)) - atan2(p(2), p(1)), bend];
end

% Rates of both joints for a hand velocity v, from the space Jacobian of the library.
function rates = joint_rates(l1, l2, theta, v)
  Slist = [0 0 1 0 0 0; 0 0 1 0 -l1 0]';
  Js = JacobianSpace(Slist, theta(:));
  p = hand(l1, l2, theta);
  % Velocity of the hand: v_s + omega x p for each column.
  J = [Js(4, :) - Js(3, :) * p(2); Js(5, :) + Js(3, :) * p(1)];
  rates = J \ v(:);
end

% Angle opposite the side a from the inscribed circle: tan(A / 2) = r / (s - a).
function A = by_incircle(a, b, c)
  s = (a + b + c) / 2;
  r = sqrt((s - a) * (s - b) * (s - c) / s);
  A = 2 * atan2(r, s - a);
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
fid = fopen(fullfile(here, 'arm-triangles.json'), 'wb');
fprintf(fid, '{\n');

% Triangles: sides a, b, c and the angles opposite them.
sides = [0.25 0.4 0.3; 0.25 0.5 0.3; 0.25 0.1 0.3; 0.3 0.25 0.1; 7 8 9; 3 4 5; 0.3 0.25 0.3; 0.25 0.549 0.3];
T = zeros(rows(sides), 6);
for i = 1:rows(sides)
  a = sides(i, 1); b = sides(i, 2); c = sides(i, 3);
  T(i, :) = [a b c by_incircle(a, b, c) by_incircle(b, c, a) by_incircle(c, a, b)];
end
fprintf(fid, '  "triangles": %s,\n', rows_json(T));

% Postures: l1, l2, x, y, righty theta1 and theta2, lefty theta1 and theta2.
arms = [0.3 0.25; 0.1 0.3; 1 0.8];
targets = {[0.35 0.2; 0.4 * cosd(30), 0.4 * sind(30); 0.4 * cosd(120), 0.4 * sind(120); -0.2 -0.3; 0.5 0; 0.06 0.02],
           [0.25 * cosd(100), 0.25 * sind(100); 0.28 * cosd(100), 0.28 * sind(100); -0.05 0.24; 0.3 0.2],
           [1.2 0.6; -0.9 0.7]};
P = zeros(0, 8);
for k = 1:rows(arms)
  l1 = arms(k, 1); l2 = arms(k, 2);
  for i = 1:rows(targets{k})
    target = targets{k}(i, :);
    r = posture(l1, l2, target, 1);
    l = posture(l1, l2, target, -1);
    assert(norm(hand(l1, l2, r) - target') < 1e-12);
    assert(norm(hand(l1, l2, l) - target') < 1e-12);
    P(end + 1, :) = [l1 l2 target r l];
  end
end
fprintf(fid, '  "postures": %s,\n', rows_json(P));

% Slopes: d, d(theta2)/dd in rad/m, and the turn of the elbow for the next millimetre.
l1 = 0.3; l2 = 0.25;
S = zeros(0, 3);
for d = [0.1 0.3 0.4 0.5 0.54 0.545 0.548 0.549 0.5499]
  theta = posture(l1, l2, [d 0], 1);
  p = hand(l1, l2, theta);
  rates = joint_rates(l1, l2, theta, p / norm(p));
  next = posture(l1, l2, [min(d + 0.001, l1 + l2) 0], 1);
  S(end + 1, :) = [d rates(2) theta(2) - next(2)];
end
fprintf(fid, '  "slopes": %s,\n', rows_json(S));

% Speeds: line, along, elbow rate in rad/s for a hand that moves at 0.1 m/s along the line
% x = line in the +y direction.
V = zeros(0, 3);
for line = [0.4 0.5 0.54]
  for along = [0.02 0.05 0.08 0.1]
    theta = posture(l1, l2, [line along], 1);
    rates = joint_rates(l1, l2, theta, [0; 0.1]);
    V(end + 1, :) = [line along rates(2)];
  end
end
fprintf(fid, '  "speeds": %s,\n', rows_json(V));

% Heights: h, number of answers, the answers in (-pi, pi] (NaN where there is none), and the
% roots of (a + h) t^2 - 2 b t + (h - a) = 0 (NaN where the quadratic has lost one).
a = 0.1; b = 0.4;
H = zeros(0, 6);
q = linspace(-pi, pi, 720001);
for h = [0.45 0.41 0.4 0.3 0.2 0.1 0 -0.1 -0.2 -0.3 -0.4]
  f = @(x) a * cos(x) + b * sin(x) - h;
  value = f(q);
  found = [];
  for i = find(value(1:end - 1) .* value(2:end) < 0)
    found(end + 1) = fzero(f, q([i i + 1]), optimset('TolX', 1e-15));
  end
  % An exact zero on a grid point is no sign change.
  hit = find(abs(value(2:end)) < 1e-13) + 1;
  found = sort([found q(hit)]);
  found = found([true(1, min(1, numel(found))) diff(found) > 1e-9]);
  t = roots([a + h, -2 * b, h - a])';
  t = sort(t(abs(imag(t)) < 1e-12));
  if abs(a + h) < 1e-12
    t = (h - a) / (2 * b);
  end
  H(end + 1, :) = [h numel(found) [found NaN NaN](1:2) [t NaN NaN](1:2)];
end
text = strrep(rows_json(H), 'NaN', 'null');
fprintf(fid, '  "heights": %s,\n', text);

% Shoulder offset (page 223): px, py, d1, both answers of py cos t - px sin t = d1 found by
% the search, smaller first.
px = 0.3; py = 0.2; d1 = 0.1;
f = @(x) py * cos(x) - px * sin(x) - d1;
value = f(q);
found = [];
for i = find(value(1:end - 1) .* value(2:end) < 0)
  found(end + 1) = fzero(f, q([i i + 1]), optimset('TolX', 1e-15));
end
fprintf(fid, '  "offset": [%s],\n', num([px py d1 sort(found)]));

% Boom: pivot distances, angle between them, cylinder length measured between the pivots.
B = zeros(0, 4);
for angle = [20 45 90 120 150 175] * pi / 180
  base = [0.25 0];
  boom = 0.9 * [cos(angle) sin(angle)];
  B(end + 1, :) = [0.25 0.9 angle norm(boom - base)];
end
fprintf(fid, '  "boom": %s\n', rows_json(B));

fprintf(fid, '}\n');
assert(fclose(fid) == 0);
