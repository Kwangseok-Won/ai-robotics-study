% Run from packages/kinematics with GNU Octave 9.4:
%   octave-cli --quiet fixtures/make_slam_fixtures.m
here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

% Compose translations for each robot pose and each landmark observation.
move = @(d) MatrixExp6(VecTose3([0; 0; 0; d; 0; 0]));
start = move(2);
outbound = start * move(3);
returned = outbound * move(-3);
A = start * move(4);
B = outbound * move(3);
prior = [returned(1,4); A(1,4); B(1,4)];
assert(isequal(prior, [2; 6; 8]));

% Columns represent independent errors in drive 1, drive 2, A and B.
L = [1 1 0 0;
     0 0 1 0;
     1 0 0 1];
H = [-1 1 0];

% Drive standard deviation, observation standard deviation, reading, wrong model.
cases = [0.5   0.5   3    0;
         0.5   0.5   3    1;
         0.5   0.5   4    0;
         0.5   0.5   5    0;
         0.5   1     3    0;
         0     0.5   3    0;
         1     0.25  5.5  0;
         0.25  1.5   2.5  0];
rows = {};
for k = 1:size(cases, 1)
  qStd = cases(k, 1);
  rStd = cases(k, 2);
  z = cases(k, 3);
  ignoreCorrelation = logical(cases(k, 4));

  P = L * diag([qStd^2, qStd^2, 0.5^2, 0.5^2]) * L';
  if ignoreCorrelation
    P = diag(diag(P));
  end
  R = rStd^2;
  S = H * P * H' + R;
  K = P * H' / S;
  posterior = prior + K * (z - H * prior);

  % Use the Joseph form as an independent covariance check.
  M = eye(3) - K * H;
  covariance = M * P * M' + K * R * K';
  assert(norm(covariance - (P - K * S * K')) < 1e-12);
  assert(min(eig(covariance)) >= -1e-12);
  rows{end+1} = jsonencode(struct('qStd', qStd, 'rStd', rStd, 'z', z, ...
      'ignoreCorrelation', ignoreCorrelation, 'S', S, 'gain', K, ...
      'mean', posterior, 'covariance', covariance));
end

fid = fopen(fullfile(here, 'slam.json'), 'w');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
