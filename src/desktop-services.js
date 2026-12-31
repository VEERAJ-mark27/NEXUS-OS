export class NotificationCenter {
  constructor() {
    this.items = [];
  }

  push(title, message, type = "info") {
    const item = { id: crypto.randomUUID?.() || String(Date.now()), title, message, type, time: new Date() };
    this.items.unshift(item);
    document.dispatchEvent(new CustomEvent("nexus-notification", { detail: item }));
    return item;
  }

  clear() {
    this.items = [];
  }
}

export class DialogService {
  confirm(message) {
    return window.confirm(message);
  }

  prompt(message, defaultValue = "") {
    return window.prompt(message, defaultValue);
  }

  alert(message) {
    window.alert(message);
  }
}

export class SearchService {
  constructor(registry) {
    this.registry = registry;
  }

  search(query) {
    const needle = query.trim().toLowerCase();
    if (!needle) return this.registry.all();
    return this.registry.all().filter((app) =>
      app.title.toLowerCase().includes(needle) ||
      app.id.toLowerCase().includes(needle)
    );
  }
}
