// Which commit is live. Open pages ask this now and then and refresh themselves when the answer changes (js/fresh.js).
export default function version(req, res) {
  res.statusCode = 200; res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'public, max-age=0, s-maxage=10');
  res.end(JSON.stringify({ v: (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 12) }));
}
