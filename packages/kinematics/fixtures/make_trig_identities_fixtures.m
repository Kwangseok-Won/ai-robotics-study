% Run from repo root with octave-cli --quiet packages/kinematics/fixtures/make_trig_identities_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Rotate the x-axis by the total angle, then drop a perpendicular onto
% the first axis. This avoids using the component-wise addition formulas.
axis_at = @(degrees) MatrixExp3(VecToso3([0; 0; deg2rad(degrees)])) * [1; 0; 0];
data = [];
for alpha = [-90 0 45 120 270 360]
    direction = axis_at(alpha);
    for beta = [-120 -30 0 30 60 90 180]
        tip = axis_at(alpha + beta);
        base = dot(direction, tip) * direction;
        offset = tip - base;
        data(end+1,:) = [alpha beta base(1:2)' offset(1:2)' tip(1:2)'];
    end
end
dlmwrite(fullfile(here, 'sum-rotation.csv'), data, 'precision', '%.16g');

% Reflect the x-axis about the line with slope t through the origin.
% The reflected vector turns through twice the angle of the line.
data = [];
for t = [-5 -2 -1 -0.5 0 0.5 1 2 5]
    direction = [1; t] / norm([1; t]);
    tip = (2 * direction * direction' - eye(2)) * [1; 0];
    data(end+1,:) = [t tip' atan2d(tip(2), tip(1))];
end
dlmwrite(fullfile(here, 'half-angle.csv'), data, 'precision', '%.16g');

% Resolve SSA from the two possible angles B using the sine law.
% Each row holds [a b A c1 c2], nearest first, NaN for missing lengths.
A = atan2d(3, 4);
examples = [3 4 A; 2 4 A; 2.4 4 A; 4 4 A; 5 4 A;
            4 4 90; 5 4 90; 4 4 120; 5 4 120];
data = [];
for i = 1:rows(examples)
    a = examples(i, 1); b = examples(i, 2); A = examples(i, 3);
    ratio = b * sind(A) / a;
    lengths = [NaN NaN];
    if abs(ratio - 1) < 1e-12
        ratio = 1;
    end
    if ratio <= 1
        B = asind(ratio);
        C = 180 - A - unique([B, 180-B]);
        c = sort(a * sind(C(C > 1e-12)) / sind(A));
        lengths(1:numel(c)) = c;
    end
    data(end+1,:) = [a b A lengths];
end
dlmwrite(fullfile(here, 'ssa-bases.csv'), data, 'precision', '%.16g');
