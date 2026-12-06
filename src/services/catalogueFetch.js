// Retry only safe read requests; never retry a checkout, login or other mutation.
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function fetchCatalogue(url, {
  fetchImpl = globalThis.fetch,
  sleep = delay,
  timeout = 12000,
  attempts = 3,
} = {}) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetchImpl(url, {
        cache: 'no-store', signal: controller.signal,
      });
      const body = await response.text();
      let data;
      try { data = JSON.parse(body); } catch { /* invalid/HTML response */ }
      if (response.ok && data?.success === true &&
          (Array.isArray(data.products) || Array.isArray(data.data))) {
        return { body, status: response.status };
      }
      const error = new Error(data?.message ||
        (response.ok ? 'Invalid product catalogue response.' : `Products API failed: ${response.status}`));
      // Configuration/authentication failures will not improve with retries.
      if ([400, 401, 403, 404].includes(response.status) || /unknown action|not configured|unauthorized/i.test(error.message)) {
        error.permanent = true;
      }
      throw error;
    } catch (error) {
      lastError = error.name === 'AbortError' ? new Error('Product request timed out. Please try again.') : error;
      if (error.permanent) throw error;
    } finally {
      clearTimeout(timer);
    }
    if (attempt + 1 < attempts) await sleep(600 * (2 ** attempt));
  }
  throw lastError || new Error('Unable to load products.');
}
