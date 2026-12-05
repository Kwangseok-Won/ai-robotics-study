% Reference values for the robot vision lesson: Example 3.19 of Modern Robotics,
% pinhole projection with an intrinsic matrix K and a camera pose T_sc, and the
% essential and fundamental matrices of two cameras. Rigid-body steps use the
% Modern Robotics MATLAB library (RpToTrans, TransToRp, TransInv, VecToso3,
% MatrixExp3, TestIfSE3). Run with GNU Octave:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_camera_fixtures.m
% Writes packages/kinematics/fixtures/camera.json for the TypeScript tests.
% Numbers are written with %.17g instead of jsonencode, which rounds some values
% in Octave 8.4.0.
1;

function s = num_json(x)
  if x == 0
    s = '0';
  else
    s = sprintf('%.17g', x);
  end
end

function s = to_json(v)
  if ischar(v)
    s = ['"' strrep(v, '"', '\"') '"'];
  elseif islogical(v) && isscalar(v)
    if v
      s = 'true';
    else
      s = 'false';
    end
  elseif isnumeric(v)
    if any(~isfinite(v(:)))
      error('to_json: non-finite value');
    end
    if isscalar(v)
      s = num_json(v);
    elseif isvector(v)
      s = ['[' strjoin(arrayfun(@num_json, v(:)', 'UniformOutput', false), ', ') ']'];
    else
      rows_json = cell(1, rows(v));
      for i = 1:rows(v)
        rows_json{i} = to_json(v(i, :));
      end
      s = ['[' strjoin(rows_json, ', ') ']'];
    end
  elseif iscell(v)
    items = cellfun(@to_json, v, 'UniformOutput', false);
    s = ["[\n    " strjoin(items, ",\n    ") "\n  ]"];
  elseif isstruct(v)
    names = fieldnames(v);
    items = cell(1, numel(names));
    for i = 1:numel(names)
      items{i} = ['"' names{i} '": ' to_json(v.(names{i}))];
    end
    s = ['{' strjoin(items, ', ') '}'];
  else
    error('to_json: unsupported type %s', class(v));
  end
end

function T = floor_camera_pose(p, panDeg, tiltDeg)
  % Camera in a floor frame {s} (z up): looks along x_s at pan = tilt = 0,
  % image x along -y_s, image y along -z_s. R_sc = Rot(z, pan) R0 Rot(x, -tilt).
  R0 = [0 0 1; -1 0 0; 0 -1 0];
  R = MatrixExp3(VecToso3([0; 0; 1] * deg2rad(panDeg))) * R0 ...
      * MatrixExp3(VecToso3([1; 0; 0] * deg2rad(-tiltDeg)));
  T = RpToTrans(R, p(:));
end

function c = projection_case(name, K, Tsc, xs)
  P = K * TransInv(Tsc)(1:3, :);
  xc = TransInv(Tsc) * [xs(:); 1];
  xc = xc(1:3);
  xn = xc(1:2) / xc(3);
  uv = K * [xn; 1];
  Px = P * [xs(:); 1];
  % The camera matrix gives the same pixel after dividing by its third entry.
  assert(norm(Px(1:2) / Px(3) - uv(1:2)) < 1e-9 * max(1, norm(uv)));
  assert(abs(Px(3) - xc(3)) < 1e-12 * max(1, abs(xc(3))));
  c = struct('name', name, 'K', K, 'Tsc', Tsc, 'xs', xs(:)', 'xc', xc', ...
             'inFront', xc(3) > 0, 'normalized', xn', 'pixel', uv(1:2)', ...
             'P', P, 'Px', Px');
end

function c = two_view_case(name, K1, K2, Tsc1, Tsc2, x1s, depths)
  T12 = TransInv(Tsc1) * Tsc2;           % camera 2 seen from camera 1
  T21 = TransInv(T12);                   % T_{c2c1} = (R, p)
  [R, p] = TransToRp(T21);
  E = VecToso3(p) * R;
  F = inv(K2)' * E * inv(K1);
  sv = svd(E)';
  assert(abs(sv(1) - norm(p)) < 1e-12 && abs(sv(2) - norm(p)) < 1e-12 && sv(3) < 1e-12);
  e1 = K1 * (-R' * p);
  e2 = K2 * p;
  assert(norm(F * e1) < 1e-12 * norm(F) * norm(e1));
  assert(norm(F' * e2) < 1e-12 * norm(F) * norm(e2));
  pairs = {};
  for i = 1:rows(x1s)
    x1 = x1s(i, :)';
    l2 = F * [x1; 1];
    for d = depths
      X1 = d * (K1 \ [x1; 1]);
      X2 = R * X1 + p;
      h2 = K2 * X2;
      x2 = h2(1:2) / h2(3);
      r = [x2; 1]' * F * [x1; 1];
      l1 = F' * [x2; 1];
      % The pair satisfies the epipolar constraint in normalized and pixel coordinates.
      assert(abs(X2' * E * X1) < 1e-12 * norm(X2) * norm(X1));
      assert(abs(r) < 1e-9 * norm(F) * norm([x2; 1]) * norm([x1; 1]));
      pairs{end + 1} = struct('x1', x1', 'depth', d, 'X1', X1', 'X2', X2', ...
                              'inFront2', X2(3) > 0, 'x2', x2', 'residual', r, ...
                              'l2', l2', 'l1', l1');
    end
  end
  c = struct('name', name, 'K1', K1, 'K2', K2, 'Tsc1', Tsc1, 'Tsc2', Tsc2, ...
             'T12', T12, 'T21', T21, 'E', E, 'F', F, 'singularValuesE', sv, ...
             'e1', e1', 'e2', e2', 'pairs', {pairs});
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Example 3.19 (2017 preprint pp. 95-97): the camera {d} measures T_db and T_de.
Tdb = [0 0 -1 250; 0 -1 0 -150; -1 0 0 200; 0 0 0 1];
Tde = [0 0 -1 300; 0 -1 0 100; -1 0 0 120; 0 0 0 1];
Tad = [0 0 -1 400; 0 -1 0 50; -1 0 0 300; 0 0 0 1];
Tbc = [0 -1/sqrt(2) -1/sqrt(2) 30; 0 1/sqrt(2) -1/sqrt(2) -40; 1 0 0 25; 0 0 0 1];
Tce = TransInv(Tad * Tdb * Tbc) * Tad * Tde;
TceWithoutTad = TransInv(Tdb * Tbc) * Tde;
assert(norm(Tce - TceWithoutTad, 'fro') < 1e-12);
assert(norm(Tce(1:3, 4)' - [-75, -260 / sqrt(2), 160 / sqrt(2)]) < 1e-12);
ex319 = struct('Tdb', Tdb, 'Tde', Tde, 'Tad', Tad, 'Tbc', Tbc, 'Tce', Tce, ...
               'TceWithoutTad', TceWithoutTad);

% Camera poses in a floor frame.
poses = {};
for p = [0 0 0.8; 0 -0.5 0.8; 1 2 1.5]'
  for panDeg = [-30 0 10 45]
    for tiltDeg = [-10 0 15]
      T = floor_camera_pose(p, panDeg, tiltDeg);
      assert(TestIfSE3(T));
      poses{end + 1} = struct('p', p', 'panDeg', panDeg, 'tiltDeg', tiltDeg, 'Tsc', T);
    end
  end
end

% Projections: the lesson's camera and cube, a camera with unequal focal lengths
% and skew, and a camera with a general orientation.
Ka = [500 0 320; 0 500 240; 0 0 1];
Kb = [800 0.5 330; 0 780 250; 0 0 1];
Tlesson = floor_camera_pose([0 0 0.8], 0, 0);
Tgeneral = RpToTrans(MatrixExp3(VecToso3([1; 2; 3] / norm([1; 2; 3]) * deg2rad(40))), [0.3; -0.1; -1.0]);
cube = [];
for x = [2 2.5]
  for y = [0.25 -0.25]
    for z = [0 0.5]
      cube(end + 1, :) = [x y z];
    end
  end
end
extra = [4 0.5 0.2; -1 0.2 0.3; 3 -2 1.5; 0.5 0 0.8];
projections = {};
for i = 1:rows(cube)
  projections{end + 1} = projection_case('lesson cube', Ka, Tlesson, cube(i, :));
end
cameras = {Ka, floor_camera_pose([0 0 0.8], 10, 15); ...
           Kb, floor_camera_pose([1 2 1.5], -30, -10); ...
           Kb, Tgeneral};
for j = 1:rows(cameras)
  for i = 1:rows(extra)
    projections{end + 1} = projection_case(sprintf('camera %d', j), cameras{j, 1}, cameras{j, 2}, extra(i, :));
  end
end

% Two cameras. The lesson's stereo pair (camera 2 is 0.5 m to the right), the same
% pair with camera 2 turned 10 degrees, a general pair, and a forward motion.
x1s = [257.5 315; 320 240; 100 400];
depths = [1 2 4 8];
Tsc1 = floor_camera_pose([0 0 0.8], 0, 0);
twoView = {};
twoView{end + 1} = two_view_case('lesson stereo', Ka, Ka, Tsc1, floor_camera_pose([0 -0.5 0.8], 0, 0), x1s, depths);
twoView{end + 1} = two_view_case('pan 10', Ka, Ka, Tsc1, floor_camera_pose([0 -0.5 0.8], 10, 0), x1s, depths);
twoView{end + 1} = two_view_case('general', Ka, Kb, floor_camera_pose([0 0.1 0.7], 5, 3), floor_camera_pose([0.3 -0.6 0.9], -20, 5), x1s, depths);
% Depths beyond 1 m keep every point in front of the forward camera.
twoView{end + 1} = two_view_case('forward', Ka, Ka, Tsc1, floor_camera_pose([1 0 0.8], 0, 0), x1s, [1.5 2 4 8]);

% Numbers the lesson quotes: the cube corner (2, 0.25, 0.5) and its stereo partner.
corner = projection_case('lesson corner', Ka, Tlesson, [2 0.25 0.5]);
assert(norm(corner.pixel - [257.5 315]) < 1e-12);
stereo = twoView{1};
assert(norm(stereo.pairs{2}.x2 - [132.5 315]) < 1e-12);  % x1 = (257.5, 315), depth 2

fid = fopen(fullfile(here, 'camera.json'), 'w');
fprintf(fid, '{\n  "source": "Modern Robotics MATLAB library: RpToTrans, TransToRp, TransInv, VecToso3, MatrixExp3, TestIfSE3",\n');
fprintf(fid, '  "octaveVersion": "%s",\n', version());
fprintf(fid, '  "example319": %s,\n', to_json(ex319));
fprintf(fid, '  "lessonCorner": %s,\n', to_json(corner));
fprintf(fid, '  "floorPoses": %s,\n', to_json(poses));
fprintf(fid, '  "projections": %s,\n', to_json(projections));
fprintf(fid, '  "twoView": %s\n}\n', to_json(twoView));
fclose(fid);
printf('wrote %d floor poses, %d projections and %d camera pairs with Octave %s\n', ...
       numel(poses), numel(projections), numel(twoView), version());
