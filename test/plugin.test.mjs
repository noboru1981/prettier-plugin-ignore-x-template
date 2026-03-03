import test from "node:test";
import assert from "node:assert/strict";
import prettier from "prettier";
import plugin from "../src/index.mjs";

test("formats html inside script[type='text/x-template']", async () => {
  const input = `<div><script type="text/x-template"><section><div class="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" id="bbbbbbbbbbbbbbbbbbbb">x</div></section></script></div>`;

  const output = await prettier.format(input, {
    parser: "x-template-html",
    plugins: [plugin],
    printWidth: 40,
  });

  assert.match(
    output,
    /<script type="text\/x-template">\n\s+<section>\n\s+<div\n\s+class="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"\n\s+id="bbbbbbbbbbbbbbbbbbbb"/,
  );
});

test("does not treat non target script type as html template", async () => {
  const input = `<script type="text/javascript"><div><span>  x </span></div></script>`;

  const outputWithPlugin = await prettier.format(input, {
    parser: "x-template-html",
    plugins: [plugin],
  });

  const outputDefault = await prettier.format(input, {
    parser: "html",
  });

  assert.equal(outputWithPlugin, outputDefault);
});
