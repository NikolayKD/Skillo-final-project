# BookNest automation project

This folder contains a Playwright + TypeScript framework for the BookNest application in `../sorce/app`. The application is the system under test and remains unchanged.

## Install and run

From the repository root, first run `cd "final project"`:

```bash
npm ci
npx playwright install chrome firefox
npm run test:final
npx tsc --noEmit -p .
```

The config starts BookNest through `webServer`; no manual server startup is needed. Set `BASE_URL` to test another instance. For one browser, use `npm run test:final -- --project=chrome` or `--project=firefox`. API tests are isolated in the `api` project and run once. For headed/debug runs use `--headed` or `--debug`. Shards: `npm run test:final -- --shard=1/2` and `npm run test:final -- --shard=2/2`.

## Structure and design

- `api/`: typed API client shared by API tests and API-based test setup.
- `fixtures/`: customer, admin, page objects and fresh book fixtures; created books are deleted during teardown.
- `pages/`: catalog, login, cart, checkout and order page objects.
- `test-data/`: unique data factories and shipping test data.
- `tests/ui/`: business flows executed in Chrome and Firefox.
- `tests/api/`: HTTP contract scenarios run once.

Each UI scenario gets a unique registered account. Cart content and catalog data are prepared through the API. In-memory users cannot be deleted by the app, so the server is started fresh for each run; unique accounts prevent collisions within a run.

## Covered business cases

- **A1** register then log in; **A2** invalid registration data; **A4** invalid login; **A6** protected-page return after login.
- **B1** partial title search; **B4** empty search result; **B5** filters from URL; **B6** out-of-stock item.
- **C1** add to cart and badge/subtotal; **C3** remove last item.
- **D1** checkout confirmation, exact total and emptied cart; **D2** shipping boundary below €50 and at €50.
- **G1** health status and response; **G2** anonymous/customer authorization behavior; **G5** password omission and duplicate registration conflict.

