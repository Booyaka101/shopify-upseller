<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/banner-light.svg" />
  <img alt="shopify-upseller hero banner" src=".github/assets/banner-light.svg" width="100%" />
</picture>

<p align="center">
  <a href="#quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/btn-1-dark.svg" /><source media="(prefers-color-scheme: light)" srcset=".github/assets/btn-1-light.svg" /><img alt="Quick Start" src=".github/assets/btn-1-light.svg" height="34" /></picture></a>&nbsp;
  <a href="#api-reference"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/btn-2-dark.svg" /><source media="(prefers-color-scheme: light)" srcset=".github/assets/btn-2-light.svg" /><img alt="API Reference" src=".github/assets/btn-2-light.svg" height="34" /></picture></a>&nbsp;
  <a href="#debug-traces"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/btn-3-dark.svg" /><source media="(prefers-color-scheme: light)" srcset=".github/assets/btn-3-light.svg" /><img alt="Debug Traces" src=".github/assets/btn-3-light.svg" height="34" /></picture></a>
</p>

<p align="center">
  <a href="https://github.com/Booyaka101/shopify-upseller/actions/workflows/readme-telemetry.yml"><img alt="README Telemetry" src="https://img.shields.io/github/actions/workflow/status/Booyaka101/shopify-upseller/readme-telemetry.yml?branch=main&amp;style=flat-square&amp;label=telemetry&amp;labelColor=181816&amp;color=1f6f4a" /></a>
  <img alt="Python 3.12" src="https://img.shields.io/badge/python-3.12-5c5a54?style=flat-square&amp;labelColor=181816" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-0.110+-c24d2c?style=flat-square&amp;labelColor=181816" />
  <img alt="Polaris 12" src="https://img.shields.io/badge/Polaris-12-5c5a54?style=flat-square&amp;labelColor=181816" />
  <img alt="Status: Prototype" src="https://img.shields.io/badge/status-prototype-c24d2c?style=flat-square&amp;labelColor=181816" />
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a>&nbsp;&middot;&nbsp;<a href="#pipeline">Pipeline</a>&nbsp;&middot;&nbsp;<a href="#api-reference">API Reference</a>&nbsp;&middot;&nbsp;<a href="#debug-traces">Debug Traces</a>&nbsp;&middot;&nbsp;<a href="#telemetry">Telemetry</a>&nbsp;&middot;&nbsp;<a href="#reference">Reference</a>
</p>

**BooPug Upsell Rules** is a lightweight upsell rules engine you can run locally to test product-page and cart upsells before deploying a Shopify app. It pairs a FastAPI + SQLite backend with a React/Polaris admin UI (`/admin`, with legacy fallback at `/admin-legacy`), a storefront simulator (`/simulator`), and a 5-product sample catalog.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/demo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/demo-light.svg" />
  <img alt="shopify-upseller terminal replay" src=".github/assets/demo-light.svg" width="100%" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg" />
  <img alt="" src=".github/assets/divider-light.svg" width="100%" />
</picture>

## Quick Start

On Windows, open PowerShell in the repo root and launch the local dev server (creates `.venv`, installs `requirements.txt`, and starts Uvicorn with reload):

```powershell
.\run.ps1
```

Or pass a custom port, use Command Prompt, or run in prod mode:

```powershell
.\run.ps1 -Port 8000
run.cmd
.\run_prod.ps1 -BindAddress 127.0.0.1 -Port 8000 -Workers 1
```

Then open:

- Admin UI: `http://127.0.0.1:8000/admin` (legacy UI at `/admin-legacy`)
- Storefront simulator: `http://127.0.0.1:8000/simulator`

In **Admin**, click **Seed Sample Rules** to load 2 starter rules:

- **Product page**: if product has tag `camera`, suggest `SD Card` (`-10%`).
- **Cart**: if subtotal is between `$30` and `$60`, suggest `Cleaning Kit`.

You can also create rules with `product_tags_any`, `product_collections_any`, and `cart_subtotal_between` conditions, schedule windows, per-session impression caps, and A/B splits. In **Simulator**, add items, adjust quantities, and watch cart upsells trigger on subtotal. Clicking an upsell CTA logs a `click` event; clicking **Add** logs an `accept` event with placement context.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg" />
  <img alt="" src=".github/assets/divider-light.svg" width="100%" />
</picture>

## Pipeline

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/pipeline-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/pipeline-light.svg" />
  <img alt="shopify-upseller architecture pipeline" src=".github/assets/pipeline-light.svg" width="100%" />
</picture>

Active rules are loaded from SQLite (`data/boopug.db`, WAL mode) ordered by `priority ASC, id ASC`. For each rule, `POST /api/evaluate` checks placement, optional `schedule_start`/`schedule_end` unix timestamps, per-session impression caps against `analytics`, and condition matches (`product_tags_any`, `product_collections_any`, `cart_subtotal_between`). Matching rules hash `session_id:rule_id` with MD5 into bucket `0..99` to enforce `ab_test_pct`, returning the first matching rule per placement.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg" />
  <img alt="" src=".github/assets/divider-light.svg" width="100%" />
</picture>

## API Reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check returning `{ ok: true, app }` |
| `GET` | `/api/catalog` | Returns the 5 mock products for the simulator |
| `GET` | `/api/rules` | List rules scoped to the active shop (or `shop IS NULL`) |
| `POST` | `/api/rules` | Create a rule (`name`, `placement`, `conditions`, `suggestions`, `limit`) |
| `PUT` | `/api/rules/{rule_id}` | Update an existing rule |
| `DELETE` | `/api/rules/{rule_id}` | Delete a rule |
| `POST` | `/api/rules/import` | Import a list or `{"rules": [...]}` (`?replace=true` wipes existing) |
| `GET` | `/api/rules/export` | Export all rules for the active shop as JSON |
| `POST` | `/api/evaluate` | Evaluate `{ context: { placement, product?, cart }, session_id, debug? }` |
| `POST` | `/api/analytics/event` | Log `{ event_type, placement, rule_id, session_id, meta, shop }` |
| `GET` | `/api/analytics/summary` | Aggregate event counts grouped by `event_type` |
| `GET` | `/api/analytics/by-rule` | Per-rule impressions, control impressions, accepts, rate, revenue, discount |

Admin and rule-mutation routes require either a valid installed Shopify `shop` cookie (when `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET` are set) or HTTP Basic Auth (`ADMIN_USERNAME` / `ADMIN_PASSWORD`). In `ENV=dev` with no Basic Auth credentials configured, local requests are allowed without auth.

Sample rule payload from `static/boopug_rules_template.json`:

```json
{
  "name": "Camera -> SD Card",
  "placement": "product_page",
  "status": "active",
  "limit": 1,
  "priority": 50,
  "per_session_cap": 1,
  "ab_test_pct": 50,
  "conditions": { "product_tags_any": ["camera"] },
  "suggestions": [{ "product_id": 1002, "discount_pct": 10 }]
}
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg" />
  <img alt="" src=".github/assets/divider-light.svg" width="100%" />
</picture>

## Debug Traces

Pass `"debug": true` to `POST /api/evaluate` to inspect per-rule decision traces (placement check, schedule window, per-session cap, condition values including cart subtotal, and A/B bucket assignment):

```bash
curl -s http://127.0.0.1:8000/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test-session-1",
    "debug": true,
    "context": {
      "placement": "cart",
      "cart": { "subtotal": 44.97 }
    }
  }' | jq
```

Response shape with `debug.rules[]`:

```json
{
  "suggestions": [...],
  "triggered_rules": [123],
  "control_rules": [],
  "debug": {
    "rules": [
      {
        "rule_id": 123,
        "name": "Subtotal bump -> Cleaning Kit",
        "placement_ok": true,
        "schedule_ok": true,
        "cap": 0,
        "cap_ok": true,
        "conditions": {
          "cart_subtotal_between": true,
          "subtotal": 44.97,
          "min": 30,
          "max": 60
        },
        "ab_test_pct": 100,
        "ab_bucket": 17,
        "matched": true,
        "control_assigned": false,
        "chosen": true
      }
    ]
  }
}
```

Notes:
- When `ab_test_pct` is below `100`, sessions where `ab_bucket >= ab_test_pct` go to control (`control_rules`) and do not receive suggestions.
- The simulator logs `click` events when users tap the upsell CTA and logs `accept` with accurate placement from suggestions.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg" />
  <img alt="" src=".github/assets/divider-light.svg" width="100%" />
</picture>

## Telemetry

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/metrics-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/metrics-light.svg" />
  <img alt="shopify-upseller measured telemetry" src=".github/assets/metrics-light.svg" width="100%" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg" />
  <img alt="" src=".github/assets/divider-light.svg" width="100%" />
</picture>

## Reference

<details><summary><strong>Web, Admin SPA &amp; Shopify OAuth Routes</strong></summary>

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/` | Redirects to `/admin` |
| `GET` | `/admin` | Serves built Polaris SPA (`static/admin-spa/index.html`) or falls back to `/admin-legacy` |
| `GET` | `/admin-legacy` | Legacy static admin UI (`static/admin.html`) |
| `GET` | `/simulator` | Mock storefront simulator (`static/storefront.html`) |
| `GET` | `/storefront/boopug.js` | Embeddable storefront script that calls `/api/evaluate` and posts impression events |
| `GET` | `/shopify/config` | Returns `{ apiKey, shop }` for App Bridge initialization |
| `GET` | `/shopify/auth` | Starts Shopify OAuth flow with state cookie |
| `GET` | `/shopify/callback` | Validates state and HMAC, exchanges token, registers webhook and script tag |
| `POST` | `/shopify/webhooks/app_uninstalled` | Verifies `X-Shopify-Hmac-Sha256` and clears stored shop token |
| `GET` | `/favicon.ico` | Redirects to `/static/img/boopug.svg` (hidden from OpenAPI schema) |

To rebuild the Polaris + App Bridge Admin SPA (`admin-spa/`):

```bash
cd admin-spa
npm install
npm run dev    # local Vite dev server
npm run build  # outputs to static/admin-spa/
```

</details>

<details><summary><strong>Environment Variables, Docker &amp; Fly.io</strong></summary>

| Variable | Default | Purpose |
| --- | --- | --- |
| `ENV` | `dev` | Set to `prod` in Docker and `run_prod.ps1` (enforces secure cookies and Basic Auth check) |
| `ALLOWED_ORIGINS` | `*` | Comma-separated CORS allowlist for production |
| `ADMIN_USERNAME` | unset | HTTP Basic Auth username for `/admin` and protected `/api/*` routes |
| `ADMIN_PASSWORD` | unset | HTTP Basic Auth password (required with username when `ENV=prod` and no shop session) |
| `SHOPIFY_API_KEY` | unset | Optional Shopify app client ID |
| `SHOPIFY_API_SECRET` | unset | Optional Shopify app secret (used for OAuth HMAC and webhook verification) |
| `SHOPIFY_SCOPES` | `read_products,write_script_tags` | Requested OAuth scopes |
| `APP_URL` | unset | Public base URL for OAuth callbacks, webhook address, and `boopug.js` |

The included `Dockerfile` uses `python:3.12-slim`, mounts persistent storage at `/app/data` (for `boopug.db`), exposes port `8000`, and runs Uvicorn with `--workers 2`. `fly.toml` targets app `boopug-upsell` (`primary_region = "hkg"`) with health checks on `GET /api/health` and a mounted volume at `/app/data`.

</details>

<details><summary><strong>Mock Catalog &amp; SQLite Schema</strong></summary>

Built-in simulator catalog (`CATALOG` in `backend/main.py`):

| ID | Product | Price | Collections | Tags |
| --- | --- | --- | --- | --- |
| `1001` | BooCam Pro Mirrorless Camera | `$899.00` | `cameras` | `camera`, `mirrorless`, `boopug` |
| `1002` | SD Card 64GB UHS-I | `$14.99` | `accessories` | `sdcard`, `memory`, `camera` |
| `1003` | Tripod Lite Carbon | `$79.00` | `accessories` | `tripod`, `camera` |
| `1004` | Cleaning Kit (Lens + Blower) | `$19.00` | `care` | `cleaning`, `camera`, `starter` |
| `1005` | Gift Wrap | `$4.00` | `extras` | `giftable` |

SQLite tables initialized in `data/boopug.db` (WAL mode, foreign keys enabled):

- `rules`: rule metadata, `conditions_json`, `suggestions_json`, `status`, `limit_count`, `priority`, `schedule_start`, `schedule_end`, `per_session_cap`, `ab_test_pct`, `shop`, timestamps.
- `analytics`: `ts`, `event_type`, `placement`, `rule_id`, `meta_json`, `session_id`, `shop`.
- `shops`: `shop` (PK), `access_token`, `installed_at`, `updated_at`, `plan_status`, `customer_id`, `subscription_id`.

</details>

<details><summary><strong>Roadmap &amp; License</strong></summary>

Next steps toward a full Shopify app:
- Convert to a Shopify Embedded App with OAuth and Billing API.
- Build a Theme App Extension with blocks for product page and cart.
- Port the rule engine endpoint to a per-shop context and cache rules.
- Add Autopilot (auto-generate 5 starter rules from catalog tags/collections).

License &amp; branding: © BooPug Studios. Internal use for prototyping. Replace branding as needed when publishing.

</details>
