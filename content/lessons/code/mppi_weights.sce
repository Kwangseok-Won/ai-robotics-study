// Mix four plans for a leaning pole by their costs (MPPI).
cart = 10.471976;  pole = 5.018592;  half = 0.3;  inertia = 0.18875;
dt = 0.01;
P = [1073.7451 1326.8460  521.0905 235.5192;
     1326.8460 3806.5249 1086.0713 542.0427;
      521.0905 1086.0713  425.1090 195.3397;
      235.5192  542.0427  195.3397  97.0661];

function J = cost_of(force, cart, pole, half, inertia, dt, P)
    // Hold one force for 0.4 s and add up the cost.
    s = [0; 0.05; 0; 0];  // Position, lean, and their rates
    J = 0;
    for k = 1:40
        link = pole * half * cos(s(2));
        M = [cart + pole, link; link, inertia + pole * half^2];
        push = [force + pole * half * sin(s(2)) * s(4)^2 - s(3);
                pole * half * 9.81 * sin(s(2)) - s(4)];
        s(3:4) = s(3:4) + dt * ((M + dt * eye(2, 2)) \ push);
        s(1:2) = s(1:2) + dt * s(3:4);
        J = J + 10*s(1)^2 + 50*s(2)^2 + s(3)^2 + s(4)^2 + 1e-4*force^2;
    end
    J = J + s' * P * s;
endfunction

forces = [0 20 40 60];
J = zeros(1, 4);
for i = 1:4
    J(i) = cost_of(forces(i), cart, pole, half, inertia, dt, P);
end
scaled = (J - min(J)) / (max(J) - min(J));

mprintf("force(N)     cost  scaled  w(0.1)    w(1)\n");
w_low = exp(-scaled / 0.1);  w_low = w_low / sum(w_low);
w_high = exp(-scaled / 1);   w_high = w_high / sum(w_high);
for i = 1:4
    mprintf("%8d %8.0f  %6.4f  %6.4f  %6.4f\n", ...
            forces(i), J(i), scaled(i), w_low(i), w_high(i));
end
for w = [w_low' w_high']
    mean_force = forces * w;
    mixed = cost_of(mean_force, cart, pole, half, inertia, dt, P);
    mprintf("mix = %4.1f N, cost = %3.0f\n", mean_force, mixed);
end
