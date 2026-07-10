# OrangeHRM Playwright + TypeScript Automation Framework

A production-ready, self-healing Playwright automation framework for the
[OrangeHRM Demo application](https://opensource-demo.orangehrmlive.com/),
built with the Page Object Model, strict TypeScript, and a locator engine
that automatically falls back across strategies when the primary selector
drifts.

## Highlights

- **Page Object Model** — one class per module (`pages/*.ts`), each extending
  a shared `BasePage` for navigation, waiting, and assertions.
- **Self-healing locators** — every locator is declared as an ordered list of
  strategies (`data-testid > role > label > placeholder > text > CSS >
  XPath`). If the primary strategy fails, the engine automatically retries
  the next one, logs the healing event, and persists it to
  `logs/healed-locators.json` for review.
- **Reusable components** — `DataTable`, `OxdSelect`, `ConfirmationModal`
  wrap OrangeHRM's custom OXD widgets (tables, dropdowns, dialogs) so no
  page object re-implements the same interaction twice.
- **Full reporting** — HTML report, JSON, JUnit XML, trace-on-failure,
  video-on-failure, screenshot-on-failure, plus a locator-healing summary
  printed at the end of every run.
- **Cross-browser & responsive** — Chromium, Firefox, WebKit, and a mobile
  Chrome (Pixel 7) project, plus dedicated responsive-layout tests.
- **~90 test cases** across Smoke, Sanity, Regression, Functional, Negative,
  Boundary, Security, Accessibility, and Responsive categories, tagged with
  `@smoke`, `@regression`, `@security`, etc. for selective execution.

## Project Structure

```
pages/            Page Objects (one per OrangeHRM module) + reusable components
  components/      DataTable, OxdSelect, ConfirmationModal
tests/            Spec files grouped by test category
  smoke/           Login (runs unauthenticated — see "Auth strategy" below)
  sanity/          Dashboard / global navigation
  functional/      Per-module CRUD & functional flows
  regression/      Admin, PIM, responsive layout checks
  security/        Cross-cutting security checks
  accessibility/   Basic a11y checks
fixtures/         Custom Playwright test fixtures, global setup/teardown, stored auth state
utils/            Self-healing engine, logger, date/data helpers, API helper, shared types
helpers/          (reserved for future cross-module helpers)
data/             Test data factories (users, employees, leave, claims, candidates, credentials)
config/           (reserved for environment-specific config)
constants/        Routes, timeouts, messages, enums
reports/          HTML / JSON / JUnit output (generated)
screenshots/      Failure screenshots (generated)
logs/             execution.log + healed-locators.json (generated)
```

## Getting Started

```bash
npm install
npm run install:browsers   # one-time: downloads Chromium/Firefox/WebKit
cp .env.example .env       # adjust BASE_URL / credentials if needed
npm test                   # runs the full suite across all projects
```

### Running subsets

```bash
npm run test:smoke              # @smoke only
npm run test:regression         # @regression only
npm run test:security           # @security only
npm run test:chromium           # chromium project only
npx playwright test --grep "TC-ADMIN"     # by Test Case ID prefix
npx playwright test tests/functional/leave.spec.ts
npm run test:ui                 # interactive UI mode
npm run test:debug              # step-through debugger
```

### Reports

```bash
npm run report          # opens the HTML report (reports/html-report)
```

Traces, videos, and screenshots for failed tests are written under
`test-results/` and linked directly from the HTML report. Locator healing
events (if any occurred) are summarized at the end of the run and persisted
to `logs/healed-locators.json`.

## Auth strategy

`fixtures/global-setup.ts` logs in once as `Admin` and persists the session
to `fixtures/storage/admin-session.json`. Every project except `no-auth`
applies that storage state (`playwright.config.ts`), so ordinary specs start
already authenticated — no repeated login flow per test.

Files matching `*.no-auth.spec.ts` (currently `tests/smoke/login.no-auth.spec.ts`)
are excluded from the authenticated projects (`testIgnore`) and instead run
under the dedicated `no-auth` project with an empty storage state, so they
exercise the real login form end-to-end (validation, invalid credentials,
SQL injection / XSS payloads, session redirects, etc.).

## Self-healing locators

Every locator in a page object is declared once, in priority order, via
`defineLocator`:

```ts
usernameInput: defineLocator('Login.username', {
  role: { name: 'textbox', options: { name: 'Username' } },
  placeholder: 'Username',
  css: 'input[name="username"]',
}),
```

`BasePage.locate()/click()/fill()/...` delegate to `SelfHealingLocator`
(`utils/selfHealingLocator.ts`), which tries each candidate strategy in
order — `getByTestId → getByRole → getByLabel → getByPlaceholder →
getByText → CSS → XPath` — until one attaches to the DOM. If a fallback had
to be used, the event is:

1. logged via `Logger.heal(...)` (`logs/execution.log`), and
2. appended as a structured record to `logs/healed-locators.json`
   (locator name, page URL, failed strategy/value, healed strategy/value,
   timestamp).

`fixtures/global-teardown.ts` prints a summary of every healed locator at
the end of the run so drift is visible immediately instead of silently
passing.

## Test data

`data/*.ts` are factory functions (`buildEmployee()`, `buildSystemUser()`,
`buildLeaveApplication()`, ...), not static fixtures — each call generates
unique values via `utils/dataGenerator.ts` (timestamp + random suffix) so
parallel workers and repeated runs against the shared public demo instance
don't collide on unique fields (usernames, emails, employee names).

## Notes on the target environment

The OrangeHRM demo (`https://opensource-demo.orangehrmlive.com`) is a public,
shared, periodically-reset sandbox:

- Seeded employee names/records are **not** assumed to exist — flows that
  need an existing employee (e.g. adding a System User) look one up
  dynamically from the live autocomplete rather than hardcoding a name.
- Data created by these tests (users, employees, candidates, leave requests,
  claims, Buzz posts) persists on the shared instance until the demo resets;
  destructive tests (`@crud` delete flows) clean up what they create where
  the UI allows it.
- Network conditions against the public demo can vary; `playwright.config.ts`
  uses generous `actionTimeout`/`navigationTimeout` defaults and `retries`
  to absorb transient slowness without masking real failures.

## Extending the framework

- **New module** → add a Page Object under `pages/` extending `BasePage`,
  register it as a fixture in `fixtures/pageFixtures.ts`, add routes to
  `constants/urls.ts`, and add a spec under the matching `tests/` category.
- **New locator** → always declare it with `defineLocator(name, spec)` with
  at least a primary and one fallback strategy; never inline a raw
  `page.locator(...)` call inside a page object's public methods.
- **New test data shape** → add a `build*()` factory in `data/`, backed by
  `utils/dataGenerator.ts` for any field that must be unique.
