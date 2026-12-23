// Distance and first course of three routes, by formulas and by vectors.

function [c, course] = by_formulas(p, q)
    // p and q are [latitude longitude] in degrees; c and course in degrees.
    d = %pi / 180;
    lat1 = p(1) * d;  lat2 = q(1) * d;  C = (q(2) - p(2)) * d;
    h = sin((lat2 - lat1) / 2)^2 + cos(lat1) * cos(lat2) * sin(C / 2)^2;
    c = 2 * asin(sqrt(h)) / d;
    east = sin(C) * cos(lat2);
    north = cos(lat1) * sin(lat2) - sin(lat1) * cos(lat2) * cos(C);
    course = pmodulo(atan(east, north) / d, 360);
endfunction

function [c, course] = by_vectors(p, q)
    d = %pi / 180;
    lat = p(1) * d;  lon = p(2) * d;
    u = [cos(lat) * cos(lon), cos(lat) * sin(lon), sin(lat)];
    v = [cos(q(1) * d) * cos(q(2) * d), cos(q(1) * d) * sin(q(2) * d), ..
         sin(q(1) * d)];
    c = atan(norm(cross(u, v)), sum(u .* v)) / d;
    north = [-sin(lat) * cos(lon), -sin(lat) * sin(lon), cos(lat)];
    east = [-sin(lon), cos(lon), 0];
    course = pmodulo(atan(sum(v .* east), sum(v .* north)) / d, 360);
endfunction

R = 6371;   // mean radius of the Earth in km
km = R * %pi / 180;  // length of one degree of arc
tilt = 60;  // tilt of the camera in degrees: try 0, 30 and 80
names = ["Seoul - Busan", "Incheon - Los Angeles", "Incheon - Jeju"];
from = [37.567 126.967; 37.469 126.451; 37.469 126.451];
to = [35.100 129.033; 33.938 -118.387; 33.511 126.493];
for i = 1:3
    [c, course] = by_formulas(from(i, :), to(i, :));
    [c2, course2] = by_vectors(from(i, :), to(i, :));
    mprintf("%s\n", names(i));
    mprintf("  formulas: %8.2f km, course %6.2f deg\n", km * c, course);
    mprintf("  vectors:  %8.2f km, course %6.2f deg\n", km * c2, course2);
end
[turn, course] = by_formulas([tilt 0], [tilt 40]);
mprintf("camera at tilt %d deg, pan 0 to 40 deg: the view turns %.3f deg\n", ..
        tilt, turn);
