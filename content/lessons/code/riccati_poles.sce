// Y = -u'/u. Integrate [u; u'] and bracket each sign change.
function dz = model(x, z)
  dz = [z(2); -x^2*z(1)];
endfunction
gridX = (0:4250)/1000;
mprintf(' a       x1       x2       x3\n');
for a = -1:1
  z = ode([1; -a], 0, gridX, 1e-11, 1e-13, model);
  u = z(1,:);
  k = find(u(1:$-1).*u(2:$) < 0);
  if size(k, '*') <> 3 then error('Expected three zeros.'); end
  rootsX = gridX(k) - 0.001*u(k)./(u(k+1)-u(k));
  mprintf('%2d %.6f %.6f %.6f\n', a, rootsX);
end
