import { storage } from "../storage.js";

export function createNotes() {
  return {
    id: "notes",
    title: "Notes",
    icon: "≡",
    width: 620,
    height: 430,
    mount(container) {
      let notes = storage.get("notes", [
        { id: "welcome", title: "Welcome", text: "Welcome to Nexus OS.\n\nThis note is stored locally in your browser." }
      ]);
      let activeId = notes[0]?.id;
      const render = () => {
        if (!notes.length) notes.push({ id: `note-${Date.now()}`, title: "Untitled", text: "" });
        const active = notes.find((note) => note.id === activeId) || notes[0];
        activeId = active.id;
        container.innerHTML = `
          <div class="notes-layout">
            <aside class="notes-sidebar">
              <button class="action-button" type="button" data-action="new" style="width:100%;margin-bottom:7px">＋ New note</button>
              ${notes.map((note) => `<button class="note-row ${note.id === activeId ? "active" : ""}" type="button" data-id="${note.id}">${escapeHtml(note.title || "Untitled")}</button>`).join("")}
            </aside>
            <textarea class="notes-editor" aria-label="Note content" spellcheck="true">${escapeHtml(active.text)}</textarea>
          </div>
        `;
        container.querySelector('[data-action="new"]').addEventListener("click", () => {
          const note = { id: `note-${Date.now()}`, title: "Untitled", text: "" };
          notes.unshift(note);
          activeId = note.id;
          storage.set("notes", notes);
          render();
          container.querySelector(".notes-editor").focus();
        });
        container.querySelectorAll(".note-row").forEach((button) => {
          button.addEventListener("click", () => {
            activeId = button.dataset.id;
            render();
          });
        });
        const editor = container.querySelector(".notes-editor");
        editor.addEventListener("input", () => {
          const target = notes.find((note) => note.id === activeId);
          target.text = editor.value;
          const firstLine = editor.value.split("\n")[0].trim();
          if (firstLine) target.title = firstLine.slice(0, 40);
          storage.set("notes", notes);
          const row = container.querySelector(`.note-row[data-id="${activeId}"]`);
          if (row) row.textContent = target.title;
        });
      };
      render();
    }
  };
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}
