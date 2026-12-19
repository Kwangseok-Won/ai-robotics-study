% Turn the cart on and see how many extra metres the robot travels.
include_cart = false;
[x, y] = meshgrid(0.5:1:9.5, 0.5:1:6.5);

% Convert [left, top, right, bottom] from pixels to metres.
% Image rows count down from the top of a 7 m map.
boxes = [400, 200, 600, 500; 400, 100, 500, 200] / 100;
for k = 1:2
    b = boxes(k,:);
    cells(:,:,k) = (b(1) <= x) & (x < b(3)) & (7-b(4) <= y) & (y < 7-b(2));
end
shelf = cells(:,:,1);
cart = cells(:,:,2);
blocked = shelf | (include_cart & cart);
printf("Shelf cells = %d\n", nnz(shelf));
printf("Cart cells = %d\n", nnz(cart));
printf("Blocked cells = %d\n", nnz(blocked));

% BFS visits one new layer per metre. The cross selects four neighbours.
cross_mask = [0 1 0; 1 0 1; 0 1 0];
front = (x == 1.5) & (y == 4.5) & ~blocked;
goal = (x == 8.5) & (y == 4.5);
seen = front | blocked;
distance = 0;
while ~any(front(:) & goal(:))
    if ~any(front(:))
        error("No path to the goal.");
    end
    neighbours = conv2(double(front), cross_mask, "same") > 0;
    front = neighbours & ~seen;
    seen = seen | front;
    distance = distance + 1;
end
printf("Shortest path = %d m\n", distance);
