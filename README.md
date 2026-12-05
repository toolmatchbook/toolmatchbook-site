# Tool Matchbook

Independent AI tool field notes. Astro generates portable HTML in `dist/`; Cloudflare Workers Static Assets serves it. The small Worker only handles `POST /api/event`. No vendor requests pass through it.

- `npm install && npm test && npm run build`
- Add Markdown in `src/reviews/`; tool URLs are maintained in `src/tools.mjs`. Add new IDs to the analytics review allowlist with each new review.
- Source attribution: `?utm_source=bluesky` or `?utm_source=threads`. Page views and outbound clicks are separate events, not unique visitors or sales.
- Analytics dataset: `toolmatchbook_events`. Use `SUM(_sample_interval)` for totals; dimensions are `blob1` event, `blob2` review, `blob3` source, `blob4` tool. No identifiers or raw query strings.
- The only intended production host is `toolmatchbook.cc.cd`; do not modify the existing `qjai.org` sites. Never commit a token or key.
 
The default build does not send telemetry. Set `PUBLIC_TELEMETRY=true` only after the Analytics Engine binding is enabled and verified. `worker-metadata.json` records the optional analytics deployment configuration; it contains no credentials.

This repository contains the site code and published reviews only. It does not include drafts, operational data, or credentials. No reuse license has been selected for this repository.
