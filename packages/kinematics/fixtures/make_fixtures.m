% Reference values for the planar 3R arm, computed with the Modern Robotics
% MATLAB library (FKinSpace). Run from the repository root with GNU Octave:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_fixtures.m
% Writes packages/kinematics/fixtures/fk_planar_3r.json, which the TypeScript
% tests in packages/kinematics/test compare against.

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

lengthSets = [1.0 0.8 0.4; 1.2 0.7 0.3];
t1 = [-150 -60 0 45 135];
t2 = [-120 0 75];
t3 = [-90 0 30 170];
cases = {};
for s = 1:rows(lengthSets)
  L = lengthSets(s, :);
  M = [1 0 0 sum(L); 0 1 0 0; 0 0 1 0; 0 0 0 1];
  Slist = [[0; 0; 1; 0; 0; 0], ...
           [0; 0; 1; 0; -L(1); 0], ...
           [0; 0; 1; 0; -(L(1) + L(2)); 0]];
  for a = t1
    for b = t2
      for c = t3
        th = deg2rad([a; b; c]);
        T = FKinSpace(M, Slist, th);
        % Equations 4.1 to 4.3 must agree with the product of exponentials.
        x = L(1) * cos(th(1)) + L(2) * cos(th(1) + th(2)) + L(3) * cos(sum(th));
        y = L(1) * sin(th(1)) + L(2) * sin(th(1) + th(2)) + L(3) * sin(sum(th));
        phi = sum(th);
        assert(abs(T(1, 4) - x) < 1e-12);
        assert(abs(T(2, 4) - y) < 1e-12);
        assert(abs(T(1, 1) - cos(phi)) < 1e-12);
        assert(abs(T(2, 1) - sin(phi)) < 1e-12);
        cases{end + 1} = struct('lengths', L, 'thetaDeg', [a b c], 'T', T);
      end
    end
  end
end

data = struct('source', 'Modern Robotics MATLAB library, FKinSpace', ...
              'octaveVersion', version(), 'cases', {cases});
fid = fopen(fullfile(here, 'fk_planar_3r.json'), 'w');
fputs(fid, jsonencode(data, 'PrettyPrint', true));
fclose(fid);
printf('wrote %d cases with Octave %s\n', numel(cases), version());
