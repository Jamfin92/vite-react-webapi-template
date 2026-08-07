# vite-react-webapi-template

A from-first-principles template pairing a **Vite + React + TypeScript** client with an
**ASP.NET Core minimal Web API** server — built one documented git commit at a time.

Every setup step below is one commit. Run `git log --oneline --reverse` and read this file
side by side: the history *is* the tutorial. The running app renders this same README as an
animated bento-grid guide on its home page, so the docs and the demo can never drift apart.

```
vite-react-webapi-template/
├── client/        Vite + React + TS + Tailwind + shadcn/ui
├── server/        ASP.NET Core minimal Web API (.NET 10)
├── npm-run/       Launch path 1 — npm run dev:all (concurrently)
├── ConsoleHost/   Launch path 2 — .NET console orchestrator (F5 in VS / VS Code)
└── e2e/           Playwright end-to-end tests + docs screenshots
```

## Two ways to run it

Same app, two clearly-labeled launch paths — pick whichever matches your habitat. Both
serve the client at [http://localhost:5173](http://localhost:5173) with `/api` proxied to
the server on 5170, and both stop cleanly with one Ctrl+C (or the IDE stop button).

```bash
# Path 1 — npm-run/ (terminal-first, JS convention)
cd npm-run && npm install && npm run dev:all

# Path 2 — ConsoleHost/ (IDE-first, .NET convention)
dotnet run --project ConsoleHost
#   …or open vite-react-webapi-template.sln and F5 ConsoleHost
#   …or VS Code: Run → "ConsoleHost (client + server)"
```

Prerequisites: Node 22+, .NET 10 SDK. First run: `npm install` in `client/` too.

## Step 1 — Init the repo

An empty repo, a `.gitignore` covering both ecosystems, and this README. Nothing clever —
the point is that the first commit is readable and every later commit stays that small.

```bash
git init -b main
# .gitignore: node_modules/, dist/, bin/, obj/, .vs/
```

## Step 2 — Scaffold the server

`dotnet new web` gives the smallest possible ASP.NET Core app: a `Program.cs` you can read
in one breath. Two deliberate changes: every endpoint lives under `/api` (so the client can
proxy by prefix), and the dev port is pinned to `5170` so tooling never has to guess.

```bash
dotnet new web -o server --name Server
```

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/api/hello", () => new { Message = "Hello from ASP.NET Core minimal API" });

app.Run();
```

## Step 3 — Scaffold the client

The official Vite React + TypeScript template, unmodified. Vite is the build tool; React is
the UI library; TypeScript catches the mistakes the compiler can catch so reviews can focus
on the ones it can't.

```bash
npm create vite@latest client -- --template react-ts
cd client && npm install
```

## Step 4 — Wire client to server

The Vite dev server proxies `/api/*` to the .NET server on port 5170. Client code uses
relative URLs and never deals with ports or CORS. This commit also adds the only
data-fetching effect in the template: a `useApi` hook whose cleanup aborts in-flight
requests, so a stale response can never overwrite a fresh one.

```ts
// client/vite.config.ts
server: {
  proxy: { '/api': 'http://localhost:5170' },
}
```

```ts
// client/src/lib/useApi.ts — the abort-safe fetch pattern
useEffect(() => {
  const controller = new AbortController()
  fetch(url, { signal: controller.signal })
    .then(/* ... */)
  return () => controller.abort()
}, [url])
```

## Step 5 — Add Tailwind CSS v4

Tailwind v4 needs no `tailwind.config.js` for a Vite app: install two packages, register the
Vite plugin, and replace the scaffold CSS with a single import. Tailwind is a prerequisite
for shadcn/ui, which styles its components entirely with utility classes.

```bash
npm install tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
```

```css
/* src/index.css — the entire file */
@import "tailwindcss";
```

## Step 6 — Initialize shadcn/ui

shadcn/ui is not an npm dependency — it copies component source into your repo so you own
and can edit every line. Init needs the `@/` path alias in three places (both tsconfigs and
the Vite resolver), then the CLI writes `components.json`, `src/lib/utils.ts`, and a full
oklch theme (light + dark) into `index.css`.

```bash
# tsconfig.json + tsconfig.app.json          vite.config.ts
"paths": { "@/*": ["./src/*"] }              alias: { '@': path.resolve(__dirname, './src') }

npx shadcn@latest init -y -b radix -p nova
```

One trap worth recording: TypeScript 6 deprecates `baseUrl`. Older shadcn guides say to add
it — don't. `paths` alone resolves relative to the tsconfig and builds clean.

## Step 7 — Add shadcn components

Each `add` copies a `.tsx` file into `src/components/ui/` — readable, editable, yours.
Second trap: the registry retired the old react-hook-form `form` wrapper; its successor is
the `field` family (`Field`, `FieldLabel`, `FieldError`, …), which works with any form
approach instead of mandating one library.

```bash
npx shadcn@latest add button card carousel input label \
  navigation-menu pagination textarea select field
```

## Step 8 — App shell and navigation

React Router v8 (import from `react-router` — the `-dom` package is a legacy shim that, at
the time of writing, also pinned a vulnerable version) plus the shadcn `navigation-menu`.
One design rule: a single `routes` array is the source of truth — the router and the nav
menu both map over it, so a link and its route can never drift apart.

```tsx
// src/routes.tsx
export const routes: AppRoute[] = [
  { path: '/', label: 'Guide', Component: GuidePage },
  // each example page adds one line here — nothing else
]
```

## Step 9 — Example: carousel

The shadcn carousel wraps embla-carousel. The page adds a "slide X of Y" counter, which
demonstrates a *correct* `useEffect`: embla is an external system, so subscribing to its
`select` event — with cleanup — is exactly what effects exist for.

```tsx
useEffect(() => {
  if (!api) return
  const onSelect = () => setCurrent(api.selectedScrollSnap() + 1)
  api.on('select', onSelect)
  return () => { api.off('select', onSelect) }
}, [api])
```

![The carousel page — card slides with a position counter](client/public/screenshots/carousel.png)

## Step 10 — Example: form

react-hook-form owns field state, zod owns the rules, shadcn `Field` components own the
markup, and the minimal API re-validates on POST — the client check is a convenience, the
server check is the boundary. Note what is *absent*: no `useEffect`. Submission is a user
event, so the network call lives in the submit handler and its outcome in one `useState`.

```tsx
const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  email: z.email('Enter a valid email address.'),
  topic: z.enum(['bug', 'feature', 'question']),
  message: z.string().min(10, 'Message must be at least 10 characters.'),
})

const form = useForm<ContactForm>({ resolver: zodResolver(contactSchema), ... })
```

```csharp
app.MapPost("/api/contact", (ContactRequest contact) =>
    errors.Count > 0 ? Results.ValidationProblem(errors)
                     : Results.Ok(new { ReceivedAt = DateTimeOffset.UtcNow }));
```

![The form page — labeled fields, zod validation, server round-trip](client/public/screenshots/form.png)

## Step 11 — Example: pagination

Real pagination is a client–server contract: the server slices (`Skip`/`Take`) and reports
`totalPages`; the client only ever holds one page. Two decisions worth stealing:

- **The page number lives in the URL** (`?page=3` via `useSearchParams`), not in `useState`
  — it survives refresh, is shareable, and the back button pages backwards for free.
- **No paging effect.** Changing the page changes the URL passed to `useApi`; the hook's
  `[url]` dependency re-runs the fetch and aborts the stale one.

```csharp
var items = Packages.All.Skip((page - 1) * pageSize).Take(pageSize);
```

```tsx
const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
const result = useApi<PackagePage>(`/api/packages?page=${page}`)
```

![The pagination page — server-sliced cards with URL-driven page links](client/public/screenshots/pagination.png)

## Step 12 — Example: React dos & don'ts

A page of don't/do pairs, mostly about `useEffect` — where React code (human- and
AI-written alike) goes wrong first. The template holds itself to its own rules: exactly two
effects in the whole app — the abort-safe fetch in `useApi` and the embla subscription in
the carousel — and both synchronize with an external system, which is the test an effect
must pass. Everything else is derived-during-render values and event handlers.

```
Ask of every useEffect:
1. External system involved?      If no  — delete it.
2. Cleanup present?               If no  — write it.
3. Could an event handler do it?  If yes — move it.
```

![The dos & don'ts page — don't/do code pairs for every rule](client/public/screenshots/dos-donts.png)

## Step 13 — The bento guide

The home page imports this exact file (`README.md?raw`), parses its `##` sections with a
60-line purpose-built parser, and renders each step as a card in an animated bento grid
(`motion` springs, staggered entrance, hover lift). One source of truth: edit the README
and the app's guide updates — live, under Vite HMR. A "live wire" card calls `/api/hello`
so the guide itself proves the client–server pipe.

```tsx
import readmeRaw from '../../../README.md?raw'
const guide = parseGuide(readmeRaw)
// vite.config.ts needs: server: { fs: { allow: ['..'] } }
```

![The bento guide — this README rendered as an animated card grid](client/public/screenshots/guide.png)

## Step 14 — Launch path 1: npm-run/

The JavaScript-native way to start everything, in a folder named by JavaScript convention
(kebab-case). `concurrently` runs Vite and `dotnet watch` side by side with prefixed,
color-coded output, and `--kill-others` means one Ctrl+C stops both.

```bash
cd npm-run
npm install   # once
npm run dev:all
```

```json
"dev:all": "concurrently -n client,server -c cyan,magenta --kill-others \
  \"npm --prefix ../client run dev\" \"dotnet watch --project ../server\""
```

## Step 15 — Launch path 2: ConsoleHost/

The IDE-native way, in a folder named by .NET convention (PascalCase). ConsoleHost is a
~100-line console app that starts the server and the Vite client as child processes,
relays their output with colored prefixes, and — the part naive orchestrators get wrong —
kills **both process trees** on Ctrl+C, on SIGTERM (what IDEs send on "stop"), and when
either child dies on its own. A solution file ties it together: open
`vite-react-webapi-template.sln` in Visual Studio and F5 ConsoleHost, or use the
"ConsoleHost (client + server)" launch config in VS Code.

```csharp
using var sigterm = PosixSignalRegistration.Create(PosixSignal.SIGTERM, ctx =>
{
    ctx.Cancel = true;
    StopAll();               // Kill(entireProcessTree: true) on both children
    Environment.Exit(0);
});
```

## Step 16 — Playwright end-to-end tests

`e2e/` drives every page in a real browser. Playwright's `webServer` array owns the app
lifecycle — it boots the .NET server and the Vite client before the first test (or reuses
ones already running). Writing the tests immediately paid for itself: querying by
*accessible role* exposed that the guide's card titles weren't real headings and the
pagination links, lacking `href`s, had no link role at all. Both were app bugs, both fixed.
The suite also captures this README's screenshots: `npm run shots`.

```bash
cd e2e && npm install && npx playwright install chromium
npm test
```

```ts
// e2e/playwright.config.ts
webServer: [
  { command: 'dotnet run --project ../server', url: 'http://localhost:5170/api/hello' },
  { command: 'npm --prefix ../client run dev', url: 'http://localhost:5173' },
]
```
