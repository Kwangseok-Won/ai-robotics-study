% Reference values for the lesson on ROS 2 names. Run with GNU Octave:
%   octave-cli --no-gui --quiet make_ros2_names_fixtures.m
% Writes ros2-fleet.json next to this file.

here = fileparts(mfilename("fullpath"));

% Robots that send 750 bytes 20 times a second to all others, through one access point.
% Megabits of one second, then the seconds they take from a robot to the access point at
% 54 Mbit/s and from there to the other robots at 54 or at 1 Mbit/s.
robots = 2:25;
one_by_one = robots .* (robots - 1);
megabits = [one_by_one; robots] * 20 * 750 * 8 / 1e6;
each = megabits(1, :) / 54 + megabits(1, :) / 54;
all_slow = megabits(2, :) / 54 + megabits(2, :) / 1;
all_fast = megabits(2, :) / 54 + megabits(2, :) / 54;

% One point, 2 m ahead of robot A, placed with the pose of robot A and with that of robot B.
pose = @(x, y, degrees) [cosd(degrees), -sind(degrees), x; sind(degrees), cosd(degrees), y; 0, 0, 1];
seen = [2; 0; 1];
real_place = pose(1, 0, 0) * seen;
turns = 0:45:360;
wrong = zeros(numel(turns), 2);
apart = zeros(1, numel(turns));
for i = 1:numel(turns)
  place = pose(6, 1, turns(i)) * seen;
  wrong(i, :) = place(1:2)';
  apart(i) = norm(place - real_place);
end

record = struct("robots", robots, "copies", one_by_one, "each", each, ...
                "allSlow", all_slow, "allFast", all_fast, ...
                "real", real_place(1:2)', "turns", turns, "wrong", wrong, "apart", apart);
file = fopen(fullfile(here, "ros2-fleet.json"), "w");
fprintf(file, "%s\n", jsonencode(record));
fclose(file);
