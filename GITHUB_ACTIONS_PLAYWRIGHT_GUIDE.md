# GitHub Actions with Playwright: Setup and Teaching Guide

This guide explains how this repository runs Playwright tests automatically
with GitHub Actions. It is written as a hands-on lesson: students can follow the
steps, make a small change, and see the workflow run.

## Learning goals

By the end of the lesson, students should be able to:

- Explain what a workflow, event, job, step, and runner are.
- Find the workflow file and identify its triggers.
- Push a change and inspect the resulting GitHub Actions run.
- Open the HTML report and failure evidence produced by a run.

## Prerequisites

- A GitHub account and access to this repository.
- Git installed and configured on the student's computer.
- Node.js LTS and npm installed.
- The project dependencies installed with `npm ci`.

The workflow uses a GitHub-hosted Ubuntu runner. Students do not need to
install Linux or configure a separate CI server.

## What GitHub Actions does

GitHub Actions is GitHub's automation service. A workflow describes tasks to
run in response to events, such as a push or pull request. In this project:

1. A student pushes a change or opens a pull request.
2. GitHub starts an Ubuntu virtual machine, called a **runner**.
3. The runner checks out the repository and installs Node.js.
4. It installs project packages and Playwright's browsers.
5. It runs the Playwright test suite.
6. It uploads the report and test evidence for the class to inspect.

The main terms:

| Term            | Meaning in this project                                          |
| --------------- | ---------------------------------------------------------------- |
| Workflow        | The automation definition in `.github/workflows/playwright.yml`. |
| Event / trigger | A push, pull request, or manual run that starts the workflow.    |
| Job             | The `test` group of work; this job runs on Ubuntu.               |
| Runner          | The temporary GitHub-hosted virtual machine executing the job.   |
| Step            | One action or command within the job, such as `npm ci`.          |
| Artifact        | A downloadable file produced by a run, such as a report.         |

## Repository setup

The workflow is already included at:

```text
.github/
  workflows/
    playwright.yml
```

GitHub only discovers workflow files inside `.github/workflows/`. The project
also includes `package-lock.json`; `npm ci` uses this lockfile to install the
same dependency versions in CI as locally.

Before class, verify the default branch is named `main` or `master`, because
the current workflow listens for pushes to those branches and pull requests
targeting them. If the repository uses a different default branch, add that
branch name to both trigger lists in `playwright.yml`.

If GitHub Actions is disabled for the repository, a repository administrator
can enable it under **Settings → Actions → General**.

## Walk through the workflow file

The checked-in workflow is the source of truth. Its key sections are:

```yaml
name: Playwright Tests
```

This is the display name shown on GitHub's Actions page.

```yaml
on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch:
```

- `push` runs after changes are pushed to `main` or `master`.
- `pull_request` runs when a pull request targets either branch.
- `workflow_dispatch` adds a **Run workflow** button for manual runs.

```yaml
permissions:
  contents: read
```

The job only needs to read repository files. Keeping permissions limited is a
good default; this workflow does not need a token that can modify the
repository.

```yaml
jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest
```

This defines one job named `test`. GitHub runs it on an Ubuntu-hosted runner
and stops it if it exceeds the time limit.

The steps then prepare and test the project:

```yaml
- uses: actions/checkout@v4
```

Checks out the repository so the runner can access its files.

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: lts/*
```

Installs the latest Node.js LTS release on the runner.

```yaml
- name: Install dependencies
  run: npm ci
```

Installs the exact package versions recorded in `package-lock.json`. `npm ci`
is intended for repeatable CI installs and fails if the package manifest and
lockfile do not agree.

```yaml
- name: Install Playwright Browsers
  run: npx playwright install --with-deps chromium
```

Downloads Chromium and the system packages it needs on Linux. Installing just
the browser used by CI avoids downloading Firefox and WebKit as well.

```yaml
- name: Run Playwright tests
  run: npm run test:chromium
```

Runs the test suite only in the Chromium project. The matching
`test:chromium` npm script is defined in `package.json`. The local
`npx playwright test` command still runs every browser project enabled in
`playwright.config.js`; CI is intentionally limited to Chromium.

The final step uploads:

- `reports/html-report/` — the interactive Playwright HTML report.
- `test-results/` — failure output such as traces, screenshots, and videos
  when generated by the tests.

The artifact is retained for 14 days. The upload is skipped if the run is
cancelled.

## Run the tests locally first

From the repository root:

```bash
npm ci
npx playwright install
npx playwright test
```

To run only Chromium locally, matching the GitHub Actions job:

```bash
npm run test:chromium
```

To open the local HTML report after a run:

```bash
npx playwright show-report reports/html-report
```

The CI workflow runs on a clean Linux machine, so a test that passes only on
one student's computer may still fail in CI. Read the failed step and its logs
before changing the workflow.

## Hands-on class exercise

### 1. Make a branch

Students should work on their own branch instead of pushing directly to the
shared default branch:

```bash
git switch -c student-name/ci-practice
```

### 2. Make a small test change

For example, update an assertion or add a small test under the existing
`tests/` directory. Do not add real credentials or private application data.

Run the relevant test locally, then run the full suite if time permits:

```bash
npx playwright test tests/LoginPageTest
npx playwright test
```

### 3. Commit and push

```bash
git add tests
git commit -m "Add a practice Playwright assertion"
git push -u origin student-name/ci-practice
```

### 4. Open a pull request

On GitHub, create a pull request from the student's branch into `main` or
`master`. The `pull_request` event starts the workflow. Students can also use
**Actions → Playwright Tests → Run workflow** to start a manual run.

### 5. Inspect the result

Open the **Actions** tab, select the run, and inspect:

1. The `test` job and its steps.
2. The output under **Run Playwright tests**.
3. The green check or red failure indicator on the pull request.
4. The **Artifacts** section at the bottom of the run page; download
   `playwright-test-results` and open the HTML report locally if needed.

If a test fails, locate the first failing assertion and use the uploaded
trace, screenshot, or video when available. A red workflow is useful feedback:
it signals that the proposed change needs attention before merging.

## Common problems

| Symptom                           | What to check                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| No workflow run appears           | Confirm the file is under `.github/workflows/`, the push branch is `main`/`master`, and Actions are enabled. |
| `npm ci` fails                    | Check that `package-lock.json` is committed and matches `package.json`.                                      |
| Browser launch fails              | Confirm the workflow runs `npx playwright install --with-deps`.                                              |
| Tests pass locally but fail in CI | Read the CI logs and inspect the trace or screenshot; CI uses a clean Linux runner.                          |
| No artifact is available          | Check whether the job reached the upload step and whether the report or test-results folders were created.   |
| Pull request does not trigger     | Check that the pull request targets `main` or `master` and that Actions are enabled.                         |

## Safe CI practices

- Never put passwords, personal access tokens, or private credentials in the
  workflow file or commit them to the repository.
- Use GitHub Actions secrets only when a later exercise truly needs a secret.
- Keep workflow permissions as narrow as the task allows.
- Review logs before sharing them; logs can contain values printed by tests.
- Use approved test environments and test accounts.

## Instructor wrap-up

Ask students to identify the event, runner, job, and test command in the
workflow. Then have them explain why CI runs only Chromium while the local
configuration can run more browsers, or what would change if the workflow
listened to a different branch or uploaded a different artifact.
