import { createAppRegistry } from "./app-registry.js";
import { WindowManager } from "./window-manager.js";
import { applyStoredSettings, createSettings } from "./apps/settings.js";
import { createFileManager } from "./apps/file-manager.js";
import { createNotes } from "./apps/notes.js";
import { createTerminal } from "./apps/terminal.js";
import { createCalculator } from "./apps/calculator.js";
import { createBrowser } from "./apps/browser.js";
import { createTextEditor } from "./apps/text-editor.js";
import { createDraw } from "./apps/draw.js";
import { createMusicPlayer } from "./apps/music-player.js";
import { NotificationCenter, SearchService } from "./desktop-services.js";

const apps = [
  createFileManager(),
  createNotes(),
  createTerminal(),
  createSettings(),
  createCalculator(),
  createBrowser(),
  createTextEditor(),
  createDraw(),
  createMusicPlayer()
];

const registry = createAppRegistry(apps);
const desktopIcons = document.querySelector("#desktopIcons");
const startApps = document.querySelector("#startApps");
const taskbar = document.querySelector("#taskbar");
const startMenu = document.querySelector("#startMenu");
const windowManager = new WindowManager(document.querySelector("#windowLayer"), refreshTaskbar);
const notifications = new NotificationCenter();
const searchService = new SearchService(registry);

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
  activeIslandAppId = instanceId;
  startMenu.hidden = true;
  windowManager.focus(windowElement);
  updateIsland(app.title, `Opened ${app.title}`, "application");
  notifications.push(`${app.title} opened`, `${app.title} is ready`, "app");
}

function refreshTaskbar() {
  taskbar.replaceChildren();
  windowManager.windows.forEach((element, id) => {
    const appId = id.slice(0, id.lastIndexOf("-"));
    const app = registry.get(appId);
    if (!app) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `taskbar-app${element.classList.contains("minimized") ? " minimized" : ""}${element.style.zIndex === String(windowManager.topZ) ? " active" : ""}`;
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

document.querySelector("#startSearch").addEventListener("input", (event) => {
  startApps.replaceChildren();
  searchService.search(event.target.value).forEach((app) => {
    startApps.append(appButton(app, "start-app"));
  });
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

const island = document.querySelector("#dynamicIsland");
const islandTitle = document.querySelector("#islandTitle");
const islandDetailTitle = document.querySelector("#islandDetailTitle");
const islandDetailText = document.querySelector("#islandDetailText");
let islandTimer;
let activeIslandAppId = null;

function updateIsland(title, detail, kind = "status") {
  islandTitle.textContent = title;
  islandDetailTitle.textContent = title;
  islandDetailText.textContent = detail;
  island.classList.remove("expanded");
  island.setAttribute("aria-expanded", "false");
  clearTimeout(islandTimer);
  if (kind === "application") islandTimer = setTimeout(() => island.classList.remove("expanded"), 2600);
}

island.addEventListener("click", (event) => {
  if (event.target.closest("#islandDismiss") || event.target.closest("#islandAction")) return;
  island.classList.toggle("expanded");
  island.setAttribute("aria-expanded", String(island.classList.contains("expanded")));
});
document.querySelector("#islandDismiss").addEventListener("click", () => {
  island.classList.remove("expanded");
  island.setAttribute("aria-expanded", "false");
  updateIsland("Nexus", "All systems operational", "status");
});
document.querySelector("#islandAction").addEventListener("click", () => {
  if (activeIslandAppId) windowManager.restore(activeIslandAppId);
  island.classList.remove("expanded");
  island.setAttribute("aria-expanded", "false");
});

document.addEventListener("nexus-notification", (event) => {
  updateIsland(event.detail.title, event.detail.message, "notification");
  island.classList.add("expanded");
  island.setAttribute("aria-expanded", "true");
  clearTimeout(islandTimer);
  islandTimer = setTimeout(() => {
    island.classList.remove("expanded");
    island.setAttribute("aria-expanded", "false");
  }, 4500);
});

window.addEventListener("keydown", (event) => {
  if (event.altKey && event.key === "Tab") {
    event.preventDefault();
    const openWindows = [...windowManager.windows.entries()].filter(([, element]) => !element.classList.contains("minimized"));
    if (!openWindows.length) return;
    const focused = openWindows.find(([, element]) => element.style.zIndex === String(windowManager.topZ));
    const currentIndex = focused ? openWindows.indexOf(focused) : -1;
    const next = openWindows[(currentIndex + 1) % openWindows.length];
    windowManager.restore(next[0]);
  }
  if (event.key === "Escape") {
    startMenu.hidden = true;
    island.classList.remove("expanded");
  }
});

document.querySelector("#desktop").addEventListener("contextmenu", (event) => {
  event.preventDefault();
  document.querySelector(".desktop-context")?.remove();
  const menu = document.createElement("div");
  menu.className = "desktop-context";
  menu.style.left = `${Math.min(event.clientX, window.innerWidth - 190)}px`;
  menu.style.top = `${Math.min(event.clientY, window.innerHeight - 150)}px`;
  menu.innerHTML = `
    <button type="button" data-action="refresh">Refresh desktop</button>
    <button type="button" data-action="apps">Open applications</button>
    <button type="button" data-action="island">Show Dynamic Island</button>
  `;
  document.querySelector("#desktop").append(menu);
  menu.querySelector('[data-action="refresh"]').addEventListener("click", () => {
    refreshTaskbar();
    menu.remove();
  });
  menu.querySelector('[data-action="apps"]').addEventListener("click", () => {
    startMenu.hidden = false;
    menu.remove();
  });
  menu.querySelector('[data-action="island"]').addEventListener("click", () => {
    updateIsland("Nexus", "All systems operational", "status");
    island.classList.add("expanded");
    island.setAttribute("aria-expanded", "true");
    menu.remove();
  });
});

document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".desktop-context")) document.querySelector(".desktop-context")?.remove();
});
