% From packages/kinematics: octave-cli --quiet fixtures/make_opennav_fixtures.m
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));

% Image axes point right, down and into the floor. Scale pixels to metres
% before applying the rigid transform from the image plane to the map.
worldFromImage = RpToTrans(diag([1, -1, -1]), [0; 7; 0]);
corners = {[400,200; 600,200; 600,500; 400,500], ...
           [400,100; 500,100; 500,200; 400,200]};
names = {'shelf', 'cart'};
[i, j] = ndgrid(0:9, 0:6);
indices = [i(:), j(:)];
centers = indices + 0.5;
for k = 1:2
    pixels = corners{k};
    points = worldFromImage * [pixels' / 100; zeros(1,4); ones(1,4)];
    world = points(1:2,:)';
    inside(:,k) = inpolygon(centers(:,1), centers(:,2), world(:,1), world(:,2));
    % Keep even a single cell as a list of index pairs in JSON.
    cells = num2cell(indices(inside(:,k),:), 2);
    data.(names{k}) = struct('pixels', pixels, 'world', world, 'cells', {cells});
end
assert(isequal(sum(inside, 1), [6, 1]));

% Queue-based BFS on the graph of cell centres one metre apart.
data.start = [1.5, 4.5];
data.goal = [8.5, 4.5];
start = find(all(centers == data.start, 2));
goal = find(all(centers == data.goal, 2));
cases = {'withoutCart', 'withCart'};
for k = 1:2
    blocked = any(inside(:,1:k), 2);
    distance = inf(size(blocked));
    distance(start) = 0;
    queue = start;
    while ~isempty(queue)
        current = queue(1);
        queue(1) = [];
        adjacent = sum(abs(centers - centers(current,:)), 2) == 1;
        next = find(adjacent & ~blocked & isinf(distance));
        distance(next) = distance(current) + 1;
        queue = [queue(:); next];
    end
    data.(cases{k}) = distance(goal);
end
assert(data.withoutCart == 9 && data.withCart == 11);
fid = fopen(fullfile(here, 'opennav.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '%s\n', jsonencode(data));
assert(fclose(fid) == 0);
