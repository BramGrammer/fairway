import assert from "node:assert/strict"
import { test } from "node:test"
import { apiKeyBody, baseUrlBody, describeBaseUrl, describeKey, describeMaxTokens, filterModels, maxTokensBody, modelBody } from "../web/src/lib/ai-settings.js"

test("the address is trimmed and an empty one is refused", () => {
  assert.deepEqual(baseUrlBody("  https://a.example.test/v1 "), { ok: true, body: { baseUrl: "https://a.example.test/v1" } })
  assert.equal(baseUrlBody("  ").ok, false)
})

test("a new key is trimmed and an empty one is refused", () => {
  assert.deepEqual(apiKeyBody(" sk-made-up "), { ok: true, body: { apiKey: "sk-made-up" } })
  assert.equal(apiKeyBody("").ok, false)
})

test("the hints say where the values come from without showing a key", () => {
  assert.equal(describeKey({ set: false, source: null, overridden: false }), "No key is set.")
  assert.match(describeKey({ set: true, source: "env", overridden: false }), /environment/)
  assert.match(describeKey({ set: true, source: "saved", overridden: true }), /saved here/)
  assert.match(describeBaseUrl({ value: "https://a.example.test", default: "https://openrouter.ai/api/v1", overridden: true }), /Default https:\/\/openrouter/)
})

test("a model is trimmed, saved under its task's field, and an empty or spaced one is refused", () => {
  assert.deepEqual(modelBody("assistant", " model-a "), { ok: true, body: { assistantModel: "model-a" } })
  assert.deepEqual(modelBody("review", "model-b"), { ok: true, body: { reviewModel: "model-b" } })
  assert.equal(modelBody("review", " ").ok, false)
  assert.equal(modelBody("review", "two words").ok, false)
})

test("the model search ignores case and shows everything when empty", () => {
  const models = ["vendor/Alpha-1", "vendor/beta-2", "other/alpha-3"]
  assert.deepEqual(filterModels(models, "ALPHA"), ["vendor/Alpha-1", "other/alpha-3"])
  assert.deepEqual(filterModels(models, " "), models)
  assert.deepEqual(filterModels(models, "zzz"), [])
})

test("the answer limit is read from digits, with separators ignored, and refused outside its range", () => {
  assert.deepEqual(maxTokensBody(" 12000 "), { ok: true, body: { assistantMaxTokens: 12000 } })
  assert.deepEqual(maxTokensBody("12,000"), { ok: true, body: { assistantMaxTokens: 12000 } })
  assert.deepEqual(maxTokensBody("500"), { ok: true, body: { assistantMaxTokens: 500 } })
  assert.deepEqual(maxTokensBody("64000"), { ok: true, body: { assistantMaxTokens: 64000 } })
  for (const bad of ["", "  ", "lots", "499", "64001", "-5", "1e4", "12k"]) assert.equal(maxTokensBody(bad).ok, false, bad)
  assert.match(maxTokensBody("5").ok ? "" : (maxTokensBody("5") as { error: string }).error, /500 to 64,000/)
})

test("the hint for the answer limit says where it comes from", () => {
  assert.match(describeMaxTokens({ value: 4000, default: 4000, overridden: false }), /environment or the default/)
  assert.match(describeMaxTokens({ value: 9000, default: 4000, overridden: true }), /Default 4,000/)
})
