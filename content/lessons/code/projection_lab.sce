example = [1 1; 1 2] \ [5; 8];
mprintf("Davis = %.3f %.3f\n", example(1), example(2));
for east = [1.8, 2.0, 2.2]
    r = [east; east] - [2.1; 1.9];
    mprintf("East %.1f, sum of squares = %.3f\n", east, r' * r);
end
A = [2 0; -1 1; 0 2];
b = [1; 0; -1];
p = A \ b;
r = A * p - b;
mprintf("VMLS = %.3f %.3f, sum of squares = %.3f\n", p(1), p(2), r' * r);
A = [3 -1; 1 2; 2 1];
b = [4; 0; 1];
p = A \ b;
mprintf("Nicholson = %.3f %.3f\n", p(1), p(2));
