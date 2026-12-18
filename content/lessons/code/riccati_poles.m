% Y = -u'/u. Integrate [u; u'] and bracket each sign change.
gridX = (0:4250)/1000;
opts = odeset('RelTol', 1e-11, 'AbsTol', 1e-13);
printf(' a       x1       x2       x3\n');
for a = -1:1
  [~, z] = ode45(@(x,z) [z(2); -x^2*z(1)], gridX, [1; -a], opts);
  u = z(:,1).';
  k = find(u(1:end-1).*u(2:end) < 0);
  assert(numel(k) == 3);
  rootsX = gridX(k) - 0.001*u(k)./(u(k+1)-u(k));
  printf('%2d %.6f %.6f %.6f\n', a, rootsX);
end
