// Distances in cm. S is the world, B the wrist, E the tool.
R_sb = [0 -1 0; 1 0 0; 0 0 1];
p_sb = [3; 1; 0];
T_sb = [R_sb p_sb; 0 0 0 1];
q_b = [2; 0; 0];
mprintf("Point P in S = %g %g %g %g\n", (T_sb * [q_b; 1])');
mprintf("Displacement in S = %g %g %g %g\n", (T_sb * [q_b; 0])');
mprintf("Move then turn = %g %g %g %g\n", ([R_sb * (q_b + p_sb); 1])');

// Track a second marker Q from E through B to S.
R_be = [0 1 0; -1 0 0; 0 0 1];
p_be = [2; 0; 0];
T_be = [R_be p_be; 0 0 0 1];
T_se = T_sb * T_be;
mprintf("T_se =\n");
for k = 1:4
    mprintf("%g %g %g %g\n", T_se(k,:));
end
q_e = [1; 0; 0; 1];
q_s = T_se * q_e;
mprintf("Q in B = %g %g %g %g\n", (T_be * q_e)');
mprintf("Q via B = %g %g %g %g\n", (T_sb * (T_be * q_e))');
mprintf("Q in S = %g %g %g %g\n", (q_s)');

R_se = T_se(1:3,1:3);
p_se = T_se(1:3,4);
T_es = [R_se' -R_se'*p_se; 0 0 0 1];
mprintf("Q back in E = %g %g %g %g\n", (T_es * q_s)');

// Independent 3D example in the book's length units.
T_sb = [0 0 1 0; 0 -1 0 -2; 1 0 0 0; 0 0 0 1];
T_sc = [-1 0 0 -1; 0 0 1 1; 0 1 0 0; 0 0 0 1];
T_bc = inv(T_sb) * T_sc;
mprintf("3D T_bc =\n");
for k = 1:4
    mprintf("%g %g %g %g\n", T_bc(k,:));
end
v_b = [0; 0; 1.5; 1];
mprintf("3D v in S = %g %g %g %g\n", (T_sb * v_b)');

// Figure 3.15: compare the origins in the last columns.
D = [0 -1 0 0; 1 0 0 2; 0 0 1 0; 0 0 0 1];
fixed_frame = D * T_sb;
body_frame = T_sb * D;
mprintf("Origin of D T_sb = %g %g %g %g\n", (fixed_frame(:,4))');
mprintf("Origin of T_sb D = %g %g %g %g\n", (body_frame(:,4))');

// Jia, Example 2: move the pivot to the origin, rotate and move it back.
degrees = 45;
angle = degrees * %pi / 180;
c = cos(angle);
s = sin(angle);
spin = [c -s 0; s c 0; 0 0 1];
shift = [1 0 2; 0 1 1; 0 0 1];
p4 = shift * spin * inv(shift) * [1; 2; 1];
mprintf("Rotated p4 = %.4f %.4f %g\n", (p4)');
