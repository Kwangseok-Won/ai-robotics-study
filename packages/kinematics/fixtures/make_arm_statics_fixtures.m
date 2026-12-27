% World force at the tip and free moment, applied to the environment.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
S = [0 0 1 0 0 0; 0 0 1 0 -1 0]';
M = RpToTrans(eye(3), [1.8; 0; 0]);
B = Adjoint(TransInv(M)) * S;
samples = [];
for a = [-45 0 30 90]
    for b = [-90 -30 0 60 90 180]
        q = deg2rad([a; b]);
        T = FKinSpace(M, S, q);
        Js = JacobianSpace(S, q);
        Jb = JacobianBody(B, q);
        for load_tip = [2 3 0; 2 3 1; 0 3 0; 2 0 0; 0 0 1; -1 -2 -0.5]'
            f = [load_tip(1:2); 0];
            Fb = [0; 0; load_tip(3); T(1:3, 1:3)' * f];
            Fs = Adjoint(TransInv(T))' * Fb;
            tau = Js' * Fs;
            assert(norm(tau - Jb' * Fb) < 1e-12);
            samples(end + 1, :) = [a, b, load_tip', Fs(3:5)', Fb(3:5)', tau'];
        end
    end
end
dlmwrite(fullfile(here, 'arm-statics.csv'), samples, 'precision', '%.16g');
