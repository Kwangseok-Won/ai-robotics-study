% Run with octave-cli --quiet content/lessons/code/slam.m
x0 = 2;                % Known start
x1 = x0 + 3;
prior = [x1 - 3; x0 + 4; x1 + 3];  % Robot, A, B after returning
q = 0.5^2;             % Variance of each independent drive error
v = 0.5^2;             % Variance of each initial landmark reading
H = [-1 1 0];          % Signed displacement from robot to A
z = 3;                 % Second reading of A
R = 0.5^2;             % Variance of the second reading

for ignoreCorrelation = [0 1]
  % Both the robot and B inherit the first drive error.
  P = [2*q 0 q; 0 v 0; q 0 q+v];
  label = 'Joint SLAM';
  if ignoreCorrelation
    P(1,3) = 0;
    P(3,1) = 0;
    label = 'Wrong (x-B covariance removed)';
  end

  S = H * P * H' + R;
  K = P * H' / S;
  posterior = prior + K * (z - H * prior);
  variances = diag(P - K * S * K');

  printf('%s   S = %.4f\n', label, S);
  printf('                 x        A        B\n');
  printf('gain      %8.4f %8.4f %8.4f\n', K(1), K(2), K(3));
  printf('mean      %8.4f %8.4f %8.4f\n', posterior(1), posterior(2), posterior(3));
  printf('variance  %8.4f %8.4f %8.4f\n', variances(1), variances(2), variances(3));
end
