% Run with octave-cli --quiet fixtures/make_gaussian_fields_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

data.blur = [];
for sigma = [0.5:0.05:0.8, 1/sqrt(2*log(2)), 0.9:0.05:1]
    g = exp(-(-1:1).^2 / (2*sigma^2));
    w = g / sum(g);
    kernel = w' * w;
    dark = sum(sum(kernel(:, [1 3])));
    data.blur(end+1,:) = [sigma, w(1), w(2), kernel(2,2), dark, abs(w(2)-dark)];
end

data.flow = [];
for a = -1:0.25:1
    for b = -1:0.25:1
        J = [a -b; b a];
        for t = [0 0.5 1]
            R = MatrixExp3(VecToso3([0;0;b*t]));
            points = exp(a*t) * R(1:2,1:2) * [1 0 -1 0; 0 1 0 -1];
            data.flow(end+1,:) = [a, b, t, points(:,1)', polyarea(points(1,:),points(2,:)), ...
                trace(J), J(2,1) - J(1,2)];
        end
    end
end

data.basis = [];
errors = [1 -1 1 -1; 1 -1 0 0];
for s = [1 2 4]
    B = diag([s 1]);
    v = B \ [2;1];
    r = [3 -2] * B;
    grad = (B' * B) \ r';
    deviations = B \ errors;
    C = deviations * deviations' / columns(errors);
    data.basis(end+1,:) = [s v(1) r(1) grad(1) r*v C(1,1) C(1,2) C(2,2) var(r*deviations,1)];
end

data.spot = [];
light = @(p) exp(-dot(p,p)/2);
for x = -2:0.5:2
    for y = -2:0.5:2
        p = [x; y];
        value = light(p);
        H = (p*p' - eye(2))*value;
        for h = [1 0.5 0.1]
            dx = [h; 0];
            dy = [0; h];
            L = (light(p+dx) + light(p-dx) + light(p+dy) + light(p-dy) - 4*value)/h^2;
            data.spot(end+1,:) = [x y h value -p'*value H(1,1) H(1,2) H(2,2) trace(H) L];
        end
    end
end

data.orbit = [];
for d = [0 1]
    S = [0; 0; 1; 0; -d; 0];
    M = RpToTrans(eye(3), [d+1;0;0]);
    for angle = 0:5:360
        T = FKinSpace(M,S,deg2rad(angle));
        p = T(1:3,4);
        v = VecToso3(S(1:3))*p + S(4:6);
        data.orbit(end+1,:) = [d angle p(1:2)' v(1:2)' light(p) -light(p)*dot(p,v)];
    end
end

fid = fopen(fullfile(here,'gaussian-fields.json'),'wb');
assert(fid >= 0);
fprintf(fid,'%s\n',jsonencode(data));
assert(fclose(fid) == 0);
