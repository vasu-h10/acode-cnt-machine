const PLUGIN_ID = "vasu.cnt_machine";
const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function words(n) {
  if (!Number.isInteger(n) || n < 0 || n > 99) throw new Error("words supports 0..99");
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10), o = n % 10;
  return o === 0 ? TENS[t] : TENS[t] + " " + ONES[o];
}
function convertLine(line) {
  const m = line.trim().match(/^(.*)\s+cnt\s+(\w+)$/);
  if (!m) throw new Error("Bad line: " + line);
  const raw = m[1].trim(), rule = m[2];
  if (rule === "words") return JSON.stringify(words(Number(raw)));
  if (rule === "set_str") {
    const inside = raw.replace(/^\[|\]$/g, "");
    const arr = inside.split(",").map(s => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    return JSON.stringify(arr);
  }
  if (rule === "box") {
    const [name, kind = "const", val] = raw.split(":");
    return JSON.stringify({ name, kind, value: isNaN(Number(val)) ? val : Number(val) });
  }
  if (rule === "values") return JSON.stringify(Object.values(JSON.parse(raw)));
  if (rule === "entries") return JSON.stringify(Object.entries(JSON.parse(raw)));
  if (rule === "obj") return JSON.stringify(Object.fromEntries(JSON.parse(raw)));
  throw new Error("Unknown rule: " + rule);
}
class CntPlugin {
  async init() {
    const editorLanguages = acode.require("editorLanguages");
    const commands = acode.require("commands");
    editorLanguages.register("cnt", ["cnt"], "CNT Convert", async () => []);
    editorLanguages.register("cntresult", ["result"], "CNT Result", async () => []);
    commands.addCommand({
      name: "cnt-convert",
      description: "CNT: Convert File",
      exec: async () => {
        try {
          const text = editorManager.editor.state.doc.toString();
          const out = text.split(/\r?\n/).filter(l => l.trim()).map(l => convertLine(l) + " | meta: " + l.trim()).join("\n");
          const EditorFile = acode.require("EditorFile");
          new EditorFile("test.result", { text: out, render: true });
        } catch (e) { alert("CNT error: " + e.message); }
      }
    });
    commands.addCommand({
      name: "cnt-copy-run-command",
      description: "CNT: Copy Run Command",
      exec: async () => {
        const file = editorManager.activeFile;
        const name = (file && (file.filename || file.name)) || "sample.cnt";
        alert("Run in Termux:\ncnt-machine " + name);
      }
    });
  }
  async destroy() {
    const editorLanguages = acode.require("editorLanguages");
    const commands = acode.require("commands");
    editorLanguages.unregister("cnt");
    editorLanguages.unregister("cntresult");
    commands.removeCommand("cnt-convert");
    commands.removeCommand("cnt-copy-run-command");
  }
}
if (window.acode) {
  const plugin = new CntPlugin();
  acode.setPluginInit(PLUGIN_ID, async () => { await plugin.init(); });
  acode.setPluginUnmount(PLUGIN_ID, () => { plugin.destroy(); });
}
