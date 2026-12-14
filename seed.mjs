import { example } from "./examples.mjs";
import fs from "node:fs";
import { pinyin } from "pinyin-pro";
import assert from "node:assert/strict";
const lines = (name) =>
  fs
    .readFileSync(name + ".txt", "utf8")
    .trim()
    .split("\n");
let cat = "",
  words = [],
  cats = [];
for (let row of lines("words")) {
  if (!/^\p{Script=Han}/u.test(row)) {
    cats.push((cat = row));
    continue;
  }
  let [z, k, ...en] = row.split(" "),
    i = cats.length - 1,
    l =
      i < 2
        ? i + 1
        : [
            3, 3, 3, 4, 4, 4, 4, 5, 5, 4, 4, 4, 3, 3, 3, 3, 5, 5, 6, 3, 4, 4, 4,
            4, 3,
          ][i - 2];
  words.push({ z, k, e: en.join(" "), cat, l, p: pinyin(z) });
}
const talks = lines("talk").map((row) => {
  let [title, ...rest] = row.split("|"),
    lines = [];
  while (rest.length) {
    let [z, k, e] = rest.splice(0, 3);
    assert(z && k && e);
    lines.push({ z, k, e, p: pinyin(z) });
  }
  return { title, lines };
});
const grammar = lines("grammar").map((r) => r.split("|")),
  jobs = lines("jobs").map((r) => r.split("|"));
assert.equal(new Set(words.map((w) => w.z)).size, 336);
assert(words.every((w) => w.k && w.e && w.l));
assert.equal(talks.length, 30);
assert.equal(jobs.length, 20);
assert.equal(grammar.length, 20);
assert(grammar.every((g) => g.length === 8));
for (let w of words) w.example = example(w, talks);
const questions = words.map(({ z, k }, i) => ({
  prompt: z,
  answer: k,
  options: [
    ...new Set([
      k,
      ...[11, 43, 67, 91].map((d) => words[(i + d) % words.length].k),
    ]),
  ].slice(0, 4),
}));
assert(questions.every((q) => q.options.length === 4));
fs.writeFileSync(
  "course.json",
  JSON.stringify({ words, cats, talks, grammar, jobs, questions }),
);
console.log("Course checks passed");
