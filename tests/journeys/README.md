# Journeys

Nightly "AI user" journeys: the happy paths a player takes, run by `.github/workflows/journeys.yml` through the shared harness in `nitsuah/.github` (contract: `journeys/STANDARD.md`). Failures become deduplicated `bot:journey` issues; `BUGS.md` lives on the `bot/journeys` branch. No AI runs in CI.

- `journey.ts` is the vendored `step()` helper. `darkmoon.ts` is the fixture: first-run tutorial skipped, external web fonts blocked (gameplay still loads its 3D fallback font from jsDelivr), `trackPageErrors()` for uncaught exceptions.
- Journeys run against `npm run build` + `vite preview`, so the real production bundle is what's tested.
- Journeys are tagged `@feature:<id>` with ids from `promo/spots.json`. `step(..., { docs: '<id>' })` also writes `<dir>/<id>.png` when `DOCS_SCREENSHOTS=<dir>` is set.
- Only DOM-only steps get a visual baseline. The WebGL canvas is never baselined (software rendering is not pixel-stable), so canvas steps use `{ screenshot: false }` and assert behaviour instead. The existing `e2e/` suite keeps the gameplay checks.

## Run and update baselines

Baselines are Linux-only. Always use the Playwright image (same version as `@playwright/test`):

```sh
docker run --rm -v "$PWD:/w" -w /w mcr.microsoft.com/playwright:v1.66.0-jammy \
  sh -c "npm ci && npm run test:journeys -- --update-snapshots"
```

Drop `--update-snapshots` to check. CI sets `CI=true`, where a missing baseline fails. Soak new journeys with `CI=true ... --retries 0 --repeat-each 3`.

## Inspect a run

Open the **Journeys** Actions run and download **journeys-report** from its summary. The shared harness uploads it after both passing and failing runs and keeps it for 14 days. The artifact is scoped to that workflow run; the shared reporting job expects its name and the JSON at `journeys-report/report.json`.

Extract the archive and run `npx playwright show-report journeys-report/html`. Select the project, test and feature tag to see its steps, screenshots and recordings. Every completed step attaches a viewport screenshot, including WebGL steps without visual baselines. Play journeys keep the whole recording on success. Other journeys keep video on failure. Failed attempts also include a trace, the automatic screenshot, and a text attachment listing browser errors and failed request types. The HTML report title identifies the Actions run and attempt.

The fixture uses a new browser context and the local demo. Use anonymous test data: recordings, screenshots and traces capture what occurs in the page. The text diagnostics omit console arguments, URLs and request contents. CI checks the installed Playwright package against the browser image before running.
