% ILA 6e, preface. Compare a two-column motion with a redundant third command.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
A = [2 1; 3 4; 1 2];
B = [A, A * [1;1]];
assert(rank(B) == 2 && rank([B, [0;0;-1]]) == 3);
normal = VecToso3(A(:,1)) * A(:,2);
rows = [];
for c = -2:0.5:2
    for d = -2:0.5:2
        for t = 0:0.5:1
            command = [c;d;0] + t * [-1;-1;1];
            p = B * command;
            assert(isequal(p, A * [c;d]));
            % Reuse the same samples for the two-button rank lab, with s=t.
            D = [A(:,1), A * [t;1-t]];
            rows(end+1,:) = [c,d,t,command',p',normal' * p,rank(D),D(:,2)',(D * [c;d])'];
        end
    end
end
dlmwrite(fullfile(here, 'linear-algebra.csv'), rows, 'precision', '%.14g');
