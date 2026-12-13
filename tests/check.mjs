import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Exercise the very same functions that feed the two plots.
const html = readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
const script = html.match(/<script id="calculation">([\s\S]*?)<\/script>/);
assert.ok(script, "Missing calculation in the page");
const { patterns, compare } = runInNewContext(script[1] + "\n({ patterns, compare })");

const reference = { P: "000101101001100111", Q: "000110110010100111" };
const labels = Object.keys(reference);
const size = 18;
const tolerance = 1e-9;

function windows(bits, width) {
  const twice = bits.repeat(2);
  return Array.from({ length: size }, (_, i) => twice.slice(i, i + width));
}

function ones(word) {
  return word.split("1").length - 1;
}

function close(actual, expected, where) {
  assert.ok(Math.abs(actual - expected) <= tolerance,
    `${where} gave ${actual}, expected ${expected}`);
}

for (const label of labels) {
  assert.equal(patterns[label], reference[label]);
  assert.equal(ones(reference[label]), 9);
}
for (let length = 1; length <= 4; length++) {
  const p = windows(reference.P, length);
  const q = windows(reference.Q, length);
  for (let n = 0; n < 2 ** length; n++) {
    const word = n.toString(2).padStart(length, "0");
    const count = list => list.filter(x => x === word).length;
    assert.equal(count(p), count(q), `Different counts for ${word}`);
  }
}

for (let width = 1; width <= size; width++) {
  const result = compare(width);
  const maxima = {};
  for (const label of labels) {
    const actual = result[label];
    const words = windows(reference[label], width);
    const counts = words.map(ones);
    const high = Math.max(...counts);
    maxima[label] = high;
    const start = counts.indexOf(high);
    // Each high adds 0.10 to the sum for an otherwise all-low window.
    const expected = count => 0.95 + count / (10 * width);
    const where = `${label} at width ${width}`;
    close(actual.mean, 1, where + " mean");
    assert.equal(actual.averages.length, size);
    counts.forEach((n, i) => {
      close(actual.averages[i], expected(n), where + " start " + (i + 1));
      assert.equal(actual.averages[i] === actual.peak, n === high,
        where + " peak membership at start " + (i + 1));
    });
    close(actual.peak, expected(high), where + " peak");
    assert.equal(actual.first, start, where + " first start");
    assert.equal(actual.window, words[start], where + " first window");
  }
  const { P, Q } = maxima;
  assert.equal(result.winner, P === Q ? "Tie" : P > Q ? "P" : "Q", `Width ${width}`);
}

for (const [width, winner] of [[4, "Tie"], [5, "Q"], [6, "Tie"], [7, "P"], [18, "Tie"]]) {
  assert.equal(compare(width).winner, winner);
}
assert.equal(compare(11).Q.window, "11100011011"); // Slots 16–18, then 1–8.
for (const width of [0, 1.5, 19]) assert.throws(() => compare(width), { name: "RangeError" });
console.log("Passed both means, all 30 short patterns, 648 windows and 36 peaks and first starts.");
