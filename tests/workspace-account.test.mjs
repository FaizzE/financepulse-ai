import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const initialUser = {
  firstName: "Sample",
  lastName: "Person",
  imageUrl: "https://example.test/profile.png",
  emailAddress: "sample@example.test",
  emailVerified: true,
  createdAt: Date.parse("2026-05-19T12:00:00Z"),
  lastActiveAt: null,
  lastSignInAt: Date.parse("2026-11-29T10:00:00Z"),
};

function loadAccount({ loaded = true, signedIn = true, user, session } = {}) {
  const currentUser = user === undefined && loaded && signedIn ? {
    fullName: "Sample Person",
    imageUrl: initialUser.imageUrl,
    primaryEmailAddress: {
      emailAddress: initialUser.emailAddress,
      verification: { status: "verified" },
    },
    createdAt: new Date(initialUser.createdAt),
    lastSignInAt: new Date(initialUser.lastSignInAt),
    externalAccounts: [{ providerTitle: () => "Google" }],
    passwordEnabled: false,
    passkeys: [],
  } : user;
  const currentSession = session === undefined && loaded && signedIn ? {
    id: "session-current",
    createdAt: new Date("2026-11-29T10:00:00Z"),
    lastActiveAt: new Date("2026-11-29T11:00:00Z"),
  } : session;
  const calls = { profile: 0, signOut: [] };
  const source = readFileSync(new URL("../components/WorkspaceAccount.tsx", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });
  const exports = {};
  const jsx = (type, props) => ({ type, props: props || {} });
  runInNewContext(outputText, {
    exports,
    require(name) {
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (name === "react") return { useState: (value) => [value, () => {}] };
      if (name === "next/image" || name === "./Icon") return { default: () => null };
      assert.equal(name, "@clerk/nextjs");
      return {
        useUser: () => ({ isLoaded: loaded, isSignedIn: loaded ? signedIn : undefined, user: currentUser }),
        useSession: () => ({ session: currentSession }),
        useClerk: () => ({
          openUserProfile: () => { calls.profile += 1; },
          signOut: async (options) => { calls.signOut.push(options); },
        }),
      };
    },
  });
  return {
    tree: exports.default({ user: initialUser }),
    calls,
    currentSession,
  };
}

function nodes(node, predicate) {
  if (Array.isArray(node)) return node.flatMap(child => nodes(child, predicate));
  if (!node || typeof node !== "object") return [];
  return [
    ...(predicate(node) ? [node] : []),
    ...nodes(node.props?.children, predicate),
  ];
}

function text(node) {
  if (Array.isArray(node)) return node.map(text).join("");
  if (typeof node === "string" || typeof node === "number") return String(node);
  return node && typeof node === "object" ? text(node.props?.children) : "";
}

function button(tree, label) {
  const found = nodes(tree, node => node.type === "button" && text(node) === label);
  assert.equal(found.length, 1, "Expected one button: " + label);
  return found[0];
}

function detail(tree, label) {
  const row = nodes(tree, node => node.type === "div" &&
    nodes(node.props?.children, child => child.type === "dt" && text(child) === label).length > 0,
  ).find(node => Array.isArray(node.props.children) &&
    node.props.children.some(child => child?.type === "dt" && text(child) === label));
  assert.ok(row, "Expected account detail: " + label);
  return text(nodes(row, node => node.type === "dd")[0]);
}

test("profile and security controls use Clerk account management for a loaded signed-in user", () => {
  const { tree, calls } = loadAccount();
  for (const label of ["Edit profile & photo", "Manage account & security"]) {
    const control = button(tree, label);
    assert.equal(control.props.disabled, false);
    control.props.onClick();
  }
  assert.equal(calls.profile, 2);
  assert.equal(calls.signOut.length, 0);
});

for (const [name, state] of [
  ["loading", { loaded: false, signedIn: undefined, user: undefined, session: null }],
  ["signed out", { loaded: true, signedIn: false, user: null, session: null }],
]) {
  test("account actions are disabled while " + name, () => {
    const { tree, calls } = loadAccount(state);
    for (const label of ["Edit profile & photo", "Manage account & security", "Sign out"]) {
      assert.equal(button(tree, label).props.disabled, true, label);
    }
    assert.equal(calls.profile, 0);
    assert.equal(calls.signOut.length, 0);
  });
}

test("sign out targets the current session and redirects to the public homepage", async () => {
  const { tree, calls, currentSession } = loadAccount();
  const control = button(tree, "Sign out");
  assert.equal(control.props.disabled, false);
  await control.props.onClick();
  assert.equal(calls.signOut.length, 1);
  assert.deepEqual({ ...calls.signOut[0] }, {
    sessionId: currentSession.id,
    redirectUrl: "/",
  });
  assert.equal(calls.profile, 0);
});

test("a missing current session disables sign out and its handler performs no authentication action", async () => {
  const { tree, calls } = loadAccount({ session: null });
  const control = button(tree, "Sign out");
  assert.equal(control.props.disabled, true);
  await control.props.onClick();
  assert.equal(calls.signOut.length, 0);
});

test("missing email and sign-in dates remain unavailable rather than claiming fabricated account data", () => {
  const { tree } = loadAccount({
    user: {
      fullName: "Sample Person",
      imageUrl: initialUser.imageUrl,
      primaryEmailAddress: null,
      createdAt: null,
      lastSignInAt: null,
      externalAccounts: [],
      passwordEnabled: false,
      passkeys: [],
    },
    session: null,
  });
  assert.equal(detail(tree, "Primary email"), "Not set");
  assert.equal(detail(tree, "Last account sign-in"), "Not available");
  assert.equal(detail(tree, "Current session started"), "Not available");
  assert.equal(detail(tree, "Current session last active"), "Not available");
  assert.equal(detail(tree, "Connected sign-in methods"), "See account settings");
  assert.doesNotMatch(text(tree), /Email verified|January 1, 1970|Invalid Date|Google/);
});

test("connected account providers are shown separately from account sign-in and session dates", () => {
  const { tree } = loadAccount();
  assert.equal(detail(tree, "Connected sign-in methods"), "Google");
  assert.match(detail(tree, "Last account sign-in"), /Nov 29, 2026.*10:00 AM UTC/);
  assert.match(detail(tree, "Current session last active"), /Nov 29, 2026.*11:00 AM UTC/);
});
