export const replaceAt = (original: string, index: number, replacement: string) => {
  return original.slice(0, index) + replacement + original.slice(index + 1);
};

export const insertAt = (original: string, index: number, addin: string) => {
  return original.slice(0, index) + addin + original.slice(index);
};
