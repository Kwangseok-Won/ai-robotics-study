% Compare the signs of the three radii by rotating the unit x-axis.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
data = [];
for theta = [45 60 90 180 300 420 540]
    row = theta;
    for angle = [theta/2 theta 2*theta]
        tip = MatrixExp3(VecToso3([0; 0; deg2rad(angle)])) * [1; 0; 0];
        slope = NaN;
        if mod(angle, 180) ~= 90
            slope = tip(2)/tip(1);
        end
        row = [row angle tip(1:2)' slope];
    end
    data(end+1,:) = row;
end
dlmwrite(fullfile(here, 'trig-signs.csv'), data, 'precision', '%.16g');
