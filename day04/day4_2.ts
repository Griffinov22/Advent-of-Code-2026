import { readTextToArray } from "../helpers/readText.ts";

const data = (await readTextToArray("./real-input.txt"))?.join("");
if (!data) throw Error();

// example
// rro???g?g???
// ++++-
// rro?rro?rro?

let minInstruction = 0;
for (let i = 1; i < data.length; i++) {
  const sub = data.substring(0, i);

  if (Array.from(new Set(sub)).length === 1 && Array.from(new Set(sub))[0] === "?")
    continue;

  const repeated = sub
    .repeat(Math.ceil(data.length / sub.length))
    .slice(0, data.length);

  let incorrect = false;
  for (let j = 0; j < data.split("").length; j++) {
    const repChar = repeated[j];
    const barcodeChar = data[j];

    if (barcodeChar !== "?" && repChar !== "?" && barcodeChar !== repChar) {
      incorrect = true;
      break;
    }
  }

  if (!incorrect) {
    minInstruction = i;
    break;
  }
}

console.log("min instructions", minInstruction);
