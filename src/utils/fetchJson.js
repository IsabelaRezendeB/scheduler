const cache = new Map();

/**
 * Reads a JSON file served from /public, standing in for a server request in the mock services.
 * The response is cached; a failed request is not, so a retry fetches the file again.
 */
export function fetchJson(path) {
  if (!cache.has(path)) {
    const request = fetch(`${import.meta.env.BASE_URL}${path}`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .catch(() => {
        cache.delete(path);
        throw new Error("Não foi possível carregar os dados. Tente novamente.");
      });
    cache.set(path, request);
  }
  return cache.get(path);
}
