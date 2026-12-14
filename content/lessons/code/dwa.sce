// Dynamic window approach (lesson 7): the decision of page 81 of the deck and of
// b09_dwa_fan.py, computed the way the course book's DWA module does it, and the
// paper's admissibility test (Fox, Burgard and Thrun 1997, Eq. 14) for comparison.
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/dwa.sce
function R = robot()
    // Limits and settings of the book's DWA module.
    R.vmin = 0.0;  R.vmax = 0.5;        // m/s, no reverse
    R.wmax = 1.5;                       // rad/s
    R.av = 1.0;    R.aw = 3.0;          // m/s^2, rad/s^2
    R.dt = 0.1;                         // s, control period
    R.horizon = 1.5;  R.step = 0.1;     // s, rollout length and Euler step
    R.body = 0.2;                       // m, body radius
    R.sensor = 3.0;                     // m, obstacle points farther away are ignored
    R.wgoal = 1.0;  R.wclear = 0.6;  R.wspeed = 0.4;
endfunction

function y = linspace_np(a, b, n)
    // numpy.linspace: a + k * step, with the last value set to b.
    y = a + (0:n - 1) * ((b - a) / (n - 1));
    y($) = b;
endfunction

function P = rollout(R, v, w)
    // Euler steps from the origin facing +x: turn first, then move.
    x = 0; y = 0; th = 0;
    P = zeros(round(R.horizon / R.step), 2);
    for k = 1:size(P, 1)
        th = th + w * R.step;
        x = x + v * cos(th) * R.step;
        y = y + v * sin(th) * R.step;
        P(k, :) = [x y];
    end
endfunction

function D = decide(R, v0, w0, goal, obs)
    D.vs = linspace_np(max(R.vmin, v0 - R.av * R.dt), min(R.vmax, v0 + R.av * R.dt), 7);
    D.ws = linspace_np(max(-R.wmax, w0 - R.aw * R.dt), min(R.wmax, w0 + R.aw * R.dt), 15);
    obs = obs(sqrt(sum(obs .^ 2, 2)) < R.sensor, :);
    [V, W] = meshgrid(D.vs, D.ws);          // rows: w, columns: v
    D.v = matrix(V', 1, -1);                // numpy's ravel order: v changes fastest
    D.w = matrix(W', 1, -1);
    n = size(D.v, 2);
    D.clear = zeros(1, n);  D.score = zeros(1, n);  D.enddist = zeros(1, n);
    for k = 1:n
        P = rollout(R, D.v(k), D.w(k));
        gap = %inf;
        for j = 1:size(obs, 1)
            gap = min(gap, min(sqrt((P(:, 1) - obs(j, 1)) .^ 2 + (P(:, 2) - obs(j, 2)) .^ 2)));
        end
        D.clear(k) = gap - R.body;
        D.enddist(k) = norm(P($, :) - goal);
        D.score(k) = -R.wgoal * D.enddist(k) + R.wclear * min(D.clear(k), 0.5) + R.wspeed * D.v(k);
    end
    D.touch = ~(D.clear > 0);
    D.ok = ~D.touch & D.v <= sqrt(2 * R.av * max(D.clear, 0));
    s = D.score;  s(~D.ok) = -%inf;
    [m, D.best] = max(s);                   // the first maximum, as numpy.argmax
    D.obs = obs;
endfunction

function g = gap_on_arc(R, v, w, s, obs)
    // Gap between the body and the nearest point after s metres on the exact arc.
    if abs(w) < 1e-9 then
        x = s;  y = 0 * s;
    else
        r = v / w;  a = s * w / v;
        x = r * sin(a);  y = r * (1 - cos(a));
    end
    g = %inf * ones(s);
    for j = 1:size(obs, 1)
        g = min(g, sqrt((x - obs(j, 1)) .^ 2 + (y - obs(j, 2)) .^ 2));
    end
    g = g - R.body;
endfunction

function d = arc_dist(R, v, w, obs)
    // dist(v, w) of the paper: arc length to the first touch on the whole circle
    // (or line), found with 2 mm steps and refined by bisection; %inf if none.
    if abs(w) < 1e-9 then
        L = 2 * R.sensor;
    else
        L = 2 * %pi * abs(v / w);
    end
    s = [0:0.002:L, L];
    hit = find(gap_on_arc(R, v, w, s, obs) <= 0, 1);
    if isempty(hit) then
        d = %inf;
        return;
    end
    lo = s(hit - 1);  hi = s(hit);
    for it = 1:50
        mid = (lo + hi) / 2;
        if gap_on_arc(R, v, w, mid, obs) <= 0 then
            hi = mid;
        else
            lo = mid;
        end
    end
    d = hi;
endfunction

function obs = pillar(cy)
    a = (0:39)' * (2 * %pi / 40);
    obs = [1.1 + 0.25 * cos(a), cy + 0.25 * sin(a)];
endfunction

R = robot();
goal = [2.5 0];
D = decide(R, 0.4, 0.0, goal, pillar(0.05));
mprintf("window: v %.3f .. %.3f m/s, w %.3f .. %.3f rad/s\n", D.vs(1), D.vs($), D.ws(1), D.ws($));
mprintf("grid: 7 x 15 = %d candidates, steps %.4f m/s and %.4f rad/s\n", ..
        size(D.v, 2), D.vs(2) - D.vs(1), D.ws(2) - D.ws(1));
mprintf("discarded %d: touch %d, too close %d\n", sum(bool2s(~D.ok)), sum(bool2s(D.touch)), ..
        sum(bool2s(~D.touch & ~D.ok)));
kept = sum(bool2s(matrix(D.ok, 7, 15)), 2)';
mprintf("kept per v column (v = 0.300 ... 0.500): %s\n", strcat(string(kept), " "));
b = D.best;
mprintf("command: v %.3f m/s, w %.3f rad/s, clearance %.3f m, end to goal %.3f m, score %.4f\n", ..
        D.v(b), D.w(b), D.clear(b), D.enddist(b), D.score(b));
s = D.score;  s(~D.ok) = -%inf;  s(b) = -%inf;
[m, b2] = max(s);
mprintf("runner-up: v %.3f m/s, w %.3f rad/s, score %.4f\n", D.v(b2), D.w(b2), D.score(b2));
k = find(abs(D.v - 0.5) < 1e-12 & abs(D.w) < 1e-12);
mprintf("straight (%.3f, %.3f): clearance %.3f m -> touch; along the line it touches after %.3f m\n", ..
        D.v(k), D.w(k), D.clear(k), arc_dist(R, D.v(k), D.w(k), D.obs));
k = find(abs(D.v - D.vs(5)) < 1e-12 & abs(D.w - D.ws(1)) < 1e-12);
mprintf("(%.3f, %.3f): clearance %.3f m, sqrt(2*1.0*%.3f) = %.3f < %.3f -> too close\n", ..
        D.v(k), D.w(k), D.clear(k), D.clear(k), sqrt(2 * R.av * D.clear(k)), D.v(k));
dist = zeros(D.v);
for k = 1:size(D.v, 2)
    dist(k) = arc_dist(R, D.v(k), D.w(k), D.obs);
end
paper_ok = D.v <= sqrt(2 * R.av * dist);
mprintf("paper''s test v <= sqrt(2 a dist(v, w)): discards %d of %d, smallest dist %.3f m, %d arcs never touch\n", ..
        sum(bool2s(~paper_ok)), size(D.v, 2), min(dist), sum(bool2s(isinf(dist))));
E = decide(R, 0.4, 0.0, goal, pillar(-0.05));
mprintf("pillar at y -0.05: discarded %d, command v %.3f, w %.3f\n", sum(bool2s(~E.ok)), E.v(E.best), E.w(E.best));
F = decide(R, 0.2, 0.0, goal, pillar(0.05));
mprintf("current v 0.2: window v %.3f .. %.3f, discarded %d, command v %.3f, w %.3f\n", ..
        F.vs(1), F.vs($), sum(bool2s(~F.ok)), F.v(F.best), F.w(F.best));
