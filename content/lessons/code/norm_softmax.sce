x = [3; -4];
mprintf('L1 = %g\n', norm(x, 1));
mprintf('L2 = %g\n', norm(x, 2));
mprintf('Linf = %g\n', max(abs(x)));

// One mutually exclusive choice.
z = [2; 1; 0.1];
mprintf('\n   T       A       B       C\n');
for T = [0.5 1 2 10]
  w = exp((z - max(z))/T);
  p = w/sum(w);
  mprintf('%4.1f %7.4f %7.4f %7.4f\n', T, p(1), p(2), p(3));
end

// Three independent yes/no scores.
s = 1 ./ (1 + exp(-z));
mprintf('sigmoid %.4f %.4f %.4f\n', s(1), s(2), s(3));
mprintf('sum = %.4f\n', sum(s));

// Prior 0.5, three conditionally independent observations.
odds = 0.5/(1-0.5);
for k = 1:3
  odds = odds * (7/3);
  mprintf('occupied %d: %.6f\n', k, odds/(1+odds));
end
