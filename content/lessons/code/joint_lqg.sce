// One angle measurement, one command. Angles in degrees.
y = 3;
mprintf('sigma R    L    K  mean  input   next    raw  extra\n');
for sigma = [0.5 2]
  L = 1 / (1 + sigma^2);
  mu = 4 + L*(y - 4);
  variance = 1 - L;
  for R = [2 6]
    K = 2 / (R + 2);
    u = -K*mu;
    raw = -K*y;
    best = mu^2 + R*u^2 + 2*(mu+u)^2 + 3*variance;
    direct = mu^2 + R*raw^2 + 2*(mu+raw)^2 + 3*variance;
    mprintf('%5.1f %d %4.2f %4.2f %5.2f %6.2f %6.2f %6.2f %6.3f\n', ..
        sigma, R, L, K, mu, u, mu+u, raw, direct-best);
  end
end
