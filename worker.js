// Safari on iPhone only plays video from servers that answer byte-range requests,
// which Workers static assets do not. Only /assets/videos/* runs through here.
export default {
  async fetch(request, env) {
    const asset = await env.ASSETS.fetch(request);
    if (request.method !== 'GET' || asset.status !== 200) return asset;

    const headers = new Headers(asset.headers);
    headers.set('Accept-Ranges', 'bytes');

    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    const ifRange = request.headers.get('If-Range');
    if (!range || (!range[1] && !range[2]) || (ifRange && ifRange !== headers.get('ETag'))) {
      return new Response(asset.body, { headers });
    }

    // shortcut: loads the whole file in memory, move videos to R2 if they pass ~25 MB
    const file = await asset.arrayBuffer();
    const size = file.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(size - Number(range[2]), 0);
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }

    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(file.slice(start, end + 1), { status: 206, headers });
  }
};
