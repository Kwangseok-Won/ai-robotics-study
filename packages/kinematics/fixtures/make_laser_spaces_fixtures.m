% Compute the closest reachable point independently by least squares and
% check its normal using Modern Robotics. Use the pseudoinverse to find the
% shortest command, then move along the nullspace while preserving the target.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
A = [2 1;3 4;1 2];
B = [A, A*[1;1]];
D = [B, [0;0;-1]];
expectedRanks = [2,2,3];
for n=2:4
    assert(rank(D(:,1:n)) == expectedRanks(n-1));
end
b = [0;0;1];
p = A*(A\b);
normal = VecToso3(A(:,1))*A(:,2);
assert(norm((b-p) - normal*(normal'*b)/(normal'*normal)) < 1e-12);
q = pinv(B)*[5;10;4];
rows = [];
for t=0:0.05:2
    trial = t*p;
    u = q + (t-1)*[-1;-1;1];
    rows(end+1,:) = [t,trial',norm(b-trial),u',u'*u];
end
dlmwrite(fullfile(here, 'laser-spaces.csv'), rows, 'precision', '%.15g');
