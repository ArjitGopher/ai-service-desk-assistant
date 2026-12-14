import http from "node:http";
import { triageTicket } from "./assistant.js";

const port = Number(process.env.PORT ?? 3000);

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    return writeJSON(res, 200, { status: "ok" });
  }

  if (req.method === "POST" && req.url === "/triage") {
    try {
      const ticket = JSON.parse(await readBody(req));
      return writeJSON(res, 200, triageTicket(ticket));
    } catch (error) {
      return writeJSON(res, 400, { error: "invalid JSON request body" });
    }
  }

  writeJSON(res, 404, { error: "not found" });
});

server.listen(port, () => {
  console.log(`service desk assistant listening on http://localhost:${port}`);
});

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy(new Error("request body too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function writeJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload, null, 2));
}
