import { readTextToArray } from "../helpers/readText.ts";

const data = await readTextToArray("./real-input.txt");
if (!data) throw Error();

let squares = 0;

for (let y = 0; y < data.length; y++) {
  for (let x = 0; x < data[y]!.length; x++) {
    const position = data[y]![x];

    if (position === "#") {
      // check right, down and bottom right

      // right
      const rightIndexsToCheck = data[y]!.split("")
        .map((char, ind) => (char === "#" ? ind : null))
        .filter((_, ind) => ind > x)
        .filter((x) => x !== null);

      rightIndexsToCheck.forEach((rightIndex, ind, arr) => {
        const width = rightIndex - x;

        if (rightIndex === -1 || width + y > data.length - 1) return;

        // down
        if (data[y + width]![x] !== "#") return;

        // bottom right
        if (data[y + width]![rightIndex] !== "#") return;
        squares++;
      });
    }
  }
}

console.log("found squares:", squares);
