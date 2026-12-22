% From packages/kinematics: octave-cli --quiet fixtures/make_graph_routes_fixtures.m
%
% Reference values for src/graph-routes.ts, src/graph-routes-floor.ts and
% src/graph-routes-disc.ts, worked out another way:
%   - degrees from the incidence matrix, connected pieces from the rank of the Laplacian,
%   - all walks over the bridges with powers of the matrix that steps from one state (place,
%     bridges used) to the next,
%   - distances in a building with powers in the (min, +) algebra,
%   - the shortest patrol by trying every subset of corridors that is driven twice,
%   - routes through all cells of a floor by counting, step by step, the sets of cells that
%     are swept so far,
%   - loops around big cells from the rank of the incidence matrix (every hole and every
%     piece has one edge that goes around), turns from the arms of each big cell,
%   - spanning trees with Kirchhoff's determinant,
%   - the Gray code by reflection, the shift of an arm tip with the law of cosines.
1;

function out = num(value)
  out = strjoin(arrayfun(@(v) sprintf('%.17g', v), value(:)', 'UniformOutput', false), ', ');
end

function out = comma(i, last)
  out = ',';
  if i == last
    out = '';
  end
end

% One column per edge with a 1 at both ends.
function B = incidence(edges, nodes)
  count = rows(edges);
  B = accumarray([edges(:), [1:count, 1:count]'], 1, [nodes, count]);
end

% Pieces with at least one edge: zero eigenvalues of the Laplacian of these nodes.
function n = pieces(edges, nodes)
  B = incidence(edges, nodes);
  A = B * B' - diag(sum(B, 2));
  L = diag(sum(B, 2)) - A;
  used = sum(B, 2) > 0;
  n = sum(used) - rank(L(used, used));
end

% State = place + 4 * (bridges used as a binary number).
function [most, all, chance] = walks(edges, start)
  bridges = rows(edges);
  sets = 2^bridges;
  from = []; to = []; share = [];
  for set = 0:sets - 1
    for place = 1:4
      free = find(any(edges == place, 2)' & ~bitget(set, 1:bridges));
      for bridge = free
        other = sum(edges(bridge, :)) - place;
        from(end + 1) = place + 4 * set;
        to(end + 1) = other + 4 * (set + 2^(bridge - 1));
        share(end + 1) = 1 / numel(free);
      end
    end
  end
  Count = sparse(to, from, 1, 4 * sets, 4 * sets);
  Chance = sparse(to, from, share, 4 * sets, 4 * sets);
  count = sparse(start, 1, 1, 4 * sets, 1);
  weight = count;
  most = 0;
  for step = 1:bridges
    count = Count * count;
    weight = Chance * weight;
    if any(count)
      most = step;
    end
  end
  last = 4 * (sets - 1) + (1:4);
  all = full(sum(count(last)));
  chance = full(sum(weight(last)));
end

function D = distances(edges, metres, nodes)
  D = inf(nodes);
  D(1:nodes + 1:end) = 0;
  for i = 1:rows(edges)
    a = edges(i, 1); b = edges(i, 2);
    D(a, b) = D(b, a) = min(D(a, b), metres(i));
  end
  for i = 1:ceil(log2(nodes))
    D = squeeze(min(permute(D, [1, 3, 2]) + permute(D, [3, 2, 1]), [], 3));
  end
end

% Repeating a set of corridors is enough when every junction becomes even.
function best = least(edges, metres, nodes)
  corridors = rows(edges);
  subsets = bitget(repmat((0:2^corridors - 1)', 1, corridors), repmat(1:corridors, 2^corridors, 1));
  B = incidence(edges, nodes);
  odd = mod(sum(B, 2), 2);
  works = all(mod(subsets * B', 2) == odd', 2);
  best = min(subsets(works, :) * metres);
end

function lengths = pairs_of(D, odd)
  lengths = [];
  orders = perms(odd);
  first = orders(:, 1:2:end); second = orders(:, 2:2:end);
  % One order for each pairing: sorted inside the pairs and by the first of each pair.
  keep = all(first < second, 2) & all(diff(first, 1, 2) > 0, 2);
  for order = orders(keep, :)'
    lengths(end + 1) = sum(D(sub2ind(size(D), order(1:2:end), order(2:2:end))));
  end
  lengths = sort(lengths);
end

% Number of routes through all cells that start at each cell. A row of the table is a set
% of swept cells with the cell of the robot; equal rows are added up.
function [open, closed] = sweeps(rows_, columns, blocked)
  free = true(rows_, columns);
  for b = blocked'
    free(b(1) + 1, b(2) + 1) = false;
  end
  [r, c] = find(free);
  cells = numel(r);
  near = abs(r - r') + abs(c - c') == 1;
  open = 0;
  closed = 0;
  for start = 1:cells
    set = 2^(start - 1); robot = start; count = 1;
    for step = 2:cells
      next = [];
      for cell = 1:cells
        can = near(robot, cell) & ~bitget(set, cell);
        next = [next; set(can) + 2^(cell - 1), repmat(cell, sum(can), 1), count(can)];
      end
      if isempty(next)
        set = robot = count = zeros(0, 1);
        break;
      end
      [states, ~, where] = unique(next(:, 1:2), 'rows');
      count = accumarray(where, next(:, 3));
      set = states(:, 1);
      robot = states(:, 2);
    end
    open += sum(count);
    if start == 1
      closed = sum(count(near(robot, 1)));
    end
  end
  open /= 2;
  closed /= 2;
end

% Borders between big cells: right neighbour, then the one below, cell after cell.
function [edges, down] = borders(free)
  [m, n] = size(free);
  number = zeros(n, m);
  number(free') = 1:nnz(free);
  number = number';
  edges = zeros(0, 2);
  down = [];
  for row = 1:m
    for column = 1:n
      if ~free(row, column)
        continue;
      end
      if column < n && free(row, column + 1)
        edges(end + 1, :) = [number(row, column), number(row, column + 1)];
        down(end + 1) = 0;
      end
      if row < m && free(row + 1, column)
        edges(end + 1, :) = [number(row, column), number(row + 1, column)];
        down(end + 1) = 1;
      end
    end
  end
end

function n = trees(edges, nodes)
  B = incidence(edges, nodes);
  L = 2 * diag(sum(B, 2)) - B * B';
  n = round(det(L(2:end, 2:end)));
end

% Every piece has one edge around it and one around each of its holes.
function [loops, turns] = around(edges, down, nodes)
  count = rows(edges);
  loops = turns = zeros(1, 2^count);
  for set = 0:2^count - 1
    on = logical(bitget(set, 1:count));
    B = incidence(edges(on, :), nodes);
    B(cumsum(B) == 2 & B) = -1;
    pieces_ = nodes - rank(B);
    holes = sum(on) - nodes + pieces_;
    loops(set + 1) = pieces_ + holes;
    for cell = 1:nodes
      % Arms to the right, left, below and above.
      arms = [any(edges(on' & ~down', 1) == cell), any(edges(on' & ~down', 2) == cell), ...
              any(edges(on' & down', 1) == cell), any(edges(on' & down', 2) == cell)];
      straight = isequal(arms, [1 1 0 0]) || isequal(arms, [0 0 1 1]);
      turns(set + 1) += 2 + 2 * (sum(arms) == 0 || sum(arms) == 4) - 2 * straight;
    end
  end
end

function G = reflected(tracks)
  G = [0; 1];
  for i = 2:tracks
    G = [zeros(rows(G), 1), G; ones(rows(G), 1), flipud(G)];
  end
end

% Largest error at the border before each sector when changing bits may be read either way.
function worst = errors_of(table)
  sectors = rows(table);
  middle = ((1:sectors)' - 0.5) * 360 / sectors;
  worst = zeros(1, sectors);
  for sector = 1:sectors
    before = table(mod(sector - 2, sectors) + 1, :);
    after = table(sector, :);
    same = before == after;
    readable = all(table(:, same) == after(same), 2);
    off = abs(angle(exp(1i * pi / 180 * (middle - (sector - 1) * 360 / sectors)))) * 180 / pi;
    worst(sector) = max(off(readable));
  end
end

here = fileparts(mfilename('fullpath'));
fid = fopen(fullfile(here, 'graph-routes.json'), 'wb');

% 1. Bridges between the north bank, the south bank, the west and the east island.
seven = [1 3; 1 3; 2 3; 2 3; 3 4; 1 4; 2 4];
maps = {seven([1:4, 6, 7], :), seven, [seven; 1 2], [seven; 1 2; 3 4]};
fprintf(fid, '{\n  "bridges": [\n');
for i = 1:4
  edges = maps{i};
  most = all_ = chance = zeros(1, 4);
  for start = 1:4
    [most(start), all_(start), chance(start)] = walks(edges, start);
  end
  fprintf(fid, '    { "bridges": %d, "degrees": [%s], "pieces": %d, "most": [%s], "all": [%s], "chance": [%s] }%s\n', ...
    rows(edges), num(sum(incidence(edges, 4), 2)), pieces(edges, 4), num(most), num(all_), num(chance), comma(i, 4));
end

% 2. Buildings.
hall = [1 2; 2 3; 3 4; 1 4; 2 3; 1 4];
hall_metres = [6; 4; 6; 5 + 16 + 5; 4 + 4 + 4; 8 + 16 + 8];
number = @(row, column) 4 * (row - 1) + column;
office = zeros(0, 2);
office_metres = [];
for row = 1:3
  for column = 1:3
    office(end + 1, :) = [number(row, column), number(row, column + 1)];
    office_metres(end + 1, 1) = [6, 4, 8](column);
  end
end
for column = 1:4
  for row = 1:2
    office(end + 1, :) = [number(row, column), number(row + 1, column)];
    office_metres(end + 1, 1) = [3, 5](row);
  end
end
fprintf(fid, '  ],\n  "buildings": [\n');
for i = 1:2
  if i == 1
    name = 'hall'; edges = hall; metres = hall_metres; nodes = 4;
  else
    name = 'office'; edges = office; metres = office_metres; nodes = 12;
  end
  D = distances(edges, metres, nodes);
  odd = find(mod(sum(incidence(edges, nodes), 2), 2))';
  fprintf(fid, '    {\n      "name": "%s",\n      "metres": [%s],\n      "total": %s,\n      "odd": [%s],\n', ...
    name, num(metres), num(sum(metres)), num(odd - 1));
  fprintf(fid, '      "distances": [%s],\n      "pairings": [%s],\n      "least": %s\n    }%s\n', ...
    num(D), num(pairs_of(D, odd)), num(least(edges, metres, nodes)), comma(i, 2));
end

% 3. Floors: rows, columns, pillars.
floors = {4, 4, zeros(0, 2); 5, 5, zeros(0, 2); 5, 5, [2 2]; 5, 5, [0 1]; 4, 5, zeros(0, 2)};
fprintf(fid, '  ],\n  "floors": [\n');
for i = 1:rows(floors)
  [open, closed] = sweeps(floors{i, :});
  fprintf(fid, '    { "rows": %d, "columns": %d, "pillar": [%s], "open": %s, "closed": %s }%s\n', ...
    floors{i, 1}, floors{i, 2}, num(floors{i, 3}), num(open), num(closed), comma(i, rows(floors)));
end

% 4. Loops around big cells for every set of joins.
fprintf(fid, '  ],\n  "around": [\n');
squares = {true(3, 3), [true(1, 4); true, false, true, true; true(1, 4)]};
for i = 1:2
  [edges, down] = borders(squares{i});
  nodes = nnz(squares{i});
  [loops, turns] = around(edges, down, nodes);
  fprintf(fid, '    {\n      "borders": %d,\n      "trees": %s,\n      "loops": [%s],\n      "turns": [%s]\n    }%s\n', ...
    rows(edges), num(trees(edges, nodes)), num(loops), num(turns), comma(i, 2));
end

% 5. Discs with 2, 3 and 4 tracks.
fprintf(fid, '  ],\n  "discs": [\n');
for tracks = 2:4
  natural = dec2bin(0:2^tracks - 1, tracks) == '1';
  gray = reflected(tracks);
  fprintf(fid, '    { "tracks": %d, "gray": [%s], "worstNatural": [%s], "worstGray": [%s] }%s\n', ...
    tracks, num(gray * 2.^(tracks - 1:-1:0)'), num(errors_of(natural)), num(errors_of(gray)), comma(tracks, 4));
end
shift = @(length, error) sqrt(2 * length^2 * (1 - cosd(error)));
fprintf(fid, '  ],\n  "shifts": [[157.5, %s], [22.5, %s]]\n}\n', num(shift(0.5, 157.5)), num(shift(0.5, 22.5)));
assert(fclose(fid) == 0);
