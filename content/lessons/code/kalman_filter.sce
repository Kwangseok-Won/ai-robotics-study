// Run with scilab-cli -nb -quit -f content/lessons/code/kalman_filter.sce
z = 3;
Q = 0.6^2;  // Motion variance
R = 0.5^2;  // Sensor variance

// C is the position-range covariance. S is the innovation variance.
function print_update(label, u, mu, P, z, predicted, C, S)
    K = C / S;
    xPost = mu + K * (z - predicted);
    pPost = P - K * C;
    mprintf('%-3s %d %8.5f %8.5f %9.5f %8.5f %8.5f\n', ...
            label, u, predicted, S, K, xPost, pPost);
endfunction

mprintf('    u     zHat        S      gain     mean variance\n');
for u = [1 2]
    // Each run starts from the same prior.
    mu = 3 + u;
    P = 0.8^2 + Q;
    if u == 1 then
        // KF: the range to the left wall equals the position.
        print_update('KF', u, mu, P, z, mu, P, P + R);
    end

    // EKF: linearize the range to the elevated marker at mu.
    h = sqrt((mu - 5)^2 + 1);
    H = (mu - 5) / h;
    print_update('EKF', u, mu, P, z, h, P * H, H^2 * P + R);

    // UKF: use the predicted P, including Q. alpha=1, beta=2, kappa=0.
    x = [mu, mu - sqrt(P), mu + sqrt(P)];
    y = sqrt((x - 5).^2 + 1);
    wm = [0, 0.5, 0.5];
    wc = [2, 0.5, 0.5];
    zHat = sum(wm .* y);
    C = sum(wc .* (x - mu) .* (y - zHat));
    S = sum(wc .* (y - zHat).^2) + R;
    print_update('UKF', u, mu, P, z, zHat, C, S);
end
