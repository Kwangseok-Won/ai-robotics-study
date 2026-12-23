// A room of 40 x 40 cells with a U-shaped wall. Every free cell holds the mean of
// its four neighbours. That is one linear equation per cell, solved here at once.
goal = [34 20];   // cell (x, y), counted from 0
moved = [35 20];  // the goal one cell to the east, try [34 21] or [5 5]

n = 40;
wall = zeros(n, n);  // wall(y + 1, x + 1) is 1 in a wall cell
wall([1 n], :) = 1;
wall(:, [1 n]) = 1;
wall(13:28, 25) = 1;       // the back of the U
wall([13 28], 15:25) = 1;  // its two arms

// Walls hold 1 and the goal holds 0. For each cell:
// u - (sum of its free neighbours) / 4 = (number of walls around it) / 4.
function u = solve_map(wall, goal)
  n = size(wall, 1);
  free = 1 - wall;
  free(goal(2) + 1, goal(1) + 1) = 0;
  cells = find(free == 1);
  cells = cells(:);
  k = size(cells, "*");
  id = zeros(n, n);
  id(cells) = (1:k)';
  A = speye(k, k);
  b = zeros(k, 1);
  steps = [1 -1 n -n];  // north, south, east, west
  for s = 1:4
    next = cells + steps(s);
    open = find(free(next) == 1);
    open = open(:);
    A = A + sparse([open id(next(open))], -0.25 * ones(open), [k k]);
    b = b + 0.25 * wall(next);
  end
  u = wall;
  u(cells) = A \ b;
endfunction

u = solve_map(wall, goal);

// The same map by sweeps: replace every free cell by the mean of its neighbours.
free = 1 - wall;
free(goal(2) + 1, goal(1) + 1) = 0;
inner = 2:n-1;
v = ones(n, n);
v(goal(2) + 1, goal(1) + 1) = 0;
sweeps = 0;
change = 1;
while change >= 1e-12
  m = v;
  m(inner, inner) = (v(inner - 1, inner) + v(inner + 1, inner) ...
                     + v(inner, inner - 1) + v(inner, inner + 1)) / 4;
  change = max(abs(m(free == 1) - v(free == 1)));
  v(free == 1) = m(free == 1);
  sweeps = sweeps + 1;
end

// A cell without a lower neighbour would stop the robot.
low = u;
low(inner, inner) = min(min(u(inner - 1, inner), u(inner + 1, inner)), ...
                        min(u(inner, inner - 1), u(inner, inner + 1)));
stuck = sum(low(free == 1) >= u(free == 1));

mprintf("equations: %d\n", sum(free));
mprintf("sweeps: %d, largest difference from the solved map: %.1e\n", ...
       sweeps, max(abs(u(:) - v(:))));
mprintf("cells without a lower neighbour: %d\n", stuck);
mprintf("left of the goal: %.4f, in the U at (18, 20): %.7f\n", ...
       u(goal(2) + 1, goal(1)), u(21, 19));

// Move the goal by one cell and compare all cells that are free in both maps.
w = solve_map(wall, moved);
free(moved(2) + 1, moved(1) + 1) = 0;
d = abs(w(free == 1) - u(free == 1));
mprintf("goal moved to (%d, %d): %d of %d cells changed\n", ...
       moved(1), moved(2), sum(d > 0), size(d, "*"));
mprintf("smallest change %.1e, largest change %.3f\n", min(d), max(d));
