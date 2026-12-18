// From u'' = u to y = u'/u. The two entries of z are u and u'.
A = [0 1; 1 0];
s = 1;
mprintf('a      u(1)     du(1)      y(1)\n');
for a = 0:2
  z = expm(A*s)*[1; a];
  mprintf('%d %9.6f %9.6f %9.6f\n', a, z(1), z(2), z(2)/z(1));
end

// Start at 4 degrees. Terminal weight p = a*sqrt(2).
// The last v is the limit just before T, in degrees per second.
T = 2;
mprintf('\na t     P     K     x      v\n');
for a = 0:2
  start = expm(A*T/sqrt(2))*[1; a];
  for t = 0:T
    s = (T-t)/sqrt(2);
    z = expm(A*s)*[1; a];
    P = sqrt(2)*z(2)/z(1);
    K = P/2;
    x = 4*z(1)/start(1);
    v = 0 - K*x;
    mprintf('%d %d %.3f %.3f %.3f %6.3f\n', a, t, P, K, x, v);
  end
end

// Discrete model, zero terminal weight, n intervals remaining.
P = 0;
mprintf('\nn        P\n');
for n = 1:3
  P = 1 + 2*P/(2+P);
  mprintf('%d %.6f\n', n, P);
end
mprintf('CARE %.6f  DARE %.6f\n', sqrt(2), (1+sqrt(1+4*2))/2);
