import { readFileSync } from "node:fs";

const knowledgeBase = JSON.parse(
  readFileSync(new URL("../data/knowledge-base.json", import.meta.url), "utf8")
);

const severitySignals = [
  { severity: "critical", words: ["down", "outage", "blocked", "production", "all users", "data loss"] },
  { severity: "high", words: ["failed", "cannot", "timeout", "401", "error", "urgent"] },
  { severity: "medium", words: ["slow", "intermittent", "degraded", "retry"] }
];

const categorySignals = {
  access: ["login", "401", "403", "role", "permission", "auth", "access"],
  performance: ["slow", "latency", "timeout", "p95", "performance"],
  workflow: ["workflow", "job", "sync", "processing", "retry", "queue"],
  security: ["certificate", "tls", "ssl", "secret", "credential", "openssl"]
};

export function triageTicket(ticket) {
  const normalized = normalizeTicket(ticket);
  const text = `${normalized.title} ${normalized.description}`.toLowerCase();
  const category = classifyCategory(text);
  const severity = classifySeverity(text);
  const articles = retrieveArticles(text, category);

  return {
    id: normalized.id,
    category,
    severity,
    escalationRequired: severity === "critical" || severity === "high",
    confidence: articles.length > 0 ? "medium" : "low",
    suggestedResponse: draftResponse(normalized, category, severity, articles),
    recommendedArticles: articles
  };
}

function normalizeTicket(ticket = {}) {
  return {
    id: ticket.id ?? `ticket-${Date.now()}`,
    title: String(ticket.title ?? "").trim(),
    description: String(ticket.description ?? "").trim()
  };
}

function classifyCategory(text) {
  let best = { category: "general", score: 0 };

  for (const [category, signals] of Object.entries(categorySignals)) {
    const score = signals.reduce((sum, signal) => sum + (text.includes(signal) ? 1 : 0), 0);
    if (score > best.score) {
      best = { category, score };
    }
  }

  return best.category;
}

function classifySeverity(text) {
  for (const signal of severitySignals) {
    if (signal.words.some((word) => text.includes(word))) {
      return signal.severity;
    }
  }

  return "low";
}

function retrieveArticles(text, category) {
  return knowledgeBase
    .map((article) => ({
      ...article,
      score: scoreArticle(article, text, category)
    }))
    .filter((article) => article.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ score, ...article }) => article);
}

function scoreArticle(article, text, category) {
  const keywordScore = article.keywords.reduce((sum, keyword) => sum + (text.includes(keyword) ? 1 : 0), 0);
  const categoryBoost = article.category === category ? 2 : 0;
  return keywordScore + categoryBoost;
}

function draftResponse(ticket, category, severity, articles) {
  const nextStep = articles[0]?.resolution ?? "Collect logs, reproduction steps, timestamps, user impact, and recent change history.";

  return [
    `Thanks for reporting: "${ticket.title || "the issue"}".`,
    `I classified this as ${severity} severity in the ${category} category.`,
    `Recommended next step: ${nextStep}`,
    severity === "critical" || severity === "high"
      ? "I recommend escalating this to the owning engineering/on-call team."
      : "This can likely proceed through the standard support workflow."
  ].join(" ");
}
