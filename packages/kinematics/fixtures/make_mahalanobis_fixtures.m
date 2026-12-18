% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_mahalanobis_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% Rotation of a residual and its covariance leaves the distance invariant.
rotation = MatrixExp3(VecToso3([0; 0; pi/6]));
R = rotation(1:2, 1:2);
cases = {};
for scale = [0.5, 1, 1.5, 2]
  for rho = [-0.8, -0.4, 0, 0.4, 0.8]
    D = diag([0.4 0.2]) * scale;
    S = D * [1 rho; rho 1] * D;
    for y = [0.2, -0.2]
      e = [0.4; y];
      w = chol(S, 'lower') \ e;
      f = R * e;
      squared = f' * ((R * S * R') \ f);
      assert(abs(w'*w - squared) < 1e-12);
      cases{end+1} = jsonencode(struct('scale', scale, 'rho', rho, ...
          'y', y, 'u', w(1), 'v', w(2), 'squared', squared));
    end
  end
end

% For chi-square(k), the CDF is the regularized gamma function P(k/2, x/2).
q = @(k) 2 * gammaincinv([0.025, 0.95, 0.975], k/2);
quantiles = struct('one', q(1), 'two', q(2), 'four', q(4), 'ten', q(10), 'mean200', q(400)/200);

% Fresh simulated whitened errors for the lesson's mean NEES illustration.
% Each column is one independent run, with two components at each time.
rng(20261218, 'twister');
samples = randn(2, 200, 11);
meanNEES = squeeze(mean(sum(samples.^2, 1), 2))';

fid = fopen(fullfile(here, 'mahalanobis.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{"cases":[\n%s\n],\n"quantiles":%s,\n"meanNEES":%s}\n', ...
        strjoin(cases, ",\n"), jsonencode(quantiles), jsonencode(meanNEES));
assert(fclose(fid) == 0);
