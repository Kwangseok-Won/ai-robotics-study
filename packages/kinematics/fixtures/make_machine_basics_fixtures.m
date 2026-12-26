% From repo root: octave-cli --quiet packages/kinematics/fixtures/make_machine_basics_fixtures.m
% MR skew matrices apply the drum's angular velocity to a point on the rim
% and compute the moment of the downward force at the same point.
folder = fileparts(mfilename('fullpath'));
addpath(fullfile(folder, '../../../third_party/modern-robotics/matlab'));
fid = fopen(fullfile(folder, 'machine-basics.csv'), 'w');
fprintf(fid, 'ratio,mass,radius,efficiency,torque,speed,motorTorque,loss,meets\n');
for values = [2, 0.04, 0.8; 3, 0.04, 0.8; 2, 0.02, 0.8; ...
              2, 0.04, 0.6; 1, 0.04, 1; 2, 0.05, 0.8]'
    mass = values(1);
    radius = values(2);
    efficiency = values(3);
    point = [radius; 0; 0];
    force = [0; -9.81 * mass; 0];
    torque = norm(VecToso3(point) * force);
    for teeth = [40, 80, 120]
        velocity = VecToso3([0; 0; 12 * 20 / teeth]) * point;
        output = -dot(force, velocity);
        motor = output / efficiency;
        meets = motor <= 3.6 && norm(velocity) * 12 >= 1.2;
        fprintf(fid, '%d,%g,%g,%g,%.12g,%.12g,%.12g,%.12g,%d\n', ...
                teeth / 20, values, torque, norm(velocity), motor / 12, motor - output, meets);
    end
end
fclose(fid);
