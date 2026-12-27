% Run with octave-cli --no-gui --quiet packages/kinematics/fixtures/make_triangle_law_fixtures.m
% Each row is [mode, selector, A, B, C, a, b, c, d, h]. Angles in radians.
1;
function row = reference(mode, selector, A, B, C, a, b, c)
    point = MatrixExp3(VecToso3([0;0;A])) * [b;0;0];
    assert(abs(norm(point-[c;0;0])-a) < 1e-10);
    row = [mode, selector, A, B, C, a, b, c, point(1:2)'];
end

here = fileparts(mfilename('fullpath'));
addpath(fullfile(here,'..','..','..','third_party','modern-robotics','matlab'));

% Cosumnes River College examples. Solve the two displacement equations for
% the missing lengths, independently of the sine-law ratios used by the lab.
A = deg2rad(48); B = deg2rad(61); c=22;
sides = [cos(B), cos(A); -sin(B), sin(A)] \ [c;0];
data = reference(1,1,A,B,pi-A-B,sides(1),sides(2),c);
A = deg2rad(29); B = deg2rad(112); b=20;
sides = [-cos(B),1;sin(B),0] \ [b*cos(A);b*sin(A)];
data(end+1,:) = reference(1,2,A,B,pi-A-B,sides(1),b,sides(2));

% Corral and the four extensions. Use the inverse sine and its supplement
% to check intersections found by the TypeScript circle construction.
A = pi/6; b=12;
for a=[5,6,8,12,14]
    if a<6
        data(end+1,:)=[2,a,A,0,0,a,b,0,b*cos(A),6];
        continue;
    end
    for B=unique([asin(6/a),pi-asin(6/a)])
        C=pi-A-B;
        if C>1e-12
            data(end+1,:) = reference(2,a,A,B,C,a,b,a*sin(C)/sin(A));
        end
    end
end

% OpenStax and K12. Reconstruct angles from the inradius and semiperimeter.
examples=[20 25 18; 5 3 4; 19 14 8; 14 3 12];
for i=1:rows(examples)
    sides = examples(i,:);
    s=sum(sides)/2;
    radius=sqrt(prod(s-sides)/s);
    angles=2*atan(radius./(s-sides));
    data(end+1,:) = reference(3,i,angles(1),angles(2),angles(3),sides(1),sides(2),sides(3));
end
dlmwrite(fullfile(here,"triangle-law.csv"),data,"precision","%.15g");
