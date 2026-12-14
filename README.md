# AI Service Desk Assistant

A lightweight, runnable service-desk assistant that demonstrates support-ticket triage, retrieval over a small knowledge base, suggested response drafting, escalation routing, and an HTTP API.

This public version is a generic demo inspired by service desk automation patterns. It does not include proprietary code, internal data, customer data, or employer-specific workflows.

## Features

- Classifies incoming tickets by category, severity, and escalation need
- Retrieves matching knowledge-base articles using keyword scoring
- Generates a concise suggested support response
- Exposes a small HTTP API with no external dependencies
- Includes unit tests using Node's built-in test runner

## Run

```bash
npm start
```

The API starts on `http://localhost:3000`.

## API

```bash
curl -X POST http://localhost:3000/triage \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Cannot access dashboard\",\"description\":\"Users see 401 after login\"}"
```

## Test

```bash
npm test
```
