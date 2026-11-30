const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, "src", f), "utf8");
const readRoot = (f) => fs.readFileSync(path.join(root, f), "utf8");

test("v0.18.1: nenhuma tela usa mais ButtonItem; todos os botões são PanelButton", () => {
  for (const f of fs.readdirSync(path.join(root, "src")).filter((n) => n.endsWith(".tsx"))) {
    assert.ok(!read(f).includes("ButtonItem"), f);
  }
  for (const f of ["MudfishTab.tsx", "ConfTab.tsx", "WifiTab.tsx", "DashControls.tsx"]) assert.ok(read(f).includes("<PanelButton"), f);
});

test("v0.18.1: PanelButton aceita ícone e modo perigo; ActionButton do Painel também tem brilho de foco", () => {
  const c = read("components.tsx");
  const body = c.slice(c.indexOf("export function PanelButton"), c.indexOf("export function Footer"));
  assert.ok(body.includes("icon?: ReactNode") && body.includes("danger?: boolean") && body.includes("props.icon ??"));
  assert.ok(c.includes("export const FOCUS_BORDER") && c.includes("export const FOCUS_GLOW"));
  const d = read("DashControls.tsx");
  const act = d.slice(d.indexOf("export function ActionButton"), d.indexOf("export function MudfishButton"));
  assert.ok(act.includes("FOCUS_BORDER") && act.includes("FOCUS_GLOW") && act.includes("onGamepadFocus"));
});

test("v0.18.1: ações destrutivas usam o modo perigo", () => {
  const m = read("MudfishTab.tsx");
  assert.ok(/<PanelButton[^]*?danger[^]*?label=\{t\.mfUninstall\}/.test(m));
  assert.ok(/<PanelButton[^]*?danger[^]*?label=\{t\.gameDelete\}/.test(read("ConfTab.tsx")));
});

test("v0.18.1: a lista de instaladores tem seleção, instalar e procurar de novo", () => {
  const m = read("MudfishTab.tsx");
  assert.ok(m.includes("<DropdownItem") && m.includes("t.mfFileRescan") && m.includes("onPress={scanInstallers}"));
  assert.ok(m.includes("disabled={busy || working || !picked}"));
});

test("v0.18.1: hooks da lista de instaladores ficam antes do primeiro retorno antecipado do MudfishTab", () => {
  const m = read("MudfishTab.tsx");
  const comp = m.slice(m.indexOf("export function MudfishTab"));
  assert.ok(comp.indexOf("useState<InstallerFile[]>") > 0);
  assert.ok(comp.indexOf("useState<InstallerFile[]>") < comp.indexOf("if (available === false)"));
  assert.ok(comp.indexOf("scanInstallers();") < comp.indexOf("if (available === false)"));
});

test("v0.18.1: versão e notas só da versão atual", () => {
  assert.strictEqual(JSON.parse(readRoot("package.json")).version, "0.18.1");
  const n = readRoot("RELEASE_NOTES.md");
  assert.strictEqual((n.match(/^## v/gm) || []).length, 1);
  assert.ok(n.startsWith("## v0.18.1"));
});
