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
└── ConsoleHost/   Launch path 2 — .NET console orchestrator (F5 in VS / VS Code)
```

## Step 1 — Init the repo

An empty repo, a `.gitignore` covering both ecosystems, and this README. Nothing clever —
the point is that the first commit is readable and every later commit stays that small.

```bash
git init -b main
# .gitignore: node_modules/, dist/, bin/, obj/, .vs/
```
