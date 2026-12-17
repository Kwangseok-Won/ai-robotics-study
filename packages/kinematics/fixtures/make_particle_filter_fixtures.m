% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_particle_filter_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

x0 = [0 1 2 3 5 6 7 8];
N = length(x0);
% u, beacon reading, sigma, offset fraction, use the 3 m left wall reading
cases = [1   2   0.5  0.5  0;
         1   2   0.5  0.5  1;
         1   2   1    0.5  0;
         1   2   0.5  0.1  0;
         0.5 2.5 0.75 0.35 1];
rows = {};
for k = 1:size(cases, 1)
  u = cases(k, 1);
  z = cases(k, 2);
  sigma = cases(k, 3);
  r = cases(k, 4);
  wall = logical(cases(k, 5));

  % Use Modern Robotics to obtain the displacement along the corridor.
  T = MatrixExp6(VecTose3([0; 0; 0; u; 0; 0]));
  x = x0 + T(1, 4);
  h = abs(x - 5);
  residuals = z - h;
  if wall
    residuals = [residuals; 3 - x];
  end
  logw = -0.5 * sum((residuals / sigma).^2, 1);
  w = exp(logw - max(logw));
  w = w / sum(w);

  % Count thresholds strictly below each CDF endpoint, then difference.
  cdf = cumsum(w);
  cdf(end) = 1;
  thresholds = ((0:N-1)' + r) / N;
  counts = diff([0 sum(thresholds < cdf, 1)]);
  assert(sum(counts) == N && all(counts >= 0));
  row = struct('u', u, 'z', z, 'sigma', sigma, 'r', r, 'wall', wall, ...
               'x', x, 'range', h, 'mean', sum(w .* x), ...
               'ess', 1 / sum(w.^2), 'counts', counts);
  % Octave 9.4 jsonencode rounds the smallest positive weights to zero.
  metadata = jsonencode(row);
  weights = arrayfun(@(p) sprintf('%.17g', p), w, 'UniformOutput', false);
  rows{end+1} = [metadata(1:end-1) ',"weights":[' strjoin(weights, ',') ']}'];
end
fid = fopen(fullfile(here, 'particle-filter.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
