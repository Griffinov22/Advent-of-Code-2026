import { readTextToArray } from "../helpers/readText.ts";

const data = await readTextToArray("./real-input.txt");
if (!data) throw Error();

const dataByHighest3 = Object.entries(
  data.reduce(
    (acc, cur) => {
      if (!acc[cur]) acc[cur] = 0;
      acc[cur]++;
      return acc;
    },
    {} as Record<string, number>,
  ),
)
  .sort(([_, a], [_b, b]) => a - b)
  .slice(0, 3)
  .map(([k, v]) => Number(k));

const sum = dataByHighest3.reduce((acc, cur) => acc * cur, 1);

// console.log(dataByHighest3);
console.log(sum);
