import { splitGate } from "./calc/fence.js";

export function gateStudy(feet) {
  const line = feet * 12 - 48;
  const rows = Array.from({length: line + 1}, (_, start) => {
    const { left, right, extra } = splitGate(line, 96, start);
    return [feet, start, line - start, left, right, left + right + 2, extra];
  });
  const minimum = rows[0][5];
  const count = rows.filter(row => row[5] === minimum).length;
  return {feet, rows, minimum, count};
}

export const studies = [99,100,101].map(gateStudy);
