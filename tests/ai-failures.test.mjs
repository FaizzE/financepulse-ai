import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { createHash } from "node:crypto";
import ts from "typescript";

const records = [
  {
    id: "record-1",
    amount: 50,
    category: "Food",
    description: "Coffee",
    date: "2026-11-12",
  },
];
const insight = {
  type: "tip",
  title: "Review dining expenses",
  message: {
    observation: "Food is recorded here.",
    evidence: "Food totals $50.00 in these records.",
    limitation: "One record does not show a habit.",
    suggestion: "Keep tracking for a fuller picture.",
  },
  action: "Review your food purchases.",
  confidence: 0.9,
};
const fourInsights = {
  overview: insight,
  categories: { ...insight, title: "Category mix" },
  habits: { ...insight, title: "Tracking habits" },
  nextStep: { ...insight, title: "Next step" },
};
const completion = (value, finish_reason = "stop") => ({
  choices: [
    {
      finish_reason,
      message: { content: JSON.stringify(value), refusal: null },
    },
  ],
});

function loadAI(handler, env = { GROQ_API_KEY: "test-only" }) {
  const source = readFileSync(new URL("../lib/ai.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });
  const exports = {};
  const requests = [];
  const options = [];
  runInNewContext(outputText, {
    exports,
    process: { env },
    console: { error() {} },
    require(name) {
      if (name === "node:crypto") return { createHash };
      assert.equal(name, "openai");
      return {
        default: class {
          constructor(config) {
            options.push(config);
          }
          chat = {
            completions: {
              create: async (request) => {
                requests.push(request);
                return handler(request);
              },
            },
          };
        },
      };
    },
  });
  return { ai: exports, requests, options };
}

test("uses only the direct Groq endpoint with strict output and no automatic retries", async () => {
  const { ai, requests, options } = loadAI(async () =>
    completion({ insights: fourInsights }),
  );
  const [result] = await ai.generateExpenseInsights(records, "user-1");
  assert.equal(result.availability, undefined);
  assert.equal(result.action, insight.action);
  assert.equal(options[0].baseURL, "https://api.groq.com/openai/v1");
  assert.equal(options[0].maxRetries, 0);
  assert.equal(requests[0].model, "openai/gpt-oss-120b");
  assert.equal(requests[0].response_format.json_schema.strict, true);
  assert.equal(
    requests[0].response_format.json_schema.schema.additionalProperties,
    false,
  );
});

test("supplies deterministic totals, USD, and expense dates without sending user identifiers", async () => {
  const { ai, requests } = loadAI(async () =>
    completion({ insights: fourInsights }),
  );
  await ai.generateExpenseInsights(
    [...records, { ...records[0], id: "record-2", amount: 0.1 }],
    "private-user",
  );
  const payload = JSON.parse(requests[0].messages[1].content);
  assert.equal(payload.currency, "USD");
  assert.equal(payload.total, 50.1);
  assert.equal(payload.recordCount, 2);
  assert.equal(payload.records[0].date, "2026-11-12");
  assert.equal(JSON.stringify(payload).includes("private-user"), false);
  assert.equal(JSON.stringify(payload).includes("record-1"), false);
});

test("missing Groq credentials do not crash the app or use another provider", async () => {
  const { ai, requests, options } = loadAI(async () => {
    throw new Error("Must not call");
  }, {});
  const [result] = await ai.generateExpenseInsights(records);
  assert.equal(result.availability, "not_configured");
  assert.equal(result.action, undefined);
  assert.equal(requests.length, 0);
  assert.equal(options.length, 0);
});

test("quota errors produce a real unavailable state and are not cached as success", async () => {
  let attempts = 0;
  const { ai, requests } = loadAI(async () => {
    if (++attempts === 1) throw { status: 429 };
    return completion({ insights: fourInsights });
  });
  const [failed] = await ai.generateExpenseInsights(records);
  assert.equal(failed.availability, "rate_limited");
  assert.equal(failed.action, undefined);
  const [success] = await ai.generateExpenseInsights(records);
  assert.equal(success.availability, undefined);
  assert.equal(requests.length, 2);
});

test("reuses successful insight calls and shares simultaneous requests", async () => {
  const { ai, requests } = loadAI(async () =>
    completion({ insights: fourInsights }),
  );
  const [a, b] = await Promise.all([
    ai.generateExpenseInsights(records, "a"),
    ai.generateExpenseInsights(records, "a"),
  ]);
  assert.equal(a[0].id, b[0].id);
  await ai.generateExpenseInsights(records, "a");
  assert.equal(requests.length, 1);
});

test("changing users or expense data does not reuse another cached result", async () => {
  const { ai, requests } = loadAI(async () =>
    completion({ insights: fourInsights }),
  );
  await ai.generateExpenseInsights(records, "a");
  await ai.generateExpenseInsights(records, "b");
  await ai.generateExpenseInsights([{ ...records[0], amount: 60 }], "a");
  await ai.generateExpenseInsights([], "a");
  assert.equal(requests.length, 4);
});

for (const [name, value] of [
  [
    "unknown insight type",
    {
      insights: { ...fourInsights, overview: { ...insight, type: "made-up" } },
    },
  ],
  [
    "missing insight message",
    {
      insights: {
        ...fourInsights,
        overview: {
          type: "tip",
          title: "Incomplete",
          action: "Review",
          confidence: 0.8,
        },
      },
    },
  ],
  [
    "invalid confidence",
    { insights: { ...fourInsights, overview: { ...insight, confidence: 4 } } },
  ],
  ["empty insight list", { insights: [] }],
  ["wrong response shape", { message: "not an insight list" }],
]) {
  test("rejects " + name + " without breaking expense tracking", async () => {
    const { ai } = loadAI(async () => completion(value));
    const [result] = await ai.generateExpenseInsights(records);
    assert.equal(result.availability, "unavailable");
    assert.equal(result.action, undefined);
  });
}

test("rejects malformed JSON, refusal, and output cut short by the token limit", async () => {
  const cases = [
    { choices: [{ finish_reason: "stop", message: { content: "{bad json" } }] },
    {
      choices: [
        { finish_reason: "stop", message: { content: "", refusal: "Refused" } },
      ],
    },
    completion({ insights: fourInsights }, "length"),
  ];
  for (const response of cases) {
    const { ai } = loadAI(async () => response);
    const [result] = await ai.generateExpenseInsights(records);
    assert.equal(result.availability, "unavailable");
  }
});

test("retains a legitimate zero confidence value", async () => {
  const { ai } = loadAI(async () =>
    completion({
      insights: { ...fourInsights, overview: { ...insight, confidence: 0 } },
    }),
  );
  assert.equal((await ai.generateExpenseInsights(records))[0].confidence, 0);
});

test("returns and caches only an allowed category", async () => {
  const { ai, requests } = loadAI(async () =>
    completion({ category: "Transportation" }),
  );
  assert.equal(await ai.categorizeExpense("Train ticket"), "Transportation");
  assert.equal(await ai.categorizeExpense("train ticket"), "Transportation");
  assert.equal(requests.length, 1);
});

test("invalid categories use the existing local fallback", async () => {
  const { ai } = loadAI(async () => completion({ category: "NotAllowed" }));
  assert.equal(await ai.categorizeExpense("coffee"), "Food");
  assert.equal(await ai.categorizeExpense("unknown purchase"), "Other");
});

test("follow-up answers use structured output and cached results", async () => {
  const { ai, requests } = loadAI(async () =>
    completion({ answer: "Your recorded food total is $50.00." }),
  );
  assert.equal(
    await ai.generateAIAnswer("Explain food spending", records, "a"),
    "Your recorded food total is $50.00.",
  );
  await ai.generateAIAnswer("Explain food spending", records, "a");
  assert.equal(requests.length, 1);
});

test("empty follow-up answers and rate limits return usable error messages", async () => {
  const { ai } = loadAI(async () => completion({ answer: "   " }));
  assert.match(await ai.generateAIAnswer("Explain", records), /unable/);
  const limited = loadAI(async () => {
    throw { status: 429 };
  });
  assert.match(
    await limited.ai.generateAIAnswer("Explain", records),
    /usage limit/,
  );
});

test("requires all four perspectives in a stable order and requests fuller guidance", async () => {
  const { ai, requests } = loadAI(async () =>
    completion({ insights: fourInsights }),
  );
  const result = await ai.generateExpenseInsights(records);
  assert.equal(result.length, 4);
  assert.equal(result[0].message, Object.values(insight.message).join(" "));
  assert.deepEqual(
    Array.from(result, (item) => item.title),
    Object.values(fourInsights).map((item) => item.title),
  );
  assert.match(requests[0].messages[0].content, /3 to 5/);
  assert.deepEqual(
    Array.from(
      requests[0].response_format.json_schema.schema.properties.insights
        .required,
    ),
    Object.keys(fourInsights),
  );
  const missing = loadAI(async () =>
    completion({
      insights: { overview: insight, categories: insight, habits: insight },
    }),
  );
  assert.equal(
    (await missing.ai.generateExpenseInsights(records))[0].availability,
    "unavailable",
  );
});
