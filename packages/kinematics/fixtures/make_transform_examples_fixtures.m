% Modern Robotics example 3.23 and a classroom pinhole camera.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
T = RpToTrans(diag([-1 1 -1]), [4;0.4;0]);
F = Adjoint(TransInv(T))' * [0;0;0;0;1;0];
rows = [];
for w = -2:0.25:2
    Vb = [-w*[0;0;1]; cross([2;-1.4;0], [0;0;-w])];
    Vs = Adjoint(T)*Vb;
    rows(end+1,:) = [w Vb(4:5)' Vs(4:5)' F'*Vs];
end
dlmwrite(fullfile(here,'car-twist.csv'),rows,'precision','%.16g');
K = [160 0 160;0 160 160;0 0 1];
rows = [];
for k = [1 2]
    for s = (0:12)/20
        R = MatrixExp3(VecToso3([asin(s);0;0]));
        T = RpToTrans(R, [0;0;k*4]);
        P = T*[k*[-2 2;4 4;0 0];1 1];
        uv = K*P(1:3,:);
        uv = uv ./ uv(3,:);
        rows(end+1,:) = [s k P(3,2) norm(P(:,2)-P(:,1)) P(2,2) diff(uv(1,:)) uv(2,2)];
    end
end
dlmwrite(fullfile(here,'board-projection.csv'),rows,'precision','%.16g');
