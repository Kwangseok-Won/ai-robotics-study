% Run from the repository root with octave-cli --quiet packages/kinematics/fixtures/make_probability_basics_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% The wall is at the world origin. The robot is one metre to its west.
T = RpToTrans(eye(3), [-1; 0; 0]);
wall = TransInv(T) * [0; 0; 0; 1];
distance = 100 * norm(wall(1:3));
errors = [-2 -2 2 2; 2 2 -2 -2; 2 -2 -2 2];
rows = [];
for offset = -5:5
    for spread = [2 4]
        for pairing = 1:3
            x = distance + offset + spread * [-1; 0; 0; 1];
            y = distance + errors(pairing, :)';
            C = cov([x y], 1);
            R = corrcoef(x, y);
            rows(end + 1, :) = [offset spread pairing x' y' mean(x) mean(y) ...
                C(1,1) C(2,2) std(x, 1) C(1,2) R(1,2)];
        end
    end
end
dlmwrite(fullfile(here, 'probability-basics.csv'), rows, 'precision', '%.17g');

% Enumerate 1,000 cases rather than computing fractions of each group.
rows = [];
cases = 0:999;
for prior = 1:50
    occupied = cases < prior * 10;
    for rate = [0 10 20]
        alarm = mod(cases, 10) < (9 * occupied + rate / 10 * ~occupied);
        rows(end + 1, :) = [prior rate sum(occupied & alarm) ...
            sum(occupied & ~alarm) sum(~occupied & alarm) ...
            sum(~occupied & ~alarm) mean(occupied(alarm))];
    end
end
dlmwrite(fullfile(here, 'probability-basics-alarms.csv'), rows, 'precision', '%.17g');
