% From the root folder: octave-cli --quiet packages/kinematics/fixtures/make_vibration_fixtures.m
%
% Reference values for src/vibration.ts, worked out another way:
%   - the error response of equation (11.8) with the matrix exponential of [0 1; -wn^2 -2 zeta wn]
%     (the module uses the three closed forms of Modern Robotics p. 411),
%   - overshoot, peak time and settling time by a search on a fine grid of that solution, refined
%     with fzero: the rate is zero at the peak, which fixes its time far better than fminbnd on the
%     angle (the module counts the extremes K^k),
%   - a command in parts by restarting the matrix exponential at each part; the vibration that is
%     left from the state right after the last part (the module adds turned arrows); lowest and
%     highest angle and settling time again by a search on a grid,
%   - the cosine and sine transform of two half commands by simulating an arm of that frequency,
%   - the two modes with eig, the free motion with real(expm(1i * sqrtm(A) * t)) and with ode45,
%   - the driven rotors with ode45 between the parts of the command,
%   - the sine integral with quadgk and the peak of the sum of sine waves with fminbnd.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function out = rows_json(M)
  lines = cell(1, rows(M));
  for i = 1:rows(M)
    lines{i} = ['    [' num(M(i, :)) ']'];
  end
  out = ['[' "\n" strjoin(lines, [',' "\n"]) "\n" '  ]'];
end

function S = system_matrix(zeta, wn)
  S = [0 1; -wn^2 -2 * zeta * wn];
end

% The arm [angle; rate] at time t under a command in parts (rows [share, time]).
function x = shaped(parts, zeta, wn, t)
  S = system_matrix(zeta, wn);
  x = [0; 0];
  u = 0;
  now = 0;
  for i = 1:rows(parts)
    if parts(i, 2) > t
      break;
    end
    x = [u; 0] + expm(S * (parts(i, 2) - now)) * (x - [u; 0]);
    now = parts(i, 2);
    u = u + parts(i, 1);
  end
  x = [u; 0] + expm(S * (t - now)) * (x - [u; 0]);
end

% The same on a grid of equal steps, without a new matrix exponential for every point.
function X = shaped_grid(parts, zeta, wn, t)
  S = system_matrix(zeta, wn);
  E = expm(S * (t(2) - t(1)));
  X = zeros(2, numel(t));
  x = [0; 0];
  u = 0;
  now = 0;
  ends = [parts(2:end, 2); Inf];
  for i = 1:rows(parts)
    x = [u; 0] + expm(S * (parts(i, 2) - now)) * (x - [u; 0]);
    now = parts(i, 2);
    u = u + parts(i, 1);
    idx = find(t >= now & t < ends(i));
    if isempty(idx)
      continue;
    end
    y = expm(S * (t(idx(1)) - now)) * (x - [u; 0]);
    X(:, idx(1)) = y + [u; 0];
    for j = idx(2:end)
      y = E * y;
      X(:, j) = y + [u; 0];
    end
  end
end

% Last time at which the error 1 - angle is outside the band, searched on a grid and refined;
% -1 if the arm is still outside at the end of the grid.
function T = last_outside(parts, zeta, wn, band, stop_at, h)
  t = 0:h:stop_at;
  X = shaped_grid(parts, zeta, wn, t);
  i = find(abs(1 - X(1, :)) > band, 1, 'last');
  if i == numel(t)
    T = -1;
  else
    f = @(s) abs(1 - [1 0] * shaped(parts, zeta, wn, s)) - band;
    T = fzero(f, [t(i), t(i + 1)], optimset('TolX', 1e-14));
  end
end

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'vibration.json'), 'wb');
wn = 4;
band = 0.02;

% Error response: [zeta, t, value, rate].
M = [];
for zeta = [0 0.1 0.2 0.5 0.77 0.99 1 1.01 1.5 2]
  for t = [0.1 0.5 pi / (wn * sqrt(1 - 0.2^2)) 2 5]
    x = expm(system_matrix(zeta, wn) * t) * [1; 0];
    M(end + 1, :) = [zeta, t, x'];
  end
end
fprintf(fid, '{\n  "error": %s,\n', rows_json(M));

% Transient: [zeta, overshoot, peak time (-1: none), settling time].
M = [];
for zeta = [0.05 0.1 0.2 0.5 0.77 0.78 0.79 0.8 0.99 1 1.01 1.5 2]
  S = system_matrix(zeta, wn);
  f = @(t) [1 0] * expm(S * t) * [1; 0];
  rate = @(t) [0 1] * expm(S * t) * [1; 0];
  over = 0;
  tp = -1;
  if zeta < 1
    t = 0:1e-3:8;
    X = shaped_grid([1 0], zeta, wn, t);
    [~, i] = max(X(1, :));
    tp = fzero(rate, [t(i) - 1e-3, t(i) + 1e-3], optimset('TolX', 1e-14));
    over = -f(tp);
  end
  M(end + 1, :) = [zeta, over, tp, last_outside([1 0], zeta, wn, band, 25, 1e-3)];
end
fprintf(fid, '  "transient": %s,\n', rows_json(M));

% A command in two parts: [zeta, share 1, share 2, delay, t, angle, rate].
K = exp(-pi * 0.2 / sqrt(1 - 0.2^2));
tuned = [1 K] / (1 + K);
plans = {};
for delay = [0 pi / 16 pi / 8 pi / 4 0.79 0.86 1.6]
  plans{end + 1} = {0, [0.5 0.5], delay};
end
wd = wn * sqrt(1 - 0.2^2);
for delay = [0 pi / (2 * wd) pi / wd 2 * pi / wd 0.8 0.86 1.6]
  plans{end + 1} = {0.2, [0.5 0.5], delay};
  plans{end + 1} = {0.2, tuned, delay};
end
M = [];
for p = 1:numel(plans)
  [zeta, shares, delay] = plans{p}{:};
  parts = [shares(1) 0; shares(2) delay];
  for t = [0.3 0.7854 1.1 2.5 4]
    x = shaped(parts, zeta, wn, t);
    M(end + 1, :) = [zeta, shares, delay, t, x'];
  end
end
fprintf(fid, '  "shaped": %s,\n', rows_json(M));

% What is left: [zeta, share 1, share 2, delay, residual, lowest and highest angle after the
% second part, highest angle of all, its time (-1: no single time), settling time (-1: never)].
M = [];
for p = 1:numel(plans)
  [zeta, shares, delay] = plans{p}{:};
  parts = [shares(1) 0; shares(2) delay];
  sigma = zeta * wn;
  wdp = wn * sqrt(1 - zeta^2);
  % Size of the swing from the state right after the last part; one command starts with
  % 1 / sqrt(1 - zeta^2).
  x = shaped(parts, zeta, wn, delay);
  left = hypot(x(1) - 1, (x(2) + sigma * (x(1) - 1)) / wdp) * sqrt(1 - zeta^2);
  angle = @(t) [1 0] * shaped(parts, zeta, wn, t);
  stop_at = delay + 2 * 2 * pi / wdp;
  t = linspace(delay, stop_at, 4001);
  values = shaped_grid(parts, zeta, wn, t)(1, :);
  [~, i] = min(values);
  [~, low] = fminbnd(angle, t(max(i - 1, 1)), t(min(i + 1, end)), optimset('TolX', 1e-13));
  low = min(low, values(1));
  [~, i] = max(values);
  [~, high] = fminbnd(@(s) -angle(s), t(max(i - 1, 1)), t(min(i + 1, end)), optimset('TolX', 1e-13));
  high = max(-high, values(1));
  t = linspace(0, stop_at, 6001);
  values = shaped_grid(parts, zeta, wn, t)(1, :);
  [~, i] = max(values);
  if zeta == 0 || left < 1e-9
    % The same height comes back every period, or the arm stands still at the top: no single time.
    [~, top] = fminbnd(@(s) -angle(s), t(max(i - 1, 1)), t(min(i + 1, end)), optimset('TolX', 1e-13));
    top = -top;
    when = -1;
  else
    when = fzero(@(s) [0 1] * shaped(parts, zeta, wn, s), [t(i - 1), t(i + 1)], optimset('TolX', 1e-14));
    top = angle(when);
  end
  settle = last_outside(parts, zeta, wn, band, 14, 1e-3);
  M(end + 1, :) = [zeta, shares, delay, left, low, high, top, when, settle];
end
fprintf(fid, '  "left": %s,\n', rows_json(M));

% Two half commands seen by an undamped arm of another frequency: [delay, hertz, residual].
M = [];
for hertz = [0.3 0.5 2 / pi 0.7 1 4 / pi]
  w = 2 * pi * hertz;
  x = shaped([0.5 0; 0.5 pi / 4], 0, w, pi / 4);
  M(end + 1, :) = [pi / 4, hertz, hypot(x(1) - 1, x(2) / w)];
end
fprintf(fid, '  "spectrum": %s,\n', rows_json(M));

% Two rotors: inertia 0.02 kg m^2 each, both springs 2 N m/rad.
A = (2 / 0.02) * [2 -1; -1 1];
[V, D] = eig(A);
V = V ./ V(1, :);
fprintf(fid, '  "modes": {"lambdas": [%s], "omegas": [%s], "ratios": [%s]},\n', ...
        num(diag(D)), num(sqrt(diag(D))), num(V(2, :)));
root = sqrtm(A);
starts = [10 0; 5 5 * V(2, 1); 5 5 * V(2, 2); 3 -7];
M = [];
P = [];
options = odeset('RelTol', 1e-12, 'AbsTol', 1e-13);
for i = 1:rows(starts)
  x0 = starts(i, :)';
  weights = V \ x0;
  for t = [0.1 0.25 0.39 0.5 1 1.02 2]
    x = real(expm(1i * root * t)) * x0;
    [~, y] = ode45(@(s, y) [y(3:4); -A * y(1:2)], [0 t], [x0; 0; 0], options);
    assert(norm(y(end, 1:2)' - x) < 1e-8);
    M(end + 1, :) = [x0', t, x'];
    first = weights(1) * cos(sqrt(D(1, 1)) * t) * V(:, 1);
    second = weights(2) * cos(sqrt(D(2, 2)) * t) * V(:, 2);
    P(end + 1, :) = [x0', t, weights', first', second'];
  end
end
fprintf(fid, '  "free": %s,\n', rows_json(M));
fprintf(fid, '  "parts": %s,\n', rows_json(P));
C = real(expm(1i * root * 0.25));
fprintf(fid, '  "cosine": [[%s], [%s]],\n', num(C(1, :)), num(C(2, :)));
E = cos(root * 0.25);
fprintf(fid, '  "entrywise": [[%s], [%s]],\n', num(E(1, :)), num(E(2, :)));

% The motor follows a command in parts: [plan, t, rotor 1, rotor 2] as fractions of the command.
w = sqrt(diag(D));
commands = {[1 0], [0.5 0; 0.5 pi / w(1)], ...
            [0.25 0; 0.25 pi / w(2); 0.25 pi / w(1); 0.25 pi / w(1) + pi / w(2)], ...
            [0.25 0; 0.25 0.194; 0.25 0.508; 0.25 0.702]};
M = [];
for p = 1:numel(commands)
  parts = commands{p};
  for t = [0.1 0.3 0.6 1 2.5]
    y = [0; 0; 0; 0];
    now = 0;
    u = 0;
    for i = 1:rows(parts) + 1
      if i <= rows(parts)
        stop = min(t, parts(i, 2));
      else
        stop = t;
      end
      if stop > now
        [~, ys] = ode45(@(s, y) [y(3:4); -A * y(1:2) + [100 * u; 0]], [now stop], y, options);
        y = ys(end, :)';
        now = stop;
      end
      if i <= rows(parts) && parts(i, 2) <= t
        u = u + parts(i, 1);
      end
    end
    M(end + 1, :) = [p, t, y(1:2)'];
  end
end
fprintf(fid, '  "driven": %s,\n', rows_json(M));

% A jump built from n sine waves: [n, time of the highest point, highest point]; then Si(pi).
M = [];
for n = [1 3 10 50 250]
  f = @(t) -(0.5 + (2 / pi) * sum(sin((2 * (0:n - 1) + 1) * pi * t) ./ (2 * (0:n - 1) + 1)));
  [when, top] = fminbnd(f, 0.5 / n - 0.2 / n, 0.5 / n + 0.2 / n, optimset('TolX', 1e-14));
  M(end + 1, :) = [n, when, -top];
end
fprintf(fid, '  "gibbs": %s,\n', rows_json(M));
si = quadgk(@(t) sin(t) ./ t, 0, pi, 'RelTol', 1e-13, 'AbsTol', 1e-14);
fprintf(fid, '  "sineIntegralOfPi": %s\n}\n', num(si));
assert(fclose(fid) == 0);
