% Run with octave-cli --quiet fixtures/make_ml_basics_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% In the robot frame, the dock is the origin of the world frame.
x = (-2:1:2)';
y = zeros(size(x));
for i = 1:length(x)
    T = RpToTrans(eye(3), [x(i); 0; 0]);
    dock = TransInv(T) * [0; 0; 0; 1];
    y(i) = norm(dock(1:3));
end
train = [1, 3, 5];
val = [2, 4];
rows = [];
for relu = [0, 1]
    if relu
        features = [max(-x, 0), max(x, 0)];
    else
        features = [x, ones(size(x))];
    end
    for rate = [3/8, 3/16]
        weights = zeros(2, 1);
        for step = 0:8
            errors = features * weights - y;
            rows(end+1,:) = [relu, rate, step, weights', ...
                mean(errors(train).^2), mean(errors(val).^2)];
            gradient = 2 * features(train,:)' * errors(train) / length(train);
            weights = weights - rate * gradient;
        end
    end
end
dlmwrite(fullfile(here, 'ml-basics.csv'), rows, 'precision', '%.17g');

% Check the three gradients independently by centered finite differences.
% The positive training example keeps both activation functions above zero.
network = @(w,t) w(3)*max(0,w(2)*max(0,w(1)*t));
loss = @(w) (network(w,x(5))-y(5))^2;
w = [0.5, 1, 1];
delta = eye(3)/1024;
for i = 1:3
    g(i) = (loss(w+delta(i,:))-loss(w-delta(i,:)))/(2*delta(i,i));
end
next = w-g/16;
dlmwrite(fullfile(here, 'ml-backprop.csv'), ...
    [g, next, loss(w), network(next,x(5)), loss(next), network(next,x(1))], ...
    'precision', '%.17g');
