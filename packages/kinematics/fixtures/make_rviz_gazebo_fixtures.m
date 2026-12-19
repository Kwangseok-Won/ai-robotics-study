% From packages/kinematics: octave-cli --quiet fixtures/make_rviz_gazebo_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% The physical laser stays 0.25 m ahead of base_link in both displays.
baseFromLaser = RpToTrans(eye(3), [0.25; 0; 0.40]);
wrongMount = RpToTrans(eye(3), [0; 0; 0.40]);
rounded = @(v) round(v * 1e13) / 1e13;
rows = {};
for baseX = [0.5, 1, 2, 3]
    worldFromBase = RpToTrans(eye(3), [baseX; 1; 0]);
    worldFromLaser = worldFromBase * baseFromLaser;
    origin = worldFromLaser * [0; 0; 0; 1];
    for angleDeg = [-30, -15, 0, 15, 30]
        rotation = MatrixExp3(VecToso3([0; 0; deg2rad(angleDeg)]));
        ray = rotation * [1; 0; 0];
        % A direction has homogeneous coordinate 0, so translations cancel.
        direction = worldFromLaser * [ray; 0];
        distance = (4 - origin(1)) / direction(1);
        assert(distance >= 0.1 && distance <= 6);
        point = [distance * ray; 1];
        correct = worldFromLaser * point;
        wrong = worldFromBase * wrongMount * point;
        assert(abs(correct(1) - 4) < 1e-12 && correct(2) >= -3 && correct(2) <= 5);
        assert(norm(correct - wrong - [0.25; 0; 0; 0]) < 1e-12);
        rows{end+1} = jsonencode(struct('baseX', baseX, 'angleDeg', angleDeg, ...
            'range', rounded(distance), 'correct', rounded(correct(1:3)), ...
            'wrong', rounded(wrong(1:3))));
    end
end
fid = fopen(fullfile(here, 'rviz-gazebo.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
