closed = 0;    // corridor that is closed today: 0 for none, or 1 to 6

// Junctions 1 to 4 are P Q R S. One row for each corridor: from, to, metres.
corridors = [1 2 6; 2 3 4; 3 4 6; 1 4 26; 2 3 12; 1 4 32];
names = ["P" "Q" "R" "S"];
if closed > 0 then
  corridors(closed, :) = [];
end

// A counts the corridors between two junctions, dist holds the shortest distances.
A = zeros(4, 4);
dist = 1000 * (1 - eye(4, 4));
for row = 1:size(corridors, 1)
  a = corridors(row, 1);
  b = corridors(row, 2);
  A(a, b) = A(a, b) + 1;
  A(b, a) = A(a, b);
  dist(a, b) = min(dist(a, b), corridors(row, 3));
  dist(b, a) = dist(a, b);
end
for k = 1:4
  dist = min(dist, dist(:, k) * ones(1, 4) + ones(4, 1) * dist(k, :));
end

degree = sum(A, 2);
odd = find(modulo(degree, 2) == 1);
total = sum(corridors(:, 3));
mprintf("all corridors %d m\n", total);
mprintf("degrees P %d, Q %d, R %d, S %d\n", degree');

// All ways to pair up the odd junctions: three for four of them, one for two.
if length(odd) == 4 then
  pairings = [1 2 3 4; 1 3 2 4; 1 4 2 3];
else
  pairings = [1 2];
end
best = 1000;
for i = 1:size(pairings, 1)
  extra = 0;
  for j = 1:2:size(pairings, 2)
    a = odd(pairings(i, j));
    b = odd(pairings(i, j + 1));
    extra = extra + dist(a, b);
    mprintf("%s-%s %d m, ", names(a), names(b), dist(a, b));
  end
  mprintf("again %d m\n", extra);
  best = min(best, extra);
end
mprintf("shortest patrol %d m\n", total + best);
