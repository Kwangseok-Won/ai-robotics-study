// Run with scilab-cli -nb -quit -f content/lessons/code/particle_filter.sce
// One prediction in a 10 m corridor. All prior particles have equal weight.
x0 = [0 1 2 3 5 6 7 8];
u = 1;
x = x0 + u;
h = abs(x - 5);
z = 2;
sigma = 0.5;
r = 0.5;
N = length(x);
weights = zeros(2, N);
counts = zeros(2, N);

for k = 1:2
    // Compare the beacon alone with both readings at the same positions.
    logw = -0.5 * ((z - h) / sigma).^2;
    if k == 2 then
        logw = logw - 0.5 * ((3 - x) / sigma).^2;  // Left wall at x = 0.
    end
    w = exp(logw - max(logw));
    w = w / sum(w);
    weights(k, :) = w;

    // Systematic resampling. Each copy gets weight 1/N.
    cdf = cumsum(w);
    cdf($) = 1;
    i = 1;
    for j = 0:(N-1)
        threshold = (j + r) / N;
        while cdf(i) <= threshold
            i = i + 1;
        end
        counts(k, i) = counts(k, i) + 1;
    end
end

// The mean and effective sample size use the weights before resampling.
mu = weights * x';
ess = 1 ./ sum(weights.^2, 2);
mprintf('  x   h   w(beacon) n     w(both) n\n');
for i = 1:N
    mprintf('%.1f %.1f %11.4e %d %11.4e %d\n', x(i), h(i), ...
            weights(1,i), counts(1,i), weights(2,i), counts(2,i));
end
mprintf('mean    %11.6f   %11.6f\n', mu(1), mu(2));
mprintf('ESS     %11.6f   %11.6f\n', ess(1), ess(2));
