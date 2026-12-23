// E.164 normalizer: extension, noise, 00/011/+ prefixes, calling-code table, trunk rules.
import * as fs from "node:fs";

// code -> [trunkZero?1:0, ...allowed national lengths]
const TABLE: Record<string, number[]> = {
  "1": [0, 10], "20": [1, 8, 9, 10], "27": [1, 9], "30": [0, 10],
  "31": [1, 9], "32": [1, 8, 9], "33": [1, 9], "34": [0, 9],
  "39": [0, 6, 7, 8, 9, 10, 11], "40": [1, 9], "41": [1, 9],
  "44": [1, 9, 10], "45": [0, 8], "46": [1, 7, 8, 9], "47": [0, 8],
  "48": [0, 9], "49": [1, 6, 7, 8, 9, 10, 11], "51": [1, 8, 9],
  "52": [0, 10], "55": [1, 10, 11], "56": [0, 9], "60": [1, 8, 9, 10],
  "61": [1, 9], "64": [1, 8, 9, 10], "65": [0, 8], "66": [1, 8, 9],
  "81": [1, 9, 10], "82": [1, 8, 9, 10], "84": [1, 9, 10],
  "86": [1, 10, 11], "90": [1, 10], "91": [1, 10], "92": [1, 9, 10],
  "94": [1, 9], "212": [1, 9], "234": [1, 8, 10], "254": [1, 9],
  "351": [0, 9], "353": [1, 7, 8, 9], "380": [1, 9], "420": [0, 9],
  "852": [0, 8], "886": [1, 8, 9], "966": [1, 9], "971": [1, 8, 9],
  "972": [1, 8, 9],
};

function normalize(rawLine: string): string {
  const line = rawLine.replace(/\r$/, "");
  // 1. extension
  const m = line.search(/[A-Za-z#]/);
  let part = line;
  if (m >= 0) {
    const tail = line.slice(m);
    if (!/^(?:extension|ext\.?|x|#)[ \t]*\d{1,6}[ \t]*$/i.test(tail)) return "INVALID";
    part = line.slice(0, m);
  }
  // 2. characters
  let plus = false;
  let seenDigit = false;
  let digits = "";
  for (const c of part) {
    if (c >= "0" && c <= "9") {
      seenDigit = true;
      digits += c;
    } else if (c === "+") {
      if (plus || seenDigit) return "INVALID";
      plus = true;
    } else if (" \t-./()".includes(c)) {
      // noise
    } else {
      return "INVALID";
    }
  }
  if (!seenDigit) return "INVALID";
  // 3. international prefix
  let rest: string;
  if (plus) {
    rest = digits;
  } else if (digits.startsWith("00")) {
    rest = digits.slice(2);
  } else if (digits.startsWith("011")) {
    rest = digits.slice(3);
  } else if (digits.startsWith("0")) {
    return "INVALID";
  } else if (digits.length === 10 && digits[0] >= "2" && digits[0] <= "9") {
    return "+1" + digits;
  } else {
    rest = digits;
  }
  // 4. calling code
  let code = "";
  for (const len of [3, 2, 1]) {
    const cand = rest.slice(0, len);
    if (TABLE[cand]) {
      code = cand;
      break;
    }
  }
  if (!code) return "INVALID";
  const info = TABLE[code];
  let national = rest.slice(code.length);
  // 5. trunk prefix
  if (info[0] === 1 && national.startsWith("0")) national = national.slice(1);
  // 6. national number
  if (!info.slice(1).includes(national.length)) return "INVALID";
  if (national.startsWith("0") && code !== "39") return "INVALID";
  if (code === "1" && !(national[0] >= "2" && national[0] <= "9")) return "INVALID";
  return "+" + code + national;
}

function solve(input: string): string {
  if (input === "") return "";
  const lines = input.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines.map(normalize).join("\n") + "\n";
}

let inputFile = "";
try {
  const name = fs.readdirSync("/input").find((n) => n.endsWith(".in"));
  if (name) inputFile = "/input/" + name;
} catch {}
if (inputFile) {
  const id = inputFile.slice("/input/".length, -3);
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync("/output/" + id + ".out", solve(fs.readFileSync(inputFile, "utf8")));
} else {
  process.stdout.write(solve(fs.readFileSync(0, "utf8")));
}
