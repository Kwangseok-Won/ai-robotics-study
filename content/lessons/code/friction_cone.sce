// Friction cones (lesson 7): Coulomb friction, the friction angle, polyhedral
// approximations, wrench cones and force closure of a two-finger grasp.
// Scilab has no Modern Robotics library: skew replaces VecToso3.
// Run from the repository root with Scilab:
//   WScilex-cli -nb -quit -f content/lessons/code/friction_cone.sce
function x = tidy(x)
    // Show rounding errors such as 1e-17 and the value -0 as 0.
    x(abs(x) < 1e-12) = 0;
endfunction

function s = yes_no(b)
    if b then
        s = "yes";
    else
        s = "no";
    end
endfunction

function W = skew(w)
    W = [0, -w(3), w(2); w(3), 0, -w(1); -w(2), w(1), 0];   // Eq. (3.30)
endfunction

function w = planar_wrench(p, f)
    // (m_z, f_x, f_y): the planar part of the wrench F = ([p] f, f).
    m = skew([p(:); 0]) * [f(:); 0];
    w = tidy([m(3); f(1); f(2)]);
endfunction

function F = edge_wrenches(P, ang, mu, about)
    // Wrenches of the cone edges n + mu t and n - mu t of each contact, with the
    // moment taken about the point 'about'. Contact i is at P(:, i) and pushes
    // along the normal at angle ang(i); t is the normal turned 90 degrees left.
    F = zeros(3, 2 * size(P, 2));
    for i = 1:size(P, 2)
        n = [cos(ang(i)); sin(ang(i))];
        t = [-sin(ang(i)); cos(ang(i))];
        F(:, 2 * i - 1) = planar_wrench(P(:, i) - about, n + mu * t);
        F(:, 2 * i) = planar_wrench(P(:, i) - about, n - mu * t);
    end
endfunction

function print_wrenches(name, F)
    mprintf("  %s\n", name);
    for i = 1:size(F, 2)
        mprintf("    F%d = (%5.2f, %5.2f, %5.2f)\n", i, F(1, i), F(2, i), F(3, i));
    end
endfunction

function [closed, k] = closure4(F)
    // Four planar wrenches positively span R^3 when rank F = 3 and the solution
    // of F k = 0, unique up to scale, has every k_i > 0. Cramer's rule gives that
    // solution as the signed 3 x 3 minors of F.
    if rank(F) < 3 then
        closed = %f;
        k = zeros(4, 1);   // all four signed minors vanish
        return;
    end
    k = [det(F(:, [2 3 4])); -det(F(:, [1 3 4])); det(F(:, [1 2 4])); -det(F(:, [1 2 3]))];
    [m, j] = max(abs(k));
    k = k * sign(k(j));
    closed = min(k) > 1e-9 * max(k);
    if closed then
        k = k / min(k);   // the smallest k_i is 1: the solution of the linear program (12.14)
    else
        k = tidy(k / max(k));
    end
endfunction

function [mu, beta1, beta2] = needed_mu(P, ang)
    // Two contacts: the friction threshold for force closure. The line
    // through both contacts must lie inside both cones. Squeezing needs
    // beta1, beta2 < alpha; pushing apart needs pi - beta1, pi - beta2 < alpha.
    d = P(:, 2) - P(:, 1);
    distance = norm(d);
    if distance == 0 then
        mu = %inf;   // coincident contacts have no line of sight
        beta1 = %nan;
        beta2 = %nan;
        return;
    end
    d = d / distance;
    beta1 = acos(max(-1, min(1, d' * [cos(ang(1)); sin(ang(1))])));
    beta2 = acos(max(-1, min(1, -d' * [cos(ang(2)); sin(ang(2))])));
    angle = min(max(beta1, beta2), max(%pi - beta1, %pi - beta2));
    if angle >= %pi / 2 - 1e-12 then
        mu = %inf;   // no finite friction coefficient suffices
    else
        mu = tan(angle);
    end
endfunction

// 1. The friction angle alpha = atan(mu) is the half-angle of the friction cone.
mprintf("1. friction angle alpha = atan(mu)\n");
for mu = [0.04 0.25 0.5 1 2]
    mprintf("  mu %.2f: alpha %5.2f deg\n", mu, atan(mu) * 180 / %pi);
end
mprintf("  tan(30 deg) = %.4f\n", tan(%pi / 6));

// 2. Coulomb friction: a block of weight W on the floor, pulled sideways by P.
W = 10;
muS = 0.5;
muK = 0.4;
mprintf("2. block of weight %g N pulled sideways, mu_s %g, mu_k %g\n", W, muS, muK);
for P = [3 5 6]
    N = W;                        // the floor pushes up with N = W
    if P <= muS * N then          // f_t <= mu f_n: the block sticks
        f = P;
        state = "sticks";
    else                          // sliding: f_t = mu_k f_n against the motion
        f = muK * N;
        state = "slides";
    end
    mprintf("  P %g N: %s, friction %.2f N, net force %.2f N\n", P, state, f, P - f);
end

// 3. A coin on a book tilted by theta slides once theta > alpha (Section 12.2.3.2).
mu = 0.5;
mprintf("3. coin on a tilted book, mu %g, alpha %.2f deg\n", mu, atan(mu) * 180 / %pi);
for theta = [20 30]
    ft = sin(theta * %pi / 180);   // tangential and normal parts of the weight mg
    fn = cos(theta * %pi / 180);
    if ft <= mu * fn then
        mprintf("  theta %d deg: f_t / f_n = %.3f, sticks\n", theta, ft / fn);
    else
        mprintf("  theta %d deg: f_t / f_n = %.3f, slides, acceleration %.3f g\n", ..
                theta, ft / fn, ft - mu * fn);
    end
end

// 4. Pyramids with n edges inscribed in and circumscribed about the cone of
//    radius 1: the reach in the worst direction and the ratio of areas.
mprintf("4. pyramids with n edges against the circular cone\n");
mprintf("   n  inscribed min  inscribed area  circumscribed max  circumscribed area\n");
for n = [4 8 16]
    mprintf("  %2d          %.3f           %.3f              %.3f               %.3f\n", n, ..
            cos(%pi / n), n * sin(2 * %pi / n) / (2 * %pi), 1 / cos(%pi / n), n * tan(%pi / n) / %pi);
end
mu = 0.5;
n = 4;
gamma = 45 * %pi / 180;
inscribed = mu * cos(%pi / n) / cos(pmodulo(gamma, 2 * %pi / n) - %pi / n);
circumscribed = mu / cos(pmodulo(gamma + %pi / n, 2 * %pi / n) - %pi / n);
mprintf("  mu %g, n %d, direction 45 deg: inscribed %.3f, cone %.3f, circumscribed %.3f\n", ..
        mu, n, inscribed, mu, circumscribed);

// 5. Wrench cones of Figure 12.19 with mu = 0.5. A planar wrench is (m_z, f_x, f_y).
mu = 0.5;
mprintf("5. edge wrenches (m_z, f_x, f_y) of Figure 12.19, mu %g\n", mu);
print_wrenches("disk on the floor, moments about the centre (0, 0)", ..
               edge_wrenches([0; -1], %pi / 2, mu, [0; 0]));
print_wrenches("the same forces, moments about the contact (0, -1)", ..
               edge_wrenches([0; -1], %pi / 2, mu, [0; -1]));
F = edge_wrenches([-1 1; 0 0], [%pi / 2, %pi / 2], mu, [0; 0]);
print_wrenches("two contacts at (-1, 0) and (1, 0), moments about (0, 0)", F);
mprintf("  rank %d, every f_y > 0, whole wrench space: %s\n", rank(F), yes_no(closure4(F)));

// 6. Example 12.7: four frictionless contacts and the test of (12.14).
F = [0 0 -1 2; -1 0 1 0; 0 -1 0 1];
[closed, k] = closure4(F);
mprintf("6. Example 12.7: rank %d, form closure %s, k = (%g, %g, %g, %g)\n", ..
        rank(F), yes_no(closed), k(1), k(2), k(3), k(4));
F = [0 0 0 -2; -1 0 1 0; 0 -1 0 -1];
[closed, k] = closure4(F);
mprintf("  finger moved: rank %d, form closure %s, F k = 0 only for k = (%g, %g, %g, %g)\n", ..
        rank(F), yes_no(closed), k(1), k(2), k(3), k(4));

// 7. Two fingers on the slanted edges of an equilateral triangle with side 1
//    (Figure 12.22). s runs along an edge from 0 at the bottom to 1 at the top.
A = [-0.5; -sqrt(3) / 6];
B = [0.5; -sqrt(3) / 6];
C = [0; sqrt(3) / 3];
ang = [-%pi / 6, 7 * %pi / 6];  // normals into the body on the left and right edges
placements = [0.7 0.3; 0.45 0.55; 0.5 0.5];
names = ["(a)", "(b)", "level"];
mus = list(0.25, 1, [tan(%pi / 6), 0.6]);
mprintf("7. two fingers on a triangle (Figure 12.22)\n");
for i = 1:3
    s = placements(i, :);
    P = [A + s(1) * (C - A), B + s(2) * (C - B)];
    [need, b1, b2] = needed_mu(P, ang);
    mprintf("  %s s = (%.2f, %.2f), beta = (%.1f, %.1f) deg, needs mu > %.3f (%.1f deg)\n", ..
            names(i), s(1), s(2), b1 * 180 / %pi, b2 * 180 / %pi, need, atan(need) * 180 / %pi);
    for mu = mus(i)
        [closed, k] = closure4(edge_wrenches(P, ang, mu, [0; 0]));
        if closed then
            mprintf("    mu %.3f: force closure, k = (%.2f, %.2f, %.2f, %.2f)\n", ..
                    mu, k(1), k(2), k(3), k(4));
        else
            mprintf("    mu %.3f: no force closure\n", mu);
        end
    end
end
