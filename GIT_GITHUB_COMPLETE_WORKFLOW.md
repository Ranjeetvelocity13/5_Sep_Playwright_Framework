# Complete Git and GitHub Workflow for Playwright Automation

This guide starts with local project creation and ends with merging tested
changes into `main` or `master`, collaborating with a team, raising pull
requests, and resolving merge conflicts.

Use the commands as a hands-on training exercise. Replace sample names such
as `student-one`, `student-two`, and `main` with the names used by your
repository.

## 1. Important Git concepts

| Term | Meaning |
|---|---|
| Repository | A project tracked by Git |
| Working tree | Files visible in the local project folder |
| Staging area | Files selected for the next commit |
| Commit | A saved snapshot in Git history |
| Branch | An independent line of development |
| Remote | A Git server repository, normally GitHub |
| `origin` | Default name given to the GitHub remote |
| Pull request / PR | A GitHub request to merge one branch into another |
| Merge | Combine two branches |
| Conflict | Git cannot automatically decide how to combine overlapping changes |

The Git workflow is:

```text
Working tree -> git add -> Staging area -> git commit -> Local repository
Local repository -> git push -> GitHub
GitHub -> git pull -> Local repository -> Working tree
```

## 2. Install and configure Git

### Check installations

```bash
git --version
node --version
npm --version
```

### Configure name and email

Use the same email that you use on GitHub.

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

View or change repository-specific settings:

```bash
git config --list
git config user.name
git config user.email
git config --global core.editor "code --wait"
```

Set VS Code as the merge editor:

```bash
git config --global merge.tool vscode
git config --global mergetool.vscode.cmd 'code --wait $MERGED'
```

## 3. Create a Playwright project

Create and enter a project folder:

```bash
mkdir Playwright_Framework
cd Playwright_Framework
npm init -y
npm install -D @playwright/test
npx playwright install
npx playwright test
```

Initialize Git in the project:

```bash
git init
git status
git branch -M main
```

If the repository already exists, do not run `git init` again. Open the
existing project and continue with the existing branch.

### Create the `.gitignore`

The Playwright framework already contains a `.gitignore`. It should normally
ignore:

```gitignore
node_modules/
test-results/
playwright-report/
allure-report/
reports/
screenshots/
trace/
coverage/
logs/
*.log
.DS_Store
.env
.env.*
!.env.example
```

Never commit passwords, authentication files, access tokens, or private
environment files.

Create a safe environment template:

```dotenv
# .env.example
ENV=qa
BASE_URL=https://example.com
PASSWORD=replace_me
HEADLESS=true
```

## 4. Check project files before the first commit

```bash
git status
git status --short
git diff
git diff --cached
```

Status codes:

| Code | Meaning |
|---|---|
| `??` | Untracked file |
| `A` | Added to the staging area |
| `M` | Modified |
| `D` | Deleted |
| `AM` | Added, then modified after staging |
| `UU` | Merge conflict |

### Stage files

```bash
git add .
git add package.json playwright.config.js tests
git add --all
```

View exactly what is staged:

```bash
git diff --cached
git diff --cached --stat
```

### Remove files from the staging area

Unstage a single file but keep its changes:

```bash
git restore --staged package-lock.json
```

Unstage every file:

```bash
git reset
```

When a file is both staged and modified, add it again after making a correction:

```bash
git add <file>
```

Discard uncommitted local changes only when the changes are unwanted:

```bash
git restore <file>
```

Remove untracked files carefully:

```bash
git clean -n
git clean -fd
```

`git clean -n` is a dry run. Do not run `git clean -fd` until the list is
verified.

## 5. Create the first commit

A useful commit message explains what and why:

```bash
git add .
git diff --cached --stat
git commit -m "feat: create Playwright automation framework"
git log --oneline --decorate --graph --all
```

Commit message examples:

```text
feat: add login page object
test: add cart regression scenarios
fix: resolve checkout timeout
docs: update framework setup guide
chore: update Playwright dependencies
ci: run smoke tests in GitHub Actions
```

Check a commit:

```bash
git show HEAD
git show HEAD --stat
git diff HEAD~1 HEAD
```

Amend the most recent commit:

```bash
git commit --amend -m "feat: add complete Playwright framework"
git commit --amend --no-edit
```

Only amend an unpublished commit or agree first if a commit was already pushed
and shared.

## 6. Create a repository on GitHub

1. Sign in to GitHub.
2. Click **New repository**.
3. Enter a repository name, for example `Playwright_Automation_Framework`.
4. Choose public or private.
5. Do not add README, `.gitignore`, or license files if the local project
   already has them.
6. Create the repository.

Copy the SSH or HTTPS URL shown by GitHub.

### Add GitHub as the remote

HTTPS:

```bash
git remote add origin https://github.com/USER/REPOSITORY.git
```

SSH:

```bash
git remote add origin git@github.com:USER/REPOSITORY.git
```

Verify and rename the default branch:

```bash
git remote -v
git branch -M main
git push -u origin main
```

For a repository that already uses `master`:

```bash
git branch -M master
git push -u origin master
```

For an existing GitHub repository with local history:

```bash
git remote add origin <GITHUB-URL>
git fetch origin
git branch -r
git pull origin main --rebase
git push origin main
```

If the histories are unrelated, stop and confirm the intended workflow. Do not
use `--force` until collaborators agree. A likely first repository setup is:

```bash
git pull origin main --allow-unrelated-histories
```

## 7. Clone a GitHub repository

```bash
git clone <GITHUB-URL>
cd <REPOSITORY-NAME>
npm ci
npx playwright install
git remote -v
```

Use `npm ci` for a reproducible install from `package-lock.json`.

## 8. Add collaborators

Repository owner:

1. Open the GitHub repository.
2. Select **Settings**.
3. Open **Collaborators** or **Collaborators and teams**.
4. Add the required GitHub username.
5. The collaborator accepts the invitation.

For a classroom:

```text
Trainer: owner / maintain
Students: write access
```

Recommended branch protection for `main`:

1. Open **Settings -> Rules -> Rulesets** or **Branches**.
2. Add a rule for `main`.
3. Require a pull request before merging.
4. Require at least one approval.
5. Require status checks, such as Playwright tests.
6. Require the branch to be up to date before merging.
7. Optionally prevent direct pushes.

## 9. Create a feature branch

Always update the main branch before creating a branch:

```bash
git switch main
git pull --rebase origin main
git switch -c feature/login-page
```

Branch names:

```text
feature/login-page
feature/cart-checkout
bugfix/checkout-timeout
test/inventory-smoke
docs/git-training
```

Create without switching:

```bash
git branch feature/login-page
git switch feature/login-page
```

List branches:

```bash
git branch
git branch -r
git branch -a
git switch -
```

## 10. Develop and commit changes

Example workflow:

```bash
git status
git switch -c feature/login-page

# Make changes
npm run lint
npm run format:check
npx playwright test tests/LoginPageTest

git status
git diff
git add pages/LoginPage.js tests/LoginPageTest
git diff --cached
git commit -m "feat: add login page object and tests"
git push -u origin feature/login-page
```

Push later commits:

```bash
git push
```

Run focused tests before creating the pull request.

## 11. Start a pull request

After pushing:

1. Open the repository on GitHub.
2. Click **Compare & pull request**.
3. Confirm the base branch is `main`.
4. Confirm the compare branch is `feature/login-page`.
5. Add a clear title and description.
6. Add testing details, screenshots, and linked issue numbers.
7. Request a reviewer.
8. Click **Create pull request**.

Useful PR description:

```markdown
## Summary
- Added login Page Object
- Added positive and negative login tests

## Testing
- npm run lint
- npm run format:check
- npx playwright test tests/LoginPageTest

## Screenshots
- Login success screenshot
```

Review a PR locally:

```bash
git fetch origin
git switch -c review/login-page origin/feature/login-page
git switch main
git switch -c feature/login-page origin/feature/login-page
```

Command-line PR workflow, if GitHub CLI is installed:

```bash
gh auth login
gh pr create --base main --head feature/login-page \
  --title "feat: add login page tests" \
  --body "Added login Page Object and test coverage"
gh pr status
gh pr view
gh pr checks
gh pr review --approve
gh pr merge --merge
```

## 12. Update a feature branch from `main`

Before a PR or when `main` has changed:

```bash
git switch main
git pull --rebase origin main
git switch feature/login-page
git rebase main
git push --force-with-lease
```

Prefer `--force-with-lease` instead of `--force`.

Alternative merge workflow:

```bash
git switch feature/login-page
git fetch origin
git merge origin/main
git push
```

For a training class, rebase is useful for a linear history, but merge is
suitable when teams want to preserve the exact merge flow.

## 13. Merge a pull request

On GitHub, verify:

- All discussions are resolved.
- Required reviewers approved.
- CI and Playwright checks passed.
- The branch has no conflicts.
- The PR description is complete.

Choose one merge method:

| Method | Result | Use |
|---|---|---|
| Create merge commit | Preserves PR and branch history | Default team workflow |
| Squash and merge | Creates one commit | Keeps `main` clean |
| Rebase and merge | Replays commits | Linear, commit-by-commit history |

After GitHub merge:

```bash
git switch main
git pull --rebase origin main
git log --oneline --decorate --graph --all
git branch -d feature/login-page
git push origin --delete feature/login-page
```

The branch deletion commands are optional. Deleting merged feature branches
prevents repository clutter.

## 14. Merge locally when no pull request is required

```bash
git switch main
git pull --rebase origin main
git merge feature/login-page
git push origin main
```

For a no-merge commit:

```bash
git merge --squash feature/login-page
git commit -m "feat: add login page tests"
git push origin main
```

Never merge directly into protected `main` when PR approval is required.

## 15. Fork workflow

External contributor:

1. Fork the repository on GitHub.
2. Clone the fork.
3. Add the original repository as `upstream`.

```bash
git clone git@github.com:<CONTRIBUTOR>/REPOSITORY.git
cd REPOSITORY
git remote add upstream git@github.com:<OWNER>/REPOSITORY.git
git remote -v
```

Keep the fork synchronized:

```bash
git switch main
git fetch upstream
git merge upstream/main
git push origin main
```

Create and push a feature branch:

```bash
git switch -c feature/cart-tests
# Make changes
git add .
git commit -m "test: add cart coverage"
git push -u origin feature/cart-tests
```

Then open a PR from `CONTRIBUTOR/feature/cart-tests` to
`OWNER/main`.

## 16. Resolve merge conflicts

Start from `main` and merge/rebase the feature branch:

```bash
git switch feature/login-page
git fetch origin
git merge origin/main
```

Git prints:

```text
CONFLICT (content): Merge conflict in pages/LoginPage.js
```

Check conflict files:

```bash
git status
git diff
```

Open the file and find markers:

```text
<<<<<<< HEAD
const loginButton = '#login-button';
=======
const loginButton = '[data-test="login-button"]';
>>>>>>> origin/main
```

Replace both versions with the correct final code:

```js
const loginButton = '[data-test="login-button"]';
```

Remove every conflict marker:

```bash
grep -R "<<<<<<<\|=======\|>>>>>>>" --exclude-dir=.git .
```

Mark it resolved and test:

```bash
git add pages/LoginPage.js
npx playwright test tests/LoginPageTest
npm run lint
git diff --cached
git status
git commit
git push
```

For a rebase conflict:

```bash
# Edit and resolve conflict files
git add <resolved-file>
git rebase --continue

# Or skip the current conflicting commit
git rebase --skip

# Or cancel the rebase
git rebase --abort
```

For a merge conflict:

```bash
# Resolve and commit
git commit

# Or cancel the merge
git merge --abort
```

VS Code conflict actions:

1. Open the conflicted file.
2. Click **Accept Current Change**, **Accept Incoming Change**, or
   **Accept Both Changes**.
3. Manually edit the result when the options are incomplete.
4. Save the file.
5. Stage it.
6. Continue the merge or rebase.

## 17. Abort or restore difficult operations

Cancel a merge:

```bash
git merge --abort
```

Cancel a rebase:

```bash
git rebase --abort
```

Cancel a cherry-pick:

```bash
git cherry-pick --abort
```

Restore a file to its latest commit:

```bash
git restore <file>
```

Restore a file from another branch:

```bash
git restore --source main -- <file>
```

Recover deleted or previous file content:

```bash
git log --oneline -- <file>
git show <COMMIT>:<file>
git restore --source <COMMIT> -- <file>
```

## 18. Undo commits safely

### Undo the latest commit but keep changes

```bash
git reset --soft HEAD~1
git status
git diff --cached
```

### Undo the latest commit and unstage changes

```bash
git reset HEAD~1
```

### Undo the latest commit and delete local changes

This is destructive:

```bash
git reset --hard HEAD~1
```

### Revert a commit already pushed

This creates a new commit and is safe for shared branches:

```bash
git revert <COMMIT>
git push origin main
```

Revert a merge commit:

```bash
git revert -m 1 <MERGE-COMMIT>
git push origin main
```

## 19. Stash unfinished work

```bash
git stash
git stash push -m "WIP: inventory test"
git stash list
git stash show -p stash@{0}
git stash pop
git stash apply stash@{0}
git stash drop stash@{0}
```

Stash ignored files too:

```bash
git stash -u
```

Do not leave work stashed for a long time.

## 20. Tags and releases

Create a lightweight tag:

```bash
git tag v1.0.0
```

Create an annotated tag:

```bash
git tag -a v1.0.0 -m "Release 1.0.0"
git push origin v1.0.0
```

Push all tags:

```bash
git push origin --tags
```

Create a GitHub release:

1. Open **Releases**.
2. Select **Draft a new release**.
3. Choose `v1.0.0`.
4. Add release notes.
5. Attach Playwright report files if required.
6. Publish.

## 21. GitHub Actions CI

Example CI trigger for a Playwright project:

```yaml
name: Playwright Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm test
```

The GitHub Actions status appears on pull requests. Require successful checks
before merging when branch protection is enabled.

Artifacts are useful for reports:

- HTML Playwright report
- Allure result files
- Playwright traces
- Screenshots
- Videos

Do not store sensitive credentials in the workflow file.

## 22. GitHub Secrets

For private test credentials:

1. Open **Settings -> Secrets and variables -> Actions**.
2. Add a repository secret.
3. Reference it in the workflow.

Example workflow environment:

```yaml
- name: Run Playwright tests
  env:
    PASSWORD: ${{ secrets.TEST_PASSWORD }}
  run: npm test
```

Never print secrets in logs.

## 23. Work from to date: complete team flow

```bash
# 1. Start from updated main
git switch main
git pull --rebase origin main

# 2. Create a feature branch
git switch -c feature/checkout-tests

# 3. Make and test changes
npx playwright test tests/E2E
npm run lint

# 4. Review and stage changes
git status
git diff
git add tests/E2E pages
git diff --cached

# 5. Commit
git commit -m "test: add checkout E2E coverage"

# 6. Push
git push -u origin feature/checkout-tests

# 7. Raise PR
gh pr create --base main --head feature/checkout-tests \
  --title "test: add checkout E2E coverage" \
  --body "Added Playwright end-to-end checkout tests"

# 8. Update branch if main changes
git fetch origin
git rebase origin/main
git push --force-with-lease

# 9. Resolve conflicts if needed
git status
# Edit files, remove conflict markers
git add <resolved-files>
git rebase --continue
npx playwright test tests/E2E
git push --force-with-lease

# 10. PR is reviewed and approved
gh pr checks
gh pr review --approve
gh pr merge --squash

# 11. Synchronize local main
git switch main
git pull --rebase origin main
git branch -d feature/checkout-tests
```

## 24. Classroom demonstration sequence

Use two students in the demonstration:

### Student 1

```bash
git switch main
git pull --rebase origin main
git switch -c feature/student-one
echo "// Login update" >> pages/LoginPage.js
git add pages/LoginPage.js
git commit -m "test: update login coverage"
git push -u origin feature/student-one
```

Raise PR 1 and merge it.

### Student 2

```bash
git switch main
git pull --rebase origin main
git switch -c feature/student-two
```

Modify the same line in `pages/LoginPage.js`, commit, and push:

```bash
git add pages/LoginPage.js
git commit -m "fix: update login selector"
git push -u origin feature/student-two
```

Raise PR 2. GitHub will show a conflict if both students changed the same
line. Resolve locally:

```bash
git fetch origin
git rebase origin/main
# Resolve conflict
git add pages/LoginPage.js
git rebase --continue
npx playwright test tests/LoginPageTest
git push --force-with-lease
```

Then review, approve, and merge the PR.

## 25. Daily Git command checklist

```bash
git status
git switch main
git pull --rebase origin main
git switch -c feature/my-change
git add .
git diff --cached
git commit -m "feat: describe the change"
git push -u origin feature/my-change
```

Before ending a work session:

```bash
git status
git push
git log --oneline --decorate --graph --all -10
```

## 26. Quick troubleshooting

| Problem | Command |
|---|---|
| Current branch name | `git branch --show-current` |
| Working-tree status | `git status` |
| Remote repositories | `git remote -v` |
| Local and remote branches | `git branch -avv` |
| Recent history | `git log --oneline --decorate --graph --all -20` |
| Find who changed a line | `git blame <file>` |
| Search commit history | `git log --grep="login"` |
| Search code in history | `git log -S "loginButton" -- <file>` |
| Undo staged file | `git restore --staged <file>` |
| Undo unstaged file | `git restore <file>` |
| Cancel merge | `git merge --abort` |
| Cancel rebase | `git rebase --abort` |
| Recover lost commit | `git reflog` |
| Cherry-pick commit | `git cherry-pick <COMMIT>` |

## 27. Summary

A complete safe workflow is:

1. Start from updated `main`.
2. Create a dedicated feature branch.
3. Make small focused changes.
4. Run lint and Playwright tests.
5. Stage and review files.
6. Commit with a clear message.
7. Push the branch.
8. Raise a pull request.
9. Ask for review.
10. Resolve conflicts.
11. Confirm CI passes.
12. Merge to `main`.
13. Update the local `main` branch.
14. Delete the merged feature branch.
