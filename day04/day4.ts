import { readTextToArray } from "../helpers/readText.ts";
import { replaceAt } from "../helpers/stringUtils.ts";

const data = (await readTextToArray("./test-input2.txt"))?.join("");
// const data = await readTextToArray("./real-input.txt");
if (!data) throw Error();

// rgbrgbrgbr 3
// ?rv        2
// o??v???y   5
// ??bg?v??   4
// ??b?????   1
// ???        1

let instructions = 0;
[data].forEach((barcode) => {
  const toTry: string[] = [barcode[0]!];
  let uniqueChars = Array.from(new Set(barcode));

  let index = 0;
  let minLength;

  if (uniqueChars.length === 1 && uniqueChars[0] === "?") {
    console.log("only ?s. Match!");
    instructions += 1;
    return;
  }

  uniqueChars = uniqueChars.filter((char) => char !== "?");
  console.log(barcode, `[${uniqueChars}]`);

  while (toTry.length) {
    const trying = toTry.shift()!;
    let c;

    if (trying[trying.length - 1] === "?") {
      uniqueChars.forEach((char) => {
        toTry.push(trying.substring(0, trying.length - 1) + char);
      });
      continue;
    } else {
      c = trying;
    }

    const repeated = c
      ?.repeat(Math.ceil(barcode.length / c.length))
      .slice(0, barcode.length);

    let repeatedSubstitue = barcode;
    barcode.split("").forEach((char, ind) => {
      if (char === "?")
        repeatedSubstitue = replaceAt(repeatedSubstitue, ind, repeated[ind]!);
    });

    console.log(`instruction: ${c} (${c.length})`);

    if (repeated === repeatedSubstitue) {
      console.log("match");
      minLength = c.length;
      break;
    } else {
      toTry.push(trying + barcode[trying.length]);
    }

    index++;
  }

  instructions += minLength!;
});

console.log("instructions:", instructions);
