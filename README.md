# Playwright Automation Framework

A JavaScript end-to-end testing framework built with Playwright Test. It uses
Page Objects, shared test fixtures, JSON scenario data, utility modules, and a
Chromium browser project. Firefox and WebKit projects can be enabled when needed.

> **Application under test:** The checked-in environment configurations target
> the public SauceDemo training application. The supplied `standard_user` and
> `secret_sauce` values are demo credentials, not credentials for a private
> application. For a real application, use an approved test environment and
> store credentials in a secret manager or CI secrets.

## Requirements

- A currently supported Node.js LTS release (the GitHub Actions workflow uses
  `lts/*`).
- npm.
- Playwright browser binaries for the browsers you intend to run.

## Setup

```bash
git clone https://github.com/Ranjeetvelocity13/20Jun_Playwright_Framework.git
cd 20Jun_Playwright_Framework
npm ci
npx playwright install
```

On Linux CI machines, install browsers and their operating-system dependencies
with:

```bash
npx playwright install --with-deps
```

The project loads a root `.env` file through `dotenv/config`. Create one locally
if you need to override the checked-in defaults:

```dotenv
ENV=qa
BASE_URL=https://www.saucedemo.com/
HEADLESS=true
LOG_LEVEL=info
```

Do not commit `.env` files or real credentials. The repository ignores `.env`
and `.env.*` files; `.env.example` is permitted if you add a sanitized template.

## Environments and configuration

`ENV` selects `config/environments/dev.json`, `qa.json`, or `staging.json`.
It defaults to `qa`; unsupported values also fall back to `qa`. All three
checked-in files currently point to SauceDemo.

Environment variables take precedence over values in the selected JSON file
where applicable:

| Variable             | Purpose                                             | Default / behavior                                  |
| -------------------- | --------------------------------------------------- | --------------------------------------------------- |
| `ENV`                | Select `dev`, `qa`, or `staging` configuration      | `qa`                                                |
| `BASE_URL`           | Application base URL                                | Selected JSON value, then SauceDemo                 |
| `PASSWORD`           | Shared test-user password                           | Selected JSON value, then demo password             |
| `STANDARD_USER`      | Standard login user                                 | Selected JSON value, then `standard_user`           |
| `LOCKED_OUT_USER`    | Locked-out test user                                | Selected JSON value, then `locked_out_user`         |
| `PROBLEM_USER`       | Problem test user                                   | Selected JSON value, then `problem_user`            |
| `PERFORMANCE_USER`   | Performance test user                               | Selected JSON value, then `performance_glitch_user` |
| `ERROR_USER`         | Error test user                                     | Selected JSON value, then `error_user`              |
| `HEADLESS`           | Browser mode; set to `false` for headed mode        | Headless                                            |
| `LOG_LEVEL`          | Logger level                                        | `info`                                              |
| `TEST_TIMEOUT`       | Maximum test duration, in milliseconds              | `60000`                                             |
| `ACTION_TIMEOUT`     | Maximum Playwright action duration, in milliseconds | `15000`                                             |
| `EXPECT_TIMEOUT`     | Intended assertion timeout, in milliseconds         | `10000`                                             |
| `NAVIGATION_TIMEOUT` | Intended navigation timeout, in milliseconds        | `30000`                                             |

`EXPECT_TIMEOUT` and `NAVIGATION_TIMEOUT` are currently defined in the
environment configuration but are not yet applied in `playwright.config.js`.
Use `TEST_TIMEOUT` and `ACTION_TIMEOUT` for the timeout settings currently
consumed by the Playwright configuration.

Because `.env` is loaded automatically, setting `ENV=dev`, for example, in
`.env` works on macOS, Linux, and Windows. For a one-off run on macOS/Linux:

```bash
ENV=dev npx playwright test
```

In PowerShell:

```powershell
$env:ENV = "dev"
npx playwright test
```

## Running tests

The current Playwright configuration runs tests in Chromium, with one worker
locally and in CI. Tests do not retry locally and retry twice in CI. Firefox and
WebKit projects are currently commented out in `playwright.config.js`.

| Command                   | Purpose                                                     |
| ------------------------- | ----------------------------------------------------------- |
| `npm test`                | Run the complete suite in the active Chromium project       |
| `npm run test:chromium`   | Run the suite in Chromium                                   |
| `npm run test:firefox`    | Run Firefox tests after enabling the Firefox project        |
| `npm run test:webkit`     | Run WebKit tests after enabling the WebKit project          |
| `npm run test:smoke`      | Run tests tagged `@smoke`                                   |
| `npm run test:regression` | Run tests tagged `@regression`                              |
| `npm run test:inventory`  | Run inventory tests                                         |
| `npm run test:cart`       | Run cart tests                                              |
| `npm run test:e2e`        | Run end-to-end purchase-flow tests                          |
| `npm run test:failed`     | Re-run tests recorded as failed in the prior Playwright run |
| `npm run test:headed`     | Run the suite with a visible browser                        |
| `npm run test:debug`      | Open Playwright Inspector for debugging                     |
| `npm run test:ui`         | Open Playwright's interactive UI mode                       |

Run one suite or test directly:

```bash
npx playwright test tests/LoginPageTest
npx playwright test tests/InventoryPageTest
npx playwright test --grep "TC_LOGIN_VALID"
npx playwright test --project=chromium --grep "@smoke"
```

To run tests against another environment, set `ENV` in `.env` or in the shell
before the Playwright command.

The `npm test` and `npm run test:headed` scripts remove prior result folders
before starting a run. Do not put files you need to keep in `reports/` or
`test-results/`.

## Reports and debugging

The Playwright configuration currently writes:

| Output                                  | Location                  |
| --------------------------------------- | ------------------------- |
| HTML report                             | `reports/html-report/`    |
| Allure raw results                      | `reports/allure-results/` |
| Failure traces, screenshots, and videos | `test-results/`           |

Open the configured HTML report:

```bash
npx playwright show-report reports/html-report
```

Generate and open an Allure report:

```bash
npx allure generate reports/allure-results --clean -o reports/allure-report
npx allure open reports/allure-report
```

To inspect a trace archive:

```bash
npx playwright show-trace path/to/trace.zip
```

The [GitHub Actions workflow](./.github/workflows/playwright.yml) runs on pushes
and pull requests targeting `main` or `master`, and can also be started manually
from the Actions tab. It installs dependencies and browsers, runs the Playwright
suite, and uploads the HTML report and failure evidence. See the
[GitHub Actions setup and usage guide](./GITHUB_ACTIONS_PLAYWRIGHT_GUIDE.md) for
setup instructions, a workflow walkthrough, and validation steps.

## Project layout

```text
config/
  environments/       Environment-specific JSON settings
fixtures/             Shared Playwright fixtures and page-object instances
pages/                Page Object Model classes
test-data/            Scenario data grouped by feature
  login/              Login JSON users, scenarios, and Excel workbook
  inventory/          Product catalog data
  e2e/                End-to-end purchase-flow data
tests/
  CartPageTest/       Cart behavior
  E2E/                End-to-end purchase journeys
  InventoryPageTest/  Inventory and product behavior
  LoginPageTest/      Login scenarios
utils/                See [the utility folder guide](./utils/README.md)
  assertions/         Reusable Playwright assertion wrappers
  constants/          Application routes, messages, and labels
  data/               Test-data readers and generators
  dates/              Date and timestamp helpers
  files/              File and directory helpers
  keyboard/           Key presses, text entry, and held-key helpers
  logging/            Winston logger and test reporter
  mouse/              Coordinate-based pointer actions and drag/scroll helpers
  reporting/          Allure metadata and screenshot helpers
  strings/            String and price-formatting helpers
  waits/              Condition-based waits and retry helpers
global-setup.js       Allure run metadata setup
playwright.config.js  Playwright projects, timeouts, retries, and reporters
```

## Adding tests

1. Add a spec under the matching `tests/` area.
2. For browser tests, import `test` and `expect` from
   `fixtures/baseFixture.js` to use the framework's shared page-object
   fixtures.
3. Keep selectors and page-specific actions in the relevant class under
   `pages/`. Prefer accessible Playwright locators such as roles and labels.
4. Put reusable, fixed scenario data in `test-data/`; use
   `utils/data/dataGenerator.js` only when generated values are needed.
   `test-data/login/loginScenarios.xlsx` demonstrates Excel-driven login tests; use
   `readExcel()` from `utils/data/dataReader.js` to load its worksheet rows.
   See [test-data/README.md](./test-data/README.md) for the folder map.
5. Add assertions for observable behavior, then run the focused spec and
   relevant browser project before the full suite.

Avoid fixed sleeps when waiting for a page or element. Prefer Playwright's
locator assertions and condition-based waits. Keep test data isolated so
parallel tests do not depend on execution order or shared state.

### Reusable utilities

- `utils/files/fileUtils.js` creates output directories, writes formatted JSON, and
  converts labels into safe filenames.
- `utils/reporting/screenshotUtils.js` captures a named screenshot in the current test's
  output directory and attaches it to the Playwright report. Use it for
  intermediate checkpoints; automatic failure screenshots remain configured
  separately in `playwright.config.js`.
- `utils/mouse/` provides pointer actions for canvas-style or coordinate-only
  controls. Prefer locator-based actions for regular page elements.
- `utils/keyboard/` provides page-level key presses, keyboard text entry, and a
  helper that releases held keys even when an action fails.

```js
import { captureScreenshot } from "../utils/reporting/screenshotUtils.js";
import { dragMouse } from "../utils/mouse/index.js";
import { pressKey, withKeyHeld } from "../utils/keyboard/index.js";

await captureScreenshot(page, testInfo, { name: "checkout-confirmation" });
await dragMouse(page, { x: 100, y: 120 }, { x: 300, y: 220 });
await pressKey(page, "Enter");
await withKeyHeld(page, "Shift", async () => {
  await page.keyboard.press("ArrowDown");
});
```

## Quality checks

```bash
npm run lint
npm run format:check
npm test
```

`npm run format` formats the whole repository; use it only when you intend to
apply formatting changes across all matched files.

## Current command/report notes

- The `test:dev`, `test:qa`, and `test:staging` scripts invoke `cross-env`,
  which is not currently listed as a project dependency. Setting `ENV` in the
  root `.env` file is the supported cross-platform alternative.
- The `report` script and the top-level HTML reporter both use
  `reports/html-report/`.
- The `allure:generate` and `allure:open` scripts currently use different
  output directories. The direct Allure commands above use a consistent path.
- The CI workflow uploads the configured HTML report from
  `reports/html-report/`.
