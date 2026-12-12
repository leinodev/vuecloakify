import { test } from "node:test";
import assert from "node:assert/strict";
import { msg, ftlMessageItem, ftlStringArray, generateFtlWithEnvironment } from "./index.js";

test("reads only own string translations and preserves empty translations", (context) => {
  const runtime = globalThis as { KC_MESSAGES?: Record<string, string> };
  const previous = runtime.KC_MESSAGES;
  context.after(() => {
    if (previous) runtime.KC_MESSAGES = previous;
    else delete runtime.KC_MESSAGES;
  });
  runtime.KC_MESSAGES = { login: "Sign in & continue", blank: "" };
  assert.equal(msg("login"), "Sign in & continue");
  assert.equal(msg("blank", "fallback"), "");
  assert.equal(msg("missing"), "missing");
  assert.equal(msg("constructor", "fallback"), "fallback");
});

test("translates list items in their own loop and rejects invalid prefixes", () => {
  const output = generateFtlWithEnvironment({
    actions: ftlStringArray({ field: "actions", formatItem: ftlMessageItem("requiredAction.") }),
  });
  assert.ok(output.includes('${msg("requiredAction." + _i0)?js_string}'));
  assert.throws(() => ftlMessageItem("${other}"), /Invalid message key/);
});
