// Grasp quality of a square held by two or three contacts (lesson 7): the wrenches of
// the cone edges and the radius of the largest ball about the origin in their convex
// hull (the grasp wrench hull of the CS237B notes).
// Scilab has no convhulln, so this version leaves out the volume of the hull.
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/grasp_wrench_hull.sce
half = 1;                       // half the side of the square; its centre is the origin
P = [-0.5 0.5 -0.5; 1 -1 -1];   // contact 1 on the top edge, 2 and 3 on the bottom edge
normals = [0 0 0; -1 1 1];      // unit normals, into the square

function W = edge_wrenches(P, normals, mu, half)
    // One column (m_z / half, f_x, f_y) per cone edge n + mu t and n - mu t.
    W = zeros(3, 2 * size(P, 2));
    for i = 1:size(P, 2)
        n = normals(:, i);
        t = [-n(2); n(1)];      // the normal turned 90 degrees left
        F = [n + mu * t, n - mu * t];
        for j = 1:2
            m = P(1, i) * F(2, j) - P(2, i) * F(1, j);
            W(:, 2 * i - 2 + j) = [m / half; F(:, j)];
        end
    end
endfunction

function c = cross3(a, b)
    c = [a(2) * b(3) - a(3) * b(2); a(3) * b(1) - a(1) * b(3); a(1) * b(2) - a(2) * b(1)];
endfunction

function quality = ball_radius(W)
    // Three wrenches span a plane. When all the others lie on one side of it, the plane
    // holds a face of the hull, and the ball cannot reach past it. The result is 0 when
    // the origin is on a face or outside.
    quality = %inf;
    N = size(W, 2);
    for i = 1:N-2
        for j = i+1:N-1
            for k = j+1:N
                n = cross3(W(:, j) - W(:, i), W(:, k) - W(:, i));
                if norm(n) < 1e-9 then
                    continue;           // three wrenches on one line
                end
                n = n / norm(n);
                height = n' * W - n' * W(:, i);
                if and(height < 1e-9) then    // n points out of the hull
                    quality = min(quality, n' * W(:, i));
                end
                if and(height > -1e-9) then   // n points into the hull
                    quality = min(quality, -n' * W(:, i));
                end
            end
        end
    end
    if quality < 1e-9 then
        quality = 0;
    end
endfunction

mu = 0.3;
mprintf("edge wrenches (m_z, f_x, f_y), mu %.2f\n", mu);
W = edge_wrenches(P, normals, mu, half);
for c = 1:size(W, 2)
    mprintf("  w%d%d = (%5.2f, %5.2f, %5.2f)\n", ceil(c / 2), pmodulo(c + 1, 2) + 1, ..
            W(1, c), W(2, c), W(3, c));
end

names = ["1, 2", "1, 2, 3", "1, 3"];
choices = list([1 2], [1 2 3], [1 3]);
for mu = [0.3 0.5 0.55]
    mprintf("mu %.2f\n", mu);
    for c = 1:3
        W = edge_wrenches(P(:, choices(c)), normals(:, choices(c)), mu, half);
        quality = ball_radius(W);
        if quality > 0 then
            mprintf("  contacts %-7s epsilon %.4f, 1 / epsilon %.2f\n", ..
                    names(c), quality, 1 / quality);
        else
            mprintf("  contacts %-7s no force closure\n", names(c));
        end
    end
end
