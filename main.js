const PLUGIN_ID = "vasu.cnt-machine";

class CntPlugin {
  async init() {
    const editorLanguages = acode.require("editorLanguages");
    const commands = acode.require("commands");

    editorLanguages.register("cnt", ["cnt"], "CNT Convert", async () => []);
    editorLanguages.register("cntresult", ["result"], "CNT Result", async () => []);

    commands.addCommand({
      name: "cnt-copy-run-command",
      description: "CNT: Copy Run Command",
      exec: async () => {
        const file = window.editorManager && window.editorManager.activeFile;
        const name = (file && (file.filename || file.name)) || "sample.cnt";
        const command = "cnt-machine " + name;
        try {
          await navigator.clipboard.writeText(command);
          alert("Copied for Termux:\n" + command);
        } catch (e) {
          alert("Run in Termux:\n" + command);
        }
      }
    });
  }

  async destroy() {
    const editorLanguages = acode.require("editorLanguages");
    const commands = acode.require("commands");
    editorLanguages.unregister("cnt");
    editorLanguages.unregister("cntresult");
    commands.removeCommand("cnt-copy-run-command");
  }
}

if (window.acode) {
  const plugin = new CntPlugin();
  acode.setPluginInit(PLUGIN_ID, async () => {
    await plugin.init();
  });
  acode.setPluginUnmount(PLUGIN_ID, () => {
    plugin.destroy();
  });
}
