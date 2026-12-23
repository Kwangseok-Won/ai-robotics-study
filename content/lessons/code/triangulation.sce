// Find a robot from its distances to three landmarks, then make one distance wrong.
landmarks = [0 0; 4 0; 0 3]; // m, one landmark in each row
robot = [1 2]; // m, where the robot really is
err = 0.05; // m added to the first distance, try -0.05 and 0.01

d = sqrt(sum((landmarks - ones(3, 1) * robot) .^ 2, "c"));
mprintf("distances  %.4f  %.4f  %.4f m\n", d(1), d(2), d(3));

// Subtract the first circle equation from the other two. The squares of x and y
// cancel, and two linear equations A p = b remain.
A = 2 * (landmarks(2:3, :) - ones(2, 1) * landmarks(1, :));
b = d(1)^2 - d(2:3) .^ 2 + sum(landmarks(2:3, :) .^ 2, "c") - sum(landmarks(1, :) .^ 2);
p = A \ b;
mprintf("position   (%.4f, %.4f)\n", p(1), p(2));
mprintf("check      %.6f m\n", max(abs(sqrt(sum((landmarks - ones(3, 1) * p') .^ 2, "c")) - d)));

mprintf("\nerror of the first distance: %+.2f m\n", err);
mprintf("robot y   two landmarks   three landmarks\n");
for y = [2 1 0.5 0.2]
    d = sqrt(sum((landmarks - ones(3, 1) * [1 y]) .^ 2, "c"));
    d(1) = d(1) + err;
    // Two circles: x from the difference of the two equations, y from the first circle.
    x2 = (16 + d(1)^2 - d(2)^2) / 8;
    square = d(1)^2 - x2^2;
    b = d(1)^2 - d(2:3) .^ 2 + sum(landmarks(2:3, :) .^ 2, "c");
    three = 100 * norm(A \ b - [1; y]);
    if square < 0 then
        mprintf("%7.1f   %13s   %12.1f cm\n", y, "no crossing", three);
    else
        mprintf("%7.1f   %10.1f cm   %12.1f cm\n", y, 100 * norm([x2 sqrt(square)] - [1 y]), three);
    end
end
