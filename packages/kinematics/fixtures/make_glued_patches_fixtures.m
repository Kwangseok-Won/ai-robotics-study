% make_glued_patches_fixtures.m
%
% Reference values for packages/kinematics/src/glued-patches.ts: the coordinates of table
% 2.2 (Modern Robotics, p. 26) while one motion goes once around.
%
% The method differs from the TypeScript. The systems themselves move: two link
% directions for the 2R arm, a knob that slides on a rail and turns, and the rod of a
% spherical pendulum. Every step is a rotation computed with expm, and the coordinates
% are read back from the moved vectors with atan2 and cart2sph.
%
% Run from the repository root:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_glued_patches_fixtures.m

1;

function S = skew(w)
  S = [0, -w(3), w(2); w(3), 0, -w(1); -w(2), w(1), 0];
end

function q = turned(axis, angle_deg, p)
  q = expm(skew(axis) * angle_deg * pi / 180) * p;
end

% The angle of a unit vector in the x-y plane, in [0, 360).
function a = angle_of(p)
  a = mod(atan2(p(2), p(1)) * 180 / pi, 360);
end

function write_rows(fid, name, move, rows, last)
  fprintf(fid, '    { "patch": "%s", "move": "%s", "points": [\n', name, move);
  for k = 1:rows_count(rows)
    comma = ',';
    if k == rows_count(rows)
      comma = '';
    end
    first = 'null';                        % no longitude at a pole
    if ~isnan(rows(k, 2))
      first = sprintf('%.17g', rows(k, 2));
    end
    fprintf(fid, '      [%d, %s, %.17g]%s\n', rows(k, 1), first, rows(k, 3), comma);
  end
  if last
    fprintf(fid, '    ] }\n');
  else
    fprintf(fid, '    ] },\n');
  end
end

function n = rows_count(rows)
  n = size(rows, 1);
end

ex = [1; 0; 0];
ez = [0; 0; 1];
steps = 0:15:720;

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'glued-patches.json'), 'w');
fprintf(fid, '{\n  "start": { "torus": [240, 240], "cylinder": [0, 240], "sphere": [60, 30] },\n');
fprintf(fid, '  "tracks": [\n');

for direction = 1:2
  % 2R arm: directions of link 1, and of link 2 relative to link 1.
  link1 = turned(ez, 240, ex);
  link2 = turned(ez, 240, ex);
  % Knob: position on the rail and direction of its mark.
  rail = 0;
  mark = turned(ez, 240, ex);
  % Rod: longitude 60, latitude 30. Sideways it turns about the vertical, upward about
  % the horizontal axis normal to the plane through the rod and the vertical.
  [x, y, z] = sph2cart(60 * pi / 180, 30 * pi / 180, 1);
  rod = [x; y; z];
  side = cross(rod, ez);
  side = side / norm(side);

  torus = zeros(numel(steps), 3);
  cylinder = torus;
  sphere_rows = torus;
  for k = 1:numel(steps)
    s = steps(k);
    if direction == 1
      torus(k, :) = [s, angle_of(turned(ez, s, link1)), angle_of(link2)];
      cylinder(k, :) = [s, rail + s * pi / 180, angle_of(mark)];
      p = turned(ez, s, rod);
    else
      torus(k, :) = [s, angle_of(link1), angle_of(turned(ez, s, link2))];
      cylinder(k, :) = [s, rail, angle_of(turned(ez, s, mark))];
      p = turned(side, s, rod);
    end
    [lon, lat] = cart2sph(p(1), p(2), p(3));
    if norm(p(1:2)) < 1e-9
      lon = NaN;
    end
    sphere_rows(k, :) = [s, lon * 180 / pi, lat * 180 / pi];
  end
  names = {'across', 'up'};
  write_rows(fid, 'torus', names{direction}, torus, false);
  write_rows(fid, 'cylinder', names{direction}, cylinder, false);
  write_rows(fid, 'sphere', names{direction}, sphere_rows, direction == 2);
  row = find(steps == 150);
  printf('%s by 150 deg: torus (%.1f, %.1f), cylinder (%.2f, %.1f), sphere (%.1f, %.1f)\n', ...
         names{direction}, torus(row, 2:3), cylinder(row, 2:3), sphere_rows(row, 2:3));
end
fprintf(fid, '  ]\n}\n');
fclose(fid);
