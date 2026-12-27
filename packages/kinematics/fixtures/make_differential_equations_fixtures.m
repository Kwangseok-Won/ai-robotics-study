% Run with octave-cli --quiet packages/kinematics/fixtures/make_differential_equations_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% The augmented state [x; v; 1] includes a constant force. Use a matrix
% exponential as a check independent of the scalar solution in the lesson.
mass = 2;
rows = [];
for b = [1, 2, 4]
    for force = [0, 4]
        A = [0 1 0; 0 -b/mass force/mass; 0 0 0];
        for v0 = 0:4
            for h = [1, 0.5, 0.25, 0.125]
                x = 0;
                v = v0;
                for t = 1:3
                    for k = 1:round(1/h)
                        [x, v] = EulerStep(x, v, (force - b*v)/mass, h);
                    end
                    exact = expm(t*A) * [0; v0; 1];
                    rows(end+1,:) = [v0 b force h t exact(1:2)' A(2,:)*exact x v];
                end
            end
        end
    end
end
dlmwrite(fullfile(here, 'differential-equations.csv'), rows, 'precision', '%.16g');
