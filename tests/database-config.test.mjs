import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function loadModule(file, console = { error() {} }) {
  const source = readFileSync(
    new URL("../lib/" + file, import.meta.url),
    "utf8",
  );
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });
  const exports = {};
  runInNewContext(outputText, { exports, URL, console });
  return exports;
}

test("Neon connection defaults allow a sleeping compute to start without changing credentials", () => {
  const { databaseUrlWithTimeouts } = loadModule("database-config.ts");
  const input =
    "postgresql://test:test%3Apassword@ep-test-pooler.us-east-1.aws.neon.tech/test?sslmode=require";
  const original = new URL(input);
  const updated = new URL(databaseUrlWithTimeouts(input));
  assert.equal(updated.searchParams.get("connect_timeout"), "15");
  assert.equal(updated.searchParams.get("pool_timeout"), "15");
  assert.equal(updated.searchParams.get("sslmode"), "require");
  for (const part of ["username", "password", "hostname", "pathname", "port"])
    assert.equal(updated[part], original[part]);
});

test("explicit timeout settings are preserved, including disabled timeouts", () => {
  const { databaseUrlWithTimeouts } = loadModule("database-config.ts");
  const result = new URL(
    databaseUrlWithTimeouts(
      "postgresql://u:p@ep-test.neon.tech/db?connect_timeout=0&pool_timeout=25",
    ),
  );
  assert.equal(result.searchParams.get("connect_timeout"), "0");
  assert.equal(result.searchParams.get("pool_timeout"), "25");
});

test("non-Neon connections, invalid URLs, and missing configuration stay unchanged", () => {
  const { databaseUrlWithTimeouts } = loadModule("database-config.ts");
  for (const input of [
    "postgresql://u:p@localhost:5432/db",
    "postgresql://u:p@neon.tech.example/db",
    "invalid",
    undefined,
  ]) {
    assert.equal(databaseUrlWithTimeouts(input), input);
  }
});

test("server errors retain operation and Prisma code without inspecting raw errors", () => {
  const calls = [];
  const { logServerError } = loadModule("log-server-error.ts", {
    error: (...args) => calls.push(args),
  });
  const error = Object.assign(
    new Error("Private query and credentials must not be logged"),
    { code: "P1001", name: "PrismaClientKnownRequestError" },
  );
  error[Symbol.for("nodejs.util.inspect.custom")] = () => {
    throw new Error("Never inspect third-party stacks");
  };
  logServerError("Error fetching records", error);
  assert.equal(calls[0][0], "Error fetching records");
  assert.equal(calls[0][1].code, "P1001");
  assert.equal(calls[0][1].name, "PrismaClientKnownRequestError");
  assert.notEqual(calls[0][1], error);
  assert.equal(JSON.stringify(calls).includes("Private query"), false);
});

test("logging unknown or missing errors does not throw", () => {
  const { logServerError } = loadModule("log-server-error.ts");
  for (const value of [null, undefined, "failure", 0])
    assert.doesNotThrow(() => logServerError("Operation failed", value));
});
