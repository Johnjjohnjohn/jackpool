// Vérifie l'entrée sur invitation, sur un serveur privé et une base jetable. Lancer : node test/invitations.js
const { spawn } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const WebSocket = require("ws");
const PORT = 3988, BASE = "http://127.0.0.1:" + PORT, DIR = fs.mkdtempSync(path.join(os.tmpdir(), "jackpool-inv-"));
const srv = spawn(process.execPath, [path.join(__dirname, "..", "server.js")], { env: { ...process.env, DATABASE_URL: "", INVITES: "on", BOTS_PER_TABLE: "0", PORT, SQLITE_FILE: path.join(DIR, "t.db") } });
const reg = async (name, invite) => (await fetch(BASE + "/api/register", { method: "POST", body: JSON.stringify({ name, pass: "essai", invite }) })).json();
const ask = (token, msgs, n) => new Promise((ok) => {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws?token=${token}`), got = [];
  ws.on("open", () => setTimeout(() => msgs.forEach((t) => ws.send(JSON.stringify({ t }))), 200));
  ws.on("message", (r) => { const m = JSON.parse(r); if (m.t === "invites" || m.t === "error") got.push(m); if (got.length === n) { ws.close(); ok(got); } });
});
(async () => {
  await new Promise((ok) => srv.stdout.on("data", (d) => /en ligne/.test(d) && ok()));
  const boss = await reg("Patron"); assert(boss.token, "le premier compte entre sans code");
  assert((await reg("Intrus")).error); assert((await reg("Intrus", "JACK-AAAAAA")).error);
  let [m] = await ask(boss.token, ["invites"], 1); assert.equal(m.list.length, 3);
  const [c1, c2] = m.list.map((x) => x.code);
  assert((await reg("Patron", c1)).error, "pseudo déjà pris"); // ne doit pas consommer le code
  const a = await reg("Alice", " " + c1.toLowerCase().replace("-", " ")); assert(a.token, "code accepté en minuscules et sans tiret");
  assert((await reg("Bob", c1)).error, "un code ne sert qu'une fois");
  const both = await Promise.all([reg("Carla", c2), reg("David", c2.slice(5))]); assert.equal(both.filter((x) => x.token).length, 1, "deux inscriptions en même temps : une seule passe");
  const r = await ask(a.token, ["invites", "invites", "newinvite"], 3);
  const lists = r.filter((x) => x.t === "invites"); assert(lists.every((x) => x.list.length === 3) && r.some((x) => x.t === "error"), "trois codes par membre, pas plus");
  const [, more] = await ask(boss.token, ["invites", "newinvite"], 2); assert.equal(more.list.length, 4); assert.equal(more.list[0].by, "Alice");
  console.log("✅ Invitations : tout est bon.");
})().catch((e) => { console.error("❌", e.message); process.exitCode = 1; }).finally(() => { srv.kill(); fs.rmSync(DIR, { recursive: true, force: true }); });
