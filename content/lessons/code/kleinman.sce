// Ideal joint velocity control: x(0) = 4 deg, v = -K*x.
labels = ["positive", "negative", "fast", "slow"];
starts = [1/sqrt(2), -1/sqrt(2), 2, 0.25];
steps = [0, 0, 4, 4];
mprintf("case K v0 x1 error input total\n");
for i = 1:4
  K = starts(i);
  for j = 0:steps(i)
    if K > 0 then
      Jx = 8/K;
      Jv = 16*K;
      costs = msprintf("%.6f %.6f %.6f", Jx, Jv, Jx+Jv);
    else
      costs = "Inf Inf Inf";
    end
    mprintf("%s%d %.6f %.6f %.6f %s\n", ...
            labels(i), j, K, -4*K, 4*exp(-K), costs);
    if j < steps(i) then
      K = (K + 1/(2*K))/2;
    end
  end
end
