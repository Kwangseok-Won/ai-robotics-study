// Base coordinates in metres. The camera branches off the upper link.
function pose = joint(x, t)
    pose = [cos(t), -sin(t), x; sin(t), cos(t), 0; 0, 0, 1];
endfunction
cases = [0 0; 0 90; 90 -90; 30 60];
mprintf(" a   b     elbow (m)         tip (m)       camera (m)\n");
for k = 1:size(cases, 1)
    a = cases(k, 1);
    b = cases(k, 2);
    upper = joint(0, a * %pi / 180);
    forearm = upper * joint(1, b * %pi / 180);
    elbow = forearm * [0; 0; 1];
    tip = forearm * [0.8; 0; 1];
    camera = upper * [0.5; 0.2; 1];
    mprintf("%2d %3d", a, b);
    for p = [elbow, tip, camera]
        mprintf(" %7.4f %7.4f", p(1), p(2));
    end
    mprintf("\n");
end
