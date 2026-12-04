% Reference values for the matrix exponential lesson (Modern Robotics 3.2.3 and
% 3.3.3), computed with the Modern Robotics MATLAB library. Run with GNU Octave:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_exp_fixtures.m
% Writes packages/kinematics/fixtures/matrix_exp.json for the TypeScript tests.
% Every closed-form result is also checked against Octave's general-purpose expm.

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

axes = [1 0 0; 0 1 0; 0 0 1; 0 cosd(30) sind(30); [1 1 1] / sqrt(3); -0.48 0.6 0.64];

% Rodrigues' formula (3.51): MatrixExp3 against expm.
rotations = {};
for i = 1:rows(axes)
  w = axes(i, :)';
  for thDeg = [-360 -270 -180 -135 -90 -30 0 1 30 45 90 120 179 180 270 360]
    so3mat = VecToso3(w * deg2rad(thDeg));
    R = MatrixExp3(so3mat);
    assert(norm(R - expm(so3mat), 'fro') < 1e-12);
    assert(norm(R' * R - eye(3), 'fro') < 1e-12);
    assert(abs(det(R) - 1) < 1e-12);
    rotations{end + 1} = struct('omegaHat', w', 'thetaDeg', thDeg, 'R', R);
  end
end

% Partial sums of the series (3.42): I + A + A^2/2! + ... + A^N/N!.
series = {};
for i = [4 5]
  w = axes(i, :)';
  for thDeg = [30 90 180 360]
    A = VecToso3(w * deg2rad(thDeg));
    for order = [0 1 2 3 5 10 20 30]
      Rn = eye(3);
      term = eye(3);
      for k = 1:order
        term = term * A / k;
        Rn = Rn + term;
      end
      series{end + 1} = struct('omegaHat', w', 'thetaDeg', thDeg, 'order', order, 'Rn', Rn);
    end
  end
end

% Screw motions (3.88): MatrixExp6 against expm and against the geometric
% construction "rotate about the line through q, then move h * theta along s".
a = (5 + sqrt(3)) / 2;
points = [0 0 0; 1 0 0; 0.5 -0.3 0.2; a a 0];
screws = {};
for i = 1:rows(points)
  q = points(i, :)';
  for j = [3 4 5]
    s = axes(j, :)';
    for h = [0 0.1 -0.25]
      S = ScrewToAxis(q, s, h);
      for thDeg = [-270 -90 30 180 360]
        th = deg2rad(thDeg);
        se3mat = VecTose3(S * th);
        T = MatrixExp6(se3mat);
        assert(norm(T - expm(se3mat), 'fro') < 1e-10);
        R = MatrixExp3(VecToso3(s * th));
        Tgeo = [R, (eye(3) - R) * q + h * th * s; 0 0 0 1];
        assert(norm(T - Tgeo, 'fro') < 1e-12);
        screws{end + 1} = struct('q', q', 's', s', 'h', h, 'thetaDeg', thDeg, ...
                                 'S', S', 'T', T);
      end
    end
  end
end

% Pure translations (3.89): omega = 0 and |v| = 1, theta is a distance.
translations = {};
for v = [1 0 0; 0 0.6 0.8]'
  for th = [-1.5 0.5 2]
    se3mat = VecTose3([0; 0; 0; v] * th);
    T = MatrixExp6(se3mat);
    assert(norm(T - expm(se3mat), 'fro') < 1e-12);
    translations{end + 1} = struct('v', v', 'theta', th, 'T', T);
  end
end

% Example 3.12: axis (0, 0.866, 0.5) and 30 degrees.
w = [0; cosd(30); sind(30)];
ex312 = struct('omegaHat', w', 'thetaDeg', 30, 'R', MatrixExp3(VecToso3(w * pi / 6)));

% Example 3.26: the screw motion that takes {b} to {c} in the plane.
Tsb = [cosd(30) -sind(30) 0 1; sind(30) cosd(30) 0 2; 0 0 1 0; 0 0 0 1];
Tsc = [cosd(60) -sind(60) 0 2; sind(60) cosd(60) 0 1; 0 0 1 0; 0 0 0 1];
S326 = ScrewToAxis([a; a; 0], [0; 0; 1], 0);
T326 = MatrixExp6(VecTose3(S326 * pi / 6)) * Tsb;
assert(norm(T326 - Tsc, 'fro') < 1e-12);
logS = se3ToVec(MatrixLog6(Tsc / Tsb)) / (pi / 6);
assert(norm(logS - S326) < 1e-12);
ex326 = struct('q', [a a 0], 'S', S326', 'thetaDeg', 30, 'Tsb', Tsb, 'Tsc', Tsc);

data = struct('source', 'Modern Robotics MATLAB library: MatrixExp3, MatrixExp6, ScrewToAxis', ...
              'octaveVersion', version(), 'rotations', {rotations}, ...
              'series', {series}, 'screws', {screws}, ...
              'translations', {translations}, 'example312', ex312, ...
              'example326', ex326);
fid = fopen(fullfile(here, 'matrix_exp.json'), 'w');
fputs(fid, jsonencode(data, 'PrettyPrint', true));
fclose(fid);
printf('wrote %d rotations, %d partial sums, %d screw motions, %d translations with Octave %s\n', ...
       numel(rotations), numel(series), numel(screws), numel(translations), version());
