// Hand-written notes for the 2026-12-22 code entries.
// Small pure helpers that mirror the entry logic in readable form:
// splitting rows, comparing keys, and checking edge cases by hand.

export function splitRows(input: string): string[] {
  if (input.length === 0) return [];
  const rows = input.split("\n");
  if (rows[rows.length - 1] === "") rows.pop();
  return rows;
}

export function columnOf(row: string, index: number): string {
  const cells = row.split("\t");
  return index < cells.length ? cells[index] : "";
}

export function compareText(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function sortByColumn(rows: string[], index: number): string[] {
  return rows
    .map((row, order) => ({ row, order, key: columnOf(row, index) }))
    .sort((x, y) => compareText(x.key, y.key) || x.order - y.order)
    .map((item) => item.row);
}

export function digitsOnly(text: string): string {
  let out = "";
  for (const ch of text) {
    if (ch >= "0" && ch <= "9") out += ch;
  }
  return out;
}

export function isPalindrome(text: string): boolean {
  let left = 0;
  let right = text.length - 1;
  while (left < right) {
    if (text[left] !== text[right]) return false;
    left += 1;
    right -= 1;
  }
  return true;
}

export function longestPalindromeBrute(text: string): string {
  let best = "";
  for (let start = 0; start < text.length; start += 1) {
    for (let end = start + 1; end <= text.length; end += 1) {
      const slice = text.slice(start, end);
      if (slice.length > best.length && isPalindrome(slice)) {
        best = slice;
      }
    }
  }
  return best;
}

export function expandAround(text: string, left: number, right: number): string {
  while (left >= 0 && right < text.length && text[left] === text[right]) {
    left -= 1;
    right += 1;
  }
  return text.slice(left + 1, right);
}

export function longestPalindromeFast(text: string): string {
  let best = "";
  for (let centre = 0; centre < text.length; centre += 1) {
    const odd = expandAround(text, centre, centre);
    const even = expandAround(text, centre, centre + 1);
    if (odd.length > best.length) best = odd;
    if (even.length > best.length) best = even;
  }
  return best;
}

export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith("+");
  const digits = digitsOnly(trimmed);
  if (digits.length === 0) return "";
  return plus ? `+${digits}` : digits;
}

export function looksLikeE164(text: string): boolean {
  if (!text.startsWith("+")) return false;
  const digits = digitsOnly(text.slice(1));
  return digits.length >= 7 && digits.length <= 15 && digits[0] !== "0";
}

export function selfCheck(): boolean {
  const rows = ["b\t2", "a\t1", "c\t1"];
  const sorted = sortByColumn(rows, 1);
  if (sorted[0] !== "a\t1" || sorted[2] !== "b\t2") return false;
  if (longestPalindromeFast("babad") !== "bab") return false;
  if (longestPalindromeBrute("cbbd") !== "bb") return false;
  if (normalisePhone("+1 (415) 555-0132") !== "+14155550132") return false;
  if (!looksLikeE164("+14155550132")) return false;
  if (looksLikeE164("04155550132")) return false;
  return true;
}
