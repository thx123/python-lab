// Remembers things in this browser. Storage can be blocked or full, so what can't be saved is
// kept until the page closes.
const prefix = "python-lab:";
const unsaved = new Map();

export function remember(name, value) {
  try {
    if (value === null) localStorage.removeItem(prefix + name);
    else localStorage.setItem(prefix + name, value);
    unsaved.delete(name);
  } catch {
    unsaved.set(name, value);
  }
}

export function recall(name) {
  if (unsaved.has(name)) return unsaved.get(name);
  try {
    return localStorage.getItem(prefix + name);
  } catch {
    return null;
  }
}

// Removes everything the page saved whose name starts with one of these.
export function forget(...starts) {
  let names = [...unsaved.keys()];
  try {
    const saved = Object.keys(localStorage).filter(key => key.startsWith(prefix));
    names = names.concat(saved.map(key => key.slice(prefix.length)));
  } catch {}
  for (const name of names) {
    if (starts.some(start => name.startsWith(start))) remember(name, null);
  }
}
