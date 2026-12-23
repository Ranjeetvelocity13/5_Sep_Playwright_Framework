# 🗣️ Interview Walkthrough — Explaining the Framework in a Natural, Spoken Flow

Prepared for interview practice

> This is written the way you would actually **speak it out loud** in an interview —
> folder by folder, file by file, in a simple "so basically we have created…" narration.
> Read it top to bottom and it flows as one continuous explanation.

---

## 🎬 Opening line (how to start)

> "So basically, we have developed a **hybrid, data-driven test automation framework**
> using **JavaScript with Playwright**, and the main design pattern we have used is the
> **Page Object Model**. I call it hybrid because it combines page objects, selected
> data-driven scenarios, and custom fixtures for dependency injection. The application we are
> automating is **SauceDemo**, which is a demo e-commerce site with login, products,
> cart, and checkout flows.
>
> Let me walk you through the framework folder by folder and explain what each part
> does."

---

## 📁 `pages/` folder (Page Object Model)

> "First, we have a **`pages`** folder. This is where the Page Object Model lives.
>
> So basically, inside this `pages` folder, we have a `.js` page object for each screen
> or related screen group. For example, `LoginPage.js` represents login,
> `InventoryPage.js` represents products, `CartPage.js` represents the cart, and
> `CheckoutPage.js` covers the checkout information and overview screens.
> `CheckoutCompletePage.js` represents the order confirmation page.
>
> Each of these page files is a **class**, and inside that class we keep the page's
> locators and actions. Fixed locators are generally initialized in the constructor;
> some parameterized locators, such as a product-specific add-to-cart button, are built
> by page-object methods. We use role and placeholder locators where appropriate, but
> also have CSS, data-test, and XPath locators. Keeping selectors in page objects makes
> UI changes easier to maintain."

### 🧩 `BasePage.js` — the parent class

> "Now, inside the same `pages` folder, we have one special file called
> **`BasePage.js`**. This is the **parent class**, and **all the other page objects
> extend this BasePage**.
>
> So basically, the reason we created BasePage is to avoid repeating the same code in
> every page. Every page needs to click, fill text, get text, wait for elements, etc.
> Instead of writing `await locator.click()` and `await locator.fill()` again and again
> in every page, we use reusable wrapper methods inside BasePage, such as `click`,
> `fill`, `getText`, `selectByValue`, and `waitFor`.
>
> So when I create `LoginPage`, I write `class LoginPage extends BasePage` and call
> `super(page)` in the constructor. The page object then inherits shared methods from
> BasePage. This is **inheritance** in action.
>
> BasePage also has an `_resolve()` helper. It accepts either a selector string or a
> Playwright `Locator` and returns a locator to use. That is flexible input handling;
> I would not present it as a strong example of classical polymorphism. Common
> operations such as `click`, `fill`, and `getText` wait for visibility and log
> actions. Not every BasePage method does both, so I describe those behaviors
> specifically rather than claiming that every wrapper waits and logs."

### 📝 How it demonstrates OOP (if they ask)

> "So through BasePage and the page objects, I can explain several OOP concepts, with
> a couple of important caveats:
>
> - **Inheritance** — every page extends BasePage.
> - **Encapsulation** — each page groups its screen-specific locators and actions,
>   although the locator properties are not private fields.
> - **Polymorphism** — the current framework does not demonstrate this strongly;
>   `_resolve()` handles two input types, which is better described as normalization.
> - **Abstraction** — in my test I just call `login()`; I don't deal with raw
>   Playwright commands."

---

## 📁 `fixtures/` folder (Dependency Injection)

> "Next we have a **`fixtures`** folder, and inside it a file called
> **`baseFixture.js`**. This is a very important part of the framework.
>
> So basically, without fixtures, in every single test I would have to write
> `const loginPage = new LoginPage(page)`, `const cartPage = new CartPage(page)`, and so
> on — the same boilerplate everywhere. To avoid that, we used **Playwright's custom
> fixtures**, which is basically **dependency injection**.
>
> In `baseFixture.js`, we extend Playwright's base test and register all our page
> objects as fixtures. So in my test, I just ask for what I need — like
> `async ({ loginPage, cartPage }) => { ... }` — and Playwright automatically creates
> those objects and hands them to me, ready to use.
>
> We also created a special fixture called **`loggedInPage`**. This one opens the site,
> logs in as the standard user, and waits for the inventory page. A test can use it when
> it needs an authenticated page without repeating login steps. Some current cart and
> checkout tests still perform login explicitly."
>
> The current custom fixtures provide the page objects and `loggedInPage`. There is a
> data-generator utility in `utils/`, but it is not registered as a fixture. The global
> **`afterEach`** hook takes and attaches a screenshot when the test result does not
> match its expected status.
>
> Most feature specs import `test` and `expect` from `baseFixture.js`, but this is not
> enforced across every spec. For example, the hooks-based E2E example imports directly
> from `@playwright/test` and constructs its page objects itself."

---

## 📁 `config/` folder (Environment configuration)

> "Then we have a **`config`** folder for environment configuration.
>
> The `env.config.js` module selects `config/environments/<ENV>.json`; if `ENV` is not
> set, it selects `qa`. For `BASE_URL` and `PASSWORD`, values already present in
> `process.env` take precedence over the selected JSON file, followed by code defaults.
> User names come from the selected JSON file or hard-coded fallbacks, and timeouts are
> currently defined in the config module.
>
> One important accuracy point: although `dotenv` is a dependency and there is a
> commented example in `playwright.config.js`, the current code does not call
> `dotenv.config()`. So I should not claim that a `.env` file is automatically loaded.
> The environment files also need to be valid before I claim that switching targets
> works end to end."

---

## 📁 `test-data/` folder (Data-driven inputs)

> "Next is the **`test-data`** folder. This is the **data-driven** part of the framework.
>
> So basically, instead of hard-coding test data inside the tests, we keep it in external
> JSON files — like `login/loginData.json`, `login/users.json`, `checkout/checkoutData.json`, and
> `inventory/products.json`, and `e2e/e2eData.json` — plus the
> `login/loginScenarios.xlsx` workbook. We group these under `login/`, `checkout/`,
> `inventory/`, and `e2e/`, so the data is easy to find by feature. For example,
> `login/loginData.json` has invalid and empty credentials with expected errors, while
> the Excel workbook has login scenarios in rows that are read with `readExcel()`.
>
> Some specs read external data and loop over it to create or execute multiple
> scenarios. This pattern is not used by every test, so adding a row only adds a test
> when that spec is written to consume the new row. The benefit is that scenario data
> can stay separate from the browser actions."

---

## 📁 `utils/` folder (Reusable helpers)

> "Then we have a **`utils`** folder, which is our utility or helper layer. We grouped
> the helpers into subfolders by purpose, so a new team member can find the right tool:
>
> - **`assertions/`** — reusable Playwright assertion helpers.
> - **`constants/`** — routes, error messages, page titles, and sort options.
> - **`data/`** — `dataReader.js` reads JSON, CSV, and Excel workbooks; `dataGenerator.js`
>   creates random test data such as names, emails, and postal codes.
> - **`dates/`** — date formatting and timestamps.
> - **`files/`** — file and directory operations.
> - **`keyboard/`** — key presses, text entry, and held-key actions.
> - **`logging/`** — the Winston logger and a Playwright reporter implementation; I explain
>   how logging works just below.
> - **`mouse/`** — coordinate-based mouse actions such as drag and scroll.
> - **`reporting/`** — Allure metadata and screenshot attachments.
> - **`strings/`** — helpers such as price parsing and slugifying.
> - **`waits/`** — `retry`, `waitUntil`, and `sleep` helpers.
>
> The idea is — write a helper once, test it once, and reuse it everywhere. This keeps
> the tests and page objects thin and clean."

### 🧾 `logging/logger.js` — Winston logging

> "Let me explain the **`logging`** folder in a little more detail. In
> `utils/logging/logger.js`, we use Winston to create one shared logger instance. The
> logger currently defaults to `info`; `env.config.js` does not currently populate a
> `logLevel` value from `LOG_LEVEL`.
>
> We define our own log levels: `error`, `fail`, `warn`, `pass`, `info`, and `debug`.
> Each log line gets a timestamp, a level label, and a matching symbol. The console
> output is colorized so warnings, errors, and passing messages are easy to spot.
>
> Winston sends messages to three places: the console, `logs/test-execution.log`, and
> `logs/error.log`. The execution log keeps the run's messages, while the error log
> keeps `fail` and `error` messages. The logger also creates the `logs/` directory if it
> does not exist.
>
> This connects directly to **BasePage**: many page actions call the shared logger.
> Most action messages use `info`, while reading text uses `debug`. Not every method,
> including navigation, logs an action, so the log is helpful evidence rather than a
> complete record of every Playwright operation.
>
> The file also exports a `LogReporter` class that could log each test's pass, fail, or
> skipped result if registered in Playwright's reporter configuration. It is not
> registered in the current `playwright.config.js`. The main logger is exported by name."

---

## 📁 `tests/` folder (The actual test specs)

> "Now the **`tests`** folder is where the scenarios live, organized into feature folders
> such as `LoginPageTest`, `InventoryPageTest`, `CartPageTest`, `CheckoutPageTest`,
> `CheckoutCompletePageTest`, `E2E`, and `UnitTests`.
>
> Many browser specs use custom fixtures and external test data; some tests use
> `test.step()` to make a journey readable in reports. This is a pattern used by
> specific specs, not a requirement followed uniformly by every test.
>
> Some titles contain tags such as `@smoke` and `@regression`, and scripts in
> `package.json` can filter by those tags. The current GitHub Actions workflow runs the
> full suite; it does not define a separate smoke-then-regression pipeline. Test IDs
> such as `TC_LOGIN_VALID` are used in some scenarios, but not every test has a
> consistent ID.
>
> The `UnitTests` folder contains tests for framework utilities such as the data reader."

---

## ⚙️ `playwright.config.js` (The central configuration)

> "At the root we have **`playwright.config.js`**, which is the **central configuration**
> file. This is the first file Playwright reads.
>
> So basically, this file imports `env`, sets **`fullyParallel: true`**, and configures
> **5 workers locally and 1 worker on CI**. Retries are **0 locally and 2 on CI**.
>
> The current reporters are the **list**, **HTML**, and **Allure** reporters. The active
> browser projects are Chromium, Firefox, and WebKit. Traces, videos, and screenshots
> are configured to be retained on failure. We also point `globalSetup` to
> `setup/global-setup.js`."

---

## 📁 `setup/` folder (Playwright lifecycle hooks)

> "We keep Playwright lifecycle hooks in a dedicated **`setup/`** folder. Right now it
> contains **`global-setup.js`**, configured through the `globalSetup` option in
> `playwright.config.js`. Playwright runs it once before the tests. It clears and
> recreates `reports/allure-results`, then writes `environment.properties` with the
> environment name, base URL, browser label, Node version, OS, CI flag, and execution
> time. The browser label comes from `BROWSER` or defaults to `chromium`; it does not
> dynamically identify every browser project in a multi-browser run.
>
> We would add a `global-teardown.js` only if the framework needed suite-wide cleanup,
> or an authentication setup only if tests needed a reusable signed-in browser state.
> Those files are optional; they are not part of the current setup."

---

## 📊 Reporting & evidence

> "For reporting, we configure three reporters: **list**, **HTML**, and **Allure**.
> The current configuration does not include JSON or JUnit reporters. Allure supports
> rich metadata, but the existence of a metadata helper does not mean every test is
> labeled with epic, feature, story, severity, or external issue links.
>
> The `logs/` folder contains the Winston execution and error logs. Allure's raw results
> are saved under `reports/allure-results/`; the HTML report is written to
> `reports/html-report/`; and Playwright's failure artifacts such as traces, videos, and
> screenshots are stored under `test-results/`. A fixture also attaches a full-page
> screenshot to the test result when a test fails.
>
> The `test:allure` npm script only generates and opens a report from the current
> `reports/allure-results`; it does not execute tests."
>
> When a test fails, Playwright is configured to retain its **screenshot**, **video**,
> and **trace**, and the fixture attaches a screenshot to the test result. The trace
> viewer helps inspect the recorded browser actions and page state. Winston writes logs
> to files and the console; those log files are not automatically attached to each
> Allure result by the current fixture."

---

## ✅ Code quality — ESLint & Prettier

> "To keep the code clean and consistent, we use **ESLint and Prettier**. Prettier
> handles the **formatting** — things like quotes and spacing. ESLint handles **code
> quality**.
>
> The current ESLint configuration checks rules such as `no-undef` and warns about
> `no-unused-vars`. The package's `lint` script runs ESLint and Prettier's check.
>
> Accuracy note: the current ESLint config does not contain custom rules to ban direct
> `@playwright/test` imports or `waitForTimeout`. Those may be useful conventions, but
> they are not currently enforced by this repository's lint configuration."

---

## 🔁 CI/CD

> "For CI, we have a **GitHub Actions** workflow in
> **`.github/workflows/playwright.yml`**. It runs on pushes and pull requests targeting
> `main` or `master`, installs dependencies and Playwright browsers, runs the full test
> suite, and uploads the HTML report. The workflow currently has one Ubuntu job rather
> than a browser matrix, and it does not merge Allure results or publish JUnit.
>
> There is a Jenkins guide in `Z_FRAMEWORK_DOC/`, but the repository currently has no
> Jenkins pipeline file. I should describe Jenkins as documented guidance, not as an
> implemented CI pipeline."

---

## 🔄 How it all works when I run the tests (the flow)

> "So if I put the whole flow together — when I run `npm test`:
>
> 1. Playwright reads `playwright.config.js`, which loads the selected environment config.
> 2. `setup/global-setup.js` runs once, clears prior Allure results, and writes the
>    Allure environment info.
> 3. Playwright discovers all the test files under `tests/`.
> 4. It schedules them across the configured workers and active browser project.
> 5. For each test, the **fixtures** create the page objects requested by that test.
> 6. Specs that use external data read JSON or Excel values for their scenarios.
> 7. The test calls page object methods, which use BasePage wrappers for shared actions.
> 8. Playwright actions and web-first assertions auto-wait where applicable.
> 9. If a test fails, the `afterEach` hook attaches a screenshot, and the trace and video
>    are saved.
> 10. On CI, failed tests can be retried up to two times.
> 11. The configured reporters and test artifacts are written to their output folders.
>     Allure HTML is generated/opened separately with `npm run test:allure`.
>
> So that's my framework end to end — a Page Object Model framework with selected
> data-driven scenarios, reusable fixtures, failure diagnostics, reporting, and a
> GitHub Actions workflow. The current config runs Chromium, Firefox, and WebKit
> projects."

---

## 🔬 Detailed flow with a real example — the Login scenario

> "Let me make this very concrete by walking through **one real scenario — a valid login
> test** — from the moment I type the command in the terminal until the report is
> generated. I'll go step by step."

### Step 1 — I type the command in the terminal

> "I open the terminal and type a command — for example `npm run test:login`, or if I want
> just the smoke tests, `npm run test:smoke`. Let's say I run `npm run test:login`.
>
> This script is defined in `package.json`. Internally it runs
> `npx playwright test tests/LoginPageTest`. So npm just calls the Playwright test runner and
> points it at the login folder."

### Step 2 — Playwright reads `playwright.config.js`

> "The very first thing Playwright does is read **`playwright.config.js`**. At the top of
> that file we have `import env from './config/env.config.js'`.
>
> So this triggers `env.config.js`, which checks `ENV` and defaults to `qa`. It reads
> that environment's JSON and builds an `env` object. `BASE_URL` and `PASSWORD` can be
> overridden through `process.env`; the standard user is read from the selected JSON
> file or a code default.
>
> Playwright uses the resolved base URL and action timeout. It also reads the reporters,
> retries, worker count, and the Chromium, Firefox, and WebKit projects from the config."

### Step 3 — `setup/global-setup.js` runs once

> "Before the tests start, Playwright runs **`setup/global-setup.js`** once. It clears
> the old Allure results, recreates the results folder, and writes `environment.properties`
> with run context. Its browser label is `BROWSER` or `chromium` by default, rather than
> a dynamically detected project for each result."

### Step 4 — Test discovery

> "Now Playwright scans the `tests/LoginPageTest` folder and finds the spec files — for example
> `positiveLogin.spec.js` and `negativeLogin.spec.js`.
>
> Inside `positiveLogin.spec.js`, the valid login test imports user data from JSON and
> asks for the page-object fixtures:
>
> ```js
> import { test, expect } from "../../fixtures/baseFixture.js";
> import users from "../../test-data/login/users.json" with { type: "json" };
>
> test.beforeEach(async ({ loginPage }) => {
>   await loginPage.open();
> });
>
> test("TC_LOGIN_VALID: valid standard user can log in @smoke", async ({
>   loginPage,
>   inventoryPage,
> }) => {
>   await loginPage.login(users.standard.username, users.standard.password);
>   await expect(inventoryPage.pageTitle).toHaveText("Products");
> });
> ```
>
> Notice the test is asking for two fixtures — `loginPage` and `inventoryPage`."

### Step 5 — Worker + browser launch

> "Because `fullyParallel` is true, Playwright can assign this test to a worker process.
> In this example, a project such as Chromium launches a browser, creates a fresh
> **browser context**, and opens a new **page**. Playwright's page fixture is isolated
> per test, which helps keep browser state separate."

### Step 6 — Fixtures build the page objects

> "Now, before the test body runs, Playwright looks at what the test asked for —
> `loginPage` and `inventoryPage` — and goes to **`fixtures/baseFixture.js`** to build
> them.
>
> For `loginPage`, the fixture runs `new LoginPage(page)`. That triggers the `LoginPage`
> constructor, which calls `super(page)` — so `BasePage` stores the page — and then
> declares all the login locators like the username field, password field, and login
> button. The same happens for `inventoryPage`. Both objects are now ready and injected
> into the test."

### Step 7 — The test body runs, action by action

> "Now the actual steps run:
>
> **`await loginPage.open()`** — inside LoginPage, `open()` calls `this.goto(ROUTES.LOGIN)`.
> `goto` lives in BasePage and navigates to the configured base URL plus the login route.
> The current `goto` method does not log the navigation; its logger call is commented out.
>
> **`await loginPage.login(users.standard.username, users.standard.password)`** — the
> page-object method wraps the login actions in a `test.step()` with the username in the
> step name. Inside it:
>
> - It calls `this.fill(this.usernameInput, 'standard_user')`. `fill` is a BasePage
>   method — it waits for the field to be visible, fills it, and logs the locator
>   description, not the entered value.
> - Then `this.fill(this.passwordInput, 'secret_sauce')` — same wait-then-fill-then-log.
> - Then `this.click(this.loginButton)` — BasePage waits for the button to be visible,
>   clicks it, and logs the locator description.
>
> So notice the chain: **test → LoginPage method → BasePage wrapper → Playwright API →
> Winston log**. These wrappers wait and log where implemented; this is not a guarantee
> that every low-level method in BasePage does both."

### Step 8 — The assertion

> "**`await expect(inventoryPage.pageTitle).toHaveText('Products')`** — this is a
> **web-first assertion**. It auto-retries until the title matches or the assertion
> timeout is reached. The spec also uses a direct assertion for the URL, so I would say
> that the locator assertion is web-first rather than claiming every assertion behaves
> identically."

### Step 9 — `afterEach` hook

> "After the test finishes, the **`afterEach`** in baseFixture runs. It checks whether
> the test status differs from its expected status.
>
> - If the login test **passed** — nothing happens, the run stays clean and fast.
> - If it had an unexpected failure — for example, the title never became 'Products' —
>   the hook would take a full-page screenshot and attach it to the result. Playwright's
>   configured screenshot, trace, and video policies also retain failure evidence."

### Step 10 — Retries (only on CI)

> "If this was running on CI and the login test failed, Playwright would **retry** it up
> to 2 times, each time with a fresh context. If it then passes, it's marked **flaky**.
> Locally, retries are 0, so I see the failure immediately."

### Step 11 — Reports are generated

> "Once all the login tests finish, the **reporters** produce the output:
>
> - the **list** reporter prints the run summary in my terminal,
> - the **HTML** report is written to `reports/html-report/`,
> - and Allure results are written to `reports/allure-results/`.
>
> I can run `npx playwright show-report reports/html-report` to open the HTML report.
> Allure results can be served with `npm run allure:serve`, or generated and opened with
> `npm run test:allure`. The report includes test steps and supported attachments; the
> current login spec does not add custom epic/feature/story labels."

### 🧠 One-line summary of the login flow

> "So in one line: **I run `npm run test:login` → Playwright loads its config and
> environment → global setup refreshes Allure result metadata → it discovers the login
> specs → workers run them in the configured browser projects → requested fixtures
> provide page objects → the test calls page methods and assertions → failure hooks and
> artifact settings preserve evidence → and the configured reporters write their
> outputs.**"

---

## 🧾 Quick summary line (how to close)

> "So to summarize — the design pattern is **Page Object Model**, page objects extend a
> **BasePage** for shared actions, custom fixtures provide page objects, and selected
> tests use external JSON or Excel data. We use Playwright assertions, Winston logging,
> HTML and Allure reporting, failure artifacts, and GitHub Actions CI. That gives us a
> maintainable foundation for browser end-to-end testing."

---

## ⚠️ Accuracy notes to address before the interview

These are current repository observations, not framework capabilities to claim as
already complete:

- `config/environments/dev.json` is empty, the QA URL has a double trailing slash, and
  `staging.json` currently points to Facebook and has the name `stging`. Validate and
  correct these files before saying all three environments run SauceDemo.
- The `test:dev`, `test:qa`, and `test:staging` scripts use `cross-env`, but
  `cross-env` is not declared in `package.json`. The config also does not load `.env`
  automatically.
- The GitHub Actions workflow runs one Ubuntu job and uploads the HTML report; there
  is no browser matrix or Allure-results merge workflow in this repository. A Jenkins
  guide exists, but an executable Jenkins pipeline does not.
- The configured reporters are list, HTML, and Allure—not JSON or JUnit. The ESLint
  config does not enforce the claimed direct-import or hard-wait rules.
- The checkout-total assertion described in some draft explanations is in the
  hooks-based E2E test, not in `TC_E2E_01` below.

## 🛒 Detailed E2E walkthrough — `TC_E2E_01`

The runnable scenario is
`tests/E2E/purchaseJourney.spec.js`. Run only this E2E folder in Chromium with:

```bash
npm run test:e2e -- --project=chromium
```

Without `--project=chromium`, Playwright runs the folder in each active project:
Chromium, Firefox, and WebKit.

### What the test actually uses

- The test requests `loginPage`, `inventoryPage`, `cartPage`, `checkoutPage`, and
  `checkoutCompletePage` from `baseFixture.js`. Playwright creates the requested
  page-object fixtures for the test.
- This scenario performs its own login with `env.users.standard` and `env.password`.
  It does **not** use the `loggedInPage` fixture.
- The selected product names and customer details come from
  `test-data/e2e/e2eData.json`. The `purchaseJourney` data selects the Backpack and Bike
  Light and supplies checkout form values.
- `TITLES` and `SORT_OPTIONS` come from the shared constants module.

### Step-by-step execution

1. **Open the application and log in.** `loginPage.open()` navigates to the login
   route. The test logs in with the configured standard user and checks that the
   inventory title is `Products`.
2. **Sort and add products.** The test selects the low-to-high price sort option,
   calls `addMultipleProducts(products)`, and verifies that the cart badge count equals
   the number of selected products.
3. **Check the cart.** It opens the cart, checks the `Your Cart` title, reads the item
   names, and verifies that every selected product is present. The test checks
   membership; it does not assert an exact item ordering here.
4. **Enter checkout details.** It proceeds to checkout, checks the information-page
   title, fills the customer fields from `e2eData.json`, continues, and checks that the
   overview page is displayed.
5. **Finish and verify completion.** It submits the order, checks the completion-page
   title, and calls `isOrderComplete()`, which waits for the completion URL and visible
   confirmation header.
6. **Return home and check state.** It clicks Back Home, verifies that the Products
   page is displayed again, and checks that the cart badge count is zero.

Each phase is wrapped in `test.step()`, so the report shows a readable six-step
journey. The test uses web-first locator assertions for page titles and direct
assertions for values such as the cart count. Page-specific behavior stays in page
objects, shared interactions use BasePage, and fixture setup supplies the objects.

### Important distinction: checkout calculation

`TC_E2E_01` does **not** read the subtotal, tax, and total or assert that
`subtotal + tax === total`. That business calculation is in
`tests/E2E/HooksBased/purchaseJourneyHooks.spec.js`. That separate test does perform
the calculation, but it constructs the page objects itself in a helper and imports
directly from `@playwright/test`, rather than using the injected page-object fixtures.
Keep those two examples distinct when explaining the implementation.

### Full spoken explanation

> "For a real end-to-end example, I use `TC_E2E_01` in
> `tests/E2E/purchaseJourney.spec.js`. It covers a customer journey from the SauceDemo
> login page through product selection, cart, checkout, order confirmation, and back
> to the inventory page.
>
> The test asks Playwright for five page-object fixtures: login, inventory, cart,
> checkout, and checkout-complete. In this scenario I log in explicitly with the
> standard username and password from the environment configuration; I am not using
> the `loggedInPage` fixture here. The selected products and checkout customer values
> are read from the `purchaseJourney` section of `e2eData.json`.
>
> First, I open the login page, sign in, and verify the Products title. Next, I sort
> products from low to high and add the Backpack and Bike Light. I check the cart badge
> count against the number of selected products. Then I open the cart and verify that
> each selected name appears.
>
> After that, I start checkout, verify the information page, fill in the customer
> details from the data file, continue to the overview, and finish the order. I verify
> the completion page and confirmation state, then use Back Home and confirm the cart
> is empty. Each phase is a named `test.step`, which makes the execution report easier
> to follow.
>
> The test scenario describes the business flow; page objects own the screen-specific
> locators and actions; BasePage provides shared interactions; and fixtures inject the
> page objects the test requests. Playwright assertions and the configured failure
> artifacts help validate and diagnose the run. I run this folder in Chromium with
> `npm run test:e2e -- --project=chromium`.
>
> One precise clarification: this `TC_E2E_01` does not assert the subtotal-plus-tax
> calculation. That assertion lives in the separate hooks-based purchase journey test,
> which I would describe as a second implementation example."
