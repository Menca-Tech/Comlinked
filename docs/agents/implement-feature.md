# /implement-feature profile — Comlinked

> **DRAFT — not approved.** Drafted by `/implement-feature --init-profile`. Preflight refuses
> to run while the JSON block below says `"approved": false`. Review every field, then delete
> that line. Nothing here has been run.

## To check before approving

- Every gate runs locally from a fresh clone, and matches what CI runs.
- The secret paths, forbidden command patterns (production project refs, database CLIs) and
  allowed MCP tools are empty. Fill them in for this repo.
- The specialists and risky paths are a starting guess.
- `ticketGates: "quick"`: each ticket runs the gates without `"finalOnly": true` (the build) and only the
  tests related to its changed files; the full gates run once after the last ticket. Set it to `"full"` to
  run every gate before every ticket commit.
- `docs/agents/triage-labels.md` needs a `done` row.

## Screenshot recipe, to fill in

The `screenshots` key says how a run opens the app to take pictures of UI changes: on this machine, with
made-up data, never a hosted database. Preflight refuses it until it is complete. Set it to `false` to do without.

- data.kind: where the made-up data comes from. "built-in" (the app has its own mocks or test sign-in), "fake-responses" (the run answers the app's requests on {dataPort}) or "local-database" (a seeded database on this machine, with its command in data.setup)
- signIn: one {as, how} per kind of user, or [] when every screen is public
- phonePaths: screens people mostly open on a phone; mainSize and theme if desktop and light are wrong

## CI steps left out of the gates

- `vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}`: uses a CI expression (matrix, secret or context) (deploy-demo.yml, deploy)
- `vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}`: uses a CI expression (matrix, secret or context) (deploy-demo.yml, deploy)
- `vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }}`: uses a CI expression (matrix, secret or context) (deploy-demo.yml, deploy)

## Skills

- **clean-architecture**: exists but matched no area of this repo; add it to a role by hand if it helps
- **posthog**: exists but matched no area of this repo; add it to a role by hand if it helps
- **supabase-auth**: exists but matched no area of this repo; add it to a role by hand if it helps
- **testing-e2e**: exists but matched no area of this repo; add it to a role by hand if it helps
- **motion-framer** (user-level, not added): its name matches this repo's stack (ui). Modern animation library for React and JavaScript. Create smooth, production-ready animations with motion components, variants, gestures (ho
- **playwright-expert** (user-level, not added): its name matches this repo's stack (ui). Use when writing E2E tests with Playwright, setting up test infrastructure, or debugging flaky browser tests. Invoke to write test scripts,
- **postgres-pro** (user-level, not added): its name matches this repo's stack (db). Use when optimizing PostgreSQL queries, configuring replication, or implementing advanced database features. Invoke for EXPLAIN analysis, JS
- **supabase** (user-level, not added): its name matches this repo's stack (db, ui). Use when doing ANY task involving Supabase. Triggers: Supabase products (Database, Auth, Edge Functions, Realtime, Storage, Vectors, Cron, Q
- **supabase-postgres-best-practices** (user-level, not added): its name matches this repo's stack (db). Postgres best practices maintained by Supabase, for Postgres running anywhere. Load this skill BEFORE writing or changing anything that live

## ADRs

Roles treat these as binding:

- `docs/adr/0001-shadcn-tailwind-over-mui-joy.md`
- `docs/adr/0002-supabase-only-auth.md`
- `docs/adr/0003-mock-first-service-seam.md`
- `docs/adr/0004-rsc-server-actions-first.md`
- `docs/adr/0005-multi-tenancy.md`
- `docs/adr/0006-drizzle-data-layer.md`
- `docs/adr/0007-analytics-posthog.md`
- `docs/adr/0008-free-mvp-product-direction.md`
- `docs/adr/0009-company-directory-and-chambers.md`
- `docs/adr/0010-client-side-product-simulation.md`
- `docs/adr/0011-ai-lead-agent-in-pilot-scope.md`

```json
{
  "baseBranch": "main",
  "branchTemplate": "feat/{slug}",
  "installCommand": "pnpm install --frozen-lockfile",
  "gates": [
    {
      "name": "lint",
      "command": "pnpm lint",
      "kind": "check"
    },
    {
      "name": "type-check",
      "command": "pnpm type:check",
      "kind": "check"
    },
    {
      "name": "test",
      "command": "pnpm test",
      "kind": "test"
    },
    {
      "name": "build",
      "command": "pnpm build",
      "kind": "check",
      "finalOnly": true
    }
  ],
  "targetedTestCommand": "pnpm exec vitest related --run --passWithNoTests {files}",
  "ticketGates": "quick",
  "commitTemplate": "feat({issue}): {title}",
  "attribution": "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
  "knownTrapsPath": "docs/agents/known-traps.md",
  "lockedPaths": [],
  "lockExisting": ["supabase/migrations/*.sql", "drizzle/**/*.sql"],
  "secretPaths": [".env", ".env.*.local", ".env.local", ".vercel/**", "**/*.pem"],
  "forbiddenCommandPatterns": [
    "supabase (db push|db reset --linked|link|migration repair|functions deploy|secrets set)",
    "drizzle-kit (migrate|push)",
    "pnpm db:(migrate|reset)",
    "vercel (deploy|pull|env|promote|rollback|--prod)",
    "\\.supabase\\.co",
    "git push.*\\bmain\\b",
    "psql "
  ],
  "allowedMcpTools": [],
  "specialists": [
    {
      "name": "database",
      "paths": ["supabase/migrations/**", "drizzle/**/**"],
      "checklist": "A schema change is a new migration file; existing ones are never edited. Access rules (RLS or equivalent) on every new table. Test seeds mirror the real table shapes. Applying to production goes under Needs you, never run."
    },
    {
      "name": "auth-and-privacy",
      "paths": [
        "src/middleware.ts",
        "src/lib/auth/**",
        "src/components/auth/**",
        "src/app/auth/**",
        "src/services/roles.ts"
      ],
      "checklist": "Supabase is the only auth (ADR 0002). Protected routes stay gated in middleware; role checks run on the server, not only in the UI. No contact details or names leak to a company before a connection allows it. No secrets or service keys reach client code."
    },
    {
      "name": "demo-product",
      "paths": ["src/app/app/**", "src/components/**"],
      "checklist": "The demo is a client-side simulation (ADR 0010): no real network calls or hosted data. Mobile first: works at phone width with tap targets of 44px or more. Every flow works with AI off, and AI only drafts; a person decides. Free for everyone: no paywall or blurred names. Feature names use the MVP plan IDs and the CONTEXT.md terms."
    }
  ],
  "riskyPaths": [
    "supabase/migrations/**",
    "drizzle/**",
    "src/app/(marketing)/auth/sign-in/page.tsx",
    "src/app/auth/callback/route.ts",
    "src/app/auth/layout.tsx",
    "src/app/auth/reset-password/page.tsx",
    "src/app/auth/sign-up-confirm/page.tsx",
    "src/app/auth/sign-up/page.tsx",
    "src/app/auth/update-password/page.tsx",
    "src/app/dashboard/role-settings/page.tsx",
    "src/app/dashboard/team/permissions/page.tsx",
    "src/components/auth/reset-password-form.tsx",
    "src/components/auth/role-guard.tsx",
    "src/components/auth/sign-in-form.tsx",
    "src/components/auth/sign-up-form.tsx",
    "src/components/auth/update-password-form.tsx",
    "src/components/dashboard/role-settings/role-cards.tsx",
    "src/components/dashboard/settings/password-form.tsx",
    "src/components/dashboard/team/permissions-matrix.tsx",
    "src/lib/auth/actions.ts",
    "src/lib/auth/session.ts",
    "src/lib/auth/strategy.ts",
    "src/services/roles.ts"
  ],
  "roleSkills": {
    "executor": {
      "always": ["tdd"],
      "byPath": [
        {
          "paths": ["src/**/*.tsx"],
          "skills": [
            "anime-js",
            "coding-standards",
            "data-tables",
            "forms-validation",
            "nextjs-app-router",
            "shadcn-ui",
            "tailwind-v4",
            "testing-unit"
          ]
        },
        {
          "paths": ["supabase/migrations/**", "drizzle/**/**"],
          "skills": ["coding-standards", "drizzle-data"]
        }
      ]
    },
    "reviewer": {
      "always": [],
      "byPath": [
        {
          "paths": ["src/**/*.tsx"],
          "skills": [
            "anime-js",
            "coding-standards",
            "data-tables",
            "forms-validation",
            "nextjs-app-router",
            "shadcn-ui",
            "tailwind-v4",
            "testing-unit"
          ]
        },
        {
          "paths": ["supabase/migrations/**", "drizzle/**/**"],
          "skills": ["coding-standards", "drizzle-data"]
        }
      ]
    }
  },
  "stackPackages": [
    "react",
    "react-dom",
    "next",
    "zod",
    "@supabase/supabase-js",
    "drizzle-orm",
    "tailwindcss",
    "typescript",
    "vitest"
  ],
  "stackNotes": "",
  "screenshots": {
    "start": "pnpm dev",
    "env": {
      "PORT": "{port}",
      "NEXT_PUBLIC_SUPABASE_URL": "http://127.0.0.1:{dataPort}",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY": "placeholder",
      "NEXT_PUBLIC_PREVIEW_PRESENTER_EMAIL": "presenter@comlinked.example"
    },
    "data": {
      "kind": "built-in"
    },
    "signIn": [],
    "uiPaths": ["src/**/*.tsx", "src/**/*.css"],
    "phonePaths": ["src/app/app/**"],
    "mainSize": "desktop",
    "theme": "light",
    "notes": "The product demo under /app is public and runs on its own client-side mock data (ADR 0010), so no sign-in or database is needed. /dashboard needs Supabase sign-in and is not covered."
  }
}
```
