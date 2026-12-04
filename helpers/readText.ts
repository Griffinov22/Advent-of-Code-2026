import { readFile } from "node:fs/promises";

// winodws uses CLRF to indicate end of line
export const readTextToArray = async (
  path: string,
  seperator: string | RegExp = /\r?\n/,
) => {
  try {
    const data = await readFile(path, "utf8");
    return data.split(seperator);
  } catch (err) {
    console.error("Error reading file:", err);
  }
};
