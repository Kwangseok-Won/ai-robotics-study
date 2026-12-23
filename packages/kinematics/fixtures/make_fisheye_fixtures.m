% Reference values for the lesson on fisheye lenses. Run with GNU Octave:
%   octave-cli --no-gui --quiet make_fisheye_fixtures.m
% Writes fisheye.json next to this file. The TypeScript module uses the formulas of the
% mappings. This script draws them instead: a unit circle around the lens, a picture that
% touches it at the top, and lines, arcs and chords between the two.
1;

function r = drawn(name, t)
  % Distance from the touching point (0, 1) to the picture of each direction in the row t.
  p = [sin(t); cos(t)];
  switch name
    case "pinhole"
      % From the centre through p to the line y = 1.
      r = p(1, :) ./ p(2, :);
    case "stereographic"
      % From the bottom (0, -1) of the circle through p to the line y = 1.
      r = p(1, :) * 2 ./ (p(2, :) + 1);
    case "equidistant"
      % Length of the arc from the top to p, measured along 600 short straight pieces.
      a = linspace(0, 1, 601)' * t;
      r = sum(hypot(diff(sin(a), 1, 1), diff(cos(a), 1, 1)), 1);
    case "equisolid"
      % Length of the chord from the top to p.
      r = hypot(p(1, :), p(2, :) - 1);
    case "orthographic"
      % Straight up to the line y = 1.
      r = p(1, :);
  end
end

function points = horizon_points(name, f, pitch, roll)
  azimuth = linspace(-89, 89, 181) * pi / 180;
  x = sin(azimuth);
  down = -cos(azimuth) * sin(pitch);
  z = cos(azimuth) * cos(pitch);
  theta = acos(z);
  keep = theta < 88 * pi / 180;
  x = x(keep); down = down(keep); theta = theta(keep);
  r = f * drawn(name, theta);
  side = hypot(x, down);
  turn = [cos(roll), -sin(roll); sin(roll), cos(roll)];
  points = turn * [r .* x ./ side; r .* down ./ side];
end

function g = gap(name, f, pitch, roll, measured)
  c = horizon_points(name, f, pitch, roll);
  [u, order] = sort(c(1, :));
  g = mean(abs(interp1(u, c(2, order), measured(:, 1), "linear", "extrap") - measured(:, 2)));
end

here = fileparts(mfilename("fullpath"));
names = {"pinhole", "stereographic", "equidistant", "equisolid", "orthographic"};
degrees = [5, 20, 34.5, 45, 58, 60, 70, 80, 85];
step = 1e-5;
for i = 1:numel(names)
  name = names{i};
  t = degrees * pi / 180;
  r = drawn(name, t);
  along = (drawn(name, t + step) - drawn(name, t - step)) / (2 * step);
  record.(name) = struct("radius", r, "along", along, "around", r ./ sin(t), ...
                         "share", drawn(name, 34.5 * pi / 180) / drawn(name, 77.5 * pi / 180), ...
                         "half", fzero(@(a) drawn(name, a) - 0.8, [0.1, 1.5]));
end
record.degrees = degrees;

% The horizon of the photo PIA24430: 0.46 mrad per pixel of the full image, which is four
% times as wide as the photo. The best pointing on a grid of half a degree.
photo = jsondecode(fileread(fullfile(here, "..", "src", "mars-horizon.json")));
f = 1 / (0.46e-3 * 5120 / photo.width);
measured = photo.points - [photo.width, photo.height] / 2;
fits = zeros(numel(names), 4);
for i = 1:numel(names)
  best = Inf;
  for pitch = 20:0.5:32
    for roll = -10:0.5:5
      g = gap(names{i}, f, pitch * pi / 180, roll * pi / 180, measured);
      if g < best
        best = g;
        fits(i, 1:3) = [pitch, roll, g];
      end
    end
  end
  fits(i, 4) = gap(names{i}, f, 28 * pi / 180, 0, measured);
end
record.photo = struct("f", f, "fits", fits);

% Perseverance and Spirit: what the pixels say about the field of view, in degrees.
record.fieldOfView = struct( ...
  "perseverance", [5120, 3840, hypot(5120, 3840)] * 0.46e-3 * 180 / pi, ...
  "perseveranceTan", 2 * atand([5120, 3840, hypot(5120, 3840)] / 2 * 0.46e-3), ...
  "spirit", 1024 * 12e-3 / 5.58 * 180 / pi, ...
  "spiritTan", 2 * atand(512 * 12e-3 / 5.58));

% A point in space through each lens and back, f = 200 pixels.
p = [0.4; -0.3; 0.2];
theta = acos(p(3) / norm(p));
for i = 1:numel(names)
  record.point(i, :) = 200 * drawn(names{i}, theta) * p(1:2)' / norm(p(1:2));
end

% Light bends on its way into the water: the refracted ray of a ray that grazes the surface.
record.window = fzero(@(a) 1.333 * sin(a) - sin(pi / 2), [0.1, 1.4]);
% Mars is round: angle from the level down to its horizon, seen from 0.73 m above the ground.
record.dip = acos(3390e3 / (3390e3 + 0.73));

file = fopen(fullfile(here, "fisheye.json"), "w");
fprintf(file, "%s\n", jsonencode(record));
fclose(file);
