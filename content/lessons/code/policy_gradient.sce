// Two steps per episode. Only the upper route pays a terminal reward.
discount = 0.9; alpha = 0.5; eta = 0.5;
epsilon = 0.2;
reward = 4;

// Three recorded upper routes. Update S before seeing the reward at U.
s = 0; u = 0;
mprintf("episode V(S) V(U)\n");
for episode = 1:3
    s = s + alpha * (discount * u - s);
    u = u + alpha * (reward - u);
    mprintf("%d %.2f %.2f\n", episode, s, u);
end

// Separate experiment: exact baseline of the old policy.
theta = 0;
p_old = 1 / (1 + exp(-theta));
old = [p_old, 1 - p_old];
returns = [discount * reward, 0];
baseline = sum(old .* returns);
adv = returns - baseline;
score = [1 - p_old, -p_old];
grad = sum(old .* score .* adv);
theta_new = theta + eta * grad;
p_new = 1 / (1 + exp(-theta_new));
mprintf("baseline = %.2f, gradient = %.2f\n", baseline, grad);
mprintf("theta_new = %.2f, p_new = %.6f\n", theta_new, p_new);

// Freeze the old policy and both advantages for every candidate.
mprintf("p rU rD LU LD mean\n");
for p = [0.2, 0.4, 0.5, 0.6, 0.8]
    ratio = [p, 1 - p] ./ old;
    clipped = min(max(ratio, 1 - epsilon), 1 + epsilon);
    values = min(ratio .* adv, clipped .* adv);
    mprintf("%.1f %.2f %.2f %.2f %.2f %.2f\n", ..
        p, ratio(1), ratio(2), values(1), values(2), mean(values));
end
