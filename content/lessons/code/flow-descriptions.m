% A robot carries a thermometer through a room that is being warmed.
speed = 0.4;                         % m/s: change this line

slope = 0.5;                         % deg C per meter to the right
warming = 0.1;                       % deg C per second at every place
start = 3;                           % m from the left wall
seconds = 5;

room = @(x, t) 18 + slope * x + warming * t;
place = @(heading, t) start + speed * cosd(heading) * t;
tidy = @(v) round(v * 1e6) / 1e6 + 0;    % writes 0.000 instead of -0.000

printf("robot speed: %.1f m/s\n", speed);
printf("wall thermometer: %.1f -> %.1f C\n", ...
       room(start, 0), room(start, seconds));

% The reading stands still where warming + slope * speed * cos(heading) = 0.
c = -warming / (slope * speed);
steady = [];
if abs(c) <= 1
  steady = unique([acosd(c), 360 - acosd(c)]);
end
printf("headings with a constant reading: %d\n", numel(steady));

% Compare the rule with two readings that are a millisecond apart.
dt = 0.001;
printf("heading   rule  stopwatch  after %d s\n", seconds);
for heading = unique([0, 90, 180, steady])
  rule = warming + slope * speed * cosd(heading);
  stopwatch = (room(place(heading, dt), dt) - room(start, 0)) / dt;
  last = room(place(heading, seconds), seconds);
  printf("%7.2f %6.3f %10.3f %7.1f C\n", ...
         heading, tidy(rule), tidy(stopwatch), last);
end
