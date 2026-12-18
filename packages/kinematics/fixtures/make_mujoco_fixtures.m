% Run from the repository root with GNU Octave:
%   octave-cli --quiet packages/kinematics/fixtures/make_mujoco_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Each row is [step, q1, q2, q3] from the MuJoCo 4.2.0 WASM lesson.
% Start at rest and convert qpos from radians to degrees after each indicated step.
recorded = [
  0     0 0 0;
  1    -0.014134232422572363 0.0685734132936179 -0.18057321287551306;
  50   -0.01992556577740004 10.756122959450563 -19.984844587258163;
  500  35.55295988784952 46.296108231312914 -58.66666487311588;
  2500 29.999912674793677 44.99996910507216 -60.000003717555465
];

% Independent forward kinematics from Modern Robotics, Chapter 4.
L = [1 0.8 0.4];
M = eye(4);
M(1,4) = sum(L);
S = [0 0 0; 0 0 0; 1 1 1; 0 0 0; 0 -L(1) -sum(L(1:2)); 0 0 0];
target = [30 45 -60];
T = FKinSpace(M, S, deg2rad(target'));
goal = T(1:2,4);
samples = {};
for row = recorded'
    step = row(1);
    q = row(2:4);
    T = FKinSpace(M, S, deg2rad(q));
    tip = T(1:2,4);
    samples{end+1} = jsonencode(struct('step', step, 'time', 0.002 * step, ...
        'thetaDeg', q, 'tip', tip, 'error', norm(tip - goal)));
end
fid = fopen(fullfile(here, 'mujoco.json'), 'w');
assert(fid >= 0);
fprintf(fid, '{"lengths":%s,\n"target":%s,\n"samples":[\n%s\n]}\n', ...
        jsonencode(L), jsonencode(struct('thetaDeg', target, 'tip', goal)), ...
        strjoin(samples, ",\n"));
assert(fclose(fid) == 0);
