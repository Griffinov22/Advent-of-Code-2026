import { readTextToArray } from "../helpers/readText.ts";

const data = await readTextToArray("./real-input.txt", "");
if (!data) throw Error();

// roygbv - repeated

let count = 0;
const letterMap = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
} as Record<string, number>;

// going for longest length for step 2

// order by r,v,b,g,y,o

const letterWeights = {
  r: 0,
  o: 5,
  y: 4,
  g: 3,
  b: 2,
  v: 1,
} as Record<string, number>;

const sortedLetters = data.sort((a, b) => {
  const aVal = letterWeights[a]!;
  const bVal = letterWeights[b]!;
  return aVal - bVal;
});

data.forEach((l) => {
  const position = count % 6;
  const moveTo = letterMap[l]!;

  // need to go around
  if (moveTo <= position) {
    const delta = 6 - position + moveTo;
    count += delta;
  } else {
    // answer is within the end of the array
    const delta = moveTo - position;
    count += delta;
  }
});

console.log("sorted:", sortedLetters);
console.log("moved:", count);
