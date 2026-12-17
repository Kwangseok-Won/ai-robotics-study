% Run from packages/kinematics with GNU Octave:
%   octave-cli --quiet fixtures/make_pinhole_screen_fixtures.m
% Use Modern Robotics rotations to construct the two limiting rays.
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% Pinhole coordinates in mm. Central rays travel along +z.
holes = [-10, 0, 10; 0, 0, 0; 0, 0, 0];
axis_z = [0; 0; 1];
half_angle = (0.5 / 2) * pi / 180;
rotation = MatrixExp3(VecToso3([0; half_angle; 0]));
rays = [rotation' * axis_z, axis_z, rotation * axis_z];

rows = {};
for L_cm = 25:25:150
  % Intersect each ray with the screen plane z = 10 * L_cm.
  screen_z = 10 * L_cm;
  points = rays .* (screen_z ./ rays(3, :));
  assert(all(abs(points(3, :) - screen_z) < 1e-10));
  D_mm = norm(points(:, 3) - points(:, 1));
  assert(abs(D_mm - 2 * screen_z * tan(half_angle)) < 1e-10);

  centers = holes + points(:, 2);
  spacing = diff(centers(1, :));
  assert(all(abs(spacing - 10) < 1e-10));
  % Test both adjacent pairs using each image's left and right edges.
  left = holes(1, :) + points(1, 1);
  right = holes(1, :) + points(1, 3);
  overlap = right(1:2) > left(2:3);
  assert(all(overlap == (D_mm > 10)));
  rows{end+1} = jsonencode(struct('distanceCm', L_cm, ...
      'diameterMm', D_mm, 'overlap', overlap(1)));
end

fid = fopen(fullfile(here, 'pinhole-screen.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
