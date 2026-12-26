steps = 1;
rate = 3 / 8;
x = [-2; 0; 2];
y = [2; 0; 2];
line = [x, ones(3, 1)];
hidden = [max(-x, 0), max(x, 0)];

for model = 1:2
    if model == 1 then
        features = line;
        label = "Line";
    else
        features = hidden;
        label = "ReLU";
    end
    weights = zeros(2, 1);
    for k = 1:steps
        errors = features * weights - y;
        gradient = 2 * features' * errors / length(y);
        weights = weights - rate * gradient;
    end
    loss = mean((features * weights - y).^2);
    mprintf("%s weights: %.4f %.4f\n", label, weights(1), weights(2));
    mprintf("%s loss: %.4f\n", label, loss);
end

weights = [0.5, 1, 1];
r1 = max(0, weights(1) * 2);
r2 = max(0, weights(2) * r1);
g = 2 * (weights(3) * r2 - 2);
grad = g * [weights(3) * weights(2) * 2, weights(3) * r1, r2];
weights = weights - grad / 16;
new_output = weights(3) * max(0, weights(2) * max(0, weights(1) * 2));
mprintf("Grad: %.1f %.1f %.1f\n", grad(1), grad(2), grad(3));
mprintf("Updated output: %.4f\n", new_output);
