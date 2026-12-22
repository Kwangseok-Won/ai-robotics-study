% Run from packages/kinematics with GNU Octave:
%   octave-cli --no-gui --quiet fixtures/make_bearing_fixtures.m
% Turns the north arrow clockwise with the Modern Robotics library and reads the angle
% from the east axis back with atan2.
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

fid = fopen(fullfile(here, 'bearing.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{"distance": 2, "bearings": [\n');
bearings = [0:15:345, 359];
for i = 1:numel(bearings)
  h = bearings(i);
  p = MatrixExp3(VecToso3([0; 0; -deg2rad(h)])) * [0; 2; 0];
  angle = atan2(p(2), p(1)) * 180 / pi;
  separator = ',';
  if i == numel(bearings)
    separator = '';
  end
  fprintf(fid, '  {"bearing": %d, "angle": %.17g, "point": [%.17g, %.17g]}%s\n', ...
          h, angle, p(1), p(2), separator);
end
fprintf(fid, ']}\n');
assert(fclose(fid) == 0);
