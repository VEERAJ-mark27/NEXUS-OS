import { storage } from "../storage.js";

export function createTextEditor() {
  return {
    id: "textpad",
    title: "Textpad",
    icon: "T",
    width: 680,
    height: 480,
    mount(container) {
      let documentText = storage.get("textpad", "New Nexus document\n\n");
      container.innerHTML = `
        <div class="textpad">
          <div class="toolbar">
            <button type="button" data-action="new" title="New">＋</button>
            <button type="button" data-action="save" title="Save">▣</button>
            <span id="textpadStatus" class="muted" style="font-size11px;margin-left:auto">Saved locally</span>
          </div>
          <textarea id="textpadEditor" spellcheck="true" aria-label="Text document"></textarea>
        </div>
      `;
      const editor = container.querySelector("#textpadEditor");
      const status = container.querySelector("#textpadStatus");
      editor.value = documentText;
      let timer;
      editor.addEventListener("input", () => {
        status.textContent = "Unsaved...";
        clearTimeout(timer);
        timer = setTimeout(save, 450);
      });
      const save = () => {
        storage.set("textpad", editor.value);
        status.textContent = "Saved locally";
      };
      container.querySelector('[data-action="save"]').addEventListener("click", save);
      container.querySelector('[data-action="new"]').addEventListener("click", () => {
        if (editor.value && !window.confirm("Start a new document? Unsaved changes will be replaced.")) return;
        editor.value = "";
        save();
        editor.focus();
      });
    }
  };
}
