import type { APIRoute } from 'astro';

/**
 * 410 Gone for the old SaaS review site's addresses.
 *
 * pickmysaas.com was a software review site until mid-2026. Its /review/,
 * /best/, /compare/, /alternatives-to/ and /category/ pages, plus a few old
 * guides and legal pages, returned 404 after the switch to the web design
 * studio. A 410 tells search engines the removal is permanent, so they drop
 * those addresses sooner and stop tying the domain to software reviews
 * (SEO review, 11 Dec 2026, section 3).
 *
 * Each route that uses this is on-demand (`prerender = false`): the Worker
 * answers it, because no static file matches these paths.
 */
const BODY = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page removed — PickMySaaS</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;line-height:1.6">
<h1>This page has been removed</h1>
<p>PickMySaaS no longer publishes software reviews. We are a web design studio for Gulf businesses.</p>
<p><a href="/">Go to the home page</a></p>
</body>
</html>
`;

export const gone: APIRoute = () =>
  new Response(BODY, {
    status: 410,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, max-age=86400',
    },
  });
