% Replay one range sample with the correct pose or the latest pose.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
Tbl = RpToTrans(eye(3), [0.25; 0; 0.4]);
rows = [];
for delay = [0 0.5 1]
    for latest = [0 1]
        t = 10 + delay * latest;
        Tmb = RpToTrans(eye(3), [1 + (t - 10); 1; 0]);
        Tml = Tmb * Tbl;
        hit = Tml * [2.75; 0; 0; 1];
        rows(end+1,:) = [delay latest t Tmb(1,4) Tml(1,4) 2.75 hit(1) hit(1)-4];
    end
end
dlmwrite(fullfile(here,'tf-wall.csv'), rows, 'precision', '%.16g');
