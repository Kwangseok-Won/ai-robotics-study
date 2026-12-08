// Configuration space of a 2R arm among three disks A, B, C (lesson 5).
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/cspace_topology.sce
function d = seg_dist(a, b, p)
    // Distance from point p to the segment from a to b.
    ab = b - a;
    t = max(0, min(1, ((p - a) * ab') / (ab * ab')));
    d = norm(a + t * ab - p);
endfunction

function [labels, sizes] = components(free, wrap)
    // Flood fill with 4 neighbours. labels(i1, i2) is the component number, 0 on
    // obstacles. With wrap, index 36 (350 deg) and index 1 (0 deg) are neighbours.
    K = size(free, 1);
    labels = zeros(K, K);
    sizes = [];
    steps = [1 0; -1 0; 0 1; 0 -1];
    for s1 = 1:K
        for s2 = 1:K
            if ~free(s1, s2) | labels(s1, s2) > 0 then
                continue;
            end
            n = size(sizes, "*") + 1;
            labels(s1, s2) = n;
            stack = [s1 s2];
            count = 0;
            while size(stack, 1) > 0
                p = stack($, :);
                stack($, :) = [];
                count = count + 1;
                for k = 1:4
                    q = p + steps(k, :);
                    if wrap then
                        q = pmodulo(q - 1, K) + 1;
                    elseif or(q < 1) | or(q > K) then
                        continue;
                    end
                    if free(q(1), q(2)) & labels(q(1), q(2)) == 0 then
                        labels(q(1), q(2)) = n;
                        stack($ + 1, :) = q;
                    end
                end
            end
            sizes($ + 1) = count;
        end
    end
endfunction

L1 = 1; L2 = 1; r_link = 0.05;     // link lengths and half of the link thickness
disks = [-1.25, -1.55, 0.3;         // A: centre x, centre y, radius
         -0.90,  0.10, 0.2;         // B
         -0.10, -0.95, 0.2];        // C
K = 36;                             // grid points per joint, 10 degrees apart
deg = (0:K - 1) * 10;
hit = zeros(K, K, 3);
for i1 = 1:K
    for i2 = 1:K
        t1 = deg(i1) * %pi / 180;
        t2 = deg(i2) * %pi / 180;
        elbow = L1 * [cos(t1), sin(t1)];
        tip = elbow + L2 * [cos(t1 + t2), sin(t1 + t2)];
        for n = 1:3
            c = disks(n, 1:2);
            d = min(seg_dist([0, 0], elbow, c), seg_dist(elbow, tip, c));
            hit(i1, i2, n) = bool2s(d <= disks(n, 3) + r_link);
        end
    end
end
free = sum(hit, 3) == 0;
mprintf("hits_A_B_C = %d %d %d\n", sum(hit(:, :, 1)), sum(hit(:, :, 2)), sum(hit(:, :, 3)));
mprintf("free_points = %d\n", sum(bool2s(free)));
mprintf("band_B = %s\n", strcat(string(deg(and(hit(:, :, 2) == 1, "c"))), " "));
mprintf("band_C = %s\n", strcat(string(deg(and(hit(:, :, 3) == 1, "c"))), " "));
[lab, sizes_torus] = components(free, %t);
[lab_sq, sizes_square] = components(free, %f);
mprintf("sizes_torus = %s\n", strcat(string(sizes_torus'), " "));
mprintf("sizes_square = %s\n", strcat(string(sizes_square'), " "));

// Map: rows theta2 = 350 (top) to 0 deg, columns theta1 = 0 to 350 deg.
// Digits are the components on the torus; * marks two obstacles at once.
names = ["A", "B", "C"];
for i2 = K:-1:1
    row = "";
    for i1 = 1:K
        h = find([hit(i1, i2, 1), hit(i1, i2, 2), hit(i1, i2, 3)] == 1);
        if isempty(h) then
            row = row + string(lab(i1, i2));
        elseif size(h, "*") > 1 then
            row = row + "*";
        else
            row = row + names(h);
        end
    end
    mprintf("%3d %s\n", deg(i2), row);
end
