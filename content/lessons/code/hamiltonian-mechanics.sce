h = 0.04;  // time step in s; try 0.01

m = 1; l = 1; g = 9.81;             // 1 kg on a massless rod of 1 m
function w = speed(p)               // dH/dp in rad/s
  w = p / (m * l^2);
endfunction
function tau = torque(theta)        // -dH/dtheta in N m
  tau = -m * g * l * sin(theta);
endfunction
function H = energy(theta, p)       // H in J
  H = p^2 / (2 * m * l^2) + m * g * l * (1 - cos(theta));
endfunction

names = ["explicit", "semi", "RK4"];   // semi: semi-implicit Euler
mprintf("The top needs %.2f J.\n", energy(%pi, 0));
mprintf("method    time lowest highest  angle\n");
for method = 1:3
  theta = %pi / 2;                  // let go at 90 degrees, at rest
  p = 0;
  t = 0;
  low = energy(theta, p);
  high = low;
  while t < 20 - h / 2 & abs(theta) < %pi
    if method == 1 then             // move the angle, then the momentum
      push = torque(theta);
      theta = theta + h * speed(p);
      p = p + h * push;
    elseif method == 2 then         // move the momentum, then the angle
      push = torque(theta);
      p = p + h * push;
      theta = theta + h * speed(p);
    else                            // four slopes and their weighted mean
      a1 = speed(p);              b1 = torque(theta);
      a2 = speed(p + h/2 * b1);   b2 = torque(theta + h/2 * a1);
      a3 = speed(p + h/2 * b2);   b3 = torque(theta + h/2 * a2);
      a4 = speed(p + h * b3);     b4 = torque(theta + h * a3);
      theta = theta + h/6 * (a1 + 2 * a2 + 2 * a3 + a4);
      p = p + h/6 * (b1 + 2 * b2 + 2 * b3 + b4);
    end
    t = t + h;
    low = min(low, energy(theta, p));
    high = max(high, energy(theta, p));
  end
  mprintf("%-8s %5.2f %6.4f %7.4f %6.1f\n", ..
          names(method), t, low, high, theta * 180 / %pi);
end
