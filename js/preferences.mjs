const KEY = 'gcs-options';

/**
 * Reads saved options. defaults: { name: boolean }, which also decides the names that are read.
 * getStorage is a function because reading window.localStorage can itself throw.
 */
export function loadOptions(getStorage, defaults) {
  try {
    const saved = JSON.parse(getStorage().getItem(KEY));
    return Object.fromEntries(Object.entries(defaults).map(([name, value]) =>
      [name, typeof saved?.[name] === 'boolean' ? saved[name] : value]));
  } catch {
    return { ...defaults };
  }
}

/** Saves options, or does nothing when storage is blocked or full. */
export function saveOptions(getStorage, options) {
  try {
    getStorage().setItem(KEY, JSON.stringify(options));
  } catch {
    // They still apply until the page is closed.
  }
}
