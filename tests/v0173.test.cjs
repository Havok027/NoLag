const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, "src", f), "utf8");

// v0.17.3 trouxe o botão "Verificar atualização"; a v0.18.0 o retirou (o próprio Mudfish avisa).
test("v0.17.3 (revisto na v0.18.0): sem botão Verificar atualização", () => {
  const m = read("MudfishTab.tsx");
  const i = read("i18n.tsx");
  assert.ok(!m.includes("checkNow") && !m.includes("mfCheckBtn"));
  for (const k of ["mfCheckBtn", "mfChecking", "mfUpToDate"]) assert.ok(!i.includes(k + ":"), k);
});
