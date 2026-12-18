% Run with GNU Octave: octave-cli --quiet packages/kinematics/fixtures/make_lqg_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = {};
rounded = @(v) round(v * 1e11) / 1e11;
for y = 2:6
  for sigma = [0.5 1 2]
    % Independent weighted least squares for prior and measurement.
    H = [1; 1 / sigma];
    mu = H \ [4; y / sigma];
    L = H \ [0; 1 / sigma];
    variance = 1 / (H' * H);
    for R = [2 6]
      % Minimize the stacked input and terminal residuals, not a Riccati recursion.
      D = [sqrt(R); sqrt(2)];
      solve = @(x) D \ [0; -sqrt(2) * x];
      input = solve(mu);
      raw = solve(y);
      cost = @(u) mu^2 + R*u^2 + 2*(mu+u)^2 + 3*variance;
      % Unit interval, constant rate equal to the angular increment in degrees.
      next = EulerStep(mu, input, 0, 1);
      row = struct('y', y, 'sigma', sigma, 'r', R, 'kalmanGain', rounded(L), ...
          'mean', rounded(mu), 'variance', rounded(variance), ...
          'controlGain', rounded(-solve(1)), 'input', rounded(input), ...
          'next', rounded(next), 'rawInput', rounded(raw), ...
          'excessCost', rounded(cost(raw) - cost(input)));
      rows{end+1} = jsonencode(row);
    end
  end
end
fid = fopen(fullfile(here, 'lqg.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
