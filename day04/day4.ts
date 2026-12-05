import { readTextToArray } from "../helpers/readText.ts";
import { replaceAt } from "../helpers/stringUtils.ts";

const data = await readTextToArray("./test-input.txt");
if (!data) throw Error();

// rgbrgbrgbr 3
// ?rv        2
// o??v???y   5
// ??bg?v??   4
// ??b?????   1
// ???        1

const bruteMinLengthFromFront = (
  chars: string[],
  mustFit: string,
): number | void => {
  let minCount = 0;

  const build = (buildStr: string) => {
    if (
      buildStr.length > mustFit.length ||
      (buildStr.length > minCount && minCount !== 0)
    )
      return;
    console.log("raw", mustFit);
    console.log("buildStr", buildStr);

    const repeatTimes = Math.ceil(mustFit.length / (buildStr.length || 1));
    const repeatedBuild = buildStr.repeat(repeatTimes).slice(0, mustFit.length);

    let filledInQs = mustFit;
    mustFit.split("").forEach((_, ind) => {
      if (filledInQs[ind] === "?") {
        filledInQs = replaceAt(filledInQs, ind, repeatedBuild[ind]!);
      }
    });
    console.log("repeatedBuild", repeatedBuild);
    console.log("filledInQs", filledInQs, "\n");

    if (repeatedBuild === filledInQs) {
      console.log(`min found ${buildStr}(repeated) === ${filledInQs}`);
      minCount = buildStr.length;
      return buildStr.length;
    }

    for (const char of chars) {
      build(buildStr + char);
    }
  };
  build("");
  return minCount;
};

let accum = 0;

data.forEach((barcode) => {
  const uniqeChars = Array.from(new Set(barcode));
  // prettier-ignore
  if (
    uniqeChars.length === 1 ||
    (uniqeChars.length === 2 && 
      (uniqeChars[0] === "?" || uniqeChars[1] === "?")
    )
  ) {
    console.log('caught')
    accum += 1;
    return;
  }

  if (barcode.includes("?")) {
    const uniqueNoQ: string[] = [];
    uniqeChars.forEach((char) => char !== "?" && uniqueNoQ.push(char));

    const minLength = bruteMinLengthFromFront(uniqueNoQ, barcode);
    if (minLength) accum += minLength;
  } else {
    let rep = "";
    for (let i = 0; i < barcode.length; i++) {
      rep += barcode[i];

      if (
        rep
          .repeat(Math.ceil(barcode.length / rep.length))
          .slice(0, barcode.length) === barcode
      ) {
        console.log(`match | ${rep}(repeated) === ${barcode}`);
        accum += rep.length;
        break;
      }
    }
  }
});

console.log("instructions:", accum);
