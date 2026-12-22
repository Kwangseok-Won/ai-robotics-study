% Reference values for the depth of a point seen by two equal cameras side by side
% (robot vision lesson; Foundations of Computer Vision, Section 40.3.1, Eq. 40.1).
% The TypeScript in src/stereo-triangles.ts divides f b by the disparity. Here the
% whole camera matrices P = K [R | p] of the two poses project the point, and the
% point comes back from the two pixels by linear triangulation: the null vector of
% the four equations u (P3 X) = P1 X and v (P3 X) = P2 X, found with svd. Neither step
% uses Eq. (40.1). Rigid-body steps use RpToTrans and TransInv of the Modern Robotics
% MATLAB library. Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_stereo_triangles_fixtures.m
% Writes packages/kinematics/fixtures/stereo-triangles.json. Numbers are written with
% %.17g, because jsonencode of Octave 8.4 rounds some values.
1;

function s = row_json(v)
  s = ['[' strjoin(arrayfun(@(x) sprintf('%.17g', x), v(:)', ...
                            'UniformOutput', false), ', ') ']'];
end

function [u, v] = pixel_of(P, X)
  h = P * [X(:); 1];
  u = h(1) / h(3);
  v = h(2) / h(3);
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

K = [500 0 320; 0 500 240; 0 0 1];
P1 = K * eye(3, 4);
xc = -0.25;                          % the lesson's corner, seen from camera 1
yc = 0.3;

lines = {};
for b = [0.2 0.35 0.5 0.7]
  T12 = RpToTrans(eye(3), [b; 0; 0]);  % camera 2 seen from camera 1
  P2 = K * TransInv(T12)(1:3, :);
  for z = [1.5 2 2.5 3.3 3.7 4]
    [u1, v1] = pixel_of(P1, [xc; yc; z]);
    [u2, v2] = pixel_of(P2, [xc; yc; z]);
    A = [u1 * P1(3, :) - P1(1, :); v1 * P1(3, :) - P1(2, :); ...
         u2 * P2(3, :) - P2(1, :); v2 * P2(3, :) - P2(2, :)];
    [~, ~, V] = svd(A);
    X = V(1:3, 4) / V(4, 4);
    assert(norm(X - [xc; yc; z]) < 1e-9);
    assert(abs(v1 - v2) < 1e-12);      % the point lies in the same image row
    lines{end + 1} = sprintf( ...
      '    {"baseline": %.17g, "depth": %.17g, "u": %s, "triangulated": %s}', ...
      b, z, row_json([u1 u2]), row_json(X));
  end
end

fid = fopen(fullfile(here, 'stereo-triangles.json'), 'w');
fprintf(fid, "{\n  \"cases\": [\n%s\n  ]\n}\n", strjoin(lines, ",\n"));
fclose(fid);
printf('%d cases\n', numel(lines));
