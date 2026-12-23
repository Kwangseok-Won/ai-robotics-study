// Three traps of angles: the mean, the direction of travel, and the turn.
// Scilab has no atan2. atan(y, x) with two arguments does the same.
readings = [177 179 -179 -177]; // four readings in degrees, try [173 175 177 179]

// 1. The mean of the readings. An arrow of length 1 stands for each reading,
//    and the mean arrow is the mean of their x parts and of their y parts.
c = mean(cosd(readings));
s = mean(sind(readings));
arrows = pmodulo(atan(s, c) * 180 / %pi, 360); // as an angle from 0 to 360
mprintf("mean of the numbers: %.2f deg\n", mean(readings));
mprintf("mean of the arrows:  %.2f deg, length %.4f\n", arrows, sqrt(c^2 + s^2));

// 2. Direction of travel from two positions (x east, y north, in metres).
first = [0 0];
second = [-3 4];
step = second - first;
east = atan(step(2), step(1)) * 180 / %pi;
compass = pmodulo(atan(step(1), step(2)) * 180 / %pi, 360);
ratio = atan(step(2) / step(1)) * 180 / %pi;
mprintf("\ndirection from east, counterclockwise: %.2f deg\n", east);
mprintf("compass course from north, clockwise:  %.2f deg\n", compass);
mprintf("arctan of dy/dx alone:                 %.2f deg\n", ratio);

// 3. How far to turn from -170 deg to 170 deg.
from = -170;
to = 170;
turn = to - from;
shortest = atan(sind(turn), cosd(turn)) * 180 / %pi;
mprintf("\nsubtracting the numbers: %.0f deg\n", turn);
mprintf("shortest turn:           %.0f deg\n", shortest);
