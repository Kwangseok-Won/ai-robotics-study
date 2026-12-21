% From packages/kinematics: octave-cli --quiet fixtures/make_lqr_cost_bridge_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Evaluate each time independently from the initial error and zero velocity.
data.spring = {};
coefficients = [14.3293, 5.16; 27.5, 10.5];
names = 'AB';
t = (0:200)/100;
for i = 1:2
    F = [0, 1; -coefficients(i,:)];
    e = arrayfun(@(time) [1, 0]*expm(F*time)*[1; 0], t);
    area = cumtrapz(t, e.^2);
    for tick = [50 90 110 200]
        j = tick + 1;
        data.spring{end+1} = struct('name', names(i), 'tick', tick, ...
            'position', 1 - e(j), 'squared', e(j)^2, 'area', area(j));
    end
end

% Simpson's rule is exact for this quadratic running cost.
x0 = 4;
v = -2;
f = @(t) (x0 + v*t)^2 + 2*v^2;
data.exact = (f(0) + 4*f(0.5) + f(1))/6;
assert(abs(data.exact - 52/3) < 1e-12);
data.quadrature = {};
for n = [1 2 4 8 16]
    h = 1/n;
    x = x0;
    left = 0;
    for k = 1:n
        left = left + h*(x^2 + 2*v^2);
        x = EulerStep(x, v, 0, h);
    end
    assert(abs(x - 2) < 1e-12);
    data.quadrature{end+1} = struct('n', n, 'left', left);
end

% For fixed a, minimize 4*b^2 + 4*x1*b + 3*x1^2 using Octave's QP solver.
data.plans = {};
for a = [0 -1 -2 -3]
    x1 = EulerStep(x0, a, 0, 1);
    [b, objective, info] = qp(0, 8, 4*x1);
    assert(info.info == 0);
    x2 = EulerStep(x1, b, 0, 1);
    immediate = x0^2 + 2*a^2;
    remaining = objective + 3*x1^2;
    assert(abs(remaining - 2*x1^2) < 1e-12);
    assert(abs(remaining - (x1^2 + 2*b^2 + 2*x2^2)) < 1e-12);
    data.plans{end+1} = struct('a', a, 'b', b, 'immediate', immediate, ...
                              'remaining', remaining, 'total', immediate + remaining);
end
fid = fopen(fullfile(here, 'lqr_cost_bridge.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(data));
assert(fclose(fid) == 0);
