import assert from "node:assert/strict";
import test from "node:test";
import { articleBlocks, inlineParts } from "../src/articleBlocks.js";

test("drops the repeated title and finds headings", () => {
  assert.deepEqual(articleBlocks("# Hi\n\n## Next\r\nBody one\nline two\n\n#tag", "Hi"), [
    { heading: true, text: "Next" },
    { heading: false, text: "Body one\nline two" },
    { heading: false, text: "#tag" },
  ]);
  assert.deepEqual(articleBlocks(null, "Hi"), []);
});

test("splits bold and italic and leaves stray asterisks alone", () => {
  assert.deepEqual(inlineParts("a **b** *c* 2 * 3"), [
    { tag: "span", text: "a " },
    { tag: "strong", text: "b" },
    { tag: "span", text: " " },
    { tag: "em", text: "c" },
    { tag: "span", text: " 2 * 3" },
  ]);
});
