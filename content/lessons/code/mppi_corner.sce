// Unit speed, zero nominal turn rate, left reference.
t = 0.5:0.5:2;
rates = [1; 0; -1];
x = [sin(t); t; sin(t)];
y = [1-cos(t); zeros(1,4); cos(t)-1];
dx = x - ones(3,1)*x(1,:);
dy = y - ones(3,1)*y(1,:);
cost = sum(dx.^2 + dy.^2, "c");
mprintf("lambda left straight right omega x2 y2\n");
for lambda = [1 4 12]
  w = exp(-(cost-min(cost))/lambda);
  w = w/sum(w);
  omega = w'*rates;
  if omega == 0 then
    x2 = 2; y2 = 0;
  else
    x2 = sin(2*omega)/omega;
    y2 = (1-cos(2*omega))/omega;
  end
  mprintf("%d %.6f %.6f %.6f %.6f %.6f %.6f\n", ...
          lambda, w(1), w(2), w(3), omega, x2, y2);
end
