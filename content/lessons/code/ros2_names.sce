// Messages of robots that share one topic, and one obstacle placed with two poses.
bits = 20 * 750 * 8;  // 20 messages of 750 bytes in a second
mprintf("robots  copies  each(s)  slow(s)  fast(s)\n");
for n = [5 10 15 20 25]
    copies = n * (n - 1);
    // Every message takes the radio twice: to the access point and from there on.
    each = copies * bits * (1/54e6 + 1/54e6);
    slow = n * bits * (1/54e6 + 1/1e6);
    fast = n * bits * (1/54e6 + 1/54e6);
    mprintf("%6d %7d %8.2f %8.2f %8.2f\n", n, copies, each, slow, fast);
end

seen = [2; 0; 1];  // 2 m ahead of base_link
A = [cosd(0) -sind(0) 1; sind(0) cosd(0) 0; 0 0 1];
B = [cosd(90) -sind(90) 6; sind(90) cosd(90) 1; 0 0 1];
a = A * seen;
b = B * seen;
mprintf("with A (%.1f, %.1f), with B (%.1f, %.1f), %.1f m apart\n", ...
        a(1), a(2), b(1), b(2), norm(a - b));
