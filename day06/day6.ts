import { readTextToArray } from "../helpers/readText.ts";

const data = await readTextToArray("./real-input.txt");
if (!data) throw new Error();

const lightMap: Record<string, string[]> = {};

data.forEach((bar) => {
  const [key, connected] = bar
    .split("-")
    .map((a, ind) => (ind === 1 ? a.split(",") : a)) as [string, string[]];

  if (!lightMap[key]) lightMap[key] = [];

  connected.forEach((c) => {
    if (!lightMap[c]) lightMap[c] = [];

    if (!lightMap[key]?.includes(c)) lightMap[key]!.push(c);
    if (!lightMap[c]?.includes(key)) lightMap[c].push(key);
  });
});
console.log(lightMap);

//  1  2  3  4  5
//  6  7  8  9  10          7  8  9
//  11 12 13 14 16          12 13 14        13
//  17 18 19 20 21          18 19 29
//  22 23 24 25 26

let possibles: string[] = Object.entries(lightMap)
  .filter(([_key, connected]) => connected.length === 4)
  .map(([key]) => key);

// possible if key isn't in a ring.
// a ring is a connection of numbers that hav 1-M numbers in the middle

while (possibles.length !== 1) {
  // remove all connections to outside new square
  Object.entries(lightMap).forEach(([key, conn]) => {
    if (!possibles.includes(key)) {
      delete lightMap[key];
      return;
    }
    conn.forEach((connKey) => {
      if (!possibles.includes(connKey) && lightMap[key]) {
        lightMap[key] = lightMap[key]?.filter((f) => f !== connKey);
      }
    });
  });
  // update possibles
  possibles = Object.entries(lightMap)
    .filter(([_key, connected]) => connected.length === 4)
    .map(([key]) => key);
}

console.log("center", possibles);
