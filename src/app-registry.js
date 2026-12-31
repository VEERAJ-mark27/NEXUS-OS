export function createAppRegistry(apps) {
  const entries = new Map(apps.map((app) => [app.id, app]));
  return {
    all: () => [...entries.values()],
    get: (id) => entries.get(id),
    launch: (id, context) => entries.get(id)?.create(context)
  };
}
