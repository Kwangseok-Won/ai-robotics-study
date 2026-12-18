% Run with GNU Octave: octave-cli --quiet packages/kinematics/fixtures/make_kleinman_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
% The slope of each Hamiltonian eigenvector is P. The stable mode comes first.
[U, D] = eig([0 -0.5; -1 0]);
[~, order] = sort(diag(D));
gains = U(2,order) ./ U(1,order) / 2;
starts = {'positive', 'negative', 'fast', 'slow'};
initial = [gains 2 0.25];
rounded = @(x) round(1e9*x)/1e9;
rows = {};
for n = 1:4
  K = initial(n);
  for j = 0:(4*(n > 2))
    % Integrate the two penalties independently, using the closed-loop motion.
    x = @(t) 4*exp(-K*t);
    errorCost = Inf; inputCost = Inf;
    if K > 0
      errorCost = quadgk(@(t) x(t).^2, 0, Inf, 'AbsTol', 1e-12, 'RelTol', 1e-13);
      inputCost = quadgk(@(t) 2*(-K*x(t)).^2, 0, Inf, 'AbsTol', 1e-12, 'RelTol', 1e-13);
    end
    % Recover each joint angle from the rotated x-axis, with no angle wrapping here.
    angles = zeros(1,41);
    for i = 0:40
      rotation = MatrixExp3(VecToso3([0; 0; deg2rad(x(i/40))]));
      angles(i+1) = atan2d(rotation(2,1), rotation(1,1));
    end
    % jsonencode represents divergent costs as null.
    row = struct('start', starts{n}, 'step', j, 'gain', rounded(K), ...
        'speed', rounded(-K*x(0)), 'angles', rounded(angles), ...
        'errorCost', rounded(errorCost), 'inputCost', rounded(inputCost), ...
        'total', rounded(errorCost + inputCost));
    rows{end+1} = jsonencode(row);
    if n > 2
      K = (errorCost + inputCost) / (2*x(0)^2);
    end
  end
end
fid = fopen(fullfile(here, 'kleinman.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
