// One lap of the boat on the circle, and points that come back for ever.
lap = 12;                 // s
points = 30;              // For three buoys in each lap
mprintf("a second may cost up to %.1f points\n", points / lap);
for discount = [0.9 0.99 0.999]
    mprintf("discount %.3f: circling for ever is worth %.1f\n", discount, points / (1 - discount ^ lap));
end

// A robot drives around a circle of 1 m whose middle is 4 m from the goal.
turn = linspace(0, 2 * %pi, 3601);
distance = sqrt((4 + cos(turn)) .^ 2 + sin(turn) .^ 2);
change = -diff(distance);
mprintf("closer only: %.2f per lap\n", sum(change(change > 0)));
mprintf("difference:  %.2f per lap\n", abs(sum(change)));

// Three steps on a row of squares, the goal is square 5: there and back, then there again.
squares = [3 4 3 4];
potential = squares - 5;
closer = bool2s(diff(potential) > 0);
mprintf("3 4 3 4: closer only %d, difference %d\n", sum(closer), sum(diff(potential)));
