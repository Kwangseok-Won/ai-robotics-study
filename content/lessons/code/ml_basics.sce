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
