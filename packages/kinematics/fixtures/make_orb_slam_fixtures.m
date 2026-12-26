% From packages/kinematics: octave-cli --quiet fixtures/make_orb_slam_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Intersect the two camera rays independently of the depth formula.
data = struct('fx', 400, 'baseline', 0.12, 'cx', 320, 'cy', 240, 'uLeft', 360);
ray = @(u) [data.fx, data.cx - u];
triangulate = @(u) [ray(data.uLeft); ray(u)] \ [0; data.fx * data.baseline];

% Compare the full 3D optical frame with the lesson's horizontal projection.
baseFromCamera = RpToTrans([0 0 1; -1 0 0; 0 -1 0], zeros(3, 1));
rotation = [0 -1 0; 1 0 0; 0 0 1];
mapFromBase = RpToTrans(rotation, [3; 2; 0]);
odomFromBase = RpToTrans(rotation, [2; 1; 0]);
mapFromOdom = mapFromBase * TransInv(odomFromBase);
data.mapFromOdom = mapFromOdom([1 2 4], [1 2 4]);

data.cases = struct([]);
for right = [336, 348, 354]
    point = triangulate(right);
    plus = triangulate(right - 1);
    minus = triangulate(right + 1);
    base = baseFromCamera * [point(1); 0; point(2); 1];
    world = mapFromBase * base;
    assert(norm(world - mapFromOdom * odomFromBase * base) < 1e-12);
    item = struct('uRight', right, 'disparity', data.uLeft - right, ...
        'depth', point(2), 'x', point(1), ...
        'depthPlusOne', plus(2), 'depthMinusOne', minus(2), ...
        'base', base(1:2)', 'map', world(1:2)');
    data.cases(end + 1) = item;
end
fid = fopen(fullfile(here, 'orb-slam.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(data));
assert(fclose(fid) == 0);
