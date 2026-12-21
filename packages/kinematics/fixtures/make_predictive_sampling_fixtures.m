% Independent one-second transition of the servo state [q; v; command].
here = fileparts(mfilename('fullpath'));
addpath(fullfile(here, '..', '..', '..', 'third_party', 'modern-robotics', 'matlab'));
F = expm([0 1 0; 0 -4 4; 0 0 0]);
noise = [0 0; 1.3 2.2; -0.7 -0.1; 0.1 -0.6; -2.3 -0.2;
         0 0; 0.6 -0.8; 0.8 -0.8; 2.3 -0.9; -0.6 1.1];
rows = {};
for sigma = [1 2]
  nominal = [-2 -1];
  for pass = 1:2
    plans = min(4, max(-4, nominal + sigma*noise((1:5)+5*(pass-1),:)));
    for i = 1:5
      x = [4; 0; 0];
      for j = 1:2
        x(3) = plans(i,j);
        x = F*x;
        R = MatrixExp3(VecToso3([0; 0; x(1)*pi/180]));
        q(j) = atan2(R(2,1), R(1,1))*180/pi;
      end
      costs(i) = q*q' + plans(i,:)*plans(i,:)'/4;
      row = [sigma pass plans(i,:) q costs(i)];
      rows{end+1} = jsonencode(round(row*1e9)/1e9);
    end
    [~, best] = min(costs);
    nominal = plans(best,:);
  end
end
fid = fopen(fullfile(here, 'predictive-sampling.json'), 'wb');
assert(fid >= 0);
fprintf(fid, '[\n%s\n]\n', strjoin(rows, ",\n"));
assert(fclose(fid) == 0);
