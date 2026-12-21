% Integrate body twists independently of the closed-form arcs in the lesson.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rates = [1 0 -1];
paths = zeros(3, 8);
for i = 1:3
  step = MatrixExp6(VecTose3([0; 0; rates(i); 1; 0; 0] * 0.5));
  T = eye(4);
  for j = 1:4
    T = T * step;
    paths(i, 2*j-1:2*j) = T(1:2,4)';
  end
end
rows = {};
for i = 1:3
  costs = sum((paths - paths(i,:)).^2, 2);
  for lambda = [1 4 12]
    w = exp(-costs/lambda);
    w = w/sum(w);
    rate = rates*w;
    step = MatrixExp6(VecTose3([0; 0; rate; 1; 0; 0] * 0.5));
    T = eye(4);
    result = [rates(i), lambda, costs', w', rate];
    for j = 1:4
      T = T * step;
      result = [result, T(1:2,4)'];
    end
    rows{end+1} = jsonencode(round(result*1e9)/1e9);
  end
end
fid = fopen(fullfile(here, 'mppi.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
