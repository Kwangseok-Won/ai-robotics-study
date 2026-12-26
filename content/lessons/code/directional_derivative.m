temperature = @(point) 20 + point(1)^2 + 2 * point(2)^2;
p = [1, 1];
d = [3, 4];
gradient_p = [2 * p(1), 4 * p(2)];
distance = norm(d);
velocity = d / 1;  % Cover d in one second at constant velocity.
printf("T(P) = %.2f C\n", temperature(p));
printf("distance = %.4f m\n", distance);
printf("initial rate = %.4f C/s\n", dot(gradient_p, velocity));

if distance == 0
    printf("Zero displacement: no unit direction.\n");
else
    u = d / distance;
    printf("u = (%.4f, %.4f)\n", u(1), u(2));
    printf("slope = %.4f C/m\n", dot(gradient_p, u));
    printf("h forward central\n");
    for h = [1, 0.5, 0.1, 0.01]
        ahead = temperature(p + h * u);
        behind = temperature(p - h * u);
        forward = (ahead - temperature(p)) / h;
        central = (ahead - behind) / (2 * h);
        printf("%.2f %.4f %.4f\n", h, forward, central);
    end
end
