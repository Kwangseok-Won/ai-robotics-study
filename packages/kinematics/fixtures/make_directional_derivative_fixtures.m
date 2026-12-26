% From packages/kinematics: octave-cli --quiet fixtures/make_directional_derivative_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

P = [1, 1];
T = @(p) 20 + p(1)^2 + 2*p(2)^2;
% The imaginary part gives the linear term exactly for this quadratic.
derivative = @(v) imag(T(P + 1i * v));
grad = [derivative([1, 0]), derivative([0, 1])];
data = struct('point', P, 'gradient', grad, 'temperature', T(P));
data.cases = struct([]);
directions = [3, 4; -2, 1; 0, 0; -3, -4; 1, 0; 0, 1; 1, 2; 6, 8; -1, -2];
for i = 1:rows(directions)
    d = directions(i, :);
    % With a one-second trip, d also gives the velocity components in m/s.
    % jsonencode writes null for the undefined slope of the zero vector.
    row = struct('d', d, 'length', norm(d), 'unit', [], 'slope', NaN, ...
        'rate', derivative(d), 'samples', struct([]));
    if row.length > 0
        u = Normalize(d);
        row.unit = u;
        row.slope = derivative(u);
        assert(abs(norm(u) - 1) < 1e-12);
        assert(abs(row.slope - dot(grad, u)) < 1e-12);
        assert(abs(row.rate - row.length * row.slope) < 1e-12);
        for h = [1, 0.5, 0.1, 0.01]
            ahead = T(P + h * u);
            forward = (ahead - T(P)) / h;
            central = (ahead - T(P - h * u)) / (2*h);
            assert(abs(central - row.slope) < 1e-12);
            row.samples(end+1) = struct('h', h, 'temperature', ahead, ...
                'forward', forward, 'central', central);
        end
    end
    data.cases(end+1) = row;
end

fid = fopen(fullfile(here, 'directional-derivative.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(data));
assert(fclose(fid) == 0);
