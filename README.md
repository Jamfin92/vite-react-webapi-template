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
