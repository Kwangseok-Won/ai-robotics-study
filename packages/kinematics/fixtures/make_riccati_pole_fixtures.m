% Independent Bessel-function reference for the power series in riccati.ts.
% u'' = -x^2 u, u(0) = 1, u'(0) = -a. Use the analytic limits at x = 0.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rounded = @(v) round(v * 1e9) / 1e9;
rows = {};
for a = -1:1
  u = @(x) sqrt(x/2) .* (gamma(3/4)*besselj(-1/4,x.^2/2) ...
      - a*gamma(1/4)/2*besselj(1/4,x.^2/2));
  num = @(x) x .* sqrt(x/2) .* (gamma(3/4)*besselj(3/4,x.^2/2) ...
      + a*gamma(1/4)/2*besselj(-3/4,x.^2/2));
  gridX = (0:170)/40;
  values = [1, u(gridX(2:end))];
  idx = find(values(1:end-1).*values(2:end) < 0);
  assert(numel(idx) == 3 && idx(1) > 1);
  rootsX = arrayfun(@(i) fzero(u, gridX(i:i+1)), idx);
  row = struct('a', a, 'curve', rounded(values), 'zeros', rounded(rootsX));
  row.readings = {};
  for gap = [0.1, 0.01, 0.001, 0]
    x = rootsX(1) - gap;
    % Check the derivative and acceleration against a Modern Robotics step.
    h = 1e-6;
    [u1, du1] = EulerStep(u(x), -num(x), -x^2*u(x), h);
    assert(norm([u1-u(x+h), du1+num(x+h)], Inf) < 1e-10);
    y = NaN; % jsonencode writes null at the pole.
    if gap > 0
      % A small denominator amplifies platform differences in the last bits.
      y = round(num(x)/u(x) * 1e7) / 1e7;
    end
    row.readings{end+1} = struct('gap', gap, 'x', rounded(x), ...
        'u', rounded(u(x)), 'numerator', rounded(num(x)), 'y', y);
  end
  rows{end+1} = jsonencode(row);
end
fid = fopen(fullfile(here, 'riccati_poles.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
