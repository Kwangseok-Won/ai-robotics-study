function t = temperature(point)
    t = 20 + point(1)^2 + 2 * point(2)^2;
endfunction

p = [1, 1];
d = [3, 4];
gradient_p = [2 * p(1), 4 * p(2)];
distance = norm(d);
velocity = d / 1;  // Cover d in one second at constant velocity.
mprintf("T(P) = %.2f C\n", temperature(p));
mprintf("distance = %.4f m\n", distance);
mprintf("initial rate = %.4f C/s\n", sum(gradient_p .* velocity));

if distance == 0 then
    mprintf("Zero displacement: no unit direction.\n");
else
    u = d / distance;
    mprintf("u = (%.4f, %.4f)\n", u(1), u(2));
    mprintf("slope = %.4f C/m\n", sum(gradient_p .* u));
    mprintf("h forward central\n");
    for h = [1, 0.5, 0.1, 0.01]
        ahead = temperature(p + h * u);
        behind = temperature(p - h * u);
        forward = (ahead - temperature(p)) / h;
        central = (ahead - behind) / (2 * h);
        mprintf("%.2f %.4f %.4f\n", h, forward, central);
    end
end
