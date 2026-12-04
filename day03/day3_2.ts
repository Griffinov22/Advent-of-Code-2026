import { readTextToArray } from "../helpers/readText.ts";

const data = await readTextToArray("./real-input.txt");
if (!data) throw Error();

let squares = 0;

// essentially from the first '#' to the next '#'
// you have your deltaX and deltaY, so you can
// just keep negating the deltas until your positions
// find all the corners of the square.

// hi, Ron!

for (let y = 0; y < data.length; y++) {
  for (let x = 0; x < data[y]!.length; x++) {
    const position = data[y]![x];

    if (position != "#") continue;

    for (let searchY = y; searchY < data.length; searchY++) {
      for (let searchX = x + 1; searchX < data[searchY]!.length; searchX++) {
        if (data[searchY]?.[searchX] !== "#") continue;

        // reached 2nd point

        let deltaX = searchX - x;
        let deltaY = searchY - y;

        if (data[searchY + deltaX]?.[searchX - deltaY] !== "#") continue;

        // reached 3rd point
        const point3X = searchX - deltaY;
        const point3Y = searchY + deltaX;
        deltaX = -deltaX;
        deltaY = -deltaY;

        if (data[point3Y + deltaY]?.[point3X + deltaX] !== "#") continue;

        console.log("Square!");
        console.log("left:", x, y);
        console.log("right:", searchX, searchY);
        console.log("bottom left", searchX - deltaY, searchY + deltaX);
        console.log("bottom right", point3X + deltaX, point3Y + deltaY);
        console.log("----------------------");
        squares++;
      }
    }
  }
}

console.log("squares:", squares);
