degrees = 5.0;
damping = 0.1;
s = sind(degrees);
c = cosd(degrees);
J = [-s, -s; 1 + c, c];
target = [0.1; 0];
printf("det(J) = %.5f\n", det(J));
if abs(s) < 1e-12
    printf("Exact: horizontal motion unavailable\n");
else
    exact = J \ target;
    printf("Exact: %.5f %.5f rad/s\n", exact(1), exact(2));
end

system_matrix = J' * J + damping^2 * eye(2);
rates = system_matrix \ (J' * target);
actual = J * rates;
printf("DLS: %.5f %.5f rad/s\n", rates(1), rates(2));
printf("Tip: %.5f %.5f m/s\n", actual(1), actual(2));
printf("Error: %.5f m/s\n", norm(actual - target));

for pitch = [60, 89, 90]
    printf("ZYX %d deg: %.5f\n", pitch, abs(cosd(pitch)));
end

rod_degrees = 0.0;
alpha = 2.0;
torque = 1.0 * alpha + 14.7 * cosd(rod_degrees);
printf("Torque: %.2f N m\n", torque);
