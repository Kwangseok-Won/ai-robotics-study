% Independent support balance and recursive inverse dynamics checks.
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
loads = [];
for h = [0.3 0.6]
  for a = 0:0.25:3
    normals = [1 1; -0.15 0.15] \ [1000; h*100*a];
    loads(end+1,:) = [h a normals'];
  end
end
dlmwrite(fullfile(here,'truck-loads.csv'),loads,'precision','%.14g');

% The origin of each link frame is at its center of mass.
M = cat(3, RpToTrans(eye(3),[0.5;0;0]), RpToTrans(eye(3),[1;0;0]), RpToTrans(eye(3),[0.5;0;0]));
G = repmat(diag([0.001 0.25 0.25 3 3 3]),1,1,2);
S = [0 0; 0 0; 1 1; 0 0; 0 -1; 0 0];
rows = [];
for deg = 0:5:90
  q = [0; deg*pi/180];
  for alpha = [-2 0 2]
    t = InverseDynamics(q,zeros(2,1),[1;alpha],zeros(3,1),zeros(6,1),M,G,S);
    check = ForwardDynamics(q,zeros(2,1),t,zeros(3,1),zeros(6,1),M,G,S);
    assert(norm(check-[1;alpha]) < 1e-9);
    rows(end+1,:) = [deg alpha t'];
  end
end
dlmwrite(fullfile(here,'elbow-torques.csv'),rows,'precision','%.14g');
