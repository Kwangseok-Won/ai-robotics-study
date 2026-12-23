// Turn a frame once about a slanted axis in small steps.
steps = 36; // try 360 and 3600

w = [1; 2; 2] / 3; // unit vector along the axis
W = [0 -w(3) w(2); w(3) 0 -w(1); -w(2) w(1) 0]; // [w]: W * p is the cross product of w and p
d = 2 * %pi / steps; // angle of one step in rad

simple = eye(3, 3) + d * W; // sin d = d and cos d = 1
exact = eye(3, 3) + sin(d) * W + (1 - cos(d)) * W^2; // Rodrigues' formula (3.51)
R1 = eye(3, 3);
R2 = eye(3, 3);
for k = 1:steps
    R1 = R1 * simple;
    R2 = R2 * exact;
end

mprintf("%d steps of %.1f degrees about (1, 2, 2) / 3\n", steps, 360 / steps);
mprintf("simple steps: axis lengths %.4f %.4f %.4f\n", norm(R1(:, 1)), norm(R1(:, 2)), norm(R1(:, 3)));
between = acosd(R1(:, 2)' * R1(:, 3) / (norm(R1(:, 2)) * norm(R1(:, 3))));
mprintf("              angle between axes 2 and 3 %.2f degrees\n", between);
mprintf("              determinant %.4f, (1 + d^2)^steps = %.4f\n", det(R1), (1 + d^2)^steps);
mprintf("exact steps:  axis lengths %.4f %.4f %.4f\n", norm(R2(:, 1)), norm(R2(:, 2)), norm(R2(:, 3)));
mprintf("              determinant %.4f\n", det(R2));

// Repair R1: the nearest rotation matrix is U * V' from the singular value decomposition.
[U, S, V] = svd(R1);
R3 = U * V';
left = acosd((trace(R3) - 1) / 2); // angle of the rotation that is still missing
mprintf("repaired:     determinant %.4f, still %.2f degrees short of a full turn\n", det(R3), left);
