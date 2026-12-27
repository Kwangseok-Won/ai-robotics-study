west = 4;
north = 3;
steps = west + north;
routes = ones(north + 1, west + 1);
for row = 2:(north + 1)
    for col = 2:(west + 1)
        routes(row,col) = routes(row-1,col) + routes(row,col-1);
    end
end
total = routes(north + 1, west + 1);
northFirst = routes(north, west + 1);
mprintf("Straight (m) = %.0f\n", sqrt(west^2 + north^2));
mprintf("Grid (m) = %d\n", steps);
mprintf("Shortest routes = %d\n", total);
mprintf("North first = %d\n", northFirst);
mprintf("P(north) = %d/%d = %.6f\n", north, steps, northFirst / total);
startSignal = 8;
endSignal = 1;
ratio = startSignal / endSignal;
mprintf("log2 = %.3f\n", log(ratio) / log(2));
mprintf("ln = %.3f\n", log(ratio));
mprintf("log10 = %.3f\n", log(ratio) / log(10));
