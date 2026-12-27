% Run with octave-cli --quiet packages/kinematics/fixtures/make_control_basics_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Closed-form samples of the ideal velocity servo. Measure the goal from
% the cart frame with Modern Robotics, including when the cart overshoots.
rows = [];
for h = [0.25, 0.125]
    for gain = 0:9
        for k = 0:8
            rho = 1 - h*gain;
            x = 1 - rho^k;
            goal = TransInv(RpToTrans(eye(3), [x; 0; 0])) * [1; 0; 0; 1];
            rows(end+1,:) = [gain, h, k, rho, x, goal(1), gain*goal(1), 1-rho^(k+1)];
        end
    end
end
dlmwrite(fullfile(here, 'control-basics-velocity.csv'), rows, 'precision', '%.17g');

% Matrix exponential for exact constant force on a 1 kg cart.
h = 0.25;
transition = expm(h * [0 1 0; 0 0 1; 0 0 0]);
rows = [];
for mode = 1:3
    for load_n = [0, 1]
        limits = 0;
        if mode == 3 && load_n == 1
            limits = 0:2;
        end
        for limit = limits
            state = zeros(2, 1);
            area = 0;
            for k = 0:40
                err = 1 - state(1);
                terms = [4*err, (mode == 3)*2*area, -(mode > 1)*3*state(2)];
                request = sum(terms);
                u = request;
                if limit > 0
                    u = max(-1.5, min(1.5, request));
                end
                freeze = limit == 2 && abs(request) > 1.5 && sign(request) == sign(err);
                rows(end+1,:) = [mode, load_n, limit, k, state', area, terms, u, freeze];
                area = area + h*err*(~freeze);
                state = transition(1:2,:) * [state; u-load_n];
            end
        end
    end
end
dlmwrite(fullfile(here, 'control-basics.csv'), rows, 'precision', '%.17g');
