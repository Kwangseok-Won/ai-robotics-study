% From packages/kinematics: octave-cli --quiet fixtures/make_robot_digital_twin_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Find the point on WGS84 whose outward normal is the local up direction.
lon = 127;
lat = 37;
a = 6378137;
b = a * (1 - 1 / 298.257223563);
radii = [a; a; b];
up = [cosd(lat)*cosd(lon); cosd(lat)*sind(lon); sind(lat)];
origin = radii.^2 .* up / norm(radii .* up);
east = [-sind(lon); cosd(lon); 0];
north = cross(up, east);
ecefFromEnu = RpToTrans([east, north, up], origin);

% Rotate the robot about the vertical line through the center (0, 20, 0).
axisTwist = ScrewToAxis([0;20;0], [0;0;1], 0);
rows = {};
for time = [0, 2.5, 5, 10, 15, 20, 27.5, 30, 39.125, 40]
    yaw = deg2rad(9 * time);
    enuFromRobot = MatrixExp6(VecTose3(axisTwist * yaw));
    ecefFromRobot = ecefFromEnu * enuFromRobot;
    assert(norm(enuFromRobot(1:3,1) - [cos(yaw); sin(yaw); 0]) < 1e-12);
    rows{end+1} = jsonencode(struct('time', time, 'yaw', yaw, ...
        'east', enuFromRobot(1,4), 'north', enuFromRobot(2,4), ...
        'x', ecefFromRobot(1,4), 'y', ecefFromRobot(2,4), 'z', ecefFromRobot(3,4)));
end
fid = fopen(fullfile(here, 'robot-digital-twin.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
