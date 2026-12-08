// Grid search on the 36 x 36 C-space of lesson 5 (lesson 6): A* with several
// heuristics, the wavefront, and the regression graph of the lesson.
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/grid_search.sce
function d = seg_dist(a, b, p)
    // Distance from point p to the segment from a to b.
    ab = b - a;
    t = max(0, min(1, ((p - a) * ab') / (ab * ab')));
    d = norm(a + t * ab - p);
endfunction

function n = node(t1, t2)
    // Node number of the grid point (t1, t2) in degrees: 36 * i1 + i2.
    n = 36 * round(t1 / 10) + round(t2 / 10);
endfunction

function nb = neighbours(n, conn)
    // Neighbours on the torus (indices wrap mod 36) and the step costs.
    steps = [1 0; -1 0; 0 1; 0 -1; 1 1; 1 -1; -1 1; -1 -1];
    steps = steps(1:conn, :);
    i1 = pmodulo(floor(n / 36) + steps(:, 1), 36);
    i2 = pmodulo(pmodulo(n, 36) + steps(:, 2), 36);
    diag = bool2s(steps(:, 1) <> 0 & steps(:, 2) <> 0);
    nb = [36 * i1 + i2, 1 + (sqrt(2) - 1) * diag];
endfunction

function h = estimate(kind, goal, wrap)
    // Distance formula from every node to the goal, in grid steps. With wrap each
    // axis is measured the short way round the torus.
    n = 0:36 * 36 - 1;
    d1 = abs(floor(n / 36) - floor(goal / 36));
    d2 = abs(pmodulo(n, 36) - pmodulo(goal, 36));
    if wrap then
        d1 = min(d1, 36 - d1);
        d2 = min(d2, 36 - d2);
    end
    select kind
    case "zero" then
        h = zeros(n);
    case "manhattan" then
        h = d1 + d2;
    case "euclidean" then
        h = sqrt(d1 .^ 2 + d2 .^ 2);
    case "chebyshev" then
        h = max(d1, d2);
    case "octile" then
        h = max(d1, d2) + (sqrt(2) - 1) * min(d1, d2);
    end
endfunction

function dist = wavefront(free, goal)
    // Breadth-first search from the goal over free nodes (4 neighbours).
    dist = %inf * ones(1, 36 * 36);
    dist(goal + 1) = 0;
    queue = goal;
    head = 1;
    while head <= size(queue, "*")
        n = queue(head);
        head = head + 1;
        nb = neighbours(n, 4);
        for k = 1:4
            m = nb(k, 1);
            if free(m + 1) & isinf(dist(m + 1)) then
                dist(m + 1) = dist(n + 1) + 1;
                queue($ + 1) = m;
            end
        end
    end
endfunction

function [cost, expanded] = astar(free, start, goal, conn, h, w)
    // Algorithm 10.1. OPEN is sorted by past_cost + w * h, then by w * h, then by
    // the node number. A node in CLOSED is never reopened.
    N = 36 * 36;
    past = %inf * ones(1, N);
    closed = %f(ones(1, N));
    open = %f(ones(1, N));
    past(start + 1) = 0;
    open(start + 1) = %t;
    cost = %inf;
    expanded = 0;
    while or(open)
        cand = find(open);
        f = floor((past(cand) + w * h(cand)) * 1e9 + 0.5);
        cand = cand(f == min(f));
        g = floor(w * h(cand) * 1e9 + 0.5);
        cand = cand(g == min(g));
        cur = cand(1) - 1;
        open(cur + 1) = %f;
        closed(cur + 1) = %t;
        expanded = expanded + 1;
        if cur == goal then
            cost = past(goal + 1);
            return;
        end
        nb = neighbours(cur, conn);
        for k = 1:size(nb, 1)
            m = nb(k, 1);
            if ~free(m + 1) | closed(m + 1) then
                continue;
            end
            t = past(cur + 1) + nb(k, 2);
            if t < past(m + 1) - 1e-9 then
                past(m + 1) = t;
                open(m + 1) = %t;
            end
        end
    end
endfunction

function cost = graph_astar(E, h, start, goal, reopen)
    // Algorithm 10.1 on a small undirected graph; E rows are [a b cost].
    N = size(h, "*");
    past = %inf * ones(1, N);
    closed = %f(ones(1, N));
    open = %f(ones(1, N));
    past(start) = 0;
    open(start) = %t;
    cost = %inf;
    while or(open)
        cand = find(open);
        [v, k] = min(past(cand) + h(cand) + 1e-6 * h(cand));
        cur = cand(k);
        open(cur) = %f;
        closed(cur) = %t;
        if cur == goal then
            cost = past(goal);
            return;
        end
        for e = find(E(:, 1) == cur | E(:, 2) == cur)
            nb = E(e, 1) + E(e, 2) - cur;
            if closed(nb) & ~reopen then
                continue;
            end
            if past(cur) + E(e, 3) < past(nb) then
                past(nb) = past(cur) + E(e, 3);
                closed(nb) = %f;
                open(nb) = %t;
            end
        end
    end
endfunction

// The scene of lesson 5: free(n + 1) is true when node n is collision-free.
disks = [-1.25, -1.55, 0.3; -0.90, 0.10, 0.2; -0.10, -0.95, 0.2];   // A, B, C
free = %f(ones(1, 36 * 36));
for n = 0:36 * 36 - 1
    t1 = floor(n / 36) * %pi / 18;
    t2 = pmodulo(n, 36) * %pi / 18;
    elbow = [cos(t1), sin(t1)];
    tip = elbow + [cos(t1 + t2), sin(t1 + t2)];
    clear_all = %t;
    for k = 1:3
        c = disks(k, 1:2);
        if min(seg_dist([0, 0], elbow, c), seg_dist(elbow, tip, c)) <= disks(k, 3) + 0.05 then
            clear_all = %f;
        end
    end
    free(n + 1) = clear_all;
end

// 1. Near: (140, 80) -> (140, 160), with a wing of B in between.
s = node(140, 80);
g = node(140, 160);
mprintf("near, 4 neighbours (cost in grid steps of 10 deg)\n");
for kind = ["zero", "manhattan", "euclidean", "chebyshev", "octile"]
    [c, e] = astar(free, s, g, 4, estimate(kind, g, %t), 1);
    mprintf("  %-10s cost %g, expanded %d\n", kind, c, e);
end
[c, e] = astar(free, s, g, 4, wavefront(free, g), 1);
mprintf("  %-10s cost %g, expanded %d\n", "exact", c, e);
[c, e] = astar(free, s, g, 4, estimate("manhattan", g, %t), 5);
mprintf("  manhattan, eta = 5: cost %g, expanded %d\n", c, e);
[c, e] = astar(free, s, g, 8, estimate("octile", g, %t), 1);
mprintf("near, 8 neighbours, octile: cost %.4f = 6 + 6 sqrt(2), expanded %d\n", c, e);

// 2. Seam: (50, 300) -> (50, 60). The shortest path crosses theta2 = 0.
s = node(50, 300);
g = node(50, 60);
[c, e] = astar(free, s, g, 4, estimate("manhattan", g, %t), 1);
mprintf("seam, manhattan measured on the torus: cost %g, expanded %d\n", c, e);
[c, e] = astar(free, s, g, 4, estimate("manhattan", g, %f), 1);
mprintf("seam, manhattan measured on the square: cost %g, expanded %d\n", c, e);

// 3. Blocked: (220, 180) -> (220, 280) lie in different components.
[c, e] = astar(free, node(220, 180), node(220, 280), 4, estimate("manhattan", node(220, 280), %t), 1);
mprintf("blocked: cost %g, expanded %d\n", c, e);

// 4. Wavefront from the near goal.
dist = wavefront(free, node(140, 160));
mprintf("wavefront from (140, 160): at (140, 80) %d, largest %d, unreachable free %d\n", ..
        dist(node(140, 80) + 1), max(dist(~isinf(dist))), sum(bool2s(free & isinf(dist))));

// 5. Regression graph S, A, B, G: h never overestimates but h(B) > cost(B,A) + h(A).
E = [1 2 6; 1 3 3; 2 3 2; 2 4 2];      // S = 1, A = 2, B = 3, G = 4
h = [0 0 4 0];
mprintf("regression graph: without reopening %g, with reopening %g\n", ..
        graph_astar(E, h, 1, 4, %f), graph_astar(E, h, 1, 4, %t));
