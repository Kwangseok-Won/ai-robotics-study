% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_potential_field_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

rows = {};
for gap = [0.6 1.2 1.8]
  h = 0.9 + gap/2;
  centers = [4 4; h -h];
  for goalY = [-3 -1.5 0 1.5 3]
    goal = [8.1; goalY];
    q = [1; 0];
    closest = Inf;
    for step = 0:600
      delta = q - centers;
      radii = sqrt(sum(delta.^2, 1));
      d = radii - 0.9;
      assert(all(d > 0));
      excess = max(1./d - 1/1.5, 0);
      potential = 0.1 * norm(goal-q)^2 + 0.15 * sum(excess.^2);
      repulsion = (delta ./ radii) * (0.3 * excess ./ d.^2)';
      force = 0.2 * (goal-q) + repulsion;
      % Save one close encounter per trial to exercise nonzero repulsion.
      if min(d) < closest
        closest = min(d);
        near = struct('step', step, 'point', q, 'clearance', closest, ...
                      'potential', potential, 'force', force);
      end
      if norm(goal-q) < 0.01
        status = 'goal';
        break;
      elseif norm(force) < 1e-6
        status = 'stalled';
        break;
      end
      assert(step < 600);
      q = EulerStep(q, force, zeros(2, 1), 0.1);
    end
    row = struct('gap', gap, 'goalY', goalY, 'near', near, ...
                 'steps', step, 'status', status, 'last', q, 'potential', potential);
    rows{end+1} = jsonencode(row);
  end
end
fid = fopen(fullfile(here, 'potential-field.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
