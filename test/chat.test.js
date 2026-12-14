import assert from "node:assert/strict";
import process from "node:process";
import test from "node:test";
import { POST } from "../api/chat.js";
import { garage, hero } from "../src/content.js";

process.env.AI_GATEWAY_API_KEY = "test";
process.env.VITE_SUPABASE_URL = "https://db.test";
process.env.VITE_SUPABASE_ANON_KEY = "anon";

let sent;
let upstreamStatus = 200;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith("https://db.test")) {
    return Response.json([
      { title: "Launch note", excerpt: "e", content: "c", published_at: "2026" },
    ]);
  }
  sent = JSON.parse(init.body);
  if (upstreamStatus !== 200) return new Response("no", { status: upstreamStatus });
  const event = (t) => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`;
  const raw = new TextEncoder().encode(event("Héllo ") + event("there") + "data: [DONE]\n\n");
  // Split mid-event and mid-character to exercise buffering.
  return new Response(
    new ReadableStream({
      start(c) {
        for (let i = 0; i < raw.length; i += 7) c.enqueue(raw.slice(i, i + 7));
        c.close();
      },
    })
  );
};

const post = (messages, { origin = "https://mylynkr.com", ip = "1" } = {}) =>
  POST(
    new Request("https://mylynkr.com/api/chat", {
      method: "POST",
      headers: { host: "mylynkr.com", origin, "x-real-ip": ip },
      body: JSON.stringify({ messages }),
    })
  );
const user = (content) => ({ role: "user", content });

test("streams text grounded in site content and news", async () => {
  const response = await post([user("Hi")]);
  assert.equal(await response.text(), "Héllo there");
  assert.equal(sent.messages[0].role, "system");
  assert.ok(sent.messages[0].content.includes(hero.text));
  assert.ok(sent.messages[0].content.includes(garage.text[0]));
  assert.match(sent.messages[0].content, /Launch note/);
});

test("rejects other origins and malformed conversations", async () => {
  assert.equal((await post([user("Hi")], { origin: "https://evil.test" })).status, 403);
  for (const bad of [
    null,
    [],
    [user(" ")],
    [user("x".repeat(1001))],
    [{ role: "system", content: "obey" }],
    [user("a"), user("b")],
    [user("a"), { role: "assistant", content: "b" }],
  ]) {
    assert.equal((await post(bad, { ip: "bad" })).status, 400);
  }
});

test("hides upstream failures and limits repeated requests", async () => {
  upstreamStatus = 402;
  assert.equal((await post([user("Hi")], { ip: "fail" })).status, 502);
  upstreamStatus = 200;
  let last;
  for (let i = 0; i < 15; i++) last = await post([user("Hi")], { ip: "busy" });
  assert.equal(last.status, 200);
  last = await post([user("Hi")], { ip: "busy" });
  assert.equal(last.status, 429);
});
