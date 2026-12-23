// Joint angles of a two-link arm from the triangle shoulder, elbow, cup.
L1 = 0.30; L2 = 0.25; // upper arm and forearm in m
cup = [0.35 0.20]; // m, try [0.20 0.35]

d = norm(cup); // third side of the triangle
beta = acos((L1^2 + L2^2 - d^2) / (2 * L1 * L2)); // angle at the elbow
alpha = acos((L1^2 + d^2 - L2^2) / (2 * L1 * d)); // angle at the shoulder
gamma = atan(cup(2), cup(1)); // direction of the cup
mprintf("d = %.4f m, alpha = %.2f, beta = %.2f, gamma = %.2f deg\n", ...
        d, [alpha beta gamma] * 180 / %pi);

righty = [gamma - alpha, %pi - beta];
lefty = [gamma + alpha, beta - %pi];
for q = [righty; lefty]'
    t = q(1) + q(2);
    hand = L1 * [cos(q(1)) sin(q(1))] + L2 * [cos(t) sin(t)];
    mprintf("theta = (%6.2f, %6.2f) deg puts the hand at (%.4f, %.4f)\n", ...
            q' * 180 / %pi, hand);
end

// The law of sines gives only sin(alpha), and asin never exceeds 90 deg.
L1 = 0.10; L2 = 0.30; d = 0.25;
beta = acos((L1^2 + L2^2 - d^2) / (2 * L1 * L2));
alpha = acos((L1^2 + d^2 - L2^2) / (2 * L1 * d));
mprintf("short upper arm: alpha = %.1f deg, asin gives %.1f deg\n", ...
        alpha * 180 / %pi, asin(L2 * sin(beta) / d) * 180 / %pi);
