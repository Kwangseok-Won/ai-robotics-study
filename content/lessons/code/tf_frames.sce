// One laser sample from 10 s, displayed with a delayed pose.
delay = 1.0;
T_bl = eye(4, 4);
T_bl(1:3, 4) = [0.25; 0; 0.4];
T_mb = eye(4, 4);
T_mb(1:3, 4) = [1; 1; 0];
sample = [2.75; 0; 0; 1];
hit = T_mb * T_bl * sample;
mprintf("Stamped x = %.2f m\n", hit(1));
T_mb(1, 4) = T_mb(1, 4) + 1.0 * delay;
late = T_mb * T_bl * sample;
mprintf("Displayed x = %.2f m\n", late(1));
mprintf("Error = %.2f m\n", late(1) - hit(1));
