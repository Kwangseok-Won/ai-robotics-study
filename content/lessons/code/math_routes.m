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
printf("Straight (m) = %.0f\n", sqrt(west^2 + north^2));
printf("Grid (m) = %d\n", steps);
printf("Shortest routes = %d\n", total);
printf("North first = %d\n", northFirst);
printf("P(north) = %d/%d = %.6f\n", north, steps, northFirst / total);
startSignal = 8;
endSignal = 1;
ratio = startSignal / endSignal;
printf("log2 = %.3f\n", log(ratio) / log(2));
printf("ln = %.3f\n", log(ratio));
printf("log10 = %.3f\n", log(ratio) / log(10));
