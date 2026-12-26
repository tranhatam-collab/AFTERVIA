// Groundstead Cloudflare Preview Worker (HOLD product, noindex, CSP preserved from vercel.json)
export default {
  async fetch(request, env) {
    const resp = await env.ASSETS.fetch(request);
    const headers = new Headers(resp.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "no-referrer");
    if (env.RELEASE_SHA) headers.set("X-Groundstead-Release-Sha", env.RELEASE_SHA);
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Groundstead-Worker-Version", env.CF_VERSION_METADATA.id);
    return new Response(resp.body, {
      status: resp.status,
      statusText: resp.statusText,
      headers,
    });
  },
};
