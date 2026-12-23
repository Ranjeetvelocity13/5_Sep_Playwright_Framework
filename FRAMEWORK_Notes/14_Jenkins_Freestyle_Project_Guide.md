# Jenkins Freestyle Project: Trainer Guide with Practical Examples

This lesson introduces Jenkins Freestyle Projects and walks through creating, configuring, running, and troubleshooting a small job. It is designed for classroom instruction and hands-on practice on a Jenkins controller with at least one available agent.

## Learning Objectives

After completing this lesson, students should be able to:

- Explain Jenkins, jobs, builds, agents, workspaces, and artifacts.
- Create and configure a Freestyle Project in the Jenkins UI.
- Run shell commands on macOS/Linux and batch commands on Windows.
- Use parameters and environment variables safely.
- Archive files and publish JUnit test results.
- Find useful information in the dashboard, build history, and console log.
- Diagnose common configuration and agent problems.

## 1. What Is Jenkins?

Jenkins is an automation server used to run repeatable tasks such as compiling code, running tests, packaging software, and deploying applications. It is commonly used for **continuous integration (CI)** and can participate in **continuous delivery/deployment (CD)** workflows.

A typical CI flow is:

```text
Developer pushes code
        |
        v
Jenkins detects a change or receives a webhook
        |
        v
An agent checks out the source code
        |
        v
Jenkins runs build and test steps
        |
        v
Jenkins records the result and stores selected outputs
```

Jenkins coordinates work, but commands execute on an executor on the controller or, preferably for real projects, on an agent. Jenkins does not automatically provide every compiler, runtime, browser, or plugin your job needs. Those must be installed or configured on the machine that runs the build.

### Important Terms

| Term          | Meaning                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Controller    | Jenkins server that hosts the UI, stores configuration, schedules jobs, and coordinates agents. Older documentation may call it the master. |
| Agent (node)  | Machine or container that executes a job's steps. It has its own operating system and installed tools.                                      |
| Executor      | A slot on a node that can run one build at a time.                                                                                          |
| Job (project) | A configured unit of work in Jenkins. The UI may use “project” and “job” in labels.                                                         |
| Build         | One execution of a job, identified by a build number such as `#12`.                                                                         |
| Workspace     | Job-specific working directory on the node where the build runs.                                                                            |
| Artifact      | A selected file produced by a build and retained by Jenkins for later download or inspection.                                               |
| Plugin        | An extension that adds integrations, build steps, triggers, or publishers.                                                                  |

## 2. What Is a Freestyle Project?

A Freestyle Project is a general-purpose Jenkins job configured mainly through form fields in the web UI. It can check out source code, run build steps, and perform post-build actions.

Freestyle is useful for learning Jenkins, small jobs, and existing teams that maintain UI-configured jobs. For a mature software delivery workflow, a **Pipeline** is often preferable because its `Jenkinsfile` can be reviewed, versioned, and changed with the application code. This workspace contains a [Jenkinsfile](Jenkinsfile) for a Pipeline-style Playwright workflow; the exercise below is a separate Freestyle job configured in Jenkins and does not replace that file.

## 3. Jenkins Dashboard Overview

Exact labels vary by Jenkins version and installed plugins. Common dashboard areas include:

- **New Item**: create a job or folder.
- **All** or the job list: browse jobs, folders, and their current status.
- **Build Queue**: builds waiting for an available executor.
- **Build Executor Status**: shows activity on the controller and agents.
- **Manage Jenkins**: administer plugins, nodes, tools, security, and system configuration. Access is permission-controlled.
- **Credentials**: manage credentials available to authorized jobs and folders.
- **Build History**: typically shown on a job page; select a build number to inspect that run.

Do not run untrusted jobs on a controller that has access to production credentials. Use dedicated, appropriately isolated agents and least-privilege credentials.

## 4. Create a Freestyle Project

Before class, confirm that Jenkins is running, you can sign in, and an agent with an executor is online. A job may save successfully while its build remains queued if no eligible executor is available.

1. From the dashboard, select **New Item**.
2. Enter `freestyle-training-demo` as the item name.
3. Select **Freestyle project**, then select **OK**.
4. Configure the sections described below.
5. Select **Save**.
6. On the job page, select **Build Now** (or **Build with Parameters** if parameters are enabled).
7. Select the new build number in **Build History**, then open **Console Output**.

If your Jenkins instance does not show **Freestyle project**, confirm your permissions and that Jenkins is operating normally. Freestyle support is part of Jenkins core; it is not the same as a Pipeline plugin choice.

## 5. Job Configuration Sections

### General

This section contains basic job behavior and metadata. Depending on Jenkins version and plugins, options may include:

- **Description**: explain the job's purpose, owner, inputs, or support contact.
- **Discard old builds**: retain only a chosen number of builds or days. This controls build records and helps manage disk use; it does not automatically clean every workspace.
- **This project is parameterized**: define user-supplied values exposed to the build.
- **Throttle builds** or **Use custom workspace**: may appear depending on installed plugins and job configuration.

Keep descriptions useful, and set retention deliberately. Build logs and archived files consume storage.

### Source Code Management (SCM)

SCM tells Jenkins where the project source comes from. Common options are **None** and **Git**; Git support requires the Git-related Jenkins plugins to be installed.

For a Git repository:

1. Select **Git**.
2. Enter the repository URL, for example `https://github.com/OWNER/REPOSITORY.git`.
3. Set the branch specifier, such as `*/main` or `*/master`, to match the repository.
4. Select a Jenkins credential for a private repository. Add credentials through Jenkins' credential management rather than placing passwords or personal access tokens in the URL or script.
5. Save and build. The console log should show a checkout or “Fetching changes” message.

For a public repository, authentication may not be needed. For a private repository, use a supported credential type such as a username and token or SSH private key, with the credential ID selected in the SCM configuration. Restrict credential scope and permissions.

### Build Triggers

Triggers decide when Jenkins schedules a build. Names and availability can depend on plugins.

- **Trigger builds remotely**: starts a build using a configured token or secured endpoint. Protect it; a trigger URL is not a substitute for authorization.
- **Build after other projects are built**: downstream job starts after selected upstream jobs finish.
- **Build periodically**: runs on a time schedule whether or not source changed.
- **Poll SCM**: checks SCM on a schedule and builds when Jenkins finds a change. Polling frequency adds load; a webhook is often more responsive and efficient.
- **Webhook trigger**: a Git hosting service notifies Jenkins about changes. This generally requires webhook configuration in both Jenkins (often through a plugin) and the Git provider.

Jenkins scheduling uses a cron-like format:

```text
MINUTE HOUR DAY-OF-MONTH MONTH DAY-OF-WEEK
```

Example Poll SCM schedule:

```text
H/5 * * * *
```

This asks Jenkins to poll about every five minutes, with `H` distributing the exact minute based on the job name. A periodic build schedule of `H 2 * * 1-5` runs once on a hashed minute during the 2 a.m. hour, Monday through Friday. Jenkins may display the next scheduled run to help validate a schedule.

### Build Environment

This section configures the environment used while a build runs. Available options depend on installed plugins. Examples include:

- Delete the workspace before a build (often provided by a workspace cleanup plugin).
- Add timestamps to console output (commonly provided by a timestamps plugin).
- Bind credentials to environment variables for a limited build scope (Credentials Binding plugin).
- Set environment variables or select a tool installation.

Do not print secrets with `echo`, enable shell tracing around secrets, or store secrets in repository files. Prefer Jenkins Credentials and the narrowest available binding. Environment variables are convenient configuration, not a safe place to permanently store sensitive values.

### Build Steps

Build steps run in order. A later step normally runs only if earlier steps succeed. Typical steps include:

- **Execute shell** on a Unix-like agent, including macOS and Linux.
- **Execute Windows batch command** on a Windows agent.
- Build-tool steps such as Maven or Gradle, where the appropriate plugin/tool is configured.

The command runs on the selected build node, not necessarily the computer hosting the browser UI. The selected agent's OS determines whether `sh`-style shell commands or Windows batch commands are valid. Do not mix the two in one step.

### Post-build Actions

Post-build actions run after the build steps, subject to the action's configuration and build result. Examples include:

- **Archive the artifacts**: retain files matched by a workspace-relative pattern.
- **Publish JUnit test result report**: read JUnit XML and display test trends and failures. Usually available through the JUnit plugin, which many installations include.
- Email or chat notifications: typically require additional plugins and credentials/configuration.
- Trigger another job or publish to a repository: usually requires a relevant plugin and credentials.

Post-build actions do not change what the build steps execute. For test publishing, generate valid JUnit XML first; a plain-text test log is not a JUnit report.

## 6. Run Commands on macOS/Linux and Windows

### macOS/Linux: Execute shell

Add an **Execute shell** build step and enter:

```sh
#!/bin/sh
set -eu

echo "Hello from Jenkins"
echo "Job: $JOB_NAME"
echo "Build number: $BUILD_NUMBER"
echo "Workspace: $WORKSPACE"
echo "Build started at: $(date)"

mkdir -p build-output
printf 'Job=%s\nBuild=%s\nDate=%s\n' "$JOB_NAME" "$BUILD_NUMBER" "$(date)" > build-output/build-info.txt
cat build-output/build-info.txt
```

Example output (the date and workspace will differ):

```text
Hello from Jenkins
Job: freestyle-training-demo
Build number: 1
Workspace: /var/jenkins_home/workspace/freestyle-training-demo
Build started at: Tue Oct 13 10:30:00 UTC 2026
Job=freestyle-training-demo
Build=1
Date=Tue Oct 13 10:30:00 UTC 2026
```

`set -eu` stops on many command errors and on use of an unset variable. Jenkins commonly runs shell steps using `/bin/sh`; avoid relying on Bash-only syntax unless you have explicitly configured Bash. `date` displays the current date and time. `echo` prints text. The exact date format and workspace path depend on the node.

Simple commands to try individually:

```sh
echo "Hello, class"
date
pwd
ls -la
```

### Windows: Execute Windows batch command

On a Windows agent, add an **Execute Windows batch command** build step:

```bat
@echo off
setlocal

echo Hello from Jenkins
echo Job: %JOB_NAME%
echo Build number: %BUILD_NUMBER%
echo Workspace: %WORKSPACE%
echo Build date:
date /t
echo Build time:
time /t

if not exist build-output mkdir build-output
(
  echo Job=%JOB_NAME%
  echo Build=%BUILD_NUMBER%
  echo Date=%DATE% %TIME%
) > build-output\build-info.txt

type build-output\build-info.txt
endlocal
```

Example output (format depends on Windows locale):

```text
Hello from Jenkins
Job: freestyle-training-demo
Build number: 1
Workspace: C:\Jenkins\workspace\freestyle-training-demo
Build date:
10/13/2026
Build time:
10:30 AM
Job=freestyle-training-demo
Build=1
Date=Tue 10/13/2026 10:30:00.00
```

Useful Windows equivalents:

| Purpose           | macOS/Linux                            | Windows batch   |
| ----------------- | -------------------------------------- | --------------- |
| Print a message   | `echo Hello`                           | `echo Hello`    |
| Current date      | `date`                                 | `date /t`       |
| Current time      | `date` (includes time on most systems) | `time /t`       |
| Current directory | `pwd`                                  | `cd`            |
| List files        | `ls -la`                               | `dir`           |
| Display a file    | `cat file.txt`                         | `type file.txt` |

`%DATE%` and `%TIME%` are locale-dependent text values. Use a script/runtime with an explicit date format if another system must parse the date reliably.

## 7. Execute a Build and Read Its Result

1. Open `freestyle-training-demo`.
2. Select **Build Now**. If parameters are enabled, Jenkins may instead show **Build with Parameters**; enter values and submit.
3. Watch the build appear in **Build History**. Select its build number.
4. Open **Console Output** and read from the beginning, especially checkout and command execution messages. Near the bottom, look for `Finished: SUCCESS`, `Finished: UNSTABLE`, or `Finished: FAILURE`.
5. Return to the job page to find artifacts or published test reports, if configured.

Common status meanings:

| Status                                           | Meaning                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| Success (blue or green icon, depending on theme) | Build completed successfully.                                      |
| Unstable (often yellow)                          | Build completed, but tests or a publisher marked results unstable. |
| Failed (often red)                               | A step failed or Jenkins could not complete the build.             |
| Aborted (often grey)                             | Build was stopped or cancelled.                                    |
| Queued                                           | Waiting for an available compatible executor.                      |

The console log is the primary starting point for diagnosis. A test report summarizes test results; an artifact is a downloadable file. The workspace is the working directory on the build node and may be cleaned or overwritten by later builds. It is not guaranteed long-term storage.

## 8. Parameters and Environment Variables

A parameter lets a person supply a value when starting a build. Parameters are also exposed to build steps as environment variables.

Example: configure a greeting parameter.

1. In the job configuration, select **This project is parameterized**.
2. Add a **String Parameter** named `GREETING`, default value `Hello`, description `Message to print`.
3. Add a build step.
4. On macOS/Linux, use:

```sh
set -eu
echo "$GREETING, Jenkins"
```

5. On Windows batch, use:

```bat
@echo off
echo %GREETING%, Jenkins
```

6. Save and select **Build with Parameters**. Enter `Good morning`, then inspect Console Output for:

```text
Good morning, Jenkins
```

Jenkins also supplies built-in variables. Common examples include `BUILD_NUMBER`, `BUILD_ID`, `JOB_NAME`, `WORKSPACE`, `BUILD_URL`, and `NODE_NAME`. Availability can vary by execution context and plugins. To inspect non-secret values on Unix-like systems, use `printenv` or print selected variables; on Windows use `set`. Avoid dumping the complete environment on a job that may receive credentials.

Parameter values are input, so quote them in shell scripts and validate them when used in commands or paths. Do not concatenate untrusted input into a shell command. Never pass passwords or tokens as ordinary string parameters; use Jenkins Credentials.

## 9. Archive Artifacts and Publish Test Results

### Archive an artifact

Add this build step to create `build-output/build-info.txt`, as shown in the examples above. Then:

1. Open **Post-build Actions** and select **Archive the artifacts**.
2. Enter this artifact pattern:

```text
build-output/**
```

3. Save and run the build.
4. Open the build page and select the archived file to download it.

Patterns are normally relative to the workspace and use Ant-style matching. `build-output/**` matches files under that folder. Archiving happens after the build steps, so the file must exist at that point. Jenkins warns or fails the action if nothing matches, depending on the configuration.

### Publish JUnit test results

If a test tool produces JUnit XML, add **Publish JUnit test result report** under Post-build Actions and enter a workspace-relative pattern such as:

```text
reports/junit-report/*.xml
```

The report appears on the build and job pages with test counts, failures, and trends. Match the actual location and file extension produced by your test command. Jenkins publishing a report does not itself run tests; the build step must run them first.

For this Playwright workspace, the current [playwright.config.js](playwright.config.js) configures JUnit output at `reports/junit-report/results.xml` and the existing [Jenkinsfile](Jenkinsfile) publishes that result. A Freestyle job that runs the same tests should use the configured output path, ensure the report directory exists, and archive the report directory if the team also wants the raw XML retained. Browser binaries and Node.js must be available on the agent, or installed by the build using an approved setup process.

## 10. Complete Practical Exercise

### Goal

Create a parameterized job that prints a greeting and build details, writes a small build-info file, and archives it.

### Configuration Checklist

1. Create a Freestyle Project named `freestyle-training-demo`.
2. In **General**, add a String Parameter named `GREETING`, default `Hello`.
3. In **Source Code Management**, select **None** for this first exercise.
4. Leave **Build Triggers** empty; start the job manually.
5. Add one platform-appropriate build step using the macOS/Linux or Windows example in Section 6. If adding the parameterized greeting to that example, print `$GREETING` in the Unix shell or `%GREETING%` in the batch command.
6. In **Post-build Actions**, archive `build-output/**`.
7. Save, select **Build with Parameters**, enter `Welcome`, and run the build.
8. Confirm the greeting and `Finished: SUCCESS` in Console Output.
9. Open the build page and download `build-info.txt`.
10. Run a second build with a different greeting. Compare build numbers and archived files.

Expected outcome: each build has its own build record and archived `build-info.txt`, while the workspace is a working directory that may be reused by subsequent builds.

### Optional SCM Extension

Extend the job to check out this or another public Git repository. Choose **Git**, enter the repository URL, select the correct branch, and add a build step appropriate to the project. For this Node.js/Playwright repository, the basic test flow requires a compatible Node.js installation and Playwright browser dependencies on the agent. A possible Unix build step after checkout is:

```sh
npm ci
npx playwright install --with-deps
npm test
```

Use an agent image and package installation policy approved by the Jenkins administrator. Installing operating-system dependencies may require administrative access and may not be suitable in every environment. Configure the JUnit post-build action for `reports/junit-report/results.xml` and archive useful reports and test outputs. Do not run this project-specific extension as if it were the small echo/date exercise.

## 11. Common Errors and Troubleshooting

| Symptom                                                 | Likely cause                                                                            | What to check                                                                                                                   |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Build stays in the queue                                | No idle executor or job label does not match an online agent                            | Check Build Queue, agent online status, executor count, and label restrictions.                                                 |
| `sh: ... not found` or `Execute shell` fails on Windows | Unix shell step ran on a Windows node, or required command is missing                   | Select an agent with the right OS/tools or use a Windows batch step.                                                            |
| `date` or another command is not recognized             | Wrong command for the OS or tool is not installed / not on `PATH`                       | Check the agent OS and run a simple diagnostic command in the same step.                                                        |
| Permission denied                                       | File is not executable, workspace permissions are wrong, or agent user lacks access     | Check checkout/workspace ownership and permissions; avoid broad permission changes.                                             |
| Git checkout authentication failed                      | Wrong/missing credential, wrong credential type, or insufficient repository access      | Verify repository URL, credential selection, token/key permissions, and access from the agent. Never put the secret in the URL. |
| Branch not found                                        | Branch specifier does not match the remote branch                                       | Confirm whether the remote branch is `main`, `master`, or another name; use the matching branch specifier.                      |
| Build succeeds but no artifact appears                  | Pattern does not match, file was written elsewhere, or archive action is missing        | Check `pwd`/`cd`, workspace-relative paths, file creation output, and archive pattern.                                          |
| “No test report files were found”                       | Tests did not generate JUnit XML or the pattern is wrong                                | Inspect test output and the actual XML path; use a path relative to the workspace.                                              |
| Build is unstable after tests                           | Test failures or publisher configuration marked the build unstable                      | Open the test report and console log; determine whether the product, test, or configuration failed.                             |
| Environment variable is empty                           | Parameter is disabled/misspelled, variable name case differs, or step uses wrong syntax | Confirm parameter name and use `$NAME` in Unix shell or `%NAME%` in batch.                                                      |
| Schedule does not run at an expected exact minute       | `H` intentionally hashes the schedule; Jenkins also needs to be running                 | Check the configured schedule and next build time. Do not assume `H` means midnight or minute zero.                             |
| Build works locally but not on Jenkins                  | Agent OS, tool versions, permissions, network, or environment differ                    | Reproduce on the same OS/tool versions and inspect the complete console output.                                                 |

A reliable troubleshooting sequence is: identify the build number, open Console Output, find the first meaningful error (not only the final failure summary), verify the node and workspace, then check one relevant configuration section at a time.

## 12. Practical Review Questions

1. What is Jenkins, and what kinds of tasks can it automate?
2. What is the difference between a Jenkins job and a build?
3. What is a Freestyle Project, and when might a Pipeline be a better fit?
4. What is the role of the controller, agent, and executor?
5. Which machine runs an Execute shell command?
6. How is Poll SCM different from Build periodically?
7. What does the `H` in a Jenkins schedule do?
8. Where do you look first when a build fails?
9. What is the difference between a workspace and an archived artifact?
10. How do you make a build ask for a value before it starts?
11. Why should a password not be stored in a string parameter or printed in Console Output?
12. What file does the JUnit publisher need, and who creates it?
13. What does an Unstable result usually indicate?
14. Why can a job be saved successfully but remain queued?

### Suggested Answers

1. Jenkins is an automation server for repeatable build, test, and delivery tasks.
2. A job is the configuration; a build is one execution of it.
3. Freestyle is configured mainly in the UI. Pipeline code in a `Jenkinsfile` is easier to version and review for complex workflows.
4. The controller schedules and coordinates; an agent runs work; an executor is a concurrent-work slot on a node.
5. On the node assigned to the build, which may be an agent rather than the controller.
6. Poll SCM checks for source changes; Build periodically runs on a schedule regardless of changes.
7. It hashes schedule timing across jobs to spread load while preserving the requested cadence.
8. The first relevant error in that build's Console Output.
9. The workspace is the working directory and may be reused or cleaned; an archived artifact is retained with a build according to Jenkins retention settings.
10. Enable **This project is parameterized**, define a parameter, and start with **Build with Parameters**.
11. Parameters and logs can be exposed to users or retained. Use scoped Jenkins Credentials bindings and avoid printing secret values.
12. Valid JUnit XML generated by the test runner/build step; the publisher reads and displays it.
13. A completed build with reported test failures or another condition that marks the result less than fully successful.
14. There may be no available compatible executor, or the job may be restricted to an unavailable agent label.

## 13. Trainer Notes

- Demonstrate the dashboard, then create the job live and let students predict the output before selecting **Build Now**.
- Intentionally change the archive pattern to a non-matching path, run once, and have students use Console Output to diagnose the missing artifact. Restore the correct pattern afterward.
- Show that the same command text is not portable between Unix shell and Windows batch even when commands like `echo` look similar.
- Explain plugin-dependent fields as optional capabilities, not guaranteed controls in every Jenkins installation.
- Use a disposable training job and non-sensitive repository. Never ask students to paste personal access tokens into job configuration or console commands.
- For production delivery, teach Pipeline-as-code, credential scoping, agent isolation, build retention, and reviewed changes alongside Freestyle fundamentals.

## 14. Integrating a GitHub Repository with Jenkins

This section connects source code in GitHub to a Jenkins job. We use a small sample repository named `jenkins-github-training` and configure both a Freestyle job and a Pipeline job to check it out.

### 14.1 Prerequisites

- A running Jenkins controller and permission to create jobs and credentials.
- An online Jenkins agent with an executor and network access to GitHub.
- Git installed on every node that may perform checkout. Verify with `git --version`; configuring a Git tool in Jenkins does not necessarily install Git on agents.
- A GitHub account and sample repository. Start with a public repository, then repeat with a private one to practice credentials.
- For webhooks, a stable Jenkins URL reachable by GitHub over HTTPS. `localhost` or an instance available only on a private network cannot receive GitHub webhooks directly; use polling or an approved secure network route.

Jenkins checks out code on the node assigned to the job. That node needs Git and network access; do not assume commands run on the controller just because the UI is hosted there.

### 14.2 Create a GitHub Repository

1. Sign in to GitHub and select **New repository**.
2. Name it `jenkins-github-training`.
3. Choose **Public** for the first exercise or **Private** to practice credentials.
4. Leave it empty for the push exercise below, then select **Create repository**.
5. Copy its clone URL. Examples:

```text
HTTPS: https://github.com/YOUR-USERNAME/jenkins-github-training.git
SSH:   git@github.com:YOUR-USERNAME/jenkins-github-training.git
```

Replace `YOUR-USERNAME` with the account or organization that owns the repository.

### 14.3 Create a Sample Project and Push It

These commands assume the GitHub repository is empty.

#### macOS/Linux or Git Bash

```sh
mkdir jenkins-github-training
cd jenkins-github-training
git init
git branch -M main
printf '# Jenkins GitHub Training\n\nA sample repository for Jenkins checkout practice.\n' > README.md
git add README.md
git commit -m "Add training README"
git remote add origin https://github.com/YOUR-USERNAME/jenkins-github-training.git
git push -u origin main
```

If the default branch is not `main`, use its actual name consistently. For HTTPS, authenticate using Git Credential Manager or another approved credential helper. GitHub account passwords are not accepted for Git HTTPS operations. Never place a token in the remote URL or a command that may remain in shell history.

#### Windows PowerShell

```powershell
New-Item -ItemType Directory jenkins-github-training
Set-Location jenkins-github-training
git init
git branch -M main
Set-Content -Path README.md -Value "# Jenkins GitHub Training`n`nA sample repository for Jenkins checkout practice."
git add README.md
git commit -m "Add training README"
git remote add origin https://github.com/YOUR-USERNAME/jenkins-github-training.git
git push -u origin main
```

Confirm the README appears on GitHub before continuing.

### 14.4 Install and Configure Git on Jenkins Nodes

Install Git using the organization's approved agent image or package manager. Examples include `brew install git` on macOS, `sudo apt install git` on Debian/Ubuntu, and Git for Windows with `git.exe` on `PATH`. Follow local administrator policy; do not install software on a production agent without authorization.

On each eligible node, verify `git --version`. A global Git user name is not normally required for clone/fetch, and personal credentials should not be configured globally on shared agents.

In Jenkins, open **Manage Jenkins > Tools** (sometimes labeled **Global Tool Configuration**). Under **Git installations**, add/select an installation such as `DefaultGit`. If Jenkins cannot find Git automatically, set the executable path, such as `/usr/bin/git` on many Linux systems or the installed `git.exe` path on Windows. Save the configuration. This selects/configures an executable; it does not guarantee Git has been installed on all agents. If the section is missing, check that Jenkins Git-related plugins are installed.

### 14.5 Repository, SCM, Jenkinsfile, and Pipeline Job

| Item                  | What it is                                                                                                               | Example                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| GitHub repository     | Remote storage for commits, branches, and project files. Git is the version-control system; GitHub hosts the repository. | `YOUR-USERNAME/jenkins-github-training`            |
| Git SCM configuration | Jenkins checkout instructions: repository URL, branch/ref, and credentials. SCM means Source Code Management.            | Git URL, `*/main`, and a credential ID if private. |
| `Jenkinsfile`         | A repository file that defines a Jenkins Pipeline in Pipeline syntax.                                                    | `Jenkinsfile` at the repository root.              |
| Pipeline job          | Jenkins job type that runs Pipeline steps, inline or loaded from SCM.                                                    | A job configured as **Pipeline script from SCM**.  |

The repository stores source and may store the `Jenkinsfile`; SCM settings tell Jenkins how to reach and check out that repository; the Pipeline job executes the pipeline definition. A GitHub repository alone is not a Jenkins job, and adding Git SCM to a Freestyle job does not turn it into a Pipeline.

### 14.6 HTTPS and SSH Authentication

| Method | Authentication                                                                                                     | Jenkins configuration                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTTPS  | Uses an `https://github.com/...` URL and a token or other supported credential for private Git operations.         | Store a username/token pair as Jenkins **Username with password** credentials and select it in SCM. The token goes in the password field.             |
| SSH    | Uses a `git@github.com:...` URL and proves identity with a private key whose public key is registered with GitHub. | Store the private key as **SSH Username with private key** credentials. Register the public key as an appropriately scoped deploy key or account key. |

Public repositories may allow checkout without credentials. For private repositories, never disable SSH host verification for convenience, commit a private key, paste a token into a Jenkinsfile, or embed it in the repository URL.

#### Create and Store a Token When HTTPS Access Is Needed

Create a token in GitHub **Settings > Developer settings > Personal access tokens**. Prefer a fine-grained token limited to the one repository and the minimum permission needed. Read-only checkout generally needs repository contents read access, subject to current GitHub and organization policies; SSO or organization approval may also be required.

In Jenkins, open **Manage Jenkins > Credentials** or the narrowest appropriate folder credential store, choose **Add Credentials**, and select **Username with password**. Enter the GitHub username and token, assign a recognizable ID such as `github-training-read`, then save. Select that ID from SCM configuration. For SSH, store the private key in Jenkins and register its matching public key with GitHub. Rotate/revoke credentials according to policy, and never expose them in build logs.

### 14.7 Configure Git SCM in a Freestyle Project

1. Create or open a Freestyle Project and select **Configure**.
2. In **Source Code Management**, select **Git**.
3. Enter the repository URL, for example:

```text
https://github.com/YOUR-USERNAME/jenkins-github-training.git
```

4. For a private repository, select the Jenkins credential. For a public repository, credentials may be left empty.
5. In **Branches to build**, enter `*/main` for a remote branch named `main`. Use `*/master` or the actual branch name if different. This is a branch pattern, not a local path.
6. Save and build. Git checkout occurs in the job workspace before the configured build steps.

If the Git SCM choice is missing, check the Jenkins Git-related plugins. Options such as submodules, shallow clone, refspecs, and multiple remotes are plugin-specific and only needed for particular repositories.

### 14.8 How Jenkins Checks Out Source Code

For a Git-configured Freestyle job, Jenkins generally checks out the configured revision before build steps run. The Git plugin fetches remote references, resolves the branch/ref, checks out a commit, and writes files to that job's workspace. Console Output records repository access and the checked-out revision; exact command details depend on plugin configuration.

For **Pipeline script from SCM**, Jenkins first retrieves the Pipeline definition from the configured repository/ref. A Declarative Pipeline normally performs an automatic checkout in its workspace unless checkout is skipped or customized. The sample below disables automatic checkout and calls `checkout scm` exactly once.

The workspace belongs to the assigned node. Workspace browsing may require a plugin and appropriate permission; it is not available in every installation. Verify from a build step with `pwd`/`ls` on Unix-like nodes or `cd`/`dir` on Windows.

### 14.9 Trigger the Build

#### Manual build

Open the job and select **Build Now** (or **Build with Parameters**). Start manually so checkout/authentication can be verified separately from trigger setup.

#### Periodic build or SCM polling

In **Build Triggers**, **Build periodically** runs on a schedule whether or not source changes. **Poll SCM** checks for changes and builds when Jenkins finds a new revision. For example, `H/5 * * * *` polls approximately every five minutes. Polling requires Jenkins to reach GitHub but does not require GitHub to reach Jenkins.

#### GitHub webhook

Webhooks are usually more responsive than frequent polling when GitHub can securely reach Jenkins.

1. Ensure Jenkins has a stable HTTPS URL reachable by GitHub and protected according to organizational network/security policy.
2. Install/configure the appropriate Jenkins GitHub integration plugin if required.
3. In the job's **Build Triggers**, select the GitHub webhook option, commonly **GitHub hook trigger for GITScm polling** for Git SCM jobs.
4. In GitHub, open repository **Settings > Webhooks > Add webhook**.
5. Use the Jenkins endpoint, commonly `https://JENKINS-URL/github-webhook/` with the trailing slash. Confirm the correct endpoint for the installed plugin/version.
6. Select `application/json`, choose the **push** event for this exercise, and save.
7. Push a commit, then inspect GitHub's webhook delivery status and Jenkins build history.

Do not expose an unauthenticated administrative endpoint or use a broad firewall rule to make a webhook work. If Jenkins is private, use Poll SCM or an approved secure relay/tunnel. A webhook notifies Jenkins; Git credentials still authorize checkout of a private repository.

### 14.10 Configure Pipeline Script from SCM

Add a `Jenkinsfile` to the sample repository. This Declarative Pipeline explicitly checks out the configured SCM, prints the commit, and works on Unix-like or Windows agents:

```groovy
pipeline {
        agent any

        options {
                skipDefaultCheckout(true)
        }

        stages {
                stage('Checkout') {
                        steps {
                                checkout scm
                                script {
                                        if (isUnix()) {
                                                sh 'git rev-parse --short HEAD'
                                        } else {
                                                bat 'git rev-parse --short HEAD'
                                        }
                                }
                        }
                }

                stage('Build') {
                        steps {
                                script {
                                        if (isUnix()) {
                                                sh 'echo "Hello from a Jenkins Pipeline"'
                                        } else {
                                                bat 'echo Hello from a Jenkins Pipeline'
                                        }
                                }
                        }
                }
        }
}
```

Commit and push it:

```sh
git add Jenkinsfile
git commit -m "Add Jenkins Pipeline"
git push
```

Create the Jenkins job:

1. Select **New Item**, enter `github-pipeline-training`, choose **Pipeline**, then select **OK**.
2. In the **Pipeline** section, set **Definition** to **Pipeline script from SCM**.
3. Set **SCM** to **Git** and enter the repository URL.
4. Select the Jenkins credential for a private repository, or leave it empty for a public repository.
5. Set **Branches to build** to `*/main` (or the actual branch).
6. Set **Script Path** to `Jenkinsfile` if it is at the repository root. For a nested file use a repository-relative path, such as `ci/Jenkinsfile`.
7. Leave triggers empty for the first run, save, and select **Build Now**.

The Pipeline and Git integration plugins must be installed. **Pipeline script from SCM** tells Jenkins where to load the script; the `Jenkinsfile` defines stages and steps. If **Lightweight checkout** is enabled, Jenkins may retrieve the script without a full initial checkout, but the Pipeline still needs a checkout for project files. Here, `skipDefaultCheckout(true)` plus `checkout scm` ensures the explicit stage checks out once.

### 14.11 Verify Checkout

Open the build's **Console Output**. Look for Git fetch/checkout messages, the selected branch/revision, and a successful finish. The Pipeline example prints the abbreviated commit ID and should then include:

```text
Hello from a Jenkins Pipeline
Finished: SUCCESS
```

Inspect the workspace from a Freestyle build step with:

```sh
pwd
git status --short --branch
git log -1 --oneline
ls -la
```

On Windows batch, use:

```bat
cd
git status --short --branch
git log -1 --oneline
dir
```

Confirm `README.md` and `Jenkinsfile` exist, the intended branch/commit is checked out, and the build finishes successfully. Workspace content can be cleaned or overwritten and may be on another node, so also verify the assigned node and workspace path in the build log.

### 14.12 Common GitHub Integration Errors

| Symptom                                              | Likely cause                                                                                    | Troubleshooting                                                                                                                     |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `git: command not found` or Git executable not found | Git missing on the build node or not on `PATH`; incorrect Jenkins tool path                     | Run `git --version` on the assigned agent and correct the agent image, PATH, or Jenkins Git path.                                   |
| Authentication failed / HTTP 401 or 403              | Wrong/expired token, incorrect credential type, insufficient permission, or organization policy | Confirm the selected credential, token validity and scope, repository access, and SSO/organization approval. Revoke exposed tokens. |
| `Permission denied (publickey)`                      | SSH key missing/wrong, key not registered, wrong credential, or host-key verification failure   | Confirm SSH URL, credential ID/key, GitHub public key, and host-key verification. Do not bypass host verification blindly.          |
| Repository not found                                 | URL typo, repository renamed, or selected identity cannot access private repository             | Copy the clone URL from GitHub and verify credential access. An inaccessible private repository may appear not found.               |
| `Couldn't find any revision to build`                | Branch pattern does not match a remote branch, or fetch/refspec excludes it                     | Confirm the branch exists and use `*/main`, `*/master`, or the correct branch pattern.                                              |
| Wrong branch checked out                             | Branch pattern is too broad, incorrect, or differs from the default branch                      | Set an explicit pattern and inspect the commit/branch in Console Output.                                                            |
| `Jenkinsfile` not found                              | Wrong Script Path, wrong branch, or file was not committed/pushed                               | Check capitalization and repository-relative path, then confirm the file exists on the configured branch.                           |
| Pipeline syntax or step error                        | Missing plugin/step, invalid syntax, or wrong job definition                                    | Read the first Pipeline error; check plugin availability and that Definition is **Pipeline script from SCM**.                       |
| Webhook delivery cannot connect                      | Jenkins is not reachable, or DNS/TLS/proxy/firewall/endpoint is wrong                           | Inspect GitHub's delivery response and verify public HTTPS reachability and the configured plugin endpoint.                         |
| Webhook succeeds but no build starts                 | Job trigger disabled, wrong event/repository association, or plugin mismatch                    | Confirm push event delivery, job trigger, repository URL, and plugin configuration. Compare with manual build or SCM polling.       |
| Poll SCM does not detect changes                     | Trigger/schedule disabled, wrong branch, or Jenkins cannot reach GitHub                         | Check trigger configuration and next poll, Console Output, branch selection, and outbound connectivity.                             |
| Checkout succeeds but workspace looks empty later    | Looking at another node/workspace, cleanup ran, or custom workspace is configured               | Check assigned node, workspace path, cleanup steps, and custom workspace configuration.                                             |

Troubleshoot in this order: run manually; verify repository URL, credential, branch, Git installation, and checked-out commit; then configure polling or a webhook. This isolates source-access problems from trigger/network problems.

### 14.13 End-to-End Practical Exercise

**Goal:** push a sample project and `Jenkinsfile` to GitHub, configure Jenkins checkout, and verify the build.

1. Create an empty GitHub repository named `jenkins-github-training`.
2. Use Section 14.3 to create and push `README.md` on branch `main`.
3. Add the cross-platform `Jenkinsfile` from Section 14.10, then commit and push it.
4. Confirm both files are visible on GitHub.
5. On a Jenkins agent, run `git --version`; configure **Manage Jenkins > Tools** if Jenkins needs an explicit executable path.
6. For a private repository, create a least-privilege token or SSH key and store it in Jenkins Credentials. Do not commit or print the secret.
7. Create a Freestyle job with Git SCM set to the repository URL, selected credential if private, and branch `*/main`. Run **Build Now** and verify checkout in Console Output and the workspace.
8. Create a separate Pipeline job with **Pipeline script from SCM**, SCM **Git**, the same repository URL/branch/credential, and Script Path `Jenkinsfile`. Run **Build Now**.
9. Confirm Checkout and Build stages succeed and the abbreviated commit and greeting are printed.
10. Only after manual builds work, configure Poll SCM or a GitHub push webhook. Push a README edit and confirm a new build starts.
11. Compare the jobs: Freestyle build steps are configured in Jenkins UI; the Pipeline job loads stages from the repository's `Jenkinsfile`.

**Completion criteria:** both jobs check out the intended branch; any private-repository credential is selected from Jenkins rather than embedded in code; console output identifies the commit; and the selected trigger starts the expected build.

### 14.14 Interview Questions

1. What is the difference between a GitHub repository and Git SCM configuration in Jenkins?
2. What is a `Jenkinsfile`, and where should it usually be stored?
3. How is a Pipeline job different from a Freestyle Project?
4. Does configuring a Jenkins Git tool install Git on every agent?
5. Why might a public repository need no credential while a private repository does?
6. What is the difference between HTTPS and SSH Git authentication?
7. Where should a GitHub token or SSH private key be stored for Jenkins use?
8. What does a branch specifier such as `*/main` select?
9. What is the difference between Poll SCM and a GitHub webhook?
10. Why can a webhook fail when manual checkout succeeds?
11. How do you confirm which commit Jenkins checked out?
12. What do **Pipeline script from SCM** and **Script Path** configure?
13. Why configure a webhook only after manual checkout succeeds?
14. What should you inspect first when Jenkins reports “Couldn't find any revision to build”?

### Suggested Answers

1. The GitHub repository stores remote history/files; Git SCM tells Jenkins which remote/ref to fetch and which credential to use.
2. It is the Pipeline definition as code, usually committed at the repository root as `Jenkinsfile`.
3. Freestyle configuration is primarily entered in UI sections; a Pipeline job executes Pipeline code that can be stored and reviewed in source control.
4. No. Git must be available on each node performing checkout; a Jenkins tool entry selects/configures the executable but does not guarantee agent installation.
5. Public repositories allow anonymous reads; private repositories require an authorized identity.
6. HTTPS uses a token or supported credential over HTTPS; SSH uses a private key whose public key is registered with GitHub.
7. In Jenkins Credentials with appropriate scope/access controls, selected by credential ID in job configuration.
8. A remote branch named `main`; `*` matches the remote prefix used by the Git plugin.
9. Poll SCM has Jenkins check periodically; a webhook has GitHub notify a reachable Jenkins endpoint when an event occurs.
10. GitHub may not be able to reach Jenkins, or webhook/plugin/event configuration may be wrong even though Jenkins can connect outbound to GitHub.
11. Read checkout messages or run `git rev-parse --short HEAD` / `git log -1 --oneline` in the workspace.
12. They tell Jenkins where to retrieve the Pipeline script and its repository-relative path.
13. Manual checkout isolates URL, branch, credential, and Git installation issues from trigger/network issues.
14. Verify that the remote branch exists, the branch pattern matches, and the fetch/refspec includes it.

## 15. Topic 9: Email Notifications and Google App Password Configuration

This lesson configures Jenkins to send useful build notifications. SMTP settings are configured in Jenkins, while jobs specify recipients, notification conditions, and message content. Do not put an SMTP password, Google App Password, token, or other secret in a `Jenkinsfile`.

### 15.1 Why Send Jenkins Email?

Email notifications let a team know when a build succeeds, fails, or becomes unstable without watching Jenkins continuously. A useful message identifies the job, build number, result, build URL, and relevant test/report information. Notifications should be concise and sent to an appropriate team or role address to avoid alert fatigue.

### 15.2 Mailer and Email Extension

| Plugin                        | Typical use                        | Capabilities                                                                                                                                |
| ----------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Mailer                        | Basic job email notification       | Simple recipient list and build-result notifications; configuration and options are limited.                                                |
| Email Extension (`email-ext`) | Richer, configurable notifications | `emailext` Pipeline step, Freestyle triggers, editable content, token macros, recipient providers, HTML messages, and optional attachments. |

The plugins may have separate sections in **Manage Jenkins > System**. If both are installed, configure each SMTP section you plan to use. For the examples in this lesson, install and configure Email Extension. Do not assume configuring Mailer automatically configures Email Extension.

### 15.3 Install the Plugins

1. Open **Manage Jenkins > Plugins** (called **Manage Plugins** in some versions).
2. Open **Available plugins** and search for **Mailer** and **Email Extension**.
3. Select the needed plugins and choose **Install**. Follow the instance's plugin approval and restart process.
4. Confirm the email-related sections appear under **Manage Jenkins > System**, and that **Editable Email Notification** is available as a Freestyle post-build action or `emailext` is recognized in Pipeline Snippet Generator.

Plugin names and menus vary slightly with Jenkins version. Keep Jenkins and plugins updated under the normal change process.

### 15.4 Configure SMTP in Jenkins

SMTP is the protocol Jenkins uses to submit outgoing email. Configure it globally under **Manage Jenkins > System**. The Jenkins controller needs outbound network access to the SMTP server; builds do not normally send mail from their agent.

For Email Extension, locate **Extended E-mail Notification** and configure:

- **SMTP server**: the mail provider's SMTP host.
- **SMTP port**: the port matching the selected encryption mode.
- **Credentials / SMTP authentication**: the provider username and a supported credential or secret value.
- **Use SSL**: enable for implicit TLS, commonly port 465.
- **Use TLS**: enable STARTTLS, commonly port 587. Do not select SSL and STARTTLS as though they were the same setting.
- **Default Content Type**: use `text/plain` for a simple message or `text/html` when intentionally sending HTML.
- **Default Recipients** and **Default Reply-To**: optional team defaults, depending on the plugin version.

Mailer may expose a separate **E-mail Notification** section with its own SMTP server, authentication, SSL/TLS, and test settings. Configure it only if a job uses Mailer. Click **Save** or **Apply** after the settings are complete.

The exact fields and credential selectors depend on plugin versions. Prefer a Jenkins Credentials selector when the SMTP configuration offers one. If the plugin requires a username/password field, enter the secret only in the protected Jenkins global configuration UI, restrict Configure/Admin permissions, and do not copy it into source code, build parameters, or console commands. Jenkins stores protected configuration secrets encrypted at rest, but administrators and the controller remain trusted security boundaries.

### 15.5 Configure Gmail SMTP

For a Gmail account, use:

| Setting                         | Value                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ |
| SMTP server                     | `smtp.gmail.com`                                                               |
| SMTP port with implicit SSL/TLS | `465`                                                                          |
| SMTP port with STARTTLS         | `587`                                                                          |
| SMTP username                   | Full Gmail address, such as `jenkins.sender@gmail.com`                         |
| SMTP password                   | Google App Password, entered in Jenkins' protected SMTP credential field/store |

Choose one supported encryption mode: port 465 with SSL enabled, or port 587 with STARTTLS/TLS enabled. A common failure is selecting port 465 while enabling only STARTTLS, or using port 587 without STARTTLS. Use the exact Gmail account that created the App Password. The sender/from address should normally match that account or an allowed sender/alias.

### 15.6 Enable 2-Step Verification and Create an App Password

Google App Passwords require 2-Step Verification (2SV) on the Google account, and Google may limit their availability by account type or policy.

1. Sign in to the Gmail/Google account intended to send Jenkins mail.
2. Open **Google Account > Security**.
3. Under **How you sign in to Google**, configure and complete **2-Step Verification** using the organization's approved second factor.
4. Return to **Security** and open **App passwords**. Google may require signing in again.
5. Enter a label such as `Jenkins SMTP`, then generate the App Password.
6. Copy the generated value once and store it directly in Jenkins' protected SMTP credential configuration. If Google displays it grouped with spaces, follow Google's displayed guidance; SMTP password entry is commonly provided without the visual grouping spaces.
7. Do not save it in the repository, `Jenkinsfile`, shell history, a ticket, or a shared chat. If exposed, revoke it in the Google Account and create a replacement.

An App Password is a separate, revocable credential for an application/device. It is not the user's normal Google password and should not be replaced with the normal password in Jenkins. It lets a legacy SMTP client authenticate without storing the primary account password. It does not grant GitHub access and is unrelated to a GitHub Personal Access Token or SSH key.

### 15.7 If App Passwords Are Unavailable

The App Password option may be unavailable when the account is managed by a work/school administrator, 2SV is enforced in a mode that does not allow App Passwords, Advanced Protection is enabled, or organizational security policy blocks them. Do not weaken account protections or try to bypass the administrator's policy.

Ask the Google Workspace administrator about an approved SMTP relay or service account/relay configuration. Other options include an email provider with a supported SMTP credential, a transactional email service, or an OAuth2-capable Jenkins integration that is approved and maintained by the organization. Use the provider's current setup instructions and least privilege; a normal Google password is not a fallback.

### 15.8 Configure Sender, Recipients, and Test Delivery

1. In **Manage Jenkins > System > Jenkins Location**, set **System Admin e-mail address** to a monitored Jenkins/CI address. This is Jenkins' administrative sender/contact identity and is distinct from SMTP authentication.
2. In **Extended E-mail Notification**, set a reasonable default sender/recipient/content type if those fields are available. Configure a valid **Reply-To** if teams need replies routed somewhere other than the sender.
3. In the SMTP section's test area, enter a recipient mailbox you can access and select **Test configuration by sending test e-mail** (label may vary).
4. Check the recipient inbox and spam/quarantine folder. Read the Jenkins system log or test result for SMTP errors.
5. Also test through a disposable job. A successful SMTP connectivity test does not prove that each job's recipient rules or build triggers are correct.

Use explicit recipient addresses or approved role/team lists. In job configuration, Email Extension's default recipients can provide a baseline; Freestyle and Pipeline jobs may add or override recipients. Do not send every build to a large mailing list unless that is the intended policy.

### 15.9 Add Email Notifications to a Freestyle Project

1. Open the Freestyle job and select **Configure**.
2. Add any build steps and test publishers first, so email can include the final result.
3. Under **Post-build Actions**, select **Editable Email Notification** (Email Extension).
4. Set **Project Recipient List**, for example `qa-team@example.com`, using a real team alias approved for your environment. Separate multiple addresses with commas or whitespace as accepted by the plugin UI.
5. Set **Default Subject** and **Default Content**. Email Extension supports tokens such as `${PROJECT_NAME}`, `${BUILD_NUMBER}`, `${BUILD_STATUS}`, and `${BUILD_URL}`. Use the plugin's token help for available values.
6. Select **Advanced Settings** or **Triggers > Add Trigger** and add the desired events. Common choices are:
   - **Failure - Any**: notify when a build fails.
   - **Success**: notify when a build succeeds.
   - **Unstable**: notify when tests or a publisher mark the build unstable.
   - **Always**: notify for every completed build; use carefully to avoid excessive email.
   - **Fixed**: notify when a previously failing/unstable job returns to success.
7. For each trigger, configure recipients and optional subject/body overrides if needed. Save and run test builds representing the configured results.

The simpler Mailer **E-mail Notification** post-build action usually sends to its configured recipients when a build fails; available unstable/culprit options vary. Use Email Extension when distinct success/failure/unstable triggers or custom summaries are required. Keep one clear notification path to avoid duplicate messages if both plugins are configured on the same job.

### 15.10 Declarative Pipeline `emailext`

The Email Extension plugin provides the `emailext` Pipeline step. SMTP authentication is read from the Jenkins global Email Extension configuration; the Pipeline supplies message details and recipients, not the SMTP password.

This pattern sends different notifications for successful, unstable, and failed results:

```groovy
post {
        success {
                emailext(
                        to: 'qa-team@example.com',
                        subject: "SUCCESS: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                        body: "Build succeeded. Details: ${env.BUILD_URL}"
                )
        }
        unstable {
                emailext(
                        to: 'qa-team@example.com',
                        subject: "UNSTABLE: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                        body: "Build is unstable. Details: ${env.BUILD_URL}"
                )
        }
        failure {
                emailext(
                        to: 'qa-team@example.com',
                        subject: "FAILURE: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                        body: "Build failed. Details: ${env.BUILD_URL}"
                )
        }
}
```

`qa-team@example.com` is a placeholder recipient, not a credential. Change it to an approved team address or a non-secret job configuration value. `env.JOB_NAME`, `env.BUILD_NUMBER`, and `env.BUILD_URL` are Jenkins-provided environment values; `currentBuild.currentResult` gives the Pipeline's current result.

#### Complete Declarative Pipeline Example with Test Summary

This example is for a Unix-like Jenkins agent running the Playwright project in this workspace. It assumes Node.js, npm, and Playwright browser dependencies are already available. It publishes JUnit results and sends one email after the build, including status and a test summary when the XML exists.

```groovy
pipeline {
        agent any

        environment {
                NOTIFY_TO = 'qa-team@example.com'
        }

        stages {
                stage('Install') {
                        steps {
                                sh 'npm ci'
                        }
                }

                stage('Test') {
                        steps {
                                sh 'npx playwright install --with-deps'
                                sh 'npm test'
                        }
                }
        }

        post {
                always {
                        script {
                                def summary = junit(
                                        testResults: 'reports/junit-report/results.xml',
                                        allowEmptyResults: true
                                )
                                def testSummary = summary == null
                                        ? 'No JUnit XML results were available.'
                                        : "Passed: ${summary.passCount}, Failed: ${summary.failCount}, Skipped: ${summary.skipCount}"

                                emailext(
                                        to: env.NOTIFY_TO,
                                        mimeType: 'text/plain',
                                        subject: "${currentBuild.currentResult}: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                                        body: """Job: ${env.JOB_NAME}
Build: #${env.BUILD_NUMBER}
Status: ${currentBuild.currentResult}
Tests: ${testSummary}
Build and published reports: ${env.BUILD_URL}

Open the build page for available JUnit, HTML, or Allure report actions."""
                                )
                        }
                }
        }
}
```

`junit` reads the XML produced by the test runner and returns counts when results are available. A missing report is reported as unavailable rather than making the email body access a null summary. If `npm test` fails, Declarative `post { always { ... } }` still runs; the final status in the email reflects the build result after test publishing. The example's `--with-deps` may require package-install permissions on Linux; production agents should normally provide dependencies in their managed image.

For reports, `${env.BUILD_URL}` is a stable link to the build page. The JUnit plugin usually adds a test report action, while Allure and HTML Publisher expose report actions when their publishing steps succeed. Exact direct report URLs depend on installed plugin versions and job configuration, so link to the build page unless your Jenkins environment has a verified report URL. The current project Jenkinsfile publishes JUnit, Allure, and a Playwright HTML report; this example illustrates how to mention those reports without guessing an Allure URL.

### 15.11 Troubleshoot Email Delivery

| Symptom                                                | Likely cause                                                                                         | What to check                                                                                                                                                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SMTP authentication failed, `535` or `534`             | Normal Gmail password used, App Password typo/revocation, wrong account, or account policy           | Confirm username is the full Gmail address, 2-Step Verification and App Password eligibility, and that the current App Password is stored in the right SMTP section. Revoke/replace exposed credentials. |
| App Password option is missing                         | Managed account policy, unsupported 2SV configuration, or Advanced Protection                        | Ask the Workspace administrator for an approved relay/OAuth solution; do not weaken security policy.                                                                                                     |
| Connection timed out / refused                         | Outbound SMTP blocked, wrong host/port, firewall, proxy, or DNS issue                                | Check that the Jenkins controller can resolve/reach `smtp.gmail.com` on the selected port and that outbound policy permits it.                                                                           |
| TLS handshake or certificate error                     | SSL/STARTTLS mismatch, outdated Java trust store, TLS interception, or unsupported TLS configuration | Match port 465 with SSL or 587 with STARTTLS; inspect Jenkins system logs and the controller's trusted certificates. Do not disable certificate verification.                                            |
| Test email succeeds, job sends nothing                 | No recipient, wrong post-build action, trigger condition not met, or step skipped                    | Confirm the job's recipient list, notification trigger, build result, and whether `emailext` ran in Console Output.                                                                                      |
| Success email sends but failure email does not         | Failure trigger/action not configured, or another step changes/skips the result                      | Check Freestyle Email Extension triggers or Pipeline `post { failure { ... } }`; inspect final build result and log.                                                                                     |
| Recipient rejected or message bounced                  | Typo, invalid address, relay restriction, or sender not permitted                                    | Verify recipient and sender policy; check the SMTP server response and recipient quarantine.                                                                                                             |
| Message reaches spam/quarantine                        | Sender/domain reputation, SPF/DKIM/DMARC alignment, or untrusted sender                              | Ask mail administrators to review authentication and delivery policy; use an approved organizational relay.                                                                                              |
| Email lacks test counts                                | JUnit XML absent, invalid, or pattern points to the wrong workspace path                             | Check test output and `junit` path, then inspect the published test report. Do not infer test counts from plain console text.                                                                            |
| Report link opens Jenkins but no report action appears | Publisher did not run, report generation failed, or plugin/action is unavailable                     | Inspect the build's publishing logs and confirm the relevant JUnit, Allure, or HTML Publisher plugin and output directory.                                                                               |

Use Jenkins **Manage Jenkins > System Log** and the build's **Console Output** for diagnosis. Do not enable verbose SMTP protocol logging on a production system without reviewing whether it could expose message data or credentials.

### 15.12 Email and Credential Security Checklist

- Store SMTP credentials in the Jenkins credential/configuration mechanism supported by the installed plugin. Never hardcode passwords, App Passwords, tokens, or private keys in a `Jenkinsfile` or repository.
- Limit who can configure Jenkins global SMTP settings and read/manage the credential store. Use folder/job-scoped credentials only when the plugin and workflow support that scope.
- Use a dedicated sender account or approved mail relay, least privilege, MFA/2SV, credential rotation, and a monitored team recipient.
- Do not print secrets, expose them as ordinary build parameters, or include them in email subjects/bodies. Avoid sending sensitive build logs or artifacts by email.
- Use TLS with the matching SMTP port and keep certificate validation enabled. Restrict SMTP network access to the Jenkins controller and approved relay.
- Keep GitHub authentication separate: a GitHub token or SSH key authorizes repository operations; a Gmail App Password authorizes SMTP submission. Never reuse one in place of the other.
- Test with a non-sensitive job and a controlled recipient before enabling broad notifications. Avoid duplicate Mailer and Email Extension notifications.
