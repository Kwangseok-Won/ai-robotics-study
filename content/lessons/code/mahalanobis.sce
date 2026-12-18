// Each column contains one observation minus the prediction, in metres.
E = [0.4 0.4; 0.2 -0.2];
S = [0.16 0.064; 0.064 0.04];
L = chol(S)';
W = L \ E;
gate = -2 * log(0.05);
mprintf("95%% upper limit = %.4f\n", gate);
labels = ["A" "B"];
for i = 1:2
    w = W(:,i);
    d2 = w' * w;
    mprintf("%s: d=%.4f d^2=%.4f\n", labels(i), sqrt(d2), d2);
    mprintf("   length=%.4f m\n", norm(E(:,i)));
    mprintf("   u=%.4f v=%.4f\n", w(1), w(2));
end
p = [0.025 0.975];
limits = cdfchi("X", 400 * ones(p), p, 1 - p) / 200;
mprintf("Mean NEES: [%.4f, %.4f]\n", limits(1), limits(2));
