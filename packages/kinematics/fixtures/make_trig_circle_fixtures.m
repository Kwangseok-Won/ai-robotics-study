% Rotate a unit axis with the Modern Robotics exponential, then scale it.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
rows = [];
for degrees = 0:15:360
    angle = degrees * pi / 180;
    R = MatrixExp3(VecToso3([0; 0; angle]));
    R(abs(R) < 1e-12) = 0;
    c = R(1,1); s = R(2,1);
    slope = NaN;
    if c ~= 0
        slope = s/c;
    end
    for r = 0:0.5:2
        p = R * [r;0;0];
        bearing = NaN;
        if r > 0
            bearing = atan2d(p(2),p(1));
        end
        rows(end+1,:) = [degrees,r,angle,c,s,p(1),p(2),slope,r*angle,asind(s),bearing];
    end
end
dlmwrite(fullfile(here,'trig-circle.csv'),rows,'precision','%.15g');
