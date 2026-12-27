// Rotate about (q, 0). The translation is (I - R) * [q; 0].
function pose = turn(q, t)
    pose = [cos(t), -sin(t), q * (1 - cos(t));
            sin(t),  cos(t), -q * sin(t);
            0,       0,      1];
endfunction

homePose = eye(3, 3);
homePose(1, 3) = 2.2;
axes_x = [0, 1, 1.8];
cases = [0 0 0; 0 90 0; 90 -90 0; 30 45 -60];
mprintf("angles (deg)     space (m)       body (m)        wrong (m)\n");
for k = 1:size(cases, 1)
    angles = cases(k, :);
    space = eye(3, 3);
    body = homePose;
    for i = 1:3
        t = angles(i) * %pi / 180;
        space = space * turn(axes_x(i), t);
        body = body * turn(axes_x(i) - 2.2, t);
    end
    wrong = homePose * space;
    space = space * homePose;
    if norm(space - body) > 1e-12 then error("Frame mismatch"); end
    mprintf("%3d %3d %3d", angles);
    for tip = [space(1:2, 3), body(1:2, 3), wrong(1:2, 3)]
        mprintf(" %7.4f %7.4f", tip(1), tip(2));
    end
    mprintf("\n");
end
