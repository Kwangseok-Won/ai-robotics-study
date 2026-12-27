// World forces at the tip, applied by the arm to the environment.
cases = [90 2 3 0; 90 2 3 1; 90 0 3 0; 0 2 0 0];
mprintf(" b  fx fy m | tau1 tau2\n");
for k = 1:size(cases, 1)
    t = cases(k, 1) * %pi / 180;
    force = cases(k, 2:3)';
    m = cases(k, 4);
    elbow = [1; 0]; // a = 0 deg
    tip = elbow + 0.8 * [cos(t); sin(t)];
    arms = [tip, tip - elbow];
    Jp = [-arms(2, :); arms(1, :)];
    tau = Jp' * force + m;
    mprintf("%2d  %d  %d  %d |%5.1f%5.1f\n", cases(k, :), tau');
end
