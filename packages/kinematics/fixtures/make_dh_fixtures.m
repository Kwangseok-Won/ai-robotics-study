% Use four rigid transformations to check the modified DH row.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
turn = @(axis, angle) RpToTrans(MatrixExp3(VecToso3(axis * deg2rad(angle))), zeros(3,1));
move = @(p) RpToTrans(eye(3), p);
X = [1;0;0]; Z = [0;0;1];
cases = [];
for alpha = [0 90]
  for d = 0:2
    for phi = [0 90]
      T = turn(X,alpha) * move(2*X) * move(d*Z) * turn(Z,phi);
      M = T * [1;0;0;1];
      cases(end+1,:) = [alpha d phi T(1:3,4)' M(1:3)'];
    end
  end
end
tip = turn(Z,90) * move(2*X) * turn(Z,-90) * [1;0;0;1];
assert(norm(tip - [1;2;0;1]) < 1e-10);
dlmwrite(fullfile(here,'dh.csv'), cases, 'precision', '%.16g');
% Compare the two frame sensors through a half turn.
cases = [];
for phi = 0:10:180
  T = turn(X,90) * move(2*X) * move(Z) * turn(Z,phi);
  M = T * [1;0;0;1];
  cases(end+1,:) = [phi T(1:3,4)' M(1:3)'];
end
dlmwrite(fullfile(here, 'dh-sweep.csv'), cases, 'precision', '%.16g');
