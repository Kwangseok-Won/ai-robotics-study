% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_heat_and_waves_fixtures.m
%
% Reference values for src/heat-and-waves.ts, worked out another way:
%   - the heat rule on the row as a power of one matrix, (I + r D)^n u0, instead of n steps,
%   - the wave rule with C = 1 as shifted copies of the start (d'Alembert's solution with
%     mirror images at the two held ends), and with other C by the two-level formula of
%     Strang 5.3 (11), u(n+1) = 2 u(n) - u(n-1) + C^2 D u(n), which keeps no velocity,
%   - the pad by the series solution of the heat equation (no grid, no time step) and its
%     crossing times by bisection on that series,
%   - the cable on a grid with C = 1 that is driven at its left end, instead of the formula
%     with a mirror image.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

% left - 2u + right for the inner cells, 0 for the two end cells.
function D = difference_matrix(n)
  D = zeros(n, n);
  for i = 2:n - 1
    D(i, i - 1) = 1;
    D(i, i) = -2;
    D(i, i + 1) = 1;
  end
end

% The start of the row, continued beyond both held ends as an odd function of period 240.
function value = odd_image(u0, j)
  n = numel(u0) - 1;           % 120
  j = mod(j, 2 * n);
  value = zeros(size(j));
  inside = j <= n;
  value(inside) = u0(j(inside) + 1);
  value(~inside) = -u0(2 * n - j(~inside) + 1);
end

% Temperature of the pad by its series. x and L in metres, t in seconds.
function T = pad_series(x, t, L, far, alpha, t0, ts)
  T = zeros(size(x));
  if strcmp(far, 'insulated')
    for k = 0:399
      m = 2 * k + 1;
      T = T + 4 / (m * pi) * sin(m * pi * x / (2 * L)) * exp(-m^2 * pi^2 * alpha * t / (4 * L^2));
    end
    T = ts + (t0 - ts) * T;
  else
    for k = 1:800
      T = T + 2 / (k * pi) * sin(k * pi * x / L) * exp(-k^2 * pi^2 * alpha * t / L^2);
    end
    T = ts + (t0 - ts) * x / L + (t0 - ts) * T;
  end
end

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'heat-and-waves.json'), 'wb');

cells = 121;
u0 = zeros(cells, 1);
u0(59:63) = 1;                 % cells 58..62
D = difference_matrix(cells);
probe = 71;                    % cell 70

% ---- heat: a matrix power
fprintf(fid, '{\n  "heat": [\n');
cases = [0.25 10; 0.25 20; 0.25 40; 0.25 50; 0.25 100; 0.5 20; 0.5 50; 0.5 100; ...
         0.51 20; 0.51 25; 0.51 26; 0.51 50; 0.51 100; 0.55 20; 0.55 50; 0.55 100];
for k = 1:rows(cases)
  r = cases(k, 1);
  n = cases(k, 2);
  u = (eye(cells) + r * D)^n * u0;
  fprintf(fid, '    { "r": %s, "steps": %d, "row": [%s] }%s\n', num(r), n, num(u), ...
          ifelse(k < rows(cases), ',', ''));
end
fprintf(fid, '  ],\n');

% ---- wave, C = 1: shifted copies with mirror images
fprintf(fid, '  "waveShifted": [\n');
j = (0:cells - 1)';
list = [1 8 10 12 13 20 40 57 62 80 100];
for k = 1:numel(list)
  n = list(k);
  rest = (odd_image(u0, j - n) + odd_image(u0, j + n)) / 2;
  % Pushed to the right: the box itself, and its negative mirror image coming from beyond
  % the right end. Both repeat every 240 cells.
  push = odd_image(u0, mod(j - n, 240) .* (mod(j - n, 240) <= 120)) ...
         - odd_image(u0, mod(-(j + n), 240) .* (mod(-(j + n), 240) <= 120));
  rest([1 cells]) = 0;
  push([1 cells]) = 0;
  fprintf(fid, '    { "steps": %d, "rest": [%s], "push": [%s] }%s\n', n, num(rest), num(push), ...
          ifelse(k < numel(list), ',', ''));
end
fprintf(fid, '  ],\n');

% ---- wave, other C: the two-level formula
fprintf(fid, '  "waveTwoLevel": [\n');
cases = [0.8 20; 0.8 50; 0.8 100; 1.05 20; 1.05 40; 1 40; 1 100];
for k = 1:rows(cases)
  c = cases(k, 1);
  n = cases(k, 2);
  before = u0;
  now = u0 + 0.5 * c^2 * D * u0;
  for s = 2:n
    after = 2 * now - before + c^2 * D * now;
    before = now;
    now = after;
  end
  fprintf(fid, '    { "c": %s, "steps": %d, "row": [%s] }%s\n', num(c), n, num(now), ...
          ifelse(k < rows(cases), ',', ''));
end
fprintf(fid, '  ],\n');

% ---- the pad: series solution
alpha = 1.0e-7;
t0 = 25;
ts = 80;
fprintf(fid, '  "padSeries": [\n');
cases = {1, 'insulated', 1; 1, 'insulated', 3.4; 1, 'insulated', 8; 2, 'insulated', 13.7; ...
         3, 'insulated', 30.9; 1, 'housing', 2; 1, 'housing', 8; 2, 'housing', 32; 0.5, 'insulated', 0.875};
for k = 1:rows(cases)
  L = cases{k, 1} * 1e-3;
  x = (0:0.05e-3:L + 1e-9)';
  T = pad_series(x, cases{k, 3}, L, cases{k, 2}, alpha, t0, ts);
  T(1) = ts;
  fprintf(fid, '    { "thickness": %s, "far": "%s", "seconds": %s, "profile": [%s] }%s\n', ...
          num(cases{k, 1}), cases{k, 2}, num(cases{k, 3}), num(T), ifelse(k < rows(cases), ',', ''));
end
fprintf(fid, '  ],\n');

% Time at which the far side of an insulated pad reaches 50 C, by bisection on the series.
fprintf(fid, '  "padCrossing": [\n');
list = [0.5 1 1.5 2 2.5 3];
for k = 1:numel(list)
  L = list(k) * 1e-3;
  lo = 0.01 * L^2 / alpha;
  hi = 3 * L^2 / alpha;
  for s = 1:100
    mid = (lo + hi) / 2;
    if pad_series(L, mid, L, 'insulated', alpha, t0, ts) < 50
      lo = mid;
    else
      hi = mid;
    end
  end
  fprintf(fid, '    { "thickness": %s, "seconds": %s, "fourier": %s }%s\n', num(list(k)), num(lo), ...
          num(lo * alpha / L^2), ifelse(k < numel(list), ',', ''));
end
fprintf(fid, '  ],\n');

% The same scheme as one matrix: 400 steps of a 1 mm pad, both far sides.
fprintf(fid, '  "padMatrix": [\n');
names = {'insulated', 'housing'};
for k = 1:2
  n = 21;
  A = eye(n) + 0.25 * difference_matrix(n);
  A(1, :) = 0;
  A(1, 1) = 1;
  A(n, :) = 0;
  if k == 1
    A(n, n - 1) = 0.5;
    A(n, n) = 0.5;
  else
    A(n, n) = 1;
  end
  u = t0 * ones(n, 1);
  u(1) = ts;
  u = A^400 * u;
  fprintf(fid, '    { "far": "%s", "steps": 400, "profile": [%s] }%s\n', names{k}, num(u), ...
          ifelse(k < 2, ',', ''));
end
fprintf(fid, '  ],\n');

% ---- the cable on a grid with C = 1, driven by the hand at its left end
dx = 0.0125;
m = round(2 / dx) + 1;         % 161 points
x = (0:m - 1)' * dx;
bump = @(s) 0.01 * (abs(s) < 0.1) .* cos(pi * s / 0.2).^2;
fprintf(fid, '  "cable": [\n');
ends = {'fixed', 'free'};
frames = [0 20 40 76 80 84 120 144];   % travelled distance / 0.025 m
for e = 1:2
  before = bump(x + dx);
  now = bump(x);
  shots = cell(1, numel(frames));
  shots{1} = now;
  for n = 1:2 * frames(end)
    after = zeros(m, 1);
    after(2:m - 1) = now(3:m) + now(1:m - 2) - before(2:m - 1);
    after(1) = bump(-n * dx);
    if e == 2
      after(m) = 2 * now(m - 1) - before(m);   % free end: the mirror cell
    end
    before = now;
    now = after;
    hit = find(frames * 2 == n);
    if ~isempty(hit)
      shots{hit} = now;
    end
  end
  for k = 1:numel(frames)
    fprintf(fid, '    { "end": "%s", "travelled": %s, "heights": [%s] }%s\n', ends{e}, ...
            num(frames(k) * 0.025), num(shots{k}(1:4:m)), ifelse(e == 2 && k == numel(frames), '', ','));
  end
end
fprintf(fid, '  ]\n}\n');
assert(fclose(fid) == 0);
