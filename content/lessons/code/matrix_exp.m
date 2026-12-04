% Matrix exponentials of Modern Robotics, Sections 3.2.3 and 3.3.3.
% Run from the repository root with GNU Octave:
%   octave-cli --no-gui --quiet content/lessons/code/matrix_exp.m
addpath('third_party/modern-robotics/matlab');

% Example 3.12: rotate 30 degrees about the unit axis (0, 0.866, 0.5).
omghat = [0; cosd(30); sind(30)];
theta = deg2rad(30);
so3mat = VecToso3(omghat * theta);   % [omghat] * theta
R = MatrixExp3(so3mat)               % Rodrigues' formula (3.51)
diff_expm = max(max(abs(R - expm(so3mat))))   % Octave's general expm

% Partial sums of the series (3.42) approach R.
Rn = eye(3);
term = eye(3);
for N = 1:6
  term = term * so3mat / N;
  Rn = Rn + term;
  printf('N = %d: max |R_N - R| = %.2e\n', N, max(max(abs(Rn - R))));
end

% Example 3.26: the screw motion that takes {b} to {c} (Figure 3.20).
q = [(5 + sqrt(3)) / 2; (5 + sqrt(3)) / 2; 0];
S = ScrewToAxis(q, [0; 0; 1], 0)'    % (omega, v) with v = -omega x q
Tsb = [cosd(30) -sind(30) 0 1; sind(30) cosd(30) 0 2; 0 0 1 0; 0 0 0 1];
Tsc = MatrixExp6(VecTose3(S' * deg2rad(30))) * Tsb   % Proposition 3.25
