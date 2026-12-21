% Two moves with a terminal penalty. Change the limit from 1.5 to 2.0.
limit = 1.5;
P = [10, 4; 4, 8];
q = [24; 16];
rho = 4;
sigma = 1;
x = zeros(2, 1);
z = x;
y = x;

% Algorithm 1 with A = I and alpha = 1. Eliminate the auxiliary variable.
K = P + (sigma + rho) * eye(2);
printf("step     x(1)    z(1)   primal     dual\n");
for step = 1:40
    x = K \ (sigma * x - q + rho * z - y);
    z = min(limit, max(-limit, x + y / rho));
    y = y + rho * (x - z);
    if any(step == [1, 2, 10, 40])
        primal = max(abs(x - z));
        dual = max(abs(P * x + q + y));
        printf("%4d  %7.4f %7.4f %8.2e %8.2e\n", step, x(1), z(1), primal, dual);
    end
end

% The projected pair is always inside the box.
a = z(1);
b = z(2);
cost = 16 + 2*a^2 + (4 + a)^2 + 2*b^2 + 2*(4 + a + b)^2;
printf("Plan = (%.4f, %.4f)\n", a, b);
printf("Cost = %.4f\n", cost);
