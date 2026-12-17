# Playwright QA Showcase

A small end-to-end test suite for a public demo shop, written in TypeScript with Playwright.

I am a manual QA tester moving into automation. This project is here to answer one question honestly: how do I actually write automated tests? It covers a login, a product list, a cart and a checkout, plus a group of API checks. It is built the way I would build a real suite: page objects instead of selectors scattered through tests, shared fixtures instead of repeated setup, negative cases next to the happy paths, and a GitHub Actions workflow written for the suite.

Current state: 16 tests, all passing on Chromium in about 12 seconds.

## The target

The UI tests run against [saucedemo.com](https://www.saucedemo.com), a demo shop published by Sauce Labs.

I picked it for practical reasons:

- It is public and needs no signup, so anyone can clone this repo and run the suite without an account of mine.
- It ships with published test accounts, including `locked_out_user`, which lets me write a real negative test instead of inventing one.
- It covers the flows a hiring manager would recognise: login, catalog, sorting, cart, checkout, confirmation.
- It has been online and unchanged for years, so a red test means my test or the app broke, not that the site was down.

The API tests run against [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com), a free public API with documented responses and no key.

Both are live services, so the suite needs an internet connection to run.

## Project layout

```
src/pages/      one page object per screen (login, product list, cart, checkout steps, confirmation)
src/fixtures/   the custom test fixture: page objects plus a signed-in setup step
src/data/       test data: demo users and the six products with their prices
src/utils/      small helpers for reading prices off the screen and comparing money
tests/          the specs, grouped by feature
tests/api/      the API checks
.github/        the GitHub Actions workflow (written, not yet published, see Continuous integration)
```

Two rules keep it readable. Tests never touch a CSS selector directly; they call a method on a page object, so a markup change is one edit in one file. Tests never repeat setup; the `signedIn` fixture logs in before the test body starts.

## What each test proves

### Login (`tests/login.spec.ts`)

| Test | What it proves |
| --- | --- |
| a valid user signs in and sees the full product list | The happy path works: the right page loads, all six products render, each card has a name, a price in the expected format and an enabled add button. |
| a wrong password is rejected and no session is created | A negative case. The error message is shown, the user stays on the login page, and the product page still refuses direct access afterwards. |
| a locked out account cannot sign in | A business rule, not just a broken form. A valid password for a locked account must still be refused. |
| submitting an empty form shows a required field error | Field level validation, with the exact message a user would see. |

### Product list (`tests/inventory.spec.ts`)

| Test | What it proves |
| --- | --- |
| sorting by price low to high orders every price correctly | The whole list is checked, not just the first row. Every price is compared against a sorted copy, and the cheapest and dearest match the original data. |
| sorting by name Z to A orders names in reverse alphabetical order | The same check on a text field, where ordering is easy to get subtly wrong. |
| every product card shows a name, a price and a working add button | A data check across all six products, plus a comparison between the price on the card and the price the shop charges for that item. |

### Cart (`tests/cart.spec.ts`)

| Test | What it proves |
| --- | --- |
| adding one product updates the badge and shows the product in the cart | Add to cart works end to end: the badge count, the cart contents and the cart price all agree. |
| adding two products keeps the badge count in step with the cart | The badge is a counter, not a flag. Two adds must read 2. |
| removing the only product empties the cart and hides the badge | Removal clears the state properly and does not leave an empty badge behind. |

### Checkout (`tests/checkout.spec.ts`)

| Test | What it proves |
| --- | --- |
| a customer can complete a purchase end to end | The longest path in the app: cart, customer details, order summary, finish, confirmation, and the cart is emptied afterwards. |
| checkout stops when the first name is missing | A required field is enforced, the user stays on the same step, and the order summary is never reached. |
| the order total equals the item total plus tax | Arithmetic the user is charged on: the item total matches the prices on the product page, the total equals items plus tax, and tax is above zero. |

### API (`tests/api/users.spec.ts`)

| Test | What it proves |
| --- | --- |
| fetching a user returns 200 with the documented fields | Status code, content type and response shape are checked together. |
| creating a post returns 201 and echoes the payload | A write request returns the right status and reflects the data that was sent. |
| a missing resource returns 404 | The error path is handled, not only the success path. |

## How to run it

You need Node 18 or newer.

```bash
npm install
npx playwright install chromium
npm test
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs every test headless. |
| `npm run test:headed` | Runs with a visible browser, useful for watching a flow. |
| `npm run test:ui` | Opens Playwright's interactive runner. |
| `npm run test:api` | Runs only the API checks. |
| `npm run test:report` | Opens the last HTML report. |
| `npm run typecheck` | Type checks the project without running tests. |

## Continuous integration

The workflow is written and sitting in the project as `.github/workflows/playwright.yml`. It is not published to this repository yet, so the Actions tab is empty. GitHub refuses a workflow file pushed with a personal access token that lacks the `workflow` scope, and adding that scope is a permission change on my account, not a code change. Everything below is what the workflow does once it is enabled.

When it runs, it runs on every push to `main`, on every pull request, and on demand. It installs dependencies, installs Chromium, runs the suite, and uploads the HTML report as a build artefact you can download and open.

The config is deliberately split between local and CI:

- retries run only on CI, so a flaky test shows up honestly on my machine
- trace is recorded on the first retry
- screenshots and video are kept only when a test fails
- the HTML report is generated on every run

When a test fails, the report shows the screenshot at the point of failure, the video, and a trace I can open to step through the run.

Until the workflow is enabled, the suite runs locally with `npm test`, about 12 seconds on Chromium.

## How these tests map to QA skills

| QA skill | Where it shows up |
| --- | --- |
| Test design | One test per behaviour, named after the outcome ("removing the only product empties the cart"), with setup and assertions separated. |
| Negative testing | Wrong password, locked account, empty form, missing first name, missing API resource. |
| Boundary and data checks | Every price in the sorted list is verified, not just the first, and the card price is compared with the catalogue price. |
| Regression safety | Price data lives in one file, so a real price change fails a test instead of passing silently. Sorting checks confirm the list is reordered and not shortened. |
| Assertions | Status codes, exact text, element counts, visibility, and arithmetic compared to the nearest cent instead of by string. |
| Test data management | Demo users and products in `src/data`, so data is not buried inside test bodies. |
| Maintainability | Page objects and fixtures mean a UI change is one edit, and a new test is a few lines. |
| API testing | A request context group that checks status, headers and body shape without opening a browser. |
| CI and reporting | GitHub Actions workflow written for the suite: install, run, upload the report as an artefact, retries on CI only, trace and screenshot capture. Its current status is described under Continuous integration. |
| Debugging | Trace viewer, video and screenshots on failure. I checked these myself by breaking an expected price on purpose: the cart test failed, and the screenshot showed the real price next to the expected one. |

## What I would add next

- Run the same suite on Firefox and WebKit by adding two projects to the config. The tests are already browser neutral.
- Visual checks on the cart and order summary pages with `toHaveScreenshot`, to catch layout breakage that text assertions miss.
- An accessibility pass with axe on the login and checkout pages.
- A data driven table for checkout field validation (postcode formats, special characters in names) instead of one test per field.
- Reuse the logged-in session with `storageState` once the suite grows, so login runs once instead of before every test.
- Point the base URL at a staging environment through an environment variable, so the same suite can run against a build before release.
