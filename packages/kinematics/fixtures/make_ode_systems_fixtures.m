% From the repo root: octave-cli --quiet packages/kinematics/fixtures/make_ode_systems_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Independent check with an augmented matrix exponential and a robot's
% revolute joint replaced by a 2 kg body with one prismatic joint.
Mlist = cat(3, eye(4), eye(4));
Glist = diag([1 1 1 2 2 2]);
Slist = [0; 0; 0; 1; 0; 0];
rows = [];
for F = [0, 4]
    A = [0 1 0; -4 0 F/2; 0 0 0];
    for v0 = [-1, 0, 1]
        for t = [0, 0.39, 0.5, pi/4, 1, 2, pi, 2.5, 5, 7.5, 10]
            z = expm(t*A) * [0.5; v0; 1];
            a = ForwardDynamics(z(1), z(2), F-8*z(1), zeros(3,1), zeros(6,1), Mlist, Glist, Slist);
            rows(end+1,:) = [F v0 t z(1) z(2) a];
        end
    end
end
dlmwrite(fullfile(here, 'ode-systems.csv'), rows, 'precision', '%.16g');
