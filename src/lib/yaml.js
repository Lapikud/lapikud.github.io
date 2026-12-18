import yaml from 'js-yaml';

// Parsed YAML per path. Routes preload their data alongside their JS chunk
// (see routes/index.js), so by the time a page calls loadYaml the promise is
// already resolved and the data renders before the first paint: no layout shift.
const cache = new Map();

function fetchYaml(path) {
  if (!cache.has(path)) {
    const request = fetch(path)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((body) => yaml.load(body));
    // Don't cache failures, so a later visit can retry
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }
  return cache.get(path);
}

/**
 * Start loading a YAML file. The returned promise always resolves (errors
 * surface later in loadYaml), so a route can wait for it without failing.
 */
export function preloadYaml(path) {
  return fetchYaml(path).catch(() => {});
}

export async function loadYaml(path, fallback) {
  try {
    const value = await fetchYaml(path);
    const matchesFallback = Array.isArray(fallback)
      ? Array.isArray(value)
      : typeof fallback === 'object' && fallback !== null
        ? typeof value === 'object' && value !== null && !Array.isArray(value)
        : value !== undefined && value !== null;
    return matchesFallback ? value : fallback;
  } catch (error) {
    console.warn(`Failed to load YAML from ${path}:`, error);
    return fallback;
  }
}
