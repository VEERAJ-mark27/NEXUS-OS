import { storage } from "../storage.js";

export function createDraw() {
  return {
    id: "draw",
    title: "Draw",
    icon: "✎",
    width: 760,
    height: 520,
    mount(container) {
      container.innerHTML = `
        <div class="draw-layout">
          <div class="toolbar">
            <button type="button" data-tool="pen" title="Pen">✎</button>
            <button type="button" data-tool="eraser" title="Eraser">◫</button>
            <input type="color" id="drawColor" value="#65d6ff" aria-label="Brush color" />
            <select id="drawWidth" aria-label="Brush width">
              <option value="2">2 px</option><option value="5" selected>5 px</option><option value="10">10 px</option><option value="20">20 px</option>
            </select>
            <button type="button" data-action="clear" title="Clear">⌫</button>
            <button type="button" data-action="save" title="Save drawing">▣</button>
          </div>
          <canvas class="draw-canvas"></canvas>
        </div>
      `;
      const canvas = container.querySelector("canvas");
      const context = canvas.getContext("2d");
      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const snapshot = canvas.width && canvas.height ? canvas.toDataURL() : null;
        canvas.width = Math.max(320, rect.width);
        canvas.height = Math.max(220, rect.height);
        context.fillStyle = "#edf4f7";
        context.fillRect(0, 0, canvas.width, canvas.height);
        if (snapshot) {
          const image = new Image();
          image.onload = () => context.drawImage(image, 0, 0, canvas.width, canvas.height);
          image.src = snapshot;
        }
      };
      requestAnimationFrame(resize);
      let drawing = false;
      let tool = "pen";
      container.querySelectorAll("[data-tool]").forEach((button) => button.addEventListener("click", () => {
        tool = button.dataset.tool;
      }));
      const point = (event) => {
        const rect = canvas.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
      };
      canvas.addEventListener("pointerdown", (event) => {
        drawing = true;
        canvas.setPointerCapture(event.pointerId);
        const current = point(event);
        context.beginPath();
        context.moveTo(current.x, current.y);
      });
      canvas.addEventListener("pointermove", (event) => {
        if (!drawing) return;
        const current = point(event);
        context.lineTo(current.x, current.y);
        context.strokeStyle = tool === "eraser" ? "#edf4f7" : container.querySelector("#drawColor").value;
        context.lineWidth = tool === "eraser" ? 24 : Number(container.querySelector("#drawWidth").value);
        context.lineCap = "round";
        context.lineJoin = "round";
        context.stroke();
      });
      const stop = () => { drawing = false; context.closePath(); };
      canvas.addEventListener("pointerup", stop);
      canvas.addEventListener("pointercancel", stop);
      container.querySelector('[data-action="clear"]').addEventListener("click", () => {
        context.fillStyle = "#edf4f7";
        context.fillRect(0, 0, canvas.width, canvas.height);
      });
      container.querySelector('[data-action="save"]').addEventListener("click", () => {
        storage.set("draw:last", canvas.toDataURL("image/png"));
      });
    }
  };
}
