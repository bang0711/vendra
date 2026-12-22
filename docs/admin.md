# Admin (`apps/admin`)

The owner's admin, Next.js 16 (App Router). Next 16 differs from older versions: read the guides
in `node_modules/next/dist/docs/` before using an API you aren't sure of.

Sign-in is checked twice: `proxy.ts` (Next 16's name for middleware) only looks for a session
cookie and sends visitors without one to `/sign-in`; the dashboard layout then asks the API
(`getUser()`) for the real session.

## Pages

| Route                                                              | What                                                                                 |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `/sign-in`                                                         | Sign-in with the methods Admin > Sign-in turned on; owner sign-up on a fresh install |
| `/change-password`                                                 | Forced after the owner added the account with a password                             |
| `/`                                                                | Home (placeholder)                                                                   |
| `/orders`, `/products`, `/customers`, `/storefront/*`, `/settings` | Placeholders                                                                         |
| `/admin/team`                                                      | Accounts (the owner adds people with a password) and the allowlist, saved per change |
| `/admin/sign-in`                                                   | Sign-in methods, provider keys, app name, live preview                               |
| `/admin/email`                                                     | SMTP server with provider presets, test email, reset to installer's                  |
| `/admin/storage`                                                   | Where uploaded files go: this server or a cloud provider; test, reset                |
| `/admin/database`                                                  | The database in use; copy the shop to another one, then switch and restart (3 steps) |
| `/admin/jobs`                                                      | Background jobs: counts per state, list, rerun all failed                            |
| `/admin/jobs/[id]`                                                 | One job: progress (per table for a copy), details, live log, cancel or rerun         |
| `/admin/audit-log`                                                 | Who signed in and who changed what: by area, paged                                   |
| `/admin/appearance`                                                | Mode and sidebar layout for each person; the owner's theme and logo for all          |

The sidebar comes from `config/navigation.ts`. Settings pages answer non-owners with
`OwnerOnlyNotice` (the API returns 403).

## Folders

```
app/            routes; page.tsx and layout.tsx only compose components
components/     one folder per feature (database/, jobs/, email-settings/, ...); shared bits at the top
config/         data the UI shows: nav items, presets, labels, state styles
lib/            the API client, types read off it, formatters
hooks/          client hooks (useAuthAction, useJobAction, ...)
public/brands/  provider logos for the email and storage presets
```

- The owner's theme and logo (Admin > Appearance) reach every page from the root layout.
  A theme is stored as one `#rrggbb` color; `lib/theme-palette.ts` builds a whole light and dark
  palette from it (backgrounds, cards, borders, sidebar, hover and primary, grays leaning toward
  its hue). A grayish color (Zinc, Slate, Stone) makes a neutral theme with a near-black primary;
  any other color becomes the primary, with white or near-black text, whichever contrasts more.
  `AccentStyle` writes it as a stylesheet, and the logo replaces Vendra's in the sidebar and on the
  sign-in pages (`CustomLogo`). Picking a theme previews it on the whole page before saving
  (`useAccentPreview`). The presets are in `config/accent-colors.ts`.
- Each person picks the sidebar's layout (standard, floating or inset) in Admin > Appearance. It's
  kept in the `sidebar_variant` cookie, next to `sidebar_state`, so the dashboard layout renders
  it on the server (`lib/sidebar-variant.ts`). The shell is the screen's height and only the page
  scrolls, in a `ScrollArea` inside the panel, so the header stays put and the inset and floating
  panels keep their margins.
- One component per file, named after it in kebab-case. Keep `"use client"` components small.
- Types of API data come from the client, not hand-written: e.g. `lib/jobs.ts` reads
  `JobList` off `Api["job"]["list"]`.

## Data and states

- Pages are server components that fetch through `api` (it forwards the session cookie), then
  render one of: the data, `OwnerOnlyNotice` on 403, or `LoadError` (with Retry) otherwise.
- Every route with data has a `loading.tsx` skeleton that mirrors the page; every list has an
  empty state with an action.
- Live data: `AutoRefresh` re-runs the page's fetch every 2 s while something runs (Admin > Jobs);
  the database copy polls its job every second; after a switch, `useSwitchDatabase` polls until
  the backend answers from the new database (2 minutes at most).
- Times show in the viewer's time zone through `LocalTime` (the server renders UTC first).

## UI conventions

The UI kit is shadcn/ui (Base UI) plus ReUI, installed once in `packages/ui` and shared by every
app: `cd packages/ui && bunx shadcn@latest add <name>` (ReUI items as `@reui/<name>`). Import from
`@workspace/ui/components/...`. Parts the admin shares with the installer live there too: the
storage provider list (`lib/storage-providers.ts`), its cards and fields (`components/storage/`),
`ProviderLogo` and `CredentialField` (also used by Admin > Email).

- Use installed components before writing new ones; never restyle them (use `variant` and
  `size`).
- Semantic color tokens; states as `Badge` `-light` variants; spacing with `gap-*`; no text
  smaller than `text-xs`.
- Tooltips through `TooltipAction`, never the `title` attribute.
- Scrolling regions use `ScrollArea` (tables: the data grid's `DataGridScrollArea`), never a bare
  `overflow-auto`, so every scrollbar looks the same.
- Tables use the ReUI data grid (`@tanstack/react-table` v9).
