% Reference values for the corridor with three doors of the particle filter lesson. The
% positions of the doors and the likelihoods 0.9 and 0.1 are the lesson's own.
% The robot notices a door, drives u metres to the right and notices a door again. The
% script writes the weights of the positions 0 to 10 m after each step as a product of
% matrices: diag(L) for a signal and a shift matrix for the motion, whose rows end at
% the right wall. The weights are normalised after a signal and kept during the motion.
% It checks the last step by adding up the probability of every start.
% The TypeScript in src/door-corridor.ts moves a list of candidates instead.
% Run with GNU Octave from packages/kinematics:
%   octave-cli --no-gui --quiet fixtures/make_door_corridor_fixtures.m
% Writes packages/kinematics/fixtures/door-corridor.json with %.17g.
1;

function s = list(v)
  s = ['[' strjoin(arrayfun(@(x) sprintf('%.17g', x), v(:)', ...
                            'UniformOutput', false), ', ') ']'];
end

here = fileparts(mfilename('fullpath'));
root = fullfile(here, '..', '..', '..');
addpath(fullfile(root, 'third_party', 'modern-robotics', 'matlab'));

x = (0:10)';
doors = [2, 4, 8];
L = 0.1 + 0.8 * any(x == doors, 2);
first = diag(L) * ones(11, 1);
first = first / sum(first);
rows_out = {};
for u = 0:6
  % Displacement along the corridor from the Modern Robotics library.
  T = MatrixExp6(VecTose3([0; 0; 0; u; 0; 0]));
  shift = diag(ones(11 - T(1, 4), 1), -T(1, 4));
  moved = shift * first;
  second = diag(L) * moved;

  % The same by start position: both signals and the motion, one start at a time.
  check = zeros(11, 1);
  for start = 0:10
    stop = start + u;
    if stop <= 10
      check(stop + 1) += L(start + 1) * L(stop + 1);
    end
  end
  assert(norm(check / sum(check) - second / sum(second)) < 1e-15);

  rows_out{end + 1} = sprintf('{"distance": %d, "first": %s, "moved": %s, "second": %s}', ...
    u, list(first), list(moved), list(second / sum(second)));
end

fid = fopen(fullfile(here, 'door-corridor.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{\n"source": "Modern Robotics MATLAB library: MatrixExp6 and VecTose3; products of diagonal and shift matrices",\n');
fprintf(fid, '"octaveVersion": "%s",\n"doors": %s,\n', version(), list(doors));
fprintf(fid, '"cases": [\n%s\n]\n}\n', strjoin(rows_out, ",\n"));
assert(fclose(fid) == 0);
printf('Wrote %d distances.\n', numel(rows_out));
