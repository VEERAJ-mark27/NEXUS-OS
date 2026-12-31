export class WindowManager {
  constructor(layer, onChange = () => {}) {
    this.layer = layer;
    this.windows = new Map();
    this.topZ = 20;
    this.onChange = onChange;
  }

  open(app, id) {
    const existing = this.windows.get(id);
    if (existing) {
      existing.classList.remove("minimized");
      this.focus(existing);
      return existing;
    }

    const offset = (this.windows.size % 7) * 26;
    const width = app.width || 720;
    const height = app.height || 480;
    const windowElement = document.createElement("section");
    windowElement.className = "nexus-window";
    windowElement.dataset.windowId = id;
    windowElement.style.width = `${width}px`;
    windowElement.style.height = `${height}px`;
    windowElement.style.left = `clamp(12px, calc(50% - ${width / 2}px + ${offset}px), calc(100% - ${width + 12}px))`;
    windowElement.style.top = `clamp(12px, calc(50% - ${height / 2}px + ${offset}px), calc(100% - ${height + 12}px))`;
    windowElement.setAttribute("role", "dialog");
    windowElement.setAttribute("aria-label", app.title);
    windowElement.innerHTML = `
      <header class="window-titlebar">
        <div class="window-title"><span class="window-title-icon">${app.icon}</span><span>${app.title}</span></div>
        <div class="window-controls">
          <button class="window-control minimize" type="button" title="Minimize" aria-label="Minimize">—</button>
          <button class="window-control maximize" type="button" title="Maximize" aria-label="Maximize">□</button>
          <button class="window-control close" type="button" title="Close" aria-label="Close">×</button>
        </div>
      </header>
      <div class="window-content"></div>
      <span class="resize-handle" aria-hidden="true"></span>
    `;

    this.layer.append(windowElement);
    this.windows.set(id, windowElement);
    app.mount(windowElement.querySelector(".window-content"));
    this.bindWindow(windowElement, app);
    this.focus(windowElement);
    this.onChange();
    return windowElement;
  }

  bindWindow(windowElement, app) {
    const titlebar = windowElement.querySelector(".window-titlebar");
    const content = windowElement.querySelector(".window-content");
    windowElement.addEventListener("pointerdown", () => this.focus(windowElement));

    titlebar.querySelector(".close").addEventListener("click", (event) => {
      event.stopPropagation();
      app.unmount?.();
      windowElement.remove();
      this.windows.delete(windowElement.dataset.windowId);
      this.onChange();
    });
    titlebar.querySelector(".minimize").addEventListener("click", (event) => {
      event.stopPropagation();
      windowElement.classList.add("minimized");
      this.onChange();
    });
    titlebar.querySelector(".maximize").addEventListener("click", (event) => {
      event.stopPropagation();
      windowElement.classList.toggle("maximized");
      this.onChange();
    });

    this.bindDrag(windowElement, titlebar);
    this.bindResize(windowElement, windowElement.querySelector(".resize-handle"));
  }

  bindDrag(windowElement, titlebar) {
    titlebar.addEventListener("dblclick", () => windowElement.classList.toggle("maximized"));
    titlebar.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button") || windowElement.classList.contains("maximized")) return;
      const rect = windowElement.getBoundingRect?.() || windowElement.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const startLeft = rect.left;
      const startTop = rect.top;
      titlebar.setPointerCapture(event.pointerId);

      const move = (moveEvent) => {
        const nextLeft = Math.max(0, Math.min(window.innerWidth - 160, startLeft + moveEvent.clientX - startX));
        const nextTop = Math.max(52, Math.min(window.innerHeight - 44, startTop + moveEvent.clientY - startY));
        windowElement.style.left = `${nextLeft}px`;
        windowElement.style.top = `${nextTop}px`;
      };
      const end = () => {
        titlebar.removeEventListener("pointermove", move);
        titlebar.removeEventListener("pointerup", end);
        titlebar.removeEventListener("pointercancel", end);
      };
      titlebar.addEventListener("pointermove", move);
      titlebar.addEventListener("pointerup", end);
      titlebar.addEventListener("pointercancel", end);
    });
  }

  bindResize(windowElement, handle) {
    handle.addEventListener("pointerdown", (event) => {
      if (windowElement.classList.contains("maximized")) return;
      const rect = windowElement.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const startWidth = rect.width;
      const startHeight = rect.height;
      handle.setPointerCapture(event.pointerId);
      const move = (moveEvent) => {
        windowElement.style.width = `${Math.max(320, startWidth + moveEvent.clientX - startX)}px`;
        windowElement.style.height = `${Math.max(220, startHeight + moveEvent.clientY - startY)}px`;
      };
      const end = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", end);
        handle.removeEventListener("pointercancel", end);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", end);
      handle.addEventListener("pointercancel", end);
    });
  }

  focus(windowElement) {
    this.topZ += 1;
    windowElement.style.zIndex = String(this.topZ);
    this.onChange();
  }

  minimize(id) {
    this.windows.get(id)?.classList.add("minimized");
  }

  restore(id) {
    const windowElement = this.windows.get(id);
    if (windowElement) {
      windowElement.classList.remove("minimized");
      this.focus(windowElement);
      this.onChange();
    }
  }
}
