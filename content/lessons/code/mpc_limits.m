% Run with octave-cli --quiet content/lessons/code/mpc_limits.m
% Columns: input limit, exact terminal state (1 or 0), one-time disturbance.
cases = [2 0 0; 2 0 3; 2 1 0; 2 1 3; 1 0 0; 1 1 0; 3 1 0];
printf('U exact d  k     x      a      b    end\n');
for i = 1:rows(cases)
  U = cases(i, 1);
  exact = cases(i, 2);
  d = cases(i, 3);
  x = 4;
  for k = 0:1
    printf('%d %5d %d %2d %5.2f', U, exact, d, k, x);
    if exact && x > 2*U
      printf('  infeasible\n');
      break;
    end
    if exact
      a = -min(U, 3*x/5);
      b = -(x+a);
    else
      a = -min(U, x/2);
      b = -min(U, (x+a)/2);
    end
    printf(' %6.2f %6.2f %6.2f\n', a, b, x+a+b);
    if k == 0
      x = x + a + d;  % Apply only a, then measure the disturbed state.
    end
  end
end
