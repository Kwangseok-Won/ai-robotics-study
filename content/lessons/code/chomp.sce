n = 3;  // free points of the path, an odd number

// A point robot passes a round pole on its way from start to goal. Unit: metre.
start = [0 0]; goal = [4 0]; pole = [2 0.5]; r = 1;
epsilon = 0.5; lambda = 0.1;
h = 1 / (n + 1);
one = ones(n, 1);
q = one * start + (1:n)' * h * (goal - start);  // straight path
T = 2 * eye(n, n) - diag(ones(n - 1, 1), 1) - diag(ones(n - 1, 1), -1);
middle = (n + 1) / 2;

function w = across(w, u)
  w = w - (sum(w .* u, "c") * [1 1]) .* u;
endfunction

mprintf("update  middle y  cost U  nearest D\n");
for k = 0:3
  p = [start; q; goal];
  v = (p(3:$, :) - p(1:n, :)) / (2 * h);
  a = (p(3:$, :) - 2 * q + p(1:n, :)) / h ^ 2;
  speed = sqrt(sum(v .^ 2, "c"));
  off = q - one * pole;
  reach = sqrt(sum(off .^ 2, "c"));
  D = reach - r;
  zone = min(max(epsilon - D, 0), epsilon);
  c = zone .^ 2 / (2 * epsilon) + max(-D, 0);  // (21)
  slope = -zone / epsilon;
  steps = p(2:$, :) - p(1:$-1, :);
  U = sum(c .* speed) * h + lambda * sum(steps .^ 2) / (2 * h);
  mprintf("%6d  %8.4f  %6.4f  %9.4f\n", k, q(middle, 2), U, min(D));

  u = v ./ (speed * [1 1]);  // direction of motion
  push = ((slope ./ reach) * [1 1]) .* off;
  bend = ((c ./ speed .^ 2) * [1 1]) .* across(a, u);
  g = (speed * [1 1]) .* (across(push, u) - bend);  // (12)
  g = g - lambda * a;  // (11)
  if k == 0 then
    alone = -h ^ 2 / (4 * lambda) * g(middle, 2);
  end
  q = q - h ^ 2 * (T \ g);  // (19)
end
mprintf("first move without neighbours %.4f\n", alone);
