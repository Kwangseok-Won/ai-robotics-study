% Reference values for iou-shift.ts, the figure of the YOLO arm lesson on the grades of
% IoU: two unit squares, the second one moved right by dx and down by dy. The TypeScript
% uses max, min and a closed form. Here rectint measures the overlap and fzero finds the
% shift at which the IoU falls to a threshold.
% Run with GNU Octave from the repository root:
%   octave-cli --no-gui --quiet packages/kinematics/fixtures/make_iou_shift_fixtures.m
% Writes packages/kinematics/fixtures/iou-shift.json. Numbers are written with %.17g,
% because jsonencode rounds some values in Octave 8.4.0.
1;

function [iou, common] = overlap(dx, dy)
  % rectint takes [x y width height].
  common = rectint([0 0 1 1], [dx dy 1 1]);
  iou = common / (2 - common);
end

here = fileparts(mfilename('fullpath'));

cases = {};
for dx = [0 0.05 0.06 0.1 0.17 0.18 0.33 0.34 0.5 0.6 1 1.5]
  for dy = [0 0.05 0.1 0.3]
    [iou, common] = overlap(dx, dy);
    cases{end + 1} = sprintf(['{"dx": %.17g, "dy": %.17g, "intersection": %.17g, ' ...
                              '"union": %.17g, "iou": %.17g}'], dx, dy, common, 2 - common, iou);
  end
end

limits = {};
for threshold = [0.9 0.7 0.5]
  for dy = [0 0.02 0.05 0.1 0.2 0.3]
    f = @(dx) overlap(dx, dy) - threshold;
    if f(0) <= 0
      shift = 'null';
    else
      shift = sprintf('%.17g', fzero(f, [0 1], optimset('TolX', 1e-15)));
    end
    limits{end + 1} = sprintf('{"threshold": %.17g, "dy": %.17g, "shift": %s}', threshold, dy, shift);
  end
end

fid = fopen(fullfile(here, 'iou-shift.json'), 'w');
fprintf(fid, '{\n  "source": "rectint and fzero",\n  "octaveVersion": "%s",\n', version());
fprintf(fid, '  "cases": [\n    %s\n  ],\n', strjoin(cases, ",\n    "));
fprintf(fid, '  "limits": [\n    %s\n  ]\n}\n', strjoin(limits, ",\n    "));
fclose(fid);
printf('wrote %d overlaps and %d limits with Octave %s\n', numel(cases), numel(limits), version());
