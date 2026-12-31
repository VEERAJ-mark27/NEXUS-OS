import { storage } from "../storage.js";

export function createSettings() {
  return {
    id: "settings",
    title: "Settings",
    icon: "⚙",
    width: 600,
    height: 440,
    mount(container) {
      const settings = storage.get("settings", { accent: "#65d6ff", wallpaper: "midnight" });
      container.innerHTML = `
        <div class="settings-layout">
          <nav class="settings-nav"><button class="active" type="button">Personalization</button></nav>
          <div class="settings-panel">
            <h3 style="margin:0 0 8px">Personalization</h3>
            <div class="setting-row">
              <label for="accentColor">Accent color</label>
              <input id="accentColor" type="color" value="${settings.accent}" />
            </div>
            <div class="setting-row">
              <label for="wallpaperSelect">Wallpaper</label>
              <select id="wallpaperSelect">
                <option value="midnight" ${settings.wallpaper === "midnight" ? "selected" : ""}>Midnight</option>
                <option value="ocean" ${settings.wallpaper === "ocean" ? "selected" : ""}>Ocean</option>
                <option value="violet" ${settings.wallpaper === "violet" ? "selected" : ""}>Violet</option>
                <option value="ember" ${settings.wallpaper === "ember" ? "selected" : ""}>Ember</option>
              </select>
            </div>
          </div>
        </div>
      `;
      const accent = container.querySelector("#accentColor");
      const wallpaper = container.querySelector("#wallpaperSelect");
      accent.addEventListener("input", () => applySettings(accent.value, wallpaper.value));
      wallpaper.addEventListener("change", () => applySettings(accent.value, wallpaper.value));
      function applySettings(accentValue, wallpaperValue) {
        settings.accent = accentValue;
        settings.wallpaper = wallpaperValue;
        storage.set("settings", settings);
        applyToDesktop(settings);
      }
    }
  };
}

export function applyStoredSettings() {
  applyToDesktop(storage.get("settings", { accent: "#65d6ff", wallpaper: "midnight" }));
}

function applyToDesktop(settings) {
  const root = document.documentElement;
  root.style.setProperty("--accent", settings.accent);
  const hex = settings.accent.replace("#", "");
  const rgb = [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16));
  root.style.setProperty("--accent-rgb", rgb.join(", "));
  const palettes = {
    midnight: ["#07111f", "#102a43"],
    ocean: ["#061b2a", "#0b4f63"],
    violet: ["#140d29", "#3d2167"],
    ember: ["#21120d", "#713829"]
  };
  const palette = palettes[settings.wallpaper] || palettes.midnight;
  root.style.setProperty("--wallpaper-a", palette[0]);
  root.style.setProperty("--wallpaper-b", palette[1]);
}
