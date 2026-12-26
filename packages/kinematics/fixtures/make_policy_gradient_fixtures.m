% From packages/kinematics: octave-cli --quiet fixtures/make_policy_gradient_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

gamma = 0.9; alpha = 0.5; eta = 0.5; epsilon = 0.2; reward = 4;
data = struct('gamma', gamma, 'alpha', alpha, 'eta', eta, ...
    'epsilon', epsilon, 'reward', reward);

% Online TD(0) on S -> U -> terminal, zero initial values.
% Solve the affine recurrence by raising its homogeneous matrix to a power.
step = [1-alpha, alpha*gamma, 0; 0, 1-alpha, alpha*reward; 0, 0, 1];
start = [0; 0; 1];
data.td = struct([]);
for episode = 1:3
    state = step^episode * start;
    delta = (state - step^(episode-1) * start) / alpha;
    data.td(end+1) = struct('episode', episode, 'deltaS', delta(1), ...
        'deltaU', delta(2), 's', state(1), 'u', state(2), 'd', 0);
end

% Exact values for the old policy, independent of the three TD episodes.
theta = 0;
probabilities = @(x) [exp(x), 1] / (exp(x) + 1);
old = probabilities(theta);
returns = [gamma*reward, 0];
baseline = old * returns';
adv = returns - baseline;
% Differentiate the two log probabilities independently by complex step.
h = 1e-20;
score = imag(log(probabilities(theta + 1i*h))) / h;
samples = adv .* score;
gradient = old * samples';
assert(abs(gradient - imag(probabilities(theta + 1i*h) * returns')/h) < 1e-12);
nextTheta = theta + eta * gradient;
updated = probabilities(nextTheta);
data.policy = struct('theta', theta, 'pOld', old(1), 'baseline', baseline, ...
    'advUpper', adv(1), 'advLower', adv(2), 'gradUpper', samples(1), ...
    'gradLower', samples(2), 'gradient', gradient, 'thetaNew', nextTheta, ...
    'pNew', updated(1));

% Check the min-of-products formula using its two signed branches.
data.ppo = struct([]);
for p = [0.2, 0.4, 0.5, 0.6, 0.8]
    ratio = [p, 1-p] ./ old;
    upper = min(ratio(1), 1+epsilon) * adv(1);
    lower = max(ratio(2), 1-epsilon) * adv(2);
    data.ppo(end+1) = struct('p', p, 'ratioUpper', ratio(1), ...
        'ratioLower', ratio(2), 'upper', upper, 'lower', lower, ...
        'mean', mean([upper, lower]));
end

% Robot x points forward, y to the left. Rotate +90 degrees and translate.
worldFromRobot = RpToTrans([0 -1 0; 1 0 0; 0 0 1], [3; 2; 0]);
robot = [0 1 1 2 2; 0 1 -1 1 -1; zeros(1, 5); ones(1, 5)];
world = worldFromRobot * robot;
data.world = struct('s', world(1:2, 1)', 'u', world(1:2, 2)', ...
    'd', world(1:2, 3)', 'upperEnd', world(1:2, 4)', 'lowerEnd', world(1:2, 5)');

fid = fopen(fullfile(here, 'policy-gradient.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(data));
assert(fclose(fid) == 0);
