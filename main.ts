// Fastest Phone Normalizer: messy international numbers, one per line -> E.164, one per line.
// Handles spacing/dashes/dots/slashes/parens, (0) trunk notation, 00 / 011 exit prefixes,
// leading + or none, trunk-zero stripping (kept for Italy), NANP, RU/KZ 8-trunk.
// Country-code table with longest-prefix match and national-length windows. No deps.
// Rewritten by hand on 2026-12-22 for the retry submission.

import * as fs from "node:fs";
import * as path from "node:path";

function run(solve: (data: string) => string): void {
  if (fs.existsSync("/input") && fs.statSync("/input").isDirectory()) {
    const names = fs.readdirSync("/input").filter((n) => n.endsWith(".in")).sort();
    if (names.length) {
      const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";
      fs.mkdirSync(out, { recursive: true });
      for (const n of names) {
        const p = path.join(out, n.slice(0, -3) + ".out");
        fs.writeFileSync(p, solve(fs.readFileSync(path.join("/input", n), "utf8")));
        fs.chmodSync(p, 0o644);
      }
      return;
    }
  }
  process.stdout.write(solve(fs.readFileSync(0, "utf8")));
}

// cc -> [minNational, maxNational] (digits after the country code, trunk removed)
const CC: Record<string, [number, number]> = {
  "1": [10, 10], "7": [10, 10], "20": [9, 10], "27": [9, 9], "30": [10, 10], "31": [9, 9],
  "32": [8, 9], "33": [9, 9], "34": [9, 9], "36": [8, 9], "39": [6, 11], "40": [9, 9],
  "41": [9, 9], "43": [6, 12], "44": [10, 10], "45": [8, 8], "46": [6, 10], "47": [8, 8],
  "48": [9, 9], "49": [5, 11], "51": [9, 9], "52": [10, 10], "54": [10, 11], "55": [10, 11],
  "56": [9, 9], "57": [10, 10], "58": [10, 10], "60": [9, 10], "61": [9, 9], "62": [9, 12],
  "63": [10, 10], "64": [8, 10], "65": [8, 8], "66": [9, 9], "81": [10, 11], "82": [9, 11],
  "84": [9, 10], "86": [10, 11], "90": [10, 10], "91": [10, 10], "92": [10, 10], "93": [9, 9],
  "94": [9, 9], "95": [8, 10], "98": [10, 10], "212": [9, 9], "213": [9, 9], "216": [8, 8],
  "218": [9, 9], "233": [9, 9], "234": [10, 10], "254": [9, 9], "255": [9, 9], "256": [9, 9],
  "351": [9, 9], "352": [6, 9], "353": [7, 9], "354": [7, 7], "355": [9, 9], "356": [8, 8],
  "357": [8, 8], "358": [6, 10], "359": [8, 9], "370": [8, 8], "371": [8, 8], "372": [7, 8],
  "373": [8, 8], "374": [8, 8], "375": [9, 9], "380": [9, 9], "381": [8, 9], "385": [8, 9],
  "386": [8, 8], "387": [8, 8], "389": [8, 8], "420": [9, 9], "421": [9, 9], "852": [8, 8],
  "853": [8, 8], "855": [8, 9], "856": [10, 10], "880": [10, 10], "886": [9, 10], "960": [7, 7],
  "961": [7, 8], "962": [9, 9], "963": [9, 9], "964": [10, 10], "965": [8, 8], "966": [9, 9],
  "967": [9, 9], "968": [8, 8], "970": [9, 9], "971": [9, 9], "972": [9, 9], "973": [8, 8],
  "974": [8, 8], "975": [8, 8], "976": [8, 8], "977": [10, 10], "992": [9, 9], "993": [8, 8],
  "994": [9, 9], "995": [9, 9], "996": [9, 9], "998": [9, 9],
};
const KEEP_ZERO = new Set(["39"]); // Italy keeps the leading 0 in E.164

function fromInternational(d: string): string {
  for (const len of [3, 2, 1]) {
    const cc = d.slice(0, len), range = CC[cc];
    if (!range) continue;
    let nat = d.slice(len);
    if (nat.startsWith("0") && !KEEP_ZERO.has(cc) && nat.length - 1 >= range[0] && nat.length - 1 <= range[1])
      nat = nat.slice(1);
    if (cc === "7" && nat.startsWith("8") && nat.length === 11) nat = nat.slice(1);
    if (nat.length >= range[0] && nat.length <= range[1]) return "+" + cc + nat;
  }
  return "+" + d.replace(/^0+/, ""); // unknown country: best effort
}

function normalize(raw: string): string {
  let s = raw.trim();
  if (!s) return "";
  s = s.replace(/(?:ext\.?|extension|x|#)\s*\d+$/i, "");      // drop extension
  s = s.replace(/\(\s*0\s*\)/g, "");                          // (0) trunk notation
  const plus = s.startsWith("+");
  let d = s.replace(/\D/g, "");
  if (!d) return "";
  if (plus) return fromInternational(d);
  if (d.startsWith("00")) return fromInternational(d.slice(2));
  if (d.startsWith("011") && d.length > 11) return fromInternational(d.slice(3));
  // No explicit prefix: infer.
  if (d.length === 11 && d.startsWith("1")) return "+" + d;                       // NANP with 1
  if (d.length === 10 && d[0] >= "2" && d[0] <= "9") return "+1" + d;             // NANP bare
  if (d.length === 11 && d.startsWith("8")) return "+7" + d.slice(1);             // RU/KZ trunk 8
  if (d.startsWith("0")) {                                                        // national trunk format
    const nat = d.slice(1);
    if (d.length === 11 && /^(02|07|01)/.test(d)) return "+44" + nat;             // UK
    if (d.length === 10) return "+33" + nat;                                      // France
    if (d.length >= 11) return "+49" + nat;                                       // Germany (variable)
    return "+" + nat;
  }
  if (d.length >= 11) return fromInternational(d);                                // cc + national, no plus
  return d;                                                                       // too short to place
}

function solve(data: string): string {
  const lines = data.split(/\r?\n/);
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines.map(normalize).join("\n") + (lines.length ? "\n" : "");
}

run(solve);
