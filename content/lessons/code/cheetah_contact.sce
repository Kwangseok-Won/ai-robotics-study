// Two vertical steps from rest. Force in N, speed in m/s.
m = 43; g = 9.8; dt = 0.04; w = 3;
mprintf("feet flight F0 F1 v1 v2\n");
for flight = [0 1]
  for n = [4 2 1]
    target = m*g*(1 + flight*w/(1+w));
    F0 = min(666*n, max(10*n, target));
    F1 = (1-flight)*m*g;
    v1 = dt*(F0/m - g);
    v2 = v1 + dt*(F1/m - g);
    mprintf("%d %d %.3f %.3f %.6f %.6f\n", ...
            n, flight, F0, F1, v1, v2);
  end
end
