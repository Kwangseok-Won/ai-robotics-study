% Rotate about (q, 0). The translation is (I - R) * [q; 0].
turn = @(q, t) [cos(t), -sin(t), q * (1 - cos(t));
                sin(t),  cos(t), -q * sin(t);
                0,       0,      1];

home = eye(3);
home(1, 3) = 2.2;
axes_x = [0, 1, 1.8];
cases = [0 0 0; 0 90 0; 90 -90 0; 30 45 -60];
printf("angles (deg)     space (m)       body (m)        wrong (m)\n");
for k = 1:rows(cases)
    angles = cases(k, :);
    space = eye(3);
    body = home;
    for i = 1:3
        t = angles(i) * pi / 180;
        space = space * turn(axes_x(i), t);
        body = body * turn(axes_x(i) - 2.2, t);
    end
    wrong = home * space;
    space = space * home;
    assert(norm(space - body) < 1e-12);
    printf("%3d %3d %3d", angles);
    printf(" %7.4f %7.4f", space(1:2, 3), body(1:2, 3), wrong(1:2, 3));
    printf("\n");
end
