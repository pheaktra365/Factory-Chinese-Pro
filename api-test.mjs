import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
let base = process.argv[2] || "http://localhost:5080",
  token = "";
async function req(path, status, body) {
  let r = await fetch(base + "/api/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "content-type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
  console.log(path, r.status);
  assert.equal(r.status, status);
  let text = await r.text();
  if (text) return JSON.parse(text);
}
let auth = {
  email: randomUUID() + "@example.org",
  password: randomUUID() + "Aa!9",
};
await req("progress", 401);
await req("auth/register", 200, auth);
token = (await req("auth/login", 200, auth)).accessToken;
let data = { days: {}, cards: { 你好: "សួស្តី" } };
await req("progress", 200, data);
assert.deepEqual(await req("progress", 200), data);
await req("admin/users", 403);
