% Grasp quality of a square held by two or three contacts (lesson 7): the wrenches of
% the cone edges, the radius of the largest ball about the origin in their convex hull
% (the grasp wrench hull of the CS237B notes) and the volume of that hull.
% Run from the repository root with GNU Octave:
%   octave-cli --no-gui --quiet content/lessons/code/grasp_wrench_hull.m
half = 1;                       % half the side of the square; its centre is the origin
P = [-0.5 0.5 -0.5; 1 -1 -1];   % contact 1 on the top edge, 2 and 3 on the bottom edge
normals = [0 0 0; -1 1 1];      % unit normals, into the square

function W = edge_wrenches(P, normals, mu, half)
  % One column (m_z / half, f_x, f_y) per cone edge n + mu t and n - mu t.
  W = zeros(3, 0);
  for i = 1:columns(P)
    n = normals(:, i);
    t = [-n(2); n(1)];          % the normal turned 90 degrees left
    for f = [n + mu * t, n - mu * t]
      m = P(1, i) * f(2) - P(2, i) * f(1);
      W(:, end + 1) = [m / half; f];
    end
  end
end

function quality = ball_radius(W)
  % Three wrenches span a plane. When all the others lie on one side of it, the plane
  % holds a face of the hull, and the ball cannot reach past it. The result is 0 when
  % the origin is on a face or outside.
  quality = Inf;
  N = columns(W);
  for i = 1:N-2
    for j = i+1:N-1
      for k = j+1:N
        n = cross(W(:, j) - W(:, i), W(:, k) - W(:, i));
        if norm(n) < 1e-9
          continue;             % three wrenches on one line
        end
        n = n / norm(n);
        height = n' * W - n' * W(:, i);
        if all(height < 1e-9)   % n points out of the hull
          quality = min(quality, n' * W(:, i));
        end
        if all(height > -1e-9)  % n points into the hull
          quality = min(quality, -n' * W(:, i));
        end
      end
    end
  end
  if quality < 1e-9
    quality = 0;
  end
end

mu = 0.3;
printf('edge wrenches (m_z, f_x, f_y), mu %.2f\n', mu);
W = edge_wrenches(P, normals, mu, half);
for c = 1:columns(W)
  printf('  w%d%d = (%5.2f, %5.2f, %5.2f)\n', ceil(c / 2), mod(c + 1, 2) + 1, W(:, c));
end

names = {'1, 2', '1, 2, 3', '1, 3'};
choices = {[1 2], [1 2 3], [1 3]};
for mu = [0.3 0.5 0.55]
  printf('mu %.2f\n', mu);
  for c = 1:3
    W = edge_wrenches(P(:, choices{c}), normals(:, choices{c}), mu, half);
    quality = ball_radius(W);
    [~, volume] = convhulln(W');
    if quality > 0
      printf('  contacts %-7s volume %.4f, epsilon %.4f, 1 / epsilon %.2f\n', ...
             names{c}, volume, quality, 1 / quality);
    else
      printf('  contacts %-7s volume %.4f, no force closure\n', names{c}, volume);
    end
  end
end
