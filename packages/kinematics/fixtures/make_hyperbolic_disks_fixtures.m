% make_hyperbolic_disks_fixtures.m
%
% Reference values for packages/kinematics/src/hyperbolic-disks.ts: two points of the
% hyperbolic plane of curvature -1 and the geodesic through them, drawn in the Klein and
% the Poincare disk.
%
% The method differs from the TypeScript. Points live on the hyperboloid
% t^2 - x^2 - y^2 = 1. The distance is acosh of the Minkowski product, the geodesic is
% the combination of the two points with sinh weights, and the disks are its projections
% x / t (Klein) and x / (1 + t) (Poincare). The circle that carries the Poincare arc is
% fitted through three of its points. The length of the arc is integrated from the metric
% 2 |dz| / (1 - |z|^2), and the length of the chord from the Klein metric.
%
% Run from the repository root:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_hyperbolic_disks_fixtures.m

1;

function X = lift(d, angle)
  X = [cosh(d); sinh(d) * cos(angle); sinh(d) * sin(angle)];
end

function m = minkowski(X, Y)
  m = X(1) * Y(1) - X(2) * Y(2) - X(3) * Y(3);
end

function X = between(A, B, L, f)
  X = (sinh((1 - f) * L) * A + sinh(f * L) * B) / sinh(L);
end

% Tangent of the geodesic at the fraction f, by its derivative with respect to f * L.
function V = velocity(A, B, L, f)
  V = (-cosh((1 - f) * L) * A + cosh(f * L) * B) / sinh(L);
end

% Speed in the Poincare picture, measured with the metric 2 |dz| / (1 - |z|^2).
function s = poincare_speed(A, B, L, f)
  X = between(A, B, L, f);
  V = velocity(A, B, L, f);
  z = X(2:3) / (1 + X(1));
  dz = V(2:3) / (1 + X(1)) - X(2:3) * V(1) / (1 + X(1))^2;
  s = 2 * norm(dz) / (1 - z' * z);
end

% Speed in the Klein picture, ds^2 = |dk|^2 / (1 - |k|^2) + (k . dk)^2 / (1 - |k|^2)^2.
function s = klein_speed(A, B, L, f)
  X = between(A, B, L, f);
  V = velocity(A, B, L, f);
  k = X(2:3) / X(1);
  dk = V(2:3) / X(1) - X(2:3) * V(1) / X(1)^2;
  w = 1 - k' * k;
  s = sqrt((dk' * dk) / w + (k' * dk)^2 / w^2);
end

function L = total_length(speed, A, B, D)
  L = quadgk(@(f) arrayfun(@(g) D * speed(A, B, D, g), f), 0, 1, 'AbsTol', 1e-11, 'RelTol', 1e-11);
end

% Centre and radius of the circle through three points of the plane.
function [c, r] = circle_through(P)
  M = 2 * [(P(:, 2) - P(:, 1))'; (P(:, 3) - P(:, 1))'];
  v = [sum(P(:, 2).^2 - P(:, 1).^2); sum(P(:, 3).^2 - P(:, 1).^2)];
  c = M \ v;
  r = norm(P(:, 1) - c);
end

function write_vector(fid, name, v, tail)
  fprintf(fid, '"%s": [', name);
  fprintf(fid, '%.17g', v(1));
  fprintf(fid, ', %.17g', v(2:end));
  fprintf(fid, ']%s', tail);
end

deg = pi / 180;
next_line = sprintf(',\n      ');
% distance of A, direction of A, distance of B, direction of B
% The first four are settings of the lesson; the figure starts with the first one.
pairs = [1, 150, 1, 40; 3, 150, 1, 40; 5, 150, 1, 40; 1, 220, 1, 40; ...
         2, 160, 2, 40; 1, 200, 1.5, 310; 0.5, 10, 0.6, 15; 3.3, 300, 0.7, 120; ...
         2.4, 95, 3.1, 30; 5, 265, 5, 280];
fractions = [0, 0.1, 0.25, 0.5, 0.8, 1];

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'hyperbolic-disks.json'), 'w');
fprintf(fid, '{\n  "pairs": [\n');
for i = 1:rows(pairs)
  A = lift(pairs(i, 1), pairs(i, 2) * deg);
  B = lift(pairs(i, 3), pairs(i, 4) * deg);
  D = acosh(minkowski(A, B));
  fprintf(fid, '    { ');
  write_vector(fid, 'a', pairs(i, 1:2), ', ');
  write_vector(fid, 'b', pairs(i, 3:4), next_line);
  fprintf(fid, '"distance": %.17g, "poincare_length": %.17g, "klein_length": %.17g,\n      ', ...
          D, total_length(@poincare_speed, A, B, D), total_length(@klein_speed, A, B, D));

  % The ends: null directions B e^D - A and A e^D - B of the plane through A and B.
  E1 = exp(D) * A - B;
  E2 = exp(D) * B - A;
  ends = [E1(2:3) / E1(1), E2(2:3) / E2(1)];
  write_vector(fid, 'ends', ends(:)', next_line);

  % Angle between the chord and the tangent of the edge at the first end.
  chord = ends(:, 2) - ends(:, 1);
  tangent = [-ends(2, 1); ends(1, 1)];
  meeting = atan2(abs(det([chord, tangent])), abs(chord' * tangent)) / deg;
  fprintf(fid, '"chord_meets_at_deg": %.17g,\n      ', meeting);

  klein = zeros(2, numel(fractions));
  poincare = klein;
  for j = 1:numel(fractions)
    X = between(A, B, D, fractions(j));
    klein(:, j) = X(2:3) / X(1);
    poincare(:, j) = X(2:3) / (1 + X(1));
  end
  write_vector(fid, 'fractions', fractions, next_line);
  write_vector(fid, 'klein', klein(:)', next_line);
  write_vector(fid, 'poincare', poincare(:)', next_line);

  % Angle between the arc and the unit circle where they meet: of the two radii there.
  % Pairs in opposite directions lie on a diameter, which is no arc of a circle.
  straight = abs(det([poincare(:, 1) - poincare(:, 4), poincare(:, 6) - poincare(:, 4)])) < 1e-12;
  if straight
    fprintf(fid, '"circle": null }');
  else
    [c, r] = circle_through(poincare(:, [1, 4, 6]));
    e = ends(:, 1);
    meeting = acos(((c - e)' * e) / (norm(c - e) * norm(e))) / deg;
    fprintf(fid, '"circle": { "center": [%.17g, %.17g], "radius": %.17g, "meets_at_deg": %.17g } }', ...
            c(1), c(2), r, meeting);
  end
  if i < rows(pairs)
    fprintf(fid, ',');
  end
  fprintf(fid, '\n');
  printf('A (%.1f, %d deg), B (%.1f, %d deg): distance %.4f, chord length %.4f\n', ...
         pairs(i, 1), pairs(i, 2), pairs(i, 3), pairs(i, 4), D, norm(ends(:, 1) - ends(:, 2)));
end
fprintf(fid, '  ]\n}\n');
fclose(fid);
