% Run with octave-cli --quiet content/lessons/code/pinhole_screen.m
% Ideal pinholes. Use 0.5 degrees as the rounded angular diameter of the Sun.
half_angle = (0.5 / 2) * pi / 180;
spacing_mm = 10;
printf('L_cm  D_mm  overlap\n');
for L_cm = 25:25:150
  D_mm = 2 * (10 * L_cm) * tan(half_angle);
  % Compare adjacent images from three pinholes before rounding for display.
  printf('%4d %5.2f %8d\n', L_cm, D_mm, D_mm > spacing_mm);
end
