import { storage } from "../storage.js";

export function createBrowser() {
  return {
    id: "browser",
    title: "Browser",
    icon: "◎",
    width: 780,
    height: 520,
    mount(container) {
      let history = storage.get("browser-history", ["https://example.com"]);
      let current = history.at(-1) || "";
      const render = () => {
        container.innerHTML = `
          <div class="browser-layout">
            <div class="toolbar">
              <button type="button" data-action="back" title="Back">←</button>
              <button type="button" data-action="forward" title="Forward">→</button>
              <button type="button" data-action="home" title="Home">⌂</button>
              <input type="url" value="${escapeHtml(current)}" aria-label="Address" />
              <button type="button" data-action="go" title="Go">↗</button>
            </div>
            ${current ? `
              <iframe class="browser-view" title="Web page" src="${escapeHtml(normalizeUrl(current))}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
            ` : `
              <div class="browser-empty">
                <div class="browser-empty-inner">
                  <h2>Where do you want to go?</h2>
                  <p>Enter an address above. Some websites restrict embedding and may open without a browser-compatible preview.</p>
                  <div class="quick-links">
                    <button type="button" data-url="https://example.com">Example</button>
                    <button type="button" data-url="https://www.wikipedia.org">Wikipedia</button>
                    <button type="button" data-url="https://developer.mozilla.org">MDN</button>
                  </div>
                </div>
              </div>
            `}
          </div>
        `;
        const address = container.querySelector(".toolbar input");
        const navigate = () => {
          const value = address.value.trim();
          if (!value) {
            current = "";
          } else {
            current = normalizeUrl(value);
            if (history.at(-1) !== current) history.push(current);
            storage.set("browser-history", history);
          }
          render();
        };
        container.querySelector('[data-action="go"]').addEventListener("click", navigate);
        address.addEventListener("keydown", (event) => {
          if (event.key === "Enter") navigate();
        });
        container.querySelector('[data-action="back"]').addEventListener("click", () => {
          if (history.length > 1) {
            history.pop();
            current = history.at(-1);
            storage.set("browser-history", history);
            render();
          }
        });
        container.querySelector('[data-action="forward"]').disabled = true;
        container.querySelector('[data-action="home"]').addEventListener("click", () => {
          current = "";
          render();
        });
        container.querySelectorAll("[data-url]").forEach((button) => {
          button.addEventListener("click", () => {
            current = button.dataset.url;
            history.push(current);
            storage.set("browser-history", history);
            render();
          });
        });
      };
      render();
    }
  };
}

function normalizeUrl(value) {
  if (!/^https?:\/\//i.test(value)) return `https://${value}`;
  return value;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}
