// Run with scilab-cli -nb -quit -f content/lessons/code/lqr_feedback.sce
// Both splits must satisfy G*z = -2, with z = [a; b].
G = [1 1];
mprintf('min       a    b lambda effort    J\n');
for i = 1:2
    if i == 1 then
        name = 'effort';
        H = 2*eye(2, 2);
        h = [0; 0];
    else
        name = 'joint';
        H = diag([6 4]);
        h = [4; 0];
    end
    // Stationarity: H*z + h + G'*lambda = 0.
    sol = [H G'; G 0] \ [-h; -2];
    a = sol(1);
    b = sol(2);
    effort = a^2 + b^2;
    J = 4 + 2*effort + (2+a)^2;
    mprintf('%-6s %4.1f %4.1f %6.1f %6.2f %4.1f\n', name, a, b, sol(3), effort, J);
end

// Known drift d in the first step only. Each pair of signs has probability 1/4.
signs = [-1 -1; -1 1; 1 -1; 1 1];
cases = [0 0; 0 1; 0 2; 2 1; -2 1];
means = zeros(size(cases, 1), 2);
for i = 1:size(cases, 1)
    d = cases(i, 1);
    sigma = cases(i, 2);
    u0 = -(4+d)/2;
    w0 = sigma*signs(:, 1);
    w1 = sigma*signs(:, 2);
    x1 = 4 + u0 + d + w0;
    common = 16 + 2*u0^2 + x1.^2;
    feedback = -x1/2;
    fixed = -(4+d)/4;
    Jf = common + 2*feedback.^2 + 2*(x1+feedback+w1).^2;
    Jp = common + 2*fixed^2 + 2*(x1+fixed+w1).^2;
    means(i, :) = [mean(Jf) mean(Jp)];
    if d == 0 & sigma == 1 then
        mprintf('\nw0 w1 feedback fixed\n');
        for k = 1:4
            mprintf('%2d %2d %8d %5d\n', w0(k), w1(k), Jf(k), Jp(k));
        end
    end
end
mprintf('\n d sigma mean_feedback mean_fixed\n');
for i = 1:size(cases, 1)
    mprintf('%2d %5d %13d %10d\n', cases(i, 1), cases(i, 2), means(i, 1), means(i, 2));
end
