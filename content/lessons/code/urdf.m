% Base coordinates in metres. The camera branches off the upper link.
joint = @(x, t) [cos(t), -sin(t), x; sin(t), cos(t), 0; 0, 0, 1];
cases = [0 0; 0 90; 90 -90; 30 60];
printf(" a   b     elbow (m)         tip (m)       camera (m)\n");
for k = 1:rows(cases)
    a = cases(k, 1);
    b = cases(k, 2);
    upper = joint(0, a * pi / 180);
    forearm = upper * joint(1, b * pi / 180);
    elbow = forearm * [0; 0; 1];
    tip = forearm * [0.8; 0; 1];
    camera = upper * [0.5; 0.2; 1];
    printf("%2d %3d", a, b);
    printf(" %7.4f %7.4f", elbow(1:2), tip(1:2), camera(1:2));
    printf("\n");
end
