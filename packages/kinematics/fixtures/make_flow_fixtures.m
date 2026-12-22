% From packages/kinematics: octave-cli --quiet fixtures/make_flow_fixtures.m
%
% Reference values for src/flow.ts, worked out another way:
%   - the way of the buoy by integrating its speed with lsode, its arrival from the area
%     of water that has to pass, its gain from the speeds just before and just after,
%   - the growth of the speed per metre with a complex step,
%   - the reading of the robot from two readings with a stopwatch, the headings with a
%     constant reading by scanning all directions and closing in with fzero,
%   - the ways of balloon and smoke by integrating the wind with lsode,
%   - the brightness changes at a pixel by differences of the moving picture, the motion
%     across one edge as the shortest solution (pinv), two edges as a linear system,
%   - the turning body with ScrewToAxis, VecTose3 and MatrixExp6 of the Modern Robotics
%     library, and the numbers of its Example 3.23.
%   - the ball of the MuJoCo lab by integrating its equation of motion with lsode.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function out = list(rows)
  out = sprintf('\n    %s\n  ', strjoin(rows, sprintf(',\n    ')));
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
lsode_options('relative tolerance', 1e-13);
lsode_options('absolute tolerance', 1e-13);

% The river: width 2 m at the start, `last` at the end, 4 m long, 1 m^2/s.
channels = {};
for last = [0.5, 1, 2, 3]
  width = @(x) interp1([0, 4], [2, last], x, 'linear', 'extrap');
  speed = @(x) 1 / width(x);
  slope = (last - 2) / 4;
  complexSpeed = @(x) 1 / (2 + slope * x);
  for x = [0, 1, 2, 3, 4]
    arrival = 0;
    place = 0;
    if x > 0
      arrival = polyarea([0, x, x, 0], [0, 0, width(x), 2]) / 1;  % area of water / flow
      place = lsode(@(p, t) speed(p), 0, [0, arrival])(2);
    end
    after = lsode(@(p, t) speed(p), place, [0, 1e-4])(2);
    before = lsode(@(p, t) -speed(p), place, [0, 1e-4])(2);
    gain = (speed(after) - speed(before)) / 2e-4;
    channels{end + 1} = sprintf( ...
      '{ "end": %s, "x": %s, "width": %s, "speed": %s, "growth": %s, "gain": %s, "arrival": %s, "place": %s }', ...
      num(last), num(x), num(width(x)), num(speed(x)), ...
      num(imag(complexSpeed(x + 1e-20i)) / 1e-20), num(gain), num(arrival), num(place));
  end
end

% Where the buoy is on the clock of the lesson.
clock = {};
for last = [0.5, 1, 2, 3]
  slope = (last - 2) / 4;
  times = [0, 1, 2, 3.5, 5];
  way = lsode(@(p, t) 1 / (2 + slope * p), 0, times);
  clock{end + 1} = sprintf('{ "end": %s, "t": [%s], "place": [%s] }', num(last), num(times), num(way));
end

% The sideways velocity keeps the amount of water: dv/dy = -du/dx, v = 0 in the middle.
sideways = {};
for q = [0, 2, 3; 0.4, 0.3, -0.5]
  growth = imag(1 / (2 - (q(1) + 1e-20i) / 4)) / 1e-20;
  v = quadgk(@(y) -growth * ones(size(y)), 0, q(2));
  sideways{end + 1} = sprintf('{ "place": [%s], "velocity": [%s] }', num(q), num([1 / (2 - q(1) / 4), v]));
end

% The room: T = 18 + 0.5 x + 0.1 t. Two readings, half a second apart.
temperature = @(p, t) 18 + [0.5, 0] * p + 0.1 * t;
readings = {};
for v = [0, 0.1, 0.2, 0.4, 0.5, 1]
  for degrees = [0, 45, 60, 90, 120, 135, 180, 240, 270]
    step = v * [cosd(degrees); sind(degrees)] / 2;
    p = [3; 2.5];
    rate = (temperature(p + step, 0.5) - temperature(p, 0)) / 0.5;
    waiting = (temperature(p, 0.5) - temperature(p, 0)) / 0.5;
    readings{end + 1} = sprintf('{ "speed": %s, "degrees": %s, "here": %s, "total": %s }', ...
      num(v), num(degrees), num(waiting), num(rate));
  end
end

headings = {};
for v = [0.1, 0.2, 0.25, 0.4, 0.5, 1]
  rate = @(d) 0.1 + 0.5 * v * cosd(d);
  found = [];
  grid = 0:0.5:360;
  values = arrayfun(rate, grid);
  for k = 1:numel(grid) - 1
    if abs(values(k)) < 1e-12
      found(end + 1) = grid(k);
    elseif abs(values(k + 1)) >= 1e-12 && sign(values(k)) ~= sign(values(k + 1))
      found(end + 1) = fzero(rate, grid([k, k + 1]), optimset('TolX', 1e-14));
    end
  end
  headings{end + 1} = sprintf('{ "speed": %s, "degrees": [%s] }', num(v), num(found));
end

% A room with a tilted slope and a velocity with two components.
tilted = @(p, t) 20 + 0.5 * p(1) - 0.2 * p(2) + 0.1 * t;
velocity = [0.4; 0.3];
second = (tilted([1; 2] + velocity, 1) - tilted([1; 2], 0)) / 1;

% The wind: 2 m/s, one turn in 60 s.
wind = @(t) 2 * [cos(2 * pi * t / 60); sin(2 * pi * t / 60)];
puffs = {};
for q = [0, 0, 0, 0, 0, 5, 15, 25, 30, 7.5, 22.5; 5, 15, 30, 45, 60, 20, 30, 30, 60, 15, 45]
  way = lsode(@(p, t) wind(t), [0; 0], [q(1), (q(1) + q(2)) / 2, q(2)]);
  p = way(end, :)';
  w = wind(q(2));
  square = null(w');                   % direction square to the wind
  foot = square * (square' * p);       % where the line against the wind is nearest to 0
  puffs{end + 1} = sprintf('{ "released": %s, "now": %s, "place": [%s], "nearest": [%s], "miss": %s }', ...
    num(q(1)), num(q(2)), num(p), num(foot), num(norm(foot)));
end

% The camera: brightness 128 + 40 (distance from the edge), motion (2, 1) per frame.
motion = [2; 1];
pixels = {};
for degrees = [0, 15, 30, 45, 60, 75, 90, 120]
  across = [cosd(degrees); sind(degrees)];
  picture = @(p, t) 128 + 40 * across' * (p - motion * t);
  d = 0.25;
  change = [picture([d; 0], 0) - picture([-d; 0], 0), ...
            picture([0; d], 0) - picture([0; -d], 0), ...
            picture([0; 0], d) - picture([0; 0], -d)] / (2 * d);
  seen = pinv(change(1:2)) * -change(3);
  other = 40 * [-sind(degrees), cosd(degrees)];
  corner = [change(1:2); other] \ [-change(3); other * motion];
  pixels{end + 1} = sprintf('{ "degrees": %s, "change": [%s], "seen": [%s], "corner": [%s] }', ...
    num(degrees), num(change), num(seen), num(corner));
end

% Brightness of a dark object behind the window, in the axes of its edge.
greys = {};
for q = [0, 0, 0, 0, 0, 30, 45, 45, 90; ...
         0, 1, -3, -8, 2, 1, -2, 3, 0; ...
         0, 4, 2, 1, -5, -2, -1, 0, 1; ...
         0, 0, 0, 0, 1, 0.5, 0.25, 0, 0.25]
  a = q(1);
  R = [cosd(a), -sind(a); sind(a), cosd(a)];
  local = R' * (q(2:3) - motion * q(4));
  shade = @(s) interp1([-1e6, -2.5, 2.5, 1e6], [28, 28, 228, 228], s);
  stripe = shade(max(local(1), -6 - local(1)));
  corner = max(shade(local(1)), shade(local(2)));
  greys{end + 1} = sprintf('{ "degrees": %s, "place": [%s], "t": %s, "edge": %s, "stripe": %s, "corner": %s }', ...
    num(a), num(q(2:3)), num(q(4)), num(shade(local(1))), num(stripe), num(corner));
end

% A turning body: rate, axis, place. The last column is Example 3.23.
bodies = {};
for q = [0.5, 0.5, 0.5, 0.5, 2, 2; 0, 4, 8, 4, 2, 2; 0, 0, 0, 0, -1, -1; 0, 0, 0, 4, 0, 4; 0, 0, 0, 4, 0, 0.4]
  S = ScrewToAxis([q(2); q(3); 0], [0; 0; 1], 0);
  V = S * q(1);
  velocity = VecTose3(V) * [q(4); q(5); 0; 1];
  moved = (MatrixExp6(VecTose3(V) * 1e-5) - MatrixExp6(-VecTose3(V) * 1e-5)) / 2e-5 * [q(4); q(5); 0; 1];
  assert(norm(moved - velocity) < 1e-8);
  bodies{end + 1} = sprintf('{ "rate": %s, "axis": [%s], "place": [%s], "velocity": [%s], "twist": [%s] }', ...
    num(q(1)), num(q(2:3)), num(q(4:5)), num(velocity(1:2)), num(V));
end

% A ball of radius 0.1 m in air that flows through the channel. MuJoCo pushes it with the
% drag of its inertia box and with a tiny viscous part (MuJoCo documentation, Fluid forces).
balls = {};
rho = 1.2; viscosity = 2e-5; radius = 0.1;
for q = [5, 5, 10, 10, 20, 20; 0, 0.5, 0, 0.5, 0, 0.5]
  mass = q(1) / 1000;
  inertia = 0.4 * mass * radius ^ 2;
  r = sqrt(1.5 * inertia / mass);
  air = @(x) 1 / (2 - min(x, 4) / 4);
  push = @(v) (2 * rho * r ^ 2 * abs(v) * v + 6 * viscosity * pi * r * v) / mass;
  ball = @(t) lsode(@(s, t) [s(2); push(air(s(1)) - s(2))], [0; q(2)], [0, t])(end, :);
  passes = [fzero(@(t) ball(t)(1) - 2, [1, 20]), fzero(@(t) ball(t)(1) - 4, [1, 20])];
  states = [ball(2), ball(4), ball(6)];
  at_post = ball(passes(1));
  balls{end + 1} = sprintf('{ "grams": %s, "start": %s, "passes": [%s], "states": [%s], "atPost": %s }', ...
    num(q(1)), num(q(2)), num(passes), num(states), num(at_post(2)));
end

fid = fopen(fullfile(here, 'flow.json'), 'wb');
fprintf(fid, '{\n');
fprintf(fid, '  "channels": [%s],\n', list(channels));
fprintf(fid, '  "clock": [%s],\n', list(clock));
fprintf(fid, '  "sideways": [%s],\n', list(sideways));
fprintf(fid, '  "readings": [%s],\n', list(readings));
fprintf(fid, '  "headings": [%s],\n', list(headings));
fprintf(fid, '  "tilted": %s,\n', num(second));
fprintf(fid, '  "puffs": [%s],\n', list(puffs));
fprintf(fid, '  "pixels": [%s],\n', list(pixels));
fprintf(fid, '  "greys": [%s],\n', list(greys));
fprintf(fid, '  "bodies": [%s],\n', list(bodies));
fprintf(fid, '  "balls": [%s]\n', list(balls));
fprintf(fid, '}\n');
assert(fclose(fid) == 0);
