% Verify the two UC Davis examples, Nicholson 5.6.1, and VMLS Figure 12.1.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
assert(isequal([1 1;1 2] \ [5;8], [2;3]));
assert(isequal([1 0 7 0;0 1 3 0;0 0 0 1] * [4 -3;1 -2;0 1;2 2], [4 4;1 1;2 2]));
A = [3 -1;1 2;2 1];
b = [4;0;1];
p = A \ b;
assert(norm(83*p-[87;-56]) < 1e-10);
assert(norm(83*(A*p-b)-[-15;-25;35]) < 1e-10);
A = [2 0;-1 1;0 2];
b = [1;0;-1];
p = A \ b;
assert(norm(p-[1;-1]/3) < 1e-10);
normal = VecToso3(A(:,1))*A(:,2);
assert(norm(normal*(normal' * b)/(normal' * normal) - (b-A*p)) < 1e-10);
points = [[0.5;-0.5], p, [0;0]];
rows = [];
for k=1:3
    x = 1.6 + 0.2*k;
    r = [1;1]*x - [2.1;1.9];
    q = points(:,k);
    rows(end+1,:) = [x, r', sum(r), r'*r, q', norm(A*q-b)^2];
end
dlmwrite(fullfile(here,'projection-lab.csv'),rows,'precision','%.14g');
