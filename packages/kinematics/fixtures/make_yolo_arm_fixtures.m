% Reference values for the YOLO arm lesson. Each detection box from the published run
% (packages/widgets/src/yolo-arm/scene.json) is back-projected through K and T_sc to the
% plane of its object's height, and the RRRP arm reaches the point: the 2R inverse
% kinematics of Modern Robotics Figure 6.1 (law of cosines and atan2), FKinSpace for
% the check, and IKinSpace (Section 6.2, Newton-Raphson) from the Modern Robotics
% MATLAB library as a second method. Run with GNU Octave from the repository root:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_yolo_arm_fixtures.m
% Writes packages/kinematics/fixtures/yolo_arm.json for the TypeScript tests.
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
    if isempty(v)
      s = '[]';
    elseif isscalar(v)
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
    if isempty(v)
      s = '[]';
    else
      items = cellfun(@to_json, v, 'UniformOutput', false);
      s = ["[\n    " strjoin(items, ",\n    ") "\n  ]"];
    end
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

function a = wrap_to_pi(a)
  a = mod(a + pi, 2 * pi) - pi;
  if a == -pi
    a = pi;
  end
end

function s = ik_2r(L1, L2, x, y)
  % Figure 6.1: beta, alpha, gamma and the righty and lefty solutions.
  r = sqrt(x^2 + y^2);
  s = struct('L1', L1, 'L2', L2, 'x', x, 'y', y, 'reachable', ...
             r >= abs(L1 - L2) - 1e-12 && r <= L1 + L2 + 1e-12 && r > 1e-12);
  if s.reachable
    beta = acos(max(-1, min(1, (L1^2 + L2^2 - x^2 - y^2) / (2 * L1 * L2))));
    alpha = acos(max(-1, min(1, (x^2 + y^2 + L1^2 - L2^2) / (2 * L1 * r))));
    gamma = atan2(y, x);
    s.beta = beta;
    s.alpha = alpha;
    s.gamma = gamma;
    s.righty = [wrap_to_pi(gamma - alpha), pi - beta];
    s.lefty = [wrap_to_pi(gamma + alpha), beta - pi];
    % Both solutions put the end point at (x, y).
    for t = [s.righty; s.lefty]'
      p = [L1 * cos(t(1)) + L2 * cos(t(1) + t(2)), L1 * sin(t(1)) + L2 * sin(t(1) + t(2))];
      assert(norm(p - [x y]) < 1e-12);
    end
  end
end

here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

scene = jsondecode(fileread(fullfile(root, 'packages', 'widgets', 'src', 'yolo-arm', 'scene.json')));
cam = scene.camera;
K = [cam.f 0 cam.cx; 0 cam.f cam.cy; 0 0 1];
Tsc = cam.Tsc;
[Rsc, psc] = TransToRp(Tsc);
L = scene.arm.lengths(:)';
zt = scene.arm.toolHeight;
M = [1 0 0 sum(L); 0 1 0 0; 0 0 1 zt; 0 0 0 1];
Slist = [[0; 0; 1; 0; 0; 0], [0; 0; 1; 0; -L(1); 0], [0; 0; 1; 0; -(L(1) + L(2)); 0], ...
         [0; 0; 0; 0; 0; -1]];
theta0 = [0; pi / 2; 0; 0];   % IKinSpace's initial guess

dets = scene.detections;
if isstruct(dets)
  dets = num2cell(dets);
end
cases = {};
for i = 1:numel(dets)
  d = dets{i};
  if ~isfield(d, 'height') || isempty(d.height)
    continue;
  end
  box = d.box(:)';
  uv = [(box(1) + box(3)) / 2, (box(2) + box(4)) / 2];
  dc = K \ [uv'; 1];                    % K^{-1} (u, v, 1), z_c = 1
  ds = Rsc * dc;                        % the ray direction in {s}
  t = (d.height - psc(3)) / ds(3);      % z_s = p_z + t d_z = height
  p = psc + t * ds;
  % Projecting the point gives the box centre back.
  xc = TransInv(Tsc) * [p; 1];
  h = K * xc(1:3) / xc(3);
  assert(norm(h(1:2)' - uv) < 1e-9 && abs(xc(3) - t) < 1e-12);
  phi = atan2(p(2), p(1));
  wrist = p(1:2)' - L(3) * [cos(phi), sin(phi)];
  ik = ik_2r(L(1), L(2), wrist(1), wrist(2));
  c = struct('name', d.name, 'box', box, 'height', d.height, 'pixel', uv, ...
             'rayCamera', dc', 'raySpace', ds', 't', t, 'point', p', 'phi', phi, ...
             'wrist', wrist, 'd4', zt - p(3), 'planar', ik);
  c.solutions = {};
  if ik.reachable
    Tsd = [cos(phi) -sin(phi) 0 p(1); sin(phi) cos(phi) 0 p(2); 0 0 1 p(3); 0 0 0 1];
    for name = {'righty', 'lefty'}
      th = ik.(name{1});
      joints = [th, wrap_to_pi(phi - th(1) - th(2)), zt - p(3)];
      T = FKinSpace(M, Slist, joints');
      assert(norm(T - Tsd, 'fro') < 1e-12);
      c.solutions{end + 1} = struct('elbow', name{1}, 'joints', joints, 'T', T);
    end
    [thNum, success] = IKinSpace(Slist, M, Tsd, theta0, 1e-10, 1e-12);
    thNum = thNum';
    thNum(1:3) = arrayfun(@wrap_to_pi, thNum(1:3));
    near = cellfun(@(s) norm(s.joints - thNum), c.solutions);
    [gap, k] = min(near);
    assert(success && gap < 1e-8);
    c.ikinSpace = struct('theta0', theta0', 'joints', thNum, 'success', success == 1, ...
                         'matches', c.solutions{k}.elbow);
  end
  cases{end + 1} = c;
end

% The 2R solution on its own: points inside, on both edges of, and outside the annulus.
planar = {};
for xy = [0.4 0.1; 0.2 -0.3; -0.35 0.05; 0.54 0; 0 0.06; 0.6 0.1; 0.03 0; -0.5 -0.1]'
  planar{end + 1} = ik_2r(0.30, 0.24, xy(1), xy(2));
end
planar{end + 1} = ik_2r(1, 1, 0.366025403784439, 1.366025403784439);  % Example 6.1's goal
planar{end + 1} = ik_2r(0.2, 0.5, 0.4, 0.2);                           % L1 < L2

fid = fopen(fullfile(here, 'yolo_arm.json'), 'w');
fprintf(fid, '{\n  "source": "Modern Robotics MATLAB library: TransToRp, TransInv, FKinSpace, IKinSpace",\n');
fprintf(fid, '  "octaveVersion": "%s",\n', version());
fprintf(fid, '  "K": %s,\n', to_json(K));
fprintf(fid, '  "Tsc": %s,\n', to_json(Tsc));
fprintf(fid, '  "lengths": %s,\n', to_json(L));
fprintf(fid, '  "toolHeight": %s,\n', to_json(zt));
fprintf(fid, '  "M": %s,\n', to_json(M));
fprintf(fid, '  "Slist": %s,\n', to_json(Slist'));
fprintf(fid, '  "detections": %s,\n', to_json(cases));
fprintf(fid, '  "planar2r": %s\n}\n', to_json(planar));
fclose(fid);
printf('wrote %d detections and %d 2R cases with Octave %s\n', numel(cases), numel(planar), version());
