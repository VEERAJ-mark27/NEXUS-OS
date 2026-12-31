import { storage } from "../storage.js";

const defaults = [
  { id: "documents", name: "Documents", type: "folder" },
  { id: "downloads", name: "Downloads", type: "folder" },
  { id: "pictures", name: "Pictures", type: "folder" },
  { id: "readme", name: "README.txt", type: "text" }
];

export function createFileManager() {
  return {
    id: "files",
    title: "File Manager",
    icon: "▦",
    width: 620,
    height: 430,
    mount(container) {
      let current = "root";
      let files = storage.get("files", defaults);
      const render = () => {
        const visible = current === "root"
          ? files
          : files.filter((item) => item.parent === current);
        container.innerHTML = `
          <div class="toolbar">
            <button type="button" data-action="back" title="Back" ${current === "root" ? "disabled" : ""}>←</button>
            <input value="${current === "root" ? "Nexus /" : `Nexus / ${current}`}" aria-label="Current folder" readonly />
            <button type="button" data-action="new-folder" title="New folder">＋</button>
          </div>
          <div class="app-grid">${visible.length ? visible.map((item) => `
            <button class="file-item" type="button" data-id="${item.id}" data-type="${item.type}">
              <span class="file-glyph">${item.type === "folder" ? "▰" : "▤"}</span>
              <span class="file-name">${escapeHtml(item.name)}</span>
            </button>`).join("") : `<div class="muted" style="grid-column:1/-1;padding:24px;text-align:center">This folder is empty</div>`}</div>
        `;
        container.querySelector('[data-action="back"]').addEventListener("click", () => {
          current = "root";
          render();
        });
        container.querySelector('[data-action="new-folder"]').addEventListener("click", () => {
          const name = prompt("Folder name");
          if (!name?.trim()) return;
          files.push({ id: `folder-${Date.now()}`, name: name.trim(), type: "folder", parent: current === "root" ? undefined : current });
          storage.set("files", files);
          render();
        });
        container.querySelectorAll(".file-item").forEach((item) => {
          item.addEventListener("dblclick", () => {
            if (item.dataset.type === "folder") {
              current = item.dataset.id;
              render();
            }
          });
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
