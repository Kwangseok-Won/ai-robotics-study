% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_polar_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% Each column is [signed radius; ray angle; sensor yaw], in metres and degrees.
inputs = [2   2  2  -2    2 -2  0    4  -5 1.5 -3.5    5   3 -3   4;
          60 60 60 240 -300 60 90 -180 360 -55  125 -270 240 60 210;
          30  0 90  30   30 30 90  -90 180  75 -135 -180   0  0   0];
% Octave 9.4 jsonencode writes -0.9999999999999999 as 0.
rounded = @(v) round(v * 1e13) / 1e13;
points = {};
for input = inputs
  r = input(1);
  theta = input(2);
  yaw = input(3);
  local = [r * cosd(theta); r * sind(theta); 0];
  R = MatrixExp3(VecToso3([0; 0; deg2rad(yaw)]));
  T = RpToTrans(R, [1; -1; 0]);
  world = T * [local; 1];
  assert(norm(TransInv(T) * world - [local; 1]) < 1e-12);
  points{end+1} = jsonencode(struct('r', r, 'theta', theta, 'yaw', yaw, ...
      'local', rounded(local(1:2)), 'world', rounded(world(1:2))));
end

% Intersect a forward ray with x = 3, then check the length by Pythagoras.
wall = {};
for theta = [-180 -90 -65 -60 -30 0 30 45 60 65 90 120 180]
  hit = NaN;  % JSON null
  if cosd(theta) > 0
    y = 3 * tand(theta);
    d = hypot(3, y);
    if d <= 6 + 1e-12
      hit = struct('range', rounded(d), 'y', rounded(y));
    end
  end
  wall{end+1} = jsonencode(struct('theta', theta, 'hit', hit));
end

fid = fopen(fullfile(here, 'polar.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{"points":[\n%s\n],"wall":[\n%s\n]}\n', ...
        strjoin(points, ",\n"), strjoin(wall, ",\n"));
assert(fclose(fid) == 0);
