% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_kalman_filter_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

function result = update(mu, P, z, predicted, C, S)
  K = C / S;
  result = struct('predicted', predicted, 'S', S, 'gain', K, ...
                  'mean', mu + K * (z - predicted), 'variance', P - K^2 * S);
  assert(result.variance > 0 && result.variance <= P);
end

% Motion u, motion standard deviation, range reading, sensor standard deviation.
cases = [1    0.6  3    0.5;
         2    0.6  3    0.5;
         3    0.6  3    0.5;
         1    0.6  3    1;
         1    0    3    0.5;
         1    1.2  3    0.5;
         0    0    1    0.25;
         4    1.2  4    1.5;
         1.5  0.4  2.5  0.75];
rows = {};
for k = 1:size(cases, 1)
  u = cases(k, 1);
  qStd = cases(k, 2);
  z = cases(k, 3);
  rStd = cases(k, 4);

  % Integrate a forward translation using the Modern Robotics library.
  T = MatrixExp6(VecTose3([0; 0; 0; u; 0; 0]));
  mu = 3 + T(1, 4);
  P = 0.8^2 + qStd^2;
  R = rStd^2;

  kf = update(mu, P, z, mu, P, P + R);
  h = hypot(mu - 5, 1);
  H = (mu - 5) / h;
  ekf = update(mu, P, z, h, P * H, H^2 * P + R);

  % Form the joint position and range covariance for alpha=1, beta=2, kappa=0.
  x = mu + [0, -sqrt(P), sqrt(P)];
  samples = [x; hypot(x - 5, 1)];
  center = samples * [0; 0.5; 0.5];
  residuals = samples - center;
  covariance = residuals * diag([2, 0.5, 0.5]) * residuals' + diag([0, R]);
  assert(abs(covariance(1, 1) - P) < 1e-12);
  ukf = update(mu, P, z, center(2), covariance(1, 2), covariance(2, 2));

  rows{end+1} = jsonencode(struct('u', u, 'qStd', qStd, 'z', z, 'rStd', rStd, ...
      'mu', mu, 'P', P, 'kf', kf, 'ekf', ekf, 'ukf', ukf));
end
fid = fopen(fullfile(here, 'kalman-filter.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
