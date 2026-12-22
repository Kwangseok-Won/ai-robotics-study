% Reference values for vanishing-point.ts, the figure of the robot vision lesson on
% parallel edges. The TypeScript multiplies K R_cs by the direction of the edges. Here the
% camera pose comes from the Modern Robotics library, each edge along x_s becomes an image
% line through its two projected corners, and the vanishing point is the point where the
% four lines meet (the null vector of the stacked lines, from svd).
% Run with GNU Octave from the repository root:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_vanishing_point_fixtures.m
% Writes packages/kinematics/fixtures/vanishing-point.json. Numbers are written with
% %.17g, because jsonencode rounds some values in Octave 8.4.0.
1;

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

K = [500 0 320; 0 500 240; 0 0 1];
R0 = [0 0 1; -1 0 0; 0 -1 0];      % looks along x_s: image x is -y_s, image y is -z_s
edges = [0.25 0; -0.25 0; 0.25 0.5; -0.25 0.5];   % y_s and z_s of the four edges
far = [2 5 10 50];

cases = {};
largest = 0;
for pan = [-20 -10 0 10 20]
  for move = [-0.4 0 0.4]
    R = MatrixExp3(VecToso3([0; 0; pan * pi / 180])) * R0;
    Tcs = TransInv(RpToTrans(R, [0; move; 0.8]));
    P = K * Tcs(1:3, :);
    lines = zeros(4, 3);
    for i = 1:4
      a = P * [2; edges(i, :)'; 1];
      b = P * [2.5; edges(i, :)'; 1];
      l = cross(a / a(3), b / b(3));
      % Scaled by the image size, so that svd weighs all three entries alike.
      l = l .* [500; 500; 1];
      lines(i, :) = (l / norm(l))';
    end
    [~, S, V] = svd(lines);
    largest = max(largest, S(3, 3));
    meet = V(:, 3) .* [500; 500; 1];
    meet = meet / meet(3);
    pixels = zeros(2, numel(far));
    for j = 1:numel(far)
      h = P * [far(j); edges(3, :)'; 1];
      pixels(:, j) = h(1:2) / h(3);
    end
    cases{end + 1} = sprintf( ...
      ['{"pan": %.17g, "move": %.17g, "meet": [%.17g, %.17g], ' ...
       '"upperLeft": [[%.17g, %.17g], [%.17g, %.17g], [%.17g, %.17g], [%.17g, %.17g]]}'], ...
      pan, move, meet(1), meet(2), pixels(:));
  end
end
% The four lines have to share one point: the smallest singular value is a residual.
assert(largest < 1e-12);

fid = fopen(fullfile(here, 'vanishing-point.json'), 'w');
fprintf(fid, '{\n  "source": "Modern Robotics library, projected edges and svd",\n');
fprintf(fid, '  "octaveVersion": "%s",\n', version());
fprintf(fid, '  "far": [%s],\n', strjoin(arrayfun(@(x) sprintf('%.17g', x), far, 'UniformOutput', false), ', '));
fprintf(fid, '  "cases": [\n    %s\n  ]\n}\n', strjoin(cases, ",\n    "));
fclose(fid);
printf('wrote %d cameras with Octave %s, largest residual %.1e\n', numel(cases), version(), largest);
