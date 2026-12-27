// Vérifie la table du fond : horaires, énigmes, accès. Lancer : node test/cave.js
const { spawn } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const WebSocket = require("ws"), lib = require("../cave");
// Horaires, en heure de Paris (hiver UTC+1, été UTC+2)
const off = (m) => (t) => m * 3600000 , w = lib.create({ tzOffset: off(1) }), at = (s) => Date.parse(s + "+01:00");
for (const [s, o] of [["2027-01-01T20:59:59", 0], ["2027-01-01T21:00:00", 1], ["2027-01-02T00:59:59", 1], ["2027-01-02T01:00:00", 0], ["2027-01-02T21:00:00", 1], ["2027-01-03T00:30:00", 1], ["2027-01-03T21:30:00", 0], ["2027-01-01T00:30:00", 0]])
  assert.equal(w.scheduled(at(s)), !!o, s);
assert.equal(w.nextChange(at("2026-12-27T01:16:00")), at("2027-01-01T21:00:00"));
assert.equal(w.nextChange(at("2027-01-01T22:10:00")), at("2027-01-02T01:00:00"));
assert.equal(w.week(at("2026-12-28T00:00:00")), w.week(at("2026-12-27T23:59:59")) + 1, "changement le lundi à minuit");
assert.equal(w.week(at("2026-12-28T00:00:00")), w.week(at("2027-01-03T23:59:59")));
for (const r of lib.RIDDLES) for (const x of r.words) assert.equal(lib.clean(x), x, x);
assert.equal(lib.clean(" La Clé ! "), "cle"); assert.equal(lib.clean("L’écho"), "echo"); assert.equal(lib.clean("une pièce"), "piece");

const PORT = 3989, BASE = "http://127.0.0.1:" + PORT, DIR = fs.mkdtempSync(path.join(os.tmpdir(), "jackpool-cave-"));
const srv = spawn(process.execPath, [path.join(__dirname, "..", "server.js")], { env: { ...process.env, DATABASE_URL: "", INVITES: "off", CAVE: "", BOTS_PER_TABLE: "1", PORT, SQLITE_FILE: path.join(DIR, "t.db") } });
srv.stderr.on("data", (d) => { if (!/Experimental|trace-warnings/.test(d)) console.error(String(d)); });
const reg = async (name) => (await (await fetch(BASE + "/api/register", { method: "POST", body: JSON.stringify({ name, pass: "essai" }) })).json()).token;
const join = (token) => new Promise((ok) => {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws?token=${token}`), c = { log: [], say: (m) => ws.send(JSON.stringify(m)), last: (t) => c.log.filter((x) => x.t === t).pop(), close: () => ws.close() };
  ws.on("message", (r) => { const m = JSON.parse(r); c.log.push(m); if (m.t === "cave" && !c.ok) { c.ok = 1; ok(c); } });
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await new Promise((ok) => srv.stdout.on("data", (d) => /en ligne/.test(d) && ok()));
  const boss = await join(await reg("Patron")), tok = await reg("Alice"), a = await join(tok);
  assert(boss.last("cave").found && boss.last("cave").answer);
  const c = a.last("cave"); assert(!c.found && !("answer" in c) && !("open" in c), "rien ne doit fuiter avant de trouver");
  a.say({ t: "sub", game: "coffre", lvl: 0 }); await wait(150); assert(!a.last("table") && a.last("error"), "table refusée sans le mot");
  a.say({ t: "ticket", game: "coffre", choice: "1" }); await wait(150); assert.match(a.last("error").message, /inconnue/);
  a.say({ t: "caveforce", on: true }); await wait(150); assert.match(a.last("error").message, /administrateur/);
  a.say({ t: "cavepass", word: "abracadabra" }); await wait(150); assert.match(a.last("error").message, /bon mot/);
  a.say({ t: "cavepass", word: "Le " + boss.last("cave").answer.toUpperCase() }); await wait(200); assert(a.last("cave").found);
  a.say({ t: "sub", game: "coffre", lvl: 0 }); await wait(150); assert(a.last("table"));
  if (!a.last("cave").open) {
    a.say({ t: "ticket", game: "coffre", choice: "1" }); await wait(150); assert.match(a.last("error").message, /fermée/);
    boss.say({ t: "caveforce", on: true }); await wait(200); assert(a.last("cave").open, "ouverture annoncée aux joueurs");
  }
  a.say({ t: "ticket", game: "coffre", choice: "3" }); await wait(250); assert.equal(a.last("tickets").mine["3"], 1);
  a.close(); const again = await join(tok); assert(again.last("cave").found, "accès gardé après reconnexion");
  for (let i = 0; i < 7; i++) again.say({ t: "cavepass", word: "zut" }); await wait(250); assert.match(again.last("error").message, /Doucement/);
  console.log("✅ Table du fond : tout est bon.");
})().catch((e) => { console.error("❌", e.message); process.exitCode = 1; }).finally(() => { srv.kill(); fs.rmSync(DIR, { recursive: true, force: true }); setTimeout(() => process.exit(), 200); });
