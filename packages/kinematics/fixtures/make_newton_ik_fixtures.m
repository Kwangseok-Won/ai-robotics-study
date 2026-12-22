% Reference values for newton-ik.ts, the Newton-Raphson figure of the YOLO arm lesson
% (Modern Robotics Section 6.2). The TypeScript solves the planar arm in closed form.
% Here the Modern Robotics MATLAB library does the general computation: FKinSpace,
% MatrixLog6 and Adjoint for the error twist V_s, JacobianSpace and pinv for the step,
% which is one pass of the loop inside IKinSpace. IKinSpace itself checks the last iterate.
% Run with GNU Octave from the repository root:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_newton_ik_fixtures.m
% Writes packages/kinematics/fixtures/newton-ik.json. Numbers are written with %.17g,
% because jsonencode rounds some values in Octave 8.4.0.
1;

function s = num(x)
  if x == 0
    s = '0';
  else
    s = sprintf('%.17g', x);
  end
end

function s = vec(v)
  s = ['[' strjoin(arrayfun(@num, v(:)', 'UniformOutput', false), ', ') ']'];
end

function s = mat(m)
  lines = cell(1, rows(m));
  for i = 1:rows(m)
    lines{i} = vec(m(i, :));
  end
  s = ['[' strjoin(lines, ', ') ']'];
end

function T = goal(x, y, z, phi)
  T = RpToTrans([cos(phi) -sin(phi) 0; sin(phi) cos(phi) 0; 0 0 1], [x; y; z]);
end

function [step, Vs, Tsb] = iteration(Slist, M, Tsd, theta)
  Tsb = FKinSpace(M, Slist, theta);
  Vs = Adjoint(Tsb) * se3ToVec(MatrixLog6(TransInv(Tsb) * Tsd));
  step = pinv(JacobianSpace(Slist, theta)) * Vs;
end

here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% The arm and the apple's box of the published run, as in make_yolo_arm_fixtures.m.
scene = jsondecode(fileread(fullfile(root, 'packages', 'widgets', 'src', 'yolo-arm', 'scene.json')));
L = scene.arm.lengths(:)';
zt = scene.arm.toolHeight;
M = [1 0 0 sum(L); 0 1 0 0; 0 0 1 zt; 0 0 0 1];
Slist = [[0; 0; 1; 0; 0; 0], [0; 0; 1; 0; -L(1); 0], [0; 0; 1; 0; -(L(1) + L(2)); 0], ...
         [0; 0; 0; 0; 0; -1]];
cam = scene.camera;
K = [cam.f 0 cam.cx; 0 cam.f cam.cy; 0 0 1];
[Rsc, psc] = TransToRp(cam.Tsc);
detections = scene.detections;
if isstruct(detections)
  detections = num2cell(detections);
end
apple = detections{1};
assert(strcmp(apple.name, 'apple'));
box = apple.box(:)';
ray = Rsc * (K \ [(box(1) + box(3)) / 2; (box(2) + box(4)) / 2; 1]);
p = psc + (apple.height - psc(3)) / ray(3) * ray;
phi = atan2(p(2), p(1));
Tsd = goal(p(1), p(2), p(3), phi);
stop = 1e-8;

% The three guesses of the figure: (0, theta2, 0, 0).
runs = {};
for guess = [90 -90 30]
  theta = [0; guess * pi / 180; 0; 0];
  iterates = {};
  for i = 0:20
    [step, Vs, Tsb] = iteration(Slist, M, Tsd, theta);
    gap = Tsd(1:3, 4) - Tsb(1:3, 4);
    turn = atan2(sin(phi - sum(theta(1:3))), cos(phi - sum(theta(1:3))));
    iterates{end + 1} = sprintf(['{"joints": %s, "tool": %s, "distance": %s, ' ...
                                 '"height": %s, "turn": %s}'], ...
                                vec(theta), vec(Tsb(1:3, 4)), num(norm(gap(1:2))), num(gap(3)), num(turn));
    % After the first iteration the height and the direction are right: both are linear.
    assert(i == 0 || (abs(gap(3)) < 1e-14 && abs(turn) < 1e-12));
    if norm(gap) < stop && abs(turn) < stop
      break;
    end
    theta = theta + step;
  end
  [library, success] = IKinSpace(Slist, M, Tsd, [0; guess * pi / 180; 0; 0], stop, stop);
  assert(success && norm(library - theta) < 1e-12);
  runs{end + 1} = sprintf('{"guess": %d, "iterates": [\n      %s\n    ]}', guess, ...
                          strjoin(iterates, ",\n      "));
  printf('guess %4d deg: %d iterations, theta = %s deg, %.4f m\n', guess, i, ...
         mat2str(theta(1:3)' * 180 / pi, 8), theta(4));
end

% Single steps from many poses, so that the closed form is compared away from those runs.
steps = {};
targets = {Tsd, goal(-0.2, 0.35, 0.1, 2.8), goal(0.15, -0.3, 0.02, -1.1)};
for k = 1:numel(targets)
  for t1 = [-50 35 160]
    for t2 = [-120 -40 15 75]
      theta = [t1 * pi / 180; t2 * pi / 180; (20 - t2) * pi / 180; 0.05];
      [step, Vs] = iteration(Slist, M, targets{k}, theta);
      assert(norm(Vs(1:2)) < 1e-12);
      assert(norm(JacobianSpace(Slist, theta) * step - Vs) < 1e-12);
      R = targets{k}(1:3, 1:3);
      steps{end + 1} = sprintf('{"joints": %s, "target": %s, "twist": %s, "step": %s}', ...
                               vec(theta), vec([targets{k}(1:3, 4); atan2(R(2, 1), R(1, 1))]), ...
                               vec(Vs(3:6)), vec(step));
    end
  end
end

fid = fopen(fullfile(here, 'newton-ik.json'), 'w');
fprintf(fid, '{\n  "source": "Modern Robotics MATLAB library: FKinSpace, MatrixLog6, Adjoint, JacobianSpace, IKinSpace",\n');
fprintf(fid, '  "octaveVersion": "%s",\n', version());
fprintf(fid, '  "lengths": %s,\n  "toolHeight": %s,\n', vec(L), num(zt));
fprintf(fid, '  "target": %s,\n', vec([p; phi]));
fprintf(fid, '  "stop": %s,\n', num(stop));
fprintf(fid, '  "runs": [\n    %s\n  ],\n', strjoin(runs, ",\n    "));
fprintf(fid, '  "steps": [\n    %s\n  ]\n}\n', strjoin(steps, ",\n    "));
fclose(fid);
printf('wrote %d runs and %d steps with Octave %s\n', numel(runs), numel(steps), version());
