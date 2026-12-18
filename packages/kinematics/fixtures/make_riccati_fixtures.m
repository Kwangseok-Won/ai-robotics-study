% Run with GNU Octave: octave-cli --quiet packages/kinematics/fixtures/make_riccati_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rounded = @(v) round(v * 1e11) / 1e11;
rows = {};
for a = 0:2
  row = struct('a', a);
  row.flow = {};
  for i = 0:30
    s = i/10;
    z = expm([0 1; 1 0]*s)*[1; a];
    y = z(2)/z(1);
    % The difference u^2 - (du/ds)^2 is constant.
    slope = (1-a^2)/z(1)^2;
    assert(abs(slope - (1-y^2)) < 1e-12);
    row.flow{end+1} = struct('s', s, 'u', rounded(z(1)), 'du', rounded(z(2)), ...
        'y', rounded(y), 'slope', rounded(slope));
  end

  % Solve for the state x and half the costate w = P*x, independently
  % of the scalar substitution. In forward time x' = -w/2 and w' = -x.
  T = 2;
  F = [0 -0.5; -1 0];
  terminal = [1; a*sqrt(2)];
  start = expm(-T*F)*terminal;
  terminal = (4/start(1))*terminal;
  row.joint = {};
  for i = 0:20
    t = i/10;
    z = expm((t-T)*F)*terminal;
    P = z(2)/z(1);
    v = -z(2)/2;
    if t < T
      % The exact next state agrees with a short Euler step to first order.
      h = 1e-5;
      [x1, v1] = EulerStep(z(1), v, z(1)/2, h);
      next = expm(h*F)*z;
      assert(norm([x1; v1] - [next(1); -next(2)/2], Inf) < 2*h^2);
    end
    row.joint{end+1} = struct('elapsed', t, 'remaining', rounded(T-t), ...
        'P', rounded(P), 'gain', rounded(P/2), 'angle', rounded(z(1)), ...
        'command', rounded(v));
  end
  rows{end+1} = jsonencode(row);
end
fid = fopen(fullfile(here, 'riccati.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
run(fullfile(here, 'make_riccati_pole_fixtures.m'));
