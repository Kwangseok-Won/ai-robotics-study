% From packages/kinematics, run:
% octave-cli --quiet fixtures/make_math_foundations_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Two hinges about +z, at (0,0) and (1,0) in the home pose.
S = [[0; 0; 1; 0; 0; 0], [0; 0; 1; 0; -1; 0]];
M = eye(4);
M(1,4) = 1.8;
rate = [0.6; 0.8];
rows = {};
for theta2 = [-180 -135 -90 -10 -1 0 1 10 30 45 90 120 135 179 180]
  q = [30; theta2] * pi/180;
  T = FKinSpace(M, S, q);
  p = T(1:3,4);
  Js = JacobianSpace(S, q);
  % A space twist (omega, v) moves point p at v + omega cross p.
  J = Js(4:6,:) - VecToso3(p)*Js(1:3,:);
  J = J(1:2,:);
  speed = J * rate;
  sigma = svd(J);
  assert(abs(det(J) - 0.8*sin(q(2))) < 1e-12);

  % Check the velocity against two nearby forward kinematics samples.
  h = 1e-5;
  ahead = FKinSpace(M, S, q + h*rate);
  behind = FKinSpace(M, S, q - h*rate);
  assert(norm((ahead(1:2,4) - behind(1:2,4))/(2*h) - speed) < 1e-9);

  row = struct('theta2', theta2, 'tip', p(1:2), 'jacobian', J, ...
      'determinant', det(J), 'major', sigma(1), 'minor', sigma(2), ...
      'velocity', speed);
  rows{end+1} = jsonencode(row);
end
fid = fopen(fullfile(here, 'math_foundations.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
