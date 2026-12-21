% Two vertical force decisions, in units of body weight. Run with GNU Octave.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
m = 43; g = 9.8; dt = 0.04;
A = [1 0; 1 1];
b = [1; 2];
rows = {};
for n = [4 2 1]
  for flight = 0:1
    contact = [n; n*(1-flight)];
    for w = 1:5
      Q = diag([1 w]);
      % v = g*dt*(A*u - b). Fix the second force to zero in flight.
      [u, obj, info] = qp([1; 1-flight], 2*A'*Q*A, -2*A'*Q*b, ...
                         [], [], 10*contact/(m*g), 666*contact/(m*g));
      assert(info.info == 0);
      F = m*g*u;
      [~, v1] = EulerStep(0, 0, F(1)/m - g, dt);
      [~, v2] = EulerStep(0, v1, F(2)/m - g, dt);
      J = v1^2 + w*v2^2;
      assert(abs(J - (obj+b'*Q*b)*(g*dt)^2) < 1e-10);
      row = [n flight w F' v1 v2 J];
      rows{end+1} = jsonencode(round(row*1e9)/1e9);
    end
  end
end
fid = fopen(fullfile(here, 'cheetah-contact.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
