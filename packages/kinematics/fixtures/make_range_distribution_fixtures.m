% Reference values for the figure of the Kalman filter lesson that passes a normal
% distribution of the position through the range h(x) = sqrt((x - 5)^2 + 1) and through
% the tangent of h at the mean.
% The moments of h(x) come from quadgk over the position. The script then computes them
% again from the density of the range, a change of variables with two branches and a
% singularity at 1 m, and stops when the two disagree. The slope of the tangent comes
% from a complex step and the probabilities from erfc. The TypeScript in
% src/range-distribution.ts uses the trapezoidal rule and a series instead.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_range_distribution_fixtures.m
% Writes packages/kinematics/fixtures/range-distribution.json. Numbers are written with
% %.17g, because the jsonencode of Octave 8.4 rounds some of them.
1;

function s = list(v)
  s = ['[' strjoin(arrayfun(@(x) sprintf('%.17g', x), v(:)', ...
                            'UniformOutput', false), ', ') ']'];
end

function p = below(limit, mu, sd)
  p = 0.5 * erfc((mu - limit) / (sd * sqrt(2)));
end

h = @(x) sqrt((x - 5) .^ 2 + 1);
limits = [1, 1.1, 1.5, 2.5, 4];
rows_out = {};
worst = 0;
for mu = 3:0.5:7
  for sd = 0.1:0.1:1.5
    f = @(x) exp(-((x - mu) / sd) .^ 2 / 2) / (sd * sqrt(2 * pi));
    options = {'AbsTol', 1e-14, 'RelTol', 1e-12, 'Waypoints', mu + sd * (-4:2:4)};
    a = mu - 12 * sd;
    b = mu + 12 * sd;
    m = quadgk(@(x) h(x) .* f(x), a, b, options{:});
    v = quadgk(@(x) (h(x) - m) .^ 2 .* f(x), a, b, options{:});

    % The same moments from the density of the range.
    g = @(y) y ./ sqrt(y .^ 2 - 1) .* ...
        (f(5 - sqrt(y .^ 2 - 1)) + f(5 + sqrt(y .^ 2 - 1)));
    top = h(5 + max(abs([a, b] - 5)));
    options = {'AbsTol', 1e-12, 'RelTol', 1e-10, 'Waypoints', h(mu + sd * (-4:4))};
    options{end} = unique(options{end}(options{end} > 1.0001));
    total = quadgk(g, 1, top, options{:});
    m2 = quadgk(@(y) y .* g(y), 1, top, options{:});
    v2 = quadgk(@(y) (y - m) .^ 2 .* g(y), 1, top, options{:});
    worst = max([worst, abs(total - 1), abs(m2 - m), abs(v2 - v)]);

    % h'(mu) by a complex step: no difference of nearly equal numbers.
    H = imag(h(mu + 1e-30i)) / 1e-30;
    tangent = [h(mu), (H * sd) ^ 2];
    if H == 0
      short = 0;
    else
      short = below(1, tangent(1), abs(H) * sd);
    end

    % Probability of each interval between two of the limits.
    s = sqrt(limits .^ 2 - 1);
    inside = below(5 + s, mu, sd) - below(5 - s, mu, sd);
    rows_out{end + 1} = sprintf( ...
      '{"mean": %.17g, "sd": %.17g, "slope": %.17g, "curve": %s, "tangent": %s, "short": %.17g, "parts": %s}', ...
      mu, sd, H, list([m, v]), list(tangent), short, list(diff(inside)));
  end
end
assert(worst < 1e-8);

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'range-distribution.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{\n"source": "quadgk over the position and over the range, complex step, erfc",\n');
fprintf(fid, '"octaveVersion": "%s",\n"limits": %s,\n', version(), list(limits));
fprintf(fid, '"cases": [\n%s\n]\n}\n', strjoin(rows_out, ",\n"));
assert(fclose(fid) == 0);
printf('Wrote %d cases. The two ways agree within %.1e.\n', numel(rows_out), worst);
