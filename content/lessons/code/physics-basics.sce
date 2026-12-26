// Check the work and kinetic energy at halfway in time and at rest.
mass = 2;
velocity = 2;
brake = 2;
force = -sign(velocity) * brake;
stop_time = mass * abs(velocity) / brake;

for t = [stop_time / 2, stop_time]
  v = velocity + force * t / mass;
  x = (velocity + v) * t / 2;
  K = mass * v^2 / 2;
  W = force * x;
  mprintf("t = %.2f s, x = %.2f m, v = %.2f m/s\n", t, x, v);
  mprintf("K = %.2f J, W = %.2f J\n", K, W);
end
