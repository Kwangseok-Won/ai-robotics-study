n = 3;  % free points of the path, an odd number

% A point robot passes a round pole on its way from start to goal. Unit: metre.
start = [0 0]; goal = [4 0]; pole = [2 0.5]; r = 1;
epsilon = 0.5; lambda = 0.1;
h = 1 / (n + 1);
q = start + (1:n)' * h * (goal - start);  % straight path
T = 2 * eye(n) - diag(ones(n - 1, 1), 1) - diag(ones(n - 1, 1), -1);
middle = (n + 1) / 2;

printf("update  middle y  cost U  nearest D\n");
for k = 0:3
  p = [start; q; goal];
  v = (p(3:end, :) - p(1:n, :)) / (2 * h);
  a = (p(3:end, :) - 2 * q + p(1:n, :)) / h ^ 2;
  speed = sqrt(sum(v .^ 2, 2));
  off = q - pole;
  reach = sqrt(sum(off .^ 2, 2));
  D = reach - r;
  zone = min(max(epsilon - D, 0), epsilon);
  c = zone .^ 2 / (2 * epsilon) + max(-D, 0);  % (21)
  slope = -zone / epsilon;
  U = sum(c .* speed) * h + lambda * sum(sum(diff(p) .^ 2)) / (2 * h);
  printf("%6d  %8.4f  %6.4f  %9.4f\n", k, q(middle, 2), U, min(D));

  u = v ./ speed;  % direction of motion
  across = @(w) w - sum(w .* u, 2) .* u;
  bend = c .* across(a) ./ speed .^ 2;
  g = speed .* (across(slope .* off ./ reach) - bend);  % (12)
  g = g - lambda * a;  % (11)
  if k == 0
    alone = -h ^ 2 / (4 * lambda) * g(middle, 2);
  end
  q = q - h ^ 2 * (T \ g);  % (19)
end
printf("first move without neighbours %.4f\n", alone);
