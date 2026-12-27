% The combined state [reading; ambient; 1] evolves linearly. Compare
% the scalar formula to expm and one forward Euler step from that state.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = [];
for ramp = [0, 1]
    A = [-2 2 0; 0 0 ramp; 0 0 0];
    for initial = [10, 25, 40]
        for t = [0, 0.25, 0.5, 1, 1.71, 1.72, 2, 2.5, 3]
            state = expm(t*A) * [initial; 25; 1];
            rate = A * state;
            euler = EulerStep(state(1), rate(1), 0, 0.5);
            rows(end+1,:) = [t initial ramp state(1:2)' rate(1) euler];
        end
    end
end
dlmwrite(fullfile(here, 'first-order-ode.csv'), rows, 'precision', '%.16g');
