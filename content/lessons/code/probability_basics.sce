prior = 0.1;
false_rate = 0.1;
x = [98, 100, 100, 102];
y = [98, 98, 102, 102];
dx = x - mean(x);
dy = y - mean(y);
covariance = mean(dx .* dy);
correlation = covariance / sqrt(mean(dx.^2) * mean(dy.^2));

hit = prior * 0.9;
false_alarm = (1 - prior) * false_rate;
alarm = hit + false_alarm;

mprintf("Mean: %.2f cm\n", mean(x));
mprintf("Variance: %.2f cm^2\n", mean(dx.^2));
mprintf("SD: %.4f cm\n", sqrt(mean(dx.^2)));
mprintf("Covariance: %.2f cm^2\n", covariance);
mprintf("Correlation: %.4f\n", correlation);
mprintf("Alarm: %.4f\n", alarm);
mprintf("Posterior: %.4f\n", hit / alarm);
