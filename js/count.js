// Counting visits with Vercel Web Analytics: one page view each time somebody opens the mall. No cookies, and nothing about play is sent.
// The address goes without its query, because ?mall= is the key to a private mall. A page that refreshed itself for a new version is not a new visit.
(() => {
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || FRESH.back) return;
  let sent = false; window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', e => { if (e.type === 'pageview') { if (sent) return null; sent = true; } const u = new URL(e.url); return { ...e, url: u.origin + u.pathname }; });
  const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s);
})();
