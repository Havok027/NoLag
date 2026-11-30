const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, "src", f), "utf8");

// v0.17.2 trouxe a confirmação antes de atualizar; na v0.18.0 a atualização passou a ser pelo .sh (ver v0180.test.cjs).
test("v0.17.2 (revisto na v0.18.0): não há atualização automática nem pelo site no frontend", () => {
  const m = read("MudfishTab.tsx");
  const d = read("DashControls.tsx");
  assert.ok(!m.includes("askMudfishUpdate") && !d.includes("askMudfishUpdate"));
  assert.ok(m.includes("export function askInstallFile") && m.includes("ConfirmModal"));
});
