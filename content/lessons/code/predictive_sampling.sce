// Two searches at the same state. One second per command.
sigma = 1;
n = 5;
nominal = [-2 -1];
z = [0 0; 1.3 2.2; -0.7 -0.1; 0.1 -0.6; -2.3 -0.2;
     0 0; 0.6 -0.8; 0.8 -0.8; 2.3 -0.9; -0.6 1.1];
r = exp(-4);
mprintf("round id a b q1 q2 J\n");
for pass = 1:2
  cost = zeros(n,1);
  for i = 1:n
    u = nominal + sigma*z(5*(pass-1)+i,:);
    plans(i,:) = min(4, max(-4, u));
    q = 4; v = 0;
    for j = 1:2
      s = plans(i,j);
      q = q + s + (v-s)*(1-r)/4;
      v = s + (v-s)*r;
      angles(j) = q;
    end
    cost(i) = sum(angles.^2) + sum(plans(i,:).^2)/4;
    mprintf("%d %d %.1f %.1f %.4f %.4f %.4f\n", ...
            pass, i-1, plans(i,1), plans(i,2), angles(1), angles(2), cost(i));
  end
  [value, best] = min(cost);
  nominal = plans(best,:);
  mprintf("best %d\n", best-1);
end
