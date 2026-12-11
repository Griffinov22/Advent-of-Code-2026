import { readTextToArray } from "../helpers/readText.ts";
import fs from "node:fs/promises";
import { setTimeout } from "node:timers/promises";

const data = await readTextToArray("./real-input.txt");
if (!data) throw new Error();

const writeGrid = async (grid: string[][]) => {
  await fs.writeFile(
    "grid.txt",
    grid.map((r) => r.map((c) => (c ?? "und").padEnd(5)).join("")).join("\n"),
    "utf-8",
  );

  await setTimeout(0);
};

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

// part 2: Build the grid using
// ID 1 at (47,30)
// ID 2 at (29,59)
// ID 3 at (56,35)

const gridWidth = Math.sqrt(Object.entries(lightMap).length);
const grid: string[][] = Array.from({
  length: gridWidth,
}).map(() => Array.from({ length: gridWidth }));
await writeGrid(grid);

const getCornerPath = (
  startingPath: string[],
  corners: string[],
  prevSolvedPath: string[] | null,
) => {
  const startingCorner = startingPath[0];

  if (
    corners.includes(startingPath[startingPath.length - 1]!) &&
    startingPath[startingPath.length - 1] !== startingCorner
  ) {
    return startingPath;
  }

  let endLightConns = lightMap[startingPath[startingPath.length - 1]!]?.filter(
    (k) => lightMap[k]!.length !== 4 && !startingPath.includes(k),
  );

  // prevent the previous path
  if (prevSolvedPath) {
    endLightConns = endLightConns?.filter((c) => c !== prevSolvedPath[1]);
  }

  for (let i = 0; i < endLightConns!.length; i++) {
    return getCornerPath(
      [...startingPath, endLightConns![i]!],
      corners,
      prevSolvedPath,
    );
  }
};

let depth = 0;

while (Object.keys(lightMap).length !== 1) {
  const corners = Object.entries(lightMap)
    .filter(([_key, conn]) => conn.length === 2)
    .map(([key]) => key);

  // find path from corner to corner
  const paths: string[][] = [];
  corners.forEach((c) => {
    // need to get the left and right path
    let prevPath: string[] | null = null;
    for (let i = 0; i < 2; i++) {
      const path = getCornerPath([c], corners, prevPath) as string[];

      paths.push(path);
      prevPath = path;
    }
  });

  const firstPath =
    paths.find((c) => {
      return c[0] === grid[depth]?.[depth];
    }) ?? paths[0];

  const secondPath = paths.find((p) => {
    if (grid[depth + 1]![grid.length - 2 - depth]) {
      return (
        firstPath![firstPath!.length - 1] ===
        grid[depth + 1]![grid.length - 2 - depth]
      );
    }

    return (
      firstPath![firstPath!.length - 1] === p[0] && p[p.length - 1] !== firstPath![0]
    );
  })!;

  const thirdPath = paths.find(
    (p) =>
      secondPath![secondPath!.length - 1] === p[0] &&
      p[p.length - 1] !== secondPath![0],
  )!;

  const fourthPath = paths.find(
    (p) =>
      thirdPath![thirdPath!.length - 1] === p[0] &&
      p[p.length - 1] === firstPath![0],
  )!;

  // TL R
  grid[depth] = grid[depth]
    ?.slice(0, depth)
    .concat(firstPath!)
    .concat(grid[depth]?.slice(grid.length - depth)!)!;

  // TR B
  const secondDepth = secondPath.slice();
  for (let y = depth; y < grid.length - depth; y++) {
    const key = secondDepth.shift();

    grid[y]![grid.length - 1 - depth] = key!;
  }

  // BR BL
  grid[grid.length - 1 - depth] = grid[grid.length - 1 - depth]
    ?.slice(0, depth)!
    .concat(thirdPath.reverse())
    .concat(grid[grid.length - 1 - depth]?.slice(grid.length - depth)!)!;

  // BL TL
  const fourthDepth = fourthPath.slice();
  for (let y = grid.length - 1 - depth; y >= depth; y--) {
    const key = fourthDepth.shift();

    grid[y]![depth] = key!;
  }

  // tl
  const tlUpperPart = grid[depth]![depth + 1];
  const ligthtTL = lightMap[tlUpperPart!]?.filter((c) => !grid[depth]?.includes(c));
  if (ligthtTL?.[0]) grid[depth + 1]![depth + 1] = ligthtTL[0];

  // tr
  const trUpperPart = grid[depth]![grid.length - 2 - depth];
  const ligthtTR = lightMap[trUpperPart!]?.filter((c) => !grid[depth]?.includes(c));
  if (ligthtTR?.[0]) grid[depth + 1]![grid.length - 2 - depth] = ligthtTR[0];

  //bl
  const blUpperPart = grid[grid.length - 1 - depth]![depth + 1];
  const ligthtBL = lightMap[blUpperPart!]?.filter(
    (c) => !grid[grid.length - 1 - depth]?.includes(c),
  );
  if (ligthtBL?.[0]) grid[grid.length - 2 - depth]![depth + 1] = ligthtBL[0];

  //br
  const brUpperPart = grid[grid.length - 1 - depth]![grid.length - 2 - depth];
  const ligthtBR = lightMap[brUpperPart!]?.filter(
    (c) => !grid[grid.length - 1 - depth]?.includes(c),
  );
  if (ligthtBR?.[0])
    grid[grid.length - 2 - depth]![grid.length - 2 - depth] = ligthtBR[0];

  // remove edge items from lightMap
  const flatPaths = Array.from(new Set(paths.flat()));

  Object.entries(lightMap).forEach(([key, _conn]) => {
    if (flatPaths.includes(key)) {
      delete lightMap[key];
      return;
    }

    lightMap[key] = lightMap[key]!.filter((f) => !flatPaths.includes(f))!;
  });

  depth++;
  await writeGrid(grid);
}

if (grid.flat().some((s) => !s)) {
  console.log("error: included undefined");
}

// grid is 41 length,
// need size of 56,59

// ID 1 at (47,30)
// ID 2 at (29,59)
// ID 3 at (56,35)

const getNum = (key: string) => {
  const keyY = newGrid.findIndex((r) => r.includes(key))!;
  const keyX = newGrid[keyY]?.findIndex((x) => x === key)!;
  return [keyX, keyY];
};

let newGrid = [...grid.map((r) => Array.from({ length: r.length }).fill(null))];

for (let y = 0; y < grid.length; y++) {
  for (let x = 0; x < grid.length; x++) {
    newGrid[x][y] = grid[y][x];
  }
}

await writeGrid(newGrid);

const oneLoc = getNum("1");
console.log("1 at", oneLoc, "difference", [47 - oneLoc[0]!, 30 - oneLoc[1]!]);
const twoLoc = getNum("2");
console.log("2 at", twoLoc, "difference", [29 - twoLoc[0]!, 59 - twoLoc[1]!]);
const threeLoc = getNum("3");
console.log("3 at", threeLoc, "difference", [56 - threeLoc[0]!, 35 - threeLoc[1]!]);
console.log("2026 at", getNum("2026"));

// output is
// 1 at [ 27, 4 ] difference [ 20, 26 ]
// 2 at [ 9, 33 ] difference [ 20, 26 ]
// 3 at [ 36, 9 ] difference [ 20, 26 ]
// 2026 at [ 30, 26 ]

// answer is not: 50,52
