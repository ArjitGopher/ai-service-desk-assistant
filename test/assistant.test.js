import assert from "node:assert/strict";
import test from "node:test";
import { triageTicket } from "../src/assistant.js";

test("triages access failures and recommends escalation", () => {
  const result = triageTicket({
    title: "Cannot access dashboard",
    description: "All users receive 401 after login in production."
  });

  assert.equal(result.category, "access");
  assert.equal(result.severity, "critical");
  assert.equal(result.escalationRequired, true);
  assert.equal(result.recommendedArticles[0].id, "auth-401");
});

test("triages performance issues", () => {
  const result = triageTicket({
    title: "API is slow",
    description: "p95 latency increased and requests intermittently timeout."
  });

  assert.equal(result.category, "performance");
  assert.equal(result.severity, "high");
  assert.equal(result.recommendedArticles[0].id, "api-latency");
});

test("handles low-information tickets", () => {
  const result = triageTicket({
    title: "Need help",
    description: "Something looks odd."
  });

  assert.equal(result.category, "general");
  assert.equal(result.severity, "low");
  assert.equal(result.escalationRequired, false);
});
