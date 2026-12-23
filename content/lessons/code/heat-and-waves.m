% One row of 121 cells. Five cells in the middle start at 1, the others at 0.
% The same difference of neighbours feeds two rules: heat and wave.
1;

function d = neighbours(u)
  % left + right - 2 * me, and 0 in the two end cells
  d = [0, u(1:end-2) + u(3:end) - 2 * u(2:end-1), 0];
end

function u = heat(u, r, steps)
  for n = 1:steps
    u = u + r * neighbours(u);  % the difference goes to the value
  end
end

function u = wave(u, v, steps)
  for n = 1:steps
    v = v + neighbours(u);      % the difference goes to the speed
    u = u + v;                  % and the speed goes to the value
  end
end

u0 = zeros(1, 121);
u0(59:63) = 1;  % cells 58 to 62 when the first cell is number 0

h = heat(u0, 0.25, 40);
printf('heat, r = 0.25, 40 steps: peak %.3f, sum %.3f\n', max(h), sum(h));

% Let go at rest: the speed after half a step is half of the difference.
w = wave(u0 + 0.5 * neighbours(u0), 0.5 * neighbours(u0), 39);
k = find(w > 0.25) - 1;
printf('wave, 40 steps: peak %.3f in cells %d to %d and %d to %d, sum %.3f\n', ...
       max(w), k([1 5 6 10]), sum(w));

% Push to the right: the first step moves the box by one cell.
u1 = [0, u0(1:end-1)];
w = wave(u1, u1 - u0, 39);
k = find(w > 0.25) - 1;
printf('pushed wave, 40 steps: peak %.3f in cells %d to %d\n', max(w), k([1 end]));

% The size of a step. Above r = 0.5 the rule is no mean any more.
for r = [0.25 0.5 0.51 0.55]
  h = heat(u0, r, 100);
  printf('r = %.2f, 100 steps: largest %.3g, smallest %.3g\n', r, max(h), min(h));
end
