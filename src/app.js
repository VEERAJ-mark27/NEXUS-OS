import { createAppRegistry } from "./app-registry.js";
import { WindowManager } from "./window-manager.js";
import { applyStoredSettings, createSettings } from "./apps/settings.js";
import { createFileManager } from "./apps/file-manager.js";
import { createNotes } from "./apps/notes.js";
import { createTerminal } from "./apps/terminal.js";
import { createCalculator } from "./apps/calculator.js";
import { createBrowser } from "./apps/browser.js";

const apps = [
  createFileManager(),
  createNotes(),
  createTerminal(),
  createSettings(),
  createCalculator(),
  createBrowser()
];

const registry = createAppRegistry(apps);
const desktopIcons = document.querySelector("#desktopIcons");
const startApps = document.querySelector("#startApps");
const taskbar = document.querySelector("#taskbar");
const startMenu = document.querySelector("#startMenu");
const windowManager = new WindowManager(document.querySelector("#windowLayer"), refreshTaskbar);

function appButton(app, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.innerHTML = `<span class="app-icon">${app.icon}</span><span>${app.title}</span>`;
  button.addEventListener("click", () => launchApp(app.id));
  return button;
}

apps.forEach((app) => {
  desktopIcons.append(appButton(app, "desktop-app"));
  startApps.append(appButton(app, "start-app"));
});

function launchApp(appId) {
  const app = registry.get(appId);
  if (!app) return;
  const instanceId = `${appId}-${Date.now()}`;
  const windowElement = windowManager.open(app, instanceId);
  startMenu.hidden = true;
  windowManager.focus(windowElement);
}

function refreshTaskbar() {
  taskbar.replaceChildren();
  windowManager.windows.forEach((element, id) => {
    const appId = id.slice(0, id.lastIndexOf("-"));
    const app = registry.get(appId);
    if (!app) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `taskbar-app${element.classList.contains("minimized") ? " minimized" : ""}`;
    button.title = app.title;
    button.setAttribute("aria-label", `${app.title}${element.classList.contains("minimized") ? ", minimized" : ""}`);
    button.innerHTML = app.icon;
    button.addEventListener("click", () => {
      if (element.classList.contains("minimized")) windowManager.restore(id);
      else windowManager.focus(element);
      refreshTaskbar();
    });
    taskbar.append(button);
  });
}

document.querySelector("#brandButton").addEventListener("click", () => {
  startMenu.hidden = !startMenu.hidden;
});
document.querySelector("#startClose").addEventListener("click", () => {
  startMenu.hidden = true;
});

function updateClock() {
  const now = new Date();
  document.querySelector("#clock").textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}
updateClock();
setInterval(updateClock, 1000);

window.addEventListener("online", () => updateNetworkStatus());
window.addEventListener("offline", () => updateNetworkStatus());
function updateNetworkStatus() {
  const status = document.querySelector("#networkStatus");
  status.classList.toggle("offline", !navigator.onLine);
  status.lastElementChild.textContent = navigator.onLine ? "Online" : "Offline";
}
updateNetworkStatus();
applyStoredSettings();
