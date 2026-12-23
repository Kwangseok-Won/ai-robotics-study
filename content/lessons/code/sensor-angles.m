% Three traps of angles: the mean, the direction of travel, and the turn.
readings = [177 179 -179 -177]; % four readings in degrees, try [173 175 177 179]

% 1. The mean of the readings. An arrow of length 1 stands for each reading,
%    and the mean arrow is the mean of their x parts and of their y parts.
c = mean(cosd(readings));
s = mean(sind(readings));
arrows = mod(atan2(s, c) * 180 / pi, 360); % as an angle from 0 to 360
printf("mean of the numbers: %.2f deg\n", mean(readings));
printf("mean of the arrows:  %.2f deg, length %.4f\n", arrows, hypot(c, s));

% 2. Direction of travel from two positions (x east, y north, in metres).
first = [0 0];
second = [-3 4];
step = second - first;
east = atan2(step(2), step(1)) * 180 / pi;
compass = mod(atan2(step(1), step(2)) * 180 / pi, 360);
ratio = atan(step(2) / step(1)) * 180 / pi;
printf("\ndirection from east, counterclockwise: %.2f deg\n", east);
printf("compass course from north, clockwise:  %.2f deg\n", compass);
printf("arctan of dy/dx alone:                 %.2f deg\n", ratio);

% 3. How far to turn from -170 deg to 170 deg.
from = -170;
to = 170;
turn = to - from;
shortest = atan2(sind(turn), cosd(turn)) * 180 / pi;
printf("\nsubtracting the numbers: %.0f deg\n", turn);
printf("shortest turn:           %.0f deg\n", shortest);
