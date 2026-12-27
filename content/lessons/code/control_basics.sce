gain = 2.0;
h = 0.25;
x = 0;
for k = 1:2
    speed = gain * (1 - x);
    x = x + h * speed;
end
mprintf("Position = %.4f m\n", x);

// Rows contain the derivative gain, integral gain and leftward load.
A = [1, h; 0, 1];
B = [h*h/2; h];
cases = [0 0 0; 3 0 0; 3 0 1; 3 2 1; 3 2 1; 3 2 1];
names = ["P", "PD", "PD loaded", "PID loaded", "PID limited", "PID guarded"];
for j = 1:6
    state = zeros(2, 1);
    area = 0;
    for k = 1:40
        err = 1 - state(1);
        request = 4*err + cases(j, 2)*area - cases(j, 1)*state(2);
        force = request;
        if j >= 5 then
            force = max(-1.5, min(1.5, request));
        end
        if j < 6 | (request - force)*err <= 0 then
            area = area + h*err;
        end
        state = A*state + B*(force - cases(j, 3));
        if or(k == [1, 4, 12, 40]) then
            mprintf("%s k=%d x=%.4f m\n", names(j), k, state(1));
        end
    end
end
