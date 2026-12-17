// Run with scilab-cli -nb -quit -f content/lessons/code/potential_field.sce
// Each row gives the gap between the disks and the goal's y coordinate.
cases = [0.6 0; 1.2 0; 0.6 3];
radius = 0.9;
mprintf('  gap goal_y steps     x     y goal_dist     P\n');
for i = 1:size(cases, 1)
    gap = cases(i, 1);
    goal = [8.1; cases(i, 2)];
    height = radius + gap/2;
    q = [1; 0];
    for steps = 0:600
        goal_dist = norm(goal - q);
        P = 0.1 * goal_dist^2;
        F = 0.2 * (goal - q);
        for cy = [-height, height]
            offset = q - [4; cy];
            d = norm(offset) - radius;  // Distance to the disk surface.
            if d <= 0 then
                error('Point on or inside a disk');
            end
            if d < 1.5 then
                a = 1/d - 1/1.5;
                P = P + 0.15 * a^2;
                F = F + (0.3 * a / d^2) * offset / norm(offset);
            end
        end
        if goal_dist < 0.01 | norm(F) < 1e-6 | steps == 600 then
            break;
        end
        q = q + 0.1 * F;
    end
    mprintf('%.3f %6.3f %5d %.3f %.3f %9.3f %.3f\n', ...
            gap, goal(2), steps, q(1), q(2), goal_dist, P);
end
