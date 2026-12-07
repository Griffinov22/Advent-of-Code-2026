import { readTextToArray } from "../helpers/readText.ts";

const data = await readTextToArray("./real-input.txt", " ");
if (!data) throw Error();

interface Key {
  number: number | null;
  action: ((other: number) => number) | null;
  name: string;
  raw: string;
}

const keys = data.map((key) => {
  let obj: Key = {
    number: 0,
    action: (other: number) => other,
    name: "",
    raw: key.slice(1, key.length - 1),
  };

  const stripped = key.slice(1, key.length - 1);

  if (Number.parseInt(stripped[0]!) && stripped.length == 1) {
    obj.number = Number.parseInt(stripped[0]!);
    obj.action = null;
    obj.name = "num";
  } else if (Number.parseInt(stripped[0]!).toString() !== "NaN") {
    const [from, to]: string[] = stripped.split("->");

    obj.number = null;
    obj.action = (other: number) => Number(other.toString().replaceAll(from!, to!));
    obj.name = "replace";
  } else if (stripped[0] === "*") {
    obj.number = Number(stripped[1]);
    obj.action = (other: number) => other * obj.number!;
    obj.name = "multiply";
  } else if (stripped[0] == "/") {
    obj.number = Number(stripped[1]);
    obj.action = (other: number) => Math.floor(other / obj.number!);
    obj.name = "divide";
  } else if (stripped === "oct") {
    obj.number = null;
    obj.action = (other: number) => {
      // thank you google for teaching me b10 to b8
      const remainders = [];
      let quotient = other;

      while (quotient !== 0) {
        remainders.push(quotient % 8);
        quotient = Math.floor(quotient / 8);
      }

      return Number(remainders.reverse().join(""));
    };
    obj.name = "oct";
  } else {
    obj.number = null;
    obj.action = (other: number) => {
      if (other.toString().length === 1) return 0;

      return Number(other.toString().substring(0, other.toString().length - 1));
    };
    obj.name = "bksp";
  }

  return obj;
});
console.log(keys, "-".repeat(10));

// max 3 button presses
// options:
// [N]
// [*N]
// [/N]
// [N->N2]
// [oct]
// [bksp]

// get every unique combo starting with a number
const combos: Key[][] = [];

// TODO: replace 0->9 can be used in the first step!
// we aren't accounting for that!
const startingNums = keys.filter((k) => k.name == "num" || k.name === "replace");

startingNums.forEach((starter) => {
  if (starter.name === "replace") {
    const [from, to] = starter.raw.split("->").map((n) => Number(n));
    // only allow from's that are '0'
    if (from !== 0) return;
  }

  const tempCombo: Key[][] = [[starter]];

  for (let i = 0; i < 2; i++) {
    tempCombo
      .filter((c, ind) => (i >= 1 && ind == 0 ? false : true))
      .forEach((c) => {
        keys.forEach((k) => {
          tempCombo.push([...c, k]);
        });
      });
  }

  combos.push(...tempCombo);
});

console.log(
  "final",
  combos
    .slice(80)
    .map((c) => c.map((a) => (a.number && !a.action ? a.number : a.name))),
);

const sums = combos.map((c) => {
  let res: number = 0;
  if (c[0]!.name === "replace") {
    res = Number(c[0]!.raw.split("->")[1]);
  } else {
    res = c[0]!.number!;
  }

  console.log("starting", res);
  for (const key of c.slice(1)) {
    if (key.action) {
      res = key.action(res);
    } else {
      res = Number(res.toString() + key.number!.toString());
    }
    console.log(key.name + (key.number && key.action ? key.number : ""), "-", res);
  }
  console.log("----");

  return res;
});

console.log(Array.from(new Set(sums)).sort((a, b) => a - b));
const sum = Array.from(new Set(sums)).reduce((acc, curr) => acc + curr);
console.log("sum", sum);
