% From the root folder: octave-cli --no-gui --quiet packages/kinematics/fixtures/make_sensor_angles_fixtures.m
%
% Reference values for src/sensor-angles.ts, worked out another way:
%   - the tilt from one axis by solving sin(theta) = reading with fzero, the tilt from two
%     axes as the argument of a complex number, the slope of arcsin by a central difference,
%   - the reading of a tilted body with the rotation matrices of the Modern Robotics library
%     (MatrixExp3 and VecToso3), also while its carrier accelerates,
%   - the spread of the direction between two noisy fixes by a double integral over the plane
%     of the difference vector in polar form (the module integrates a closed-form density), the
%     share of backward directions with Octave's erfc, sigma from a radius with fzero,
%   - the mean of arrows with complex numbers,
%   - the largest turn of a compass with an offset by a search over all headings,
%   - the first column of the arm Jacobian by a central difference.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
  out = strrep(out, 'NaN', 'null');   % "no value" in JSON
end

function write_rows(fid, name, table, last)
  fprintf(fid, '  "%s": [\n', name);
  for i = 1:size(table, 1)
    fprintf(fid, '    [%s]%s\n', num(table(i, :)), ifelse(i < size(table, 1)));
  end
  fprintf(fid, '  ]%s\n', ifelse(!last));
end

function out = ifelse(comma)
  if comma, out = ','; else out = ''; end
end

function R = rot(axis, angle)
  R = MatrixExp3(VecToso3(axis(:) * angle));
end

% The root mean square of the angle of (d + n1, n2), n ~ N(0, s^2) per axis.
function out = spread(d, s)
  pdf = @(r, p) r ./ (2 * pi * s^2) .* exp(-(r.^2 - 2 * r .* d .* cos(p) + d^2) / (2 * s^2));
  top = d + 12 * s;
  lo = max(0, d - 12 * s);
  width = min(pi, 14 * s / max(d, s));
  second = integral2(@(r, p) p.^2 .* pdf(r, p), lo, top, -width, width, 'AbsTol', 1e-13, 'RelTol', 1e-11);
  if width < pi
    second += 2 * integral2(@(r, p) p.^2 .* pdf(r, p), lo, top, width, pi, 'AbsTol', 1e-13, 'RelTol', 1e-11);
  end
  out = sqrt(second);
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
deg = pi / 180;
g = 9.81;

% tilt in degrees, error in g, reading, arcsin estimate (NaN: none), atan2 estimate, slope
tilts = [];
for e = [0.01, -0.01, 0.0001, -0.0001, 0]
  for t = [0, 30, 60, 80, 81, 82, 89, 90]
    reading = sin(t * deg) + e;
    if abs(reading) <= 1
      % fzero stops within eps of the root; one Newton step on sin removes what is left.
      one = fzero(@(x) sin(x) - reading, [-pi / 2, pi / 2], optimset('TolX', 1e-16));
      if cos(one) > 1e-3, one = one - (sin(one) - reading) / cos(one); end
    else
      one = NaN;
    end
    two = arg(cos(t * deg) + 1i * reading);
    h = 1e-6;
    x = sin(t * deg);
    if t < 85
      slope = (asin(x + h) - asin(x - h)) / (2 * h);
    else
      slope = NaN;
    end
    tilts(end + 1, :) = [t, e, reading, one, two, slope];
  end
end

% tilt, cart acceleration in m/s^2, a_x and a_z in m/s^2 from R' * (a + g up)
moving = [];
for t = [0, 30, 80]
  for a = [0, 1, -1, 2]
    R = rot([0; -1; 0], t * deg);          % nose up by t about the y axis
    f = R' * ([a; 0; 0] + [0; 0; g]);
    moving(end + 1, :) = [t, a, f(1), f(3)];
  end
end

% roll, pitch, yaw in degrees, the three readings in g, the roll band for 0.01 g (NaN: none)
bodies = [];
for p = [0, 30, 60, 80, 89, 89.5]
  for y = [0, 90, -37]
    R = rot([0; 0; 1], y * deg) * rot([0; 1; 0], -p * deg) * rot([1; 0; 0], 20 * deg);
    f = R' * [0; 0; 1];
    arrow = hypot(f(2), f(3));
    if arrow > 0.01, band = asin(0.01 / arrow); else band = NaN; end
    bodies(end + 1, :) = [20, p, y, f', band, R(:, 1)', R(:, 2)', R(:, 3)'];
  end
end

% distance, sigma, rms direction error in radians, share of backward directions
spreads = [];
for pair = [1 2; 2 2; 5 2; 10 2; 20 2; 50 2; 100 2; 1 0.02; 2 0.02; 5 0.02]'
  d = pair(1); sigma = pair(2); s = sqrt(2) * sigma;
  spreads(end + 1, :) = [d, sigma, spread(d, s), 0.5 * erfc(d / (2 * sigma))];
end

% radius, probability, sigma per axis
radii = [];
for p = [0.95, 0.5, 0.68]
  radii(end + 1, :) = [4.9, p, fzero(@(s) 1 - exp(-4.9^2 / (2 * s^2)) - p, [0.5, 20], optimset('TolX', 1e-15))];
end

% h, s, the four readings, mean of the numbers, cos and sin part of the mean arrow, length,
% direction in degrees (NaN: none)
means = [];
for pair = [176 3; 178 3; 179 3; 180 3; 180 45; 180 90; 180 135; 90 3; 270 3; 90 135; 181 3; 200 60]'
  r = pair(1) + pair(2) * [-1, -1/3, 1/3, 1];
  r = r - 360 * round(r / 360);
  r(r <= -180) += 360;
  z = mean(exp(1i * r * deg));
  if abs(z) < 1e-9, direction = NaN; else direction = arg(z) / deg; end
  if direction <= -180 + 1e-9, direction += 360; end
  means(end + 1, :) = [pair', r, mean(r), real(z), imag(z), abs(z), direction];
end

% e, arccos(1 - e), sqrt(2 e)
ends = [];
for e = [0.01, 0.001, 0.0001, 1e-6]
  ends(end + 1, :) = [e, acos(1 - e), sqrt(2 * e)];
end

% compass: offset, field, largest heading error by search over all headings
psi = (0:0.001:360) * deg;
turned = arg((30 * cos(psi) + 10) + 1i * 30 * sin(psi)) - psi;
turned = turned - 2 * pi * round(turned / (2 * pi));
compass = [10, 30, max(abs(turned))];

% arm: l1, l2, theta1, theta2, tip, first column of the Jacobian (central difference),
% the true move of the tip for +1 degree on joint 1
tip = @(l1, l2, a, b) [l1 * cos(a) + l2 * cos(a + b), l1 * sin(a) + l2 * sin(a + b)];
l1 = 1; l2 = 0.8; a = 30 * deg; b = 60 * deg; h = 1e-6;
column = (tip(l1, l2, a + h, b) - tip(l1, l2, a - h, b)) / (2 * h);
arm = [l1, l2, a, b, tip(l1, l2, a, b), column, tip(l1, l2, a + deg, b) - tip(l1, l2, a, b)];

fid = fopen(fullfile(here, 'sensor-angles.json'), 'wb');
fprintf(fid, '{\n');
write_rows(fid, 'tilts', tilts, false);
write_rows(fid, 'moving', moving, false);
write_rows(fid, 'bodies', bodies, false);
write_rows(fid, 'spreads', spreads, false);
write_rows(fid, 'radii', radii, false);
write_rows(fid, 'means', means, false);
write_rows(fid, 'ends', ends, false);
write_rows(fid, 'compass', compass, false);
write_rows(fid, 'arm', arm, true);
fprintf(fid, '}\n');
assert(fclose(fid) == 0);
