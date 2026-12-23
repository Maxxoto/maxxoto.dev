# maxxoto.dev

Personal site of **Ahmat Dani Setiawan** — portfolio, CV and dev log. Built with **Astro 7** + **EmDash CMS 1.8** (content + admin), deployed on **Cloudflare Workers** with **D1** (database) and **KV** (sessions).

Live at <https://maxxoto.dev> · Admin at <https://maxxoto.dev/_emdash/admin>

## Stack

| Layer | Choice |
| :-- | :-- |
| Framework | Astro 7 (`output: "server"`, `@astrojs/cloudflare` adapter) |
| CMS | [EmDash](https://emdashcms.com) 1.8 — Astro-native, live content collections, admin UI + MCP server |
| Database | Cloudflare D1 (`maxxoto-dev-db`) |
| Sessions | Cloudflare KV (`SESSION` binding) |
| Media | R2 (`maxxoto-dev-media`) — binding prepared, currently off until R2 is enabled on the account |
| Design | Blueprint HUD — dark navy grid, JetBrains Mono + IBM Plex Mono, amber `#ffb000` accent, light theme via `◐ THEME` |
| CI/CD | GitHub Actions → Cloudflare Workers (`cf deploy --prebuilt`) |

## Project structure

```text
/
├── public/                  # static assets (cv-resume.pdf, favicons, manifest, site.js)
├── seed/seed.json           # seed: collections, fields, taxonomies, 3 real dev-log posts
├── src/
│   ├── data/projects.ts     # selected work (real GitHub data)
│   ├── layouts/Base.astro   # shell: status strip, nav, theme toggle, footer
│   ├── pages/
│   │   ├── index.astro      # home — hero, latest dev log, selected work
│   │   ├── blog/index.astro # dev log index (tag filters + search)
│   │   ├── blog/[slug].astro# post page (Portable Text + sticky TOC)
│   │   ├── projects.astro   # all projects
│   │   ├── cv.astro         # CV (matches cv-resume.pdf)
│   │   ├── 404.astro
│   │   └── rss.xml.ts
│   ├── styles/global.css    # Blueprint HUD design system (dark + light)
│   ├── utils/posts.ts       # loadPosts() over EmDash live collection
│   ├── live.config.ts       # EmDash live loader
│   └── worker.ts            # EmDashWorker + durable object exports
├── astro.config.mjs         # astro + cloudflare adapter + emdash integration
├── cloudflare.config.ts     # worker name, bindings (D1, KV, DO), cron trigger
└── .github/workflows/       # ci.yml (typecheck + build), deploy.yml (deploy to main)
```

## Commands

Requires **Node 24** (`>=22.23.4`).

| Command | What it does |
| :-- | :-- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `http://localhost:4321` (admin at `/_emdash/admin`) |
| `npm run build` | Production build into `.cloudflare/output` |
| `npm run typecheck` | `astro check` |
| `npm run deploy` | Build + deploy manually (`cf deploy --prebuilt`) |
| `npm run types` | Regenerate `emdash-env.d.ts` types |

### Local database seed

`npm run dev` uses a local D1 under `.cloudflare/state`. To (re)apply the seed into a fresh local DB:

```sh
npx emdash seed seed/seed.json --database .cloudflare/state/v3/d1/miniflare-D1DatabaseObject/<db>.sqlite
```

### Remote operations (production D1)

```sh
# pending migrations (from the cloudflare config in this repo)
npx emdash migrate --from-config --d1 maxxoto-dev-db --account-id $CLOUDFLARE_ACCOUNT_ID --status
# apply core migrations (needs the target fingerprint printed by --status)
npx emdash migrate --from-config --d1 maxxoto-dev-db --account-id $CLOUDFLARE_ACCOUNT_ID \
  --expected-target-fingerprint <fingerprint>

# ad-hoc SQL
npx wrangler d1 execute maxxoto-dev-db --remote --command "select count(*) from ec_posts"
```

## Content model

Collection **`posts`** (`/blog/{slug}`), fields: `title` (string), `excerpt` (text), `log_date` (datetime, drives ordering), `featured_image` (image), `content` (Portable Text). Taxonomy: **`tag`**. Ordering is `log_date desc`, so a post's visible date is the day being logged, not the publish timestamp.

The dev log ships with 3 real posts seeded: *Building Microservices That Actually Scale*, *From Andrew Ng to Building My Own AI Agent*, *Setting Up a Personal AI Agent with Hermes*.

## CI/CD

- **`.github/workflows/ci.yml`** — on PRs and pushes to `main`: `npm ci` → `astro check` → `astro build` (Node 24).
- **`.github/workflows/deploy.yml`** — on push to `main` (or manual `workflow_dispatch`): build → `npx cf deploy --prebuilt` to Worker `maxxoto-dev`.

Required repo secret: `CLOUDFLARE_API_TOKEN` (Workers Scripts/Workers KV/D1/R2 Edit + Account Settings Read). Account ID is set in the workflow env (`CLOUDFLARE_ACCOUNT_ID`).

Routing: `maxxoto.dev` DNS `AAAA 100::` (proxied) + Workers route `maxxoto.dev/* → maxxoto-dev`; the worker also answers on `maxxoto-dev.ahmatdanis24.workers.dev`.

## Publishing from Hermes (EmDash MCP)

EmDash exposes an MCP server at **`https://maxxoto.dev/_emdash/api/mcp`** (Streamable HTTP) with tools like `content_create`, `content_update`, `content_publish`, `content_schedule`, `content_list`, `media_upload`.

1. **Create an API token** — sign in at `https://maxxoto.dev/_emdash/admin` (passkey) → **Settings → API tokens** → create token, scopes: `content:read`, `content:write` (add `media:read`, `media:write` if you want image uploads).
2. **Register the server in Hermes** — remote HTTP MCP with a bearer header, secret referenced from `~/.hermes/.env` (`EMDASH_API_TOKEN`):

   ```sh
   hermes mcp add emdash --url https://maxxoto.dev/_emdash/api/mcp \
     --header "Authorization: Bearer ${EMDASH_API_TOKEN}" --auth none
   hermes mcp test emdash
   ```

   (Or ask Hermes to install it via its connector manager: `manage_connections install name=emdash url=https://maxxoto.dev/_emdash/api/mcp auth=none headers={"Authorization":"Bearer ${EMDASH_API_TOKEN}"} env_keys=["EMDASH_API_TOKEN"]`.)
3. **Smoke test without Hermes**:

   ```sh
   curl -s https://maxxoto.dev/_emdash/api/mcp \
     -H "Authorization: Bearer $EMDASH_API_TOKEN" \
     -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
   ```
4. **Agent loop** — a Hermes cron/agent session calls `content_create` with
   `collection: "posts"`, `data: { title, excerpt, log_date, content }` (Portable Text blocks) and `taxonomies: { tag: [...] }`, then `content_publish` (or `content_schedule` for a future date). Alternatively write the post as Portable Text from markdown via the same tools.

`content` is Portable Text: `[{ "_type": "block", "style": "normal|h2|h3|blockquote", "children": [{ "_type": "span", "text": "...", "marks": [] }], "markDefs": [] }, { "_type": "code", "language": "python", "code": "..." }]`.

## Notes

- R2 media is off; to enable image uploads switch R2 on in the Cloudflare dashboard, create bucket `maxxoto-dev-media`, then uncomment the `MEDIA` binding in `cloudflare.config.ts` and `storage: r2({ binding: "MEDIA" })` in `astro.config.mjs`.
- CV content mirrors `.hermes` resume; PDF is served from `public/cv-resume.pdf`.
- Passkeys are bound to `https://maxxoto.dev` — admin sign-in only works on that hostname.
