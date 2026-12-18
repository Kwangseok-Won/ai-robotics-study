% Run with octave-cli --quiet content/lessons/code/cart_lqr.m
% The states are position, velocity, tilt and angular velocity.
A = [0 1 0 0; 0 0 -1 0; 0 0 0 1; 0 0 9 0];
B = [0; 0.1; 0; -0.1];
Q = diag([1 1 10 10]);
initial = [0.1 0 0.1 0; 0.1 0 0 0.1]';
for R = [0.1 0.01]
  % Solve the continuous Riccati equation via the stable subspace.
  [V, D] = eig([A -B*B'/R; -Q -A']);
  W = V(:, real(diag(D)) < 0);
  P = real(W(5:8,:) / W(1:4,:));
  K = B'*P/R;
  L = A-B*K;
  assert(norm(A'*P + P*A + Q - P*B*K) < 1e-8 && all(real(eig(L)) < 0));
  printf('R=%.2f  K=[%.4f %.4f %.4f %.4f]\n', R, K);
  printf('tilt rate      u0    p_max  t_max       J\n');
  F = expm(L/20);  % Observe the continuous response every 0.05 s.
  for x0 = initial
    x = x0;
    positions = zeros(1,401);
    for j = 1:401
      positions(j) = x(1);
      x = F*x;
    end
    [peak, idx] = max(positions);
    printf('%4.1f %4.1f %7.3f %8.5f %6.2f %7.4f\n', ...
           x0(3), x0(4), -K*x0, peak, (idx-1)/20, x0'*P*x0/2);
  end
end
