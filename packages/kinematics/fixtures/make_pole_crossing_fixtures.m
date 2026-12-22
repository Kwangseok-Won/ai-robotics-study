% make_pole_crossing_fixtures.m
%
% Reference values for packages/kinematics/src/pole-crossing.ts: a point that passes the
% north pole of a unit sphere at the angle eps on a great circle, at constant speed.
%
% The method differs from the TypeScript. The motion is a rotation about the normal of
% the great circle, computed with expm. Latitude and longitude come from cart2sph. The
% rate is the eastward part of the velocity divided by the radius of the parallel, and
% the change of the longitude is the integral of that rate.
%
% Run from the repository root:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_pole_crossing_fixtures.m

1;

function t = pick(condition, yes, no)
  if condition
    t = yes;
  else
    t = no;
  end
end

function S = skew(w)
  S = [0, -w(3), w(2); w(3), 0, -w(1); -w(2), w(1), 0];
end

function p = point_at(eps_rad, s)
  c = [sin(eps_rad); 0; cos(eps_rad)];
  n = cross(c, [0; 1; 0]);
  p = expm(skew(n) * s) * c;
end

function r = rate_at(eps_rad, s)
  c = [sin(eps_rad); 0; cos(eps_rad)];
  n = cross(c, [0; 1; 0]);
  p = point_at(eps_rad, s);
  velocity = cross(n, p);
  radius = norm(p(1:2));                    % radius of the parallel through p
  east = [-p(2); p(1); 0] / radius;
  r = (velocity' * east) / radius;
end

function t = turn_between(eps_rad, s)
  % The rate has a peak of width eps at 0. Intervals that double in length away from the
  % peak keep it smooth on each of them; the two halves of the path are integrated apart.
  f = @(x) arrayfun(@(v) rate_at(eps_rad, v), x);
  edges = [0, eps_rad * 2 .^ (-2:12)];
  edges = [edges(edges < s), s];
  t = 0;
  for k = 1:numel(edges) - 1
    t = t + quadgk(f, edges(k), edges(k + 1), 'AbsTol', 1e-10, 'RelTol', 1e-10);
    t = t + quadgk(f, -edges(k + 1), -edges(k), 'AbsTol', 1e-10, 'RelTol', 1e-10);
  end
end

deg = pi / 180;
eps_deg = [30, 10, 3, 1, 0.1];
s_deg = [-90, -60, -30, -10, -1, 0, 1, 5, 10, 45, 90];

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'pole-crossing.json'), 'w');
fprintf(fid, '{\n  "samples": [\n');
for i = 1:numel(eps_deg)
  for j = 1:numel(s_deg)
    e = eps_deg(i) * deg;
    s = s_deg(j) * deg;
    p = point_at(e, s);
    [lon, lat] = cart2sph(p(1), p(2), p(3));
    last = i == numel(eps_deg) && j == numel(s_deg);
    fprintf(fid, ['    { "eps_deg": %.17g, "s_deg": %.17g, "p": [%.17g, %.17g, %.17g], ' ...
                  '"lat": %.17g, "lon": %.17g, "rate": %.17g }%s\n'], ...
            eps_deg(i), s_deg(j), p(1), p(2), p(3), lat, lon, rate_at(e, s), ...
            pick(last, '', ','));
  end
end
fprintf(fid, '  ],\n  "turns": [\n');
half = [1, 10, 90];
for i = 1:numel(eps_deg)
  for j = 1:numel(half)
    last = i == numel(eps_deg) && j == numel(half);
    turn = turn_between(eps_deg(i) * deg, half(j) * deg);
    fprintf(fid, '    { "eps_deg": %.17g, "half_deg": %.17g, "turn": %.17g }%s\n', ...
            eps_deg(i), half(j), turn, pick(last, '', ','));
    if half(j) == 10
      printf('eps %5.1f deg: %.4f deg of longitude in 20 deg of travel, peak rate %.4f\n', ...
             eps_deg(i), turn / deg, rate_at(eps_deg(i) * deg, 0));
    end
  end
end
fprintf(fid, '  ]\n}\n');
fclose(fid);
