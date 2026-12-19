// Tangent plane and one gradient step.
function value = f(p)
  value = 4*p(1)^2 + p(2)^2;
endfunction
p = [1; 1];
g = [8*p(1); 2*p(2)];
h = [0.1; -0.1];
mprintf('gradient = (%g, %g)\n', g(1), g(2));
mprintf('linear = %.2f\n', f(p) + g'*h);
mprintf('actual = %.2f\n', f(p+h));
mprintf('eta     x     y     f\n');
for eta = [0.1 0.2 0.25 0.3]
  q = p - eta*g;
  mprintf('%.2f %5.2f %5.2f %5.2f\n', eta, q(1), q(2), f(q));
end

// Planar 2R arm. Angles in radians, lengths in metres.
a = 30*%pi/180;
mprintf('\ndeg   det(J)   major   minor\n');
for deg = [0 1 10 90 135]
  b = a + deg*%pi/180;
  u = 0.8*cos(b);
  v = 0.8*sin(b);
  J = [-sin(a)-v, -v; cos(a)+u, u];
  d = det(J);
  if abs(d) < 1e-14 then
    d = 0;
  end
  s = svd(J);
  mprintf('%3d %8.4f %7.4f %7.4f\n', deg, d, s(1), s(2));
end
