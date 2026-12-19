x = [3; -4];
printf('L1 = %g\n', norm(x, 1));
printf('L2 = %g\n', norm(x, 2));
printf('Linf = %g\n', max(abs(x)));

% One mutually exclusive choice.
z = [2; 1; 0.1];
printf('\n   T       A       B       C\n');
for T = [0.5 1 2 10]
  w = exp((z - max(z))/T);
  p = w/sum(w);
  printf('%4.1f %7.4f %7.4f %7.4f\n', T, p(1), p(2), p(3));
end

% Three independent yes/no scores.
s = 1 ./ (1 + exp(-z));
printf('sigmoid %.4f %.4f %.4f\n', s(1), s(2), s(3));
printf('sum = %.4f\n', sum(s));

% Prior 0.5, three conditionally independent observations.
odds = 0.5/(1-0.5);
for k = 1:3
  odds = odds * (7/3);
  printf('occupied %d: %.6f\n', k, odds/(1+odds));
end
