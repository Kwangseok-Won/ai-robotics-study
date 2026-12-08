% Configuration space of a 2R arm among three disks A, B, C (lesson 5).
% Run from the repository root with GNU Octave:
%   octave-cli --no-gui --quiet content/lessons/code/cspace_topology.m
1;

function d = seg_dist(a, b, p)
  % Distance from point p to the segment from a to b.
  ab = b - a;
  t = max(0, min(1, dot(p - a, ab) / dot(ab, ab)));
  d = norm(a + t * ab - p);
end

function [labels, sizes] = components(free, wrap)
  % Flood fill with 4 neighbours. labels(i1, i2) is the component number, 0 on
  % obstacles. With wrap, index 36 (350 deg) and index 1 (0 deg) are neighbours.
  K = rows(free);
  labels = zeros(K);
  sizes = [];
  steps = [1 0; -1 0; 0 1; 0 -1];
  for s1 = 1:K
    for s2 = 1:K
      if ~free(s1, s2) || labels(s1, s2) > 0
        continue;
      end
      n = numel(sizes) + 1;
      labels(s1, s2) = n;
      stack = [s1 s2];
      count = 0;
      while ~isempty(stack)
        p = stack(end, :);
        stack(end, :) = [];
        count = count + 1;
        for k = 1:4
          q = p + steps(k, :);
          if wrap
            q = mod(q - 1, K) + 1;
          elseif any(q < 1) || any(q > K)
            continue;
          end
          if free(q(1), q(2)) && labels(q(1), q(2)) == 0
            labels(q(1), q(2)) = n;
            stack(end + 1, :) = q;
          end
        end
      end
      sizes(end + 1) = count;
    end
  end
end

L1 = 1; L2 = 1; r_link = 0.05;     % link lengths and half of the link thickness
disks = [-1.25 -1.55 0.3;           % A: centre x, centre y, radius
         -0.90  0.10 0.2;           % B
         -0.10 -0.95 0.2];          % C
K = 36;                             % grid points per joint, 10 degrees apart
deg = (0:K - 1) * 10;
hit = false(K, K, 3);
for i1 = 1:K
  for i2 = 1:K
    t1 = deg(i1) * pi / 180;
    t2 = deg(i2) * pi / 180;
    elbow = L1 * [cos(t1) sin(t1)];
    tip = elbow + L2 * [cos(t1 + t2) sin(t1 + t2)];
    for n = 1:3
      c = disks(n, 1:2);
      d = min(seg_dist([0 0], elbow, c), seg_dist(elbow, tip, c));
      hit(i1, i2, n) = d <= disks(n, 3) + r_link;
    end
  end
end
free = ~any(hit, 3);
hits_A_B_C = squeeze(sum(sum(hit, 1), 2))'
free_points = sum(free(:))
band_B = deg(all(hit(:, :, 2), 2))  % theta1 where B is hit for every theta2
band_C = deg(all(hit(:, :, 3), 2))
[lab, sizes_torus] = components(free, true);
[~, sizes_square] = components(free, false);
sizes_torus
sizes_square

% Map: rows theta2 = 350 (top) to 0 deg, columns theta1 = 0 to 350 deg.
% Digits are the components on the torus; * marks two obstacles at once.
names = 'ABC';
for i2 = K:-1:1
  row = blanks(K);
  for i1 = 1:K
    h = find(squeeze(hit(i1, i2, :)));
    if isempty(h)
      row(i1) = sprintf('%d', lab(i1, i2));
    elseif numel(h) > 1
      row(i1) = '*';
    else
      row(i1) = names(h);
    end
  end
  printf('%3d %s\n', deg(i2), row);
end
