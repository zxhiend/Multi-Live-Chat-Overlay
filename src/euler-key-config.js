// tiktok-live-connector passes SignConfig to tiktok-live-api-sdk, whose
// buildConfig() writes the key into the shared baseOptions.headers object.
// Manage both apiKey and the header so clearing actually removes the key.
export function applyEulerSignConfig(config, key) {
  config.apiKey = key || undefined;
  const headers = config.baseOptions?.headers;
  if (headers) {
    if (key) headers['X-Api-Key'] = key;
    else {
      delete headers['X-Api-Key'];
      delete headers['x-api-key'];
    }
  }
  // The connector caches its first Euler client here; reset it so a changed
  // key applies to newly created TikTok connections.
  if ('cachedInstance' in config) config.cachedInstance = undefined;
}
