% A horizontal prismatic joint. Gravity acts along -z and has no x component.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
mass = 2;
M = cat(3, eye(4), eye(4));
G = diag([1, 1, 1, mass, mass, mass]);
S = [0; 0; 0; 1; 0; 0];
g = [0; 0; -9.81];

fid = fopen(fullfile(here, 'physics-basics.csv'), 'wb');
assert(fid >= 0);
fprintf(fid, 'initial,brake,fraction,time,x,v,force,a,energy,work,stopTime,distance\n');
for v0 = [-4, -2, 2, 4]
  for brake = [2, 4]
    f = -sign(v0) * brake;
    a = ForwardDynamics(0, v0, f, g, zeros(6, 1), M, G, S);
    T = -v0 / a;
    d = abs(v0 * T + a * T^2 / 2);
    for fraction = 0:0.05:1
      t = T * fraction;
      x = v0 * t + a * t^2 / 2;
      v = v0 + a * t;
      K = mass * v^2 / 2;
      W = K - mass * v0^2 / 2;
      active = t < T;
      fprintf(fid, '%.12g,%.12g,%.12g,%.12g,%.12g,%.12g,%.12g,%.12g,%.12g,%.12g,%.12g,%.12g\n', ...
              v0, brake, fraction, t, x, v, active * f, active * a, K, W, T, d);
    end
  end
end
assert(fclose(fid) == 0);
