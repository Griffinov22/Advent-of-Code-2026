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

// max 3 button presses
// options:
// [N]
// [*N]
// [/N]
// [N->N2]
// [oct]
// [bksp]

const test = (oldNum: number, buttons: Key[]) => {
  let newNum: number = 0;

  buttons.forEach((key) => {
    if (!key.action) {
      newNum = Number(oldNum.toString() + key.number!.toString());
    } else {
      newNum = key.action(oldNum);
    }
    console.log("key", key.name, "num:", newNum);
  });

  console.log("newNum", newNum);

  if (newNum!.toString().length > 4 || totals.includes(newNum!)) {
    console.log("exited!");
    return;
  }

  totals.push(newNum!);

  keys.forEach((k) => test(newNum!, [...keys, k]));
};

let totals: number[] = [];
test(0, []);

const sum = totals.reduce((acc, cur) => acc + cur);
console.log("sum:", sum);
