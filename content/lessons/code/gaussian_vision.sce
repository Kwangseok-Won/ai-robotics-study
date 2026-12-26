sigma = 1 / sqrt(2 * log(2));
offsets = [-1, 0, 1];
weights = exp(-0.5 * (offsets / sigma).^2);
weights = weights / sum(weights);
kernel = weights' * weights;
mprintf("Stripes: %.5f %.5f\n", weights(2), 2 * weights(1));
mprintf("Dot center: %.5f\n", kernel(2, 2));

x = 1.0;
y = 0.0;
h = 1.0;
function z = light(u, v)
    z = exp(-(u*u + v*v) / 2);
endfunction
p = [x; y];
value = light(x, y);
gradient_vector = -value * p + 0.0;
H = value * (p * p' - eye(2, 2));
neighbors = light(x+h, y) + light(x-h, y) + light(x, y+h) + light(x, y-h);
mprintf("Gradient: %.5f %.5f\n", gradient_vector(1), gradient_vector(2));
mprintf("Mixed: %.5f\n", H(1, 2));
mprintf("Laplacian: %.5f\n", trace(H));
mprintf("Five points: %.5f\n", (neighbors - 4 * value) / h^2);
