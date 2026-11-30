const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, "src", f), "utf8");
const readRoot = (f) => fs.readFileSync(path.join(root, f), "utf8");
const keysOf = (src, k) => [...src.matchAll(new RegExp("^\\s+" + k + ': "(.*)",$', "gm"))].map((m) => m[1]);

test("v0.18.0 (revisto na v0.18.1): o seletor do Decky saiu; o plugin lista os .sh encontrados", () => {
  const f = read("installFile.ts");
  assert.ok(!f.includes("openFilePicker") && !f.includes("@decky/api"));
  assert.ok(f.includes("export function baseName"));
  const m = read("MudfishTab.tsx");
  assert.ok(!m.includes("pickMudfishInstaller") && !m.includes("mudfishDownloadDir"));
  assert.ok(m.includes("mudfishListInstallers()") && m.includes("scanInstallers"));
});

test("v0.18.0: instalar pede confirmação e só no OK chama o backend; só com o Mudfish instalado", () => {
  const m = read("MudfishTab.tsx");
  const fn = m.slice(m.indexOf("export function askInstallFile"), m.indexOf("export function ConnCard"));
  assert.ok(fn.includes("ConfirmModal") && fn.includes("onOK") && fn.includes("mudfishInstallFile(path)"));
  const i = m.indexOf("askInstallFile(run, t, picked)");
  assert.ok(i > 0 && m.lastIndexOf("{installed && (", i) > m.lastIndexOf("5. Atualização pelo instalador"));
  assert.ok(m.includes("t.mfFileGuide") && m.includes("t.mfFileBtn"));
});

test("v0.18.0: sem consulta de versão na tela, na API do frontend e no roteador", () => {
  const all = ["MudfishTab.tsx", "DashControls.tsx", "api.ts"].map(read).join("\n");
  for (const w of ["mudfishCheckUpdate", "mudfishUpdate", "mfUpdateAvail", "mfLatestRow", "checkNow", "askMudfishUpdate"]) assert.ok(!all.includes(w), w);
  const main = readRoot("main.py");
  assert.ok(!main.includes("mudfish_check_update") && !main.includes("def mudfish_update"));
  assert.ok(main.includes("async def mudfish_install_file") && main.includes("async def mudfish_list_installers"));
  assert.ok(read("api.ts").includes('"mudfish_install_file"') && read("api.ts").includes('"mudfish_list_installers"'));
});

test("v0.18.0: textos novos nos 3 idiomas e usados; erros novos mapeados", () => {
  const i18n = read("i18n.tsx");
  const tab = read("MudfishTab.tsx");
  for (const k of ["mfFileTitle", "mfFileGuide", "mfFileBtn", "mfFileConfirm", "mfFileConfirmOk", "mfFileNone", "mfFileFound", "mfFileRescan", "mfErrBadFile", "mfErrOlder"]) {
    assert.strictEqual(keysOf(i18n, k).length, 3, k);
    assert.ok(tab.includes("t." + k), "não usado: " + k);
  }
  assert.strictEqual(keysOf(i18n, "mfErrFilePicker").length, 0);
  for (const t of keysOf(i18n, "mfFileConfirm")) assert.ok(t.includes("{f}"));
  for (const t of keysOf(i18n, "mfFileGuide")) assert.ok(t.includes("\\n") && t.includes(".sh"));
  assert.ok(tab.includes('case "bad_file"') && tab.includes('case "older_version"'));
});

test("v0.18.0: a instalação nova é a base 5.11.0 e o aviso do botão avançado diz que reinstala a base", () => {
  const py = readRoot("mudfish_mgr.py");
  assert.ok(py.includes('BASE_VERSION = "5.11.0"'));
  for (const t of keysOf(read("i18n.tsx"), "mfUpdate")) assert.ok(t.includes("5.11.0"), t);
});

test("v0.18.0: versão e notas só da versão atual", () => {
  assert.match(JSON.parse(readRoot("package.json")).version, /^\d+\.\d+\.\d+$/);
  const n = readRoot("RELEASE_NOTES.md");
  assert.strictEqual((n.match(/^## v/gm) || []).length, 1);
});
