---
name: paste-eater-pr-check
description: Inspect Foundry Paste Eater PR readiness, choose focused tests, verify a change, diagnose failures or hand off reusable evidence.
---

# Verify a Paste Eater change

Start readiness questions with inspection. Read the [contribution workflow](../../../CONTRIBUTING.md#prepare-a-pull-request) and [test plan](../../../TESTING.md#pick-a-check). Publishing a branch, opening or editing a PR, changing draft status, merging and releasing each depend on the user's request.

## Identify the candidate

- Check [related issues and reservations](../paste-eater-issue/SKILL.md#check-for-overlaps). Inspect the PR state, target, branch, head, changed files, checks, discussions and unresolved reviews. Use the GitHub integration or substitute the actual number below.

  ```powershell
  gh pr view 123 --repo sayhiben/foundry-paste-eater --json state,isDraft,baseRefName,baseRefOid,headRefName,headRefOid,files,statusCheckRollup,comments,reviews
  git status --short --branch
  git rev-parse HEAD
  git diff --stat origin/main...HEAD
  git diff --stat HEAD
  ```

- Substitute the real base if it differs from `origin/main`. Compare local refs with GitHub before relying on them. Read the diff and untracked inputs too. Keep local edits separate from the published candidate. For merged or closed work, report that state unless further checks were requested.

## Find sufficient evidence

For routing changes, compare the [affected inventory rows](../../../docs/paste-targets.md) with their nearest competing targets. Use the [platform guide](../../../docs/clipboard-platforms.md) to distinguish actual system paste from a synthetic event. Report the delivered formats and observed side effects without private payloads.

Match the action to the request. An inspection or plan needs no test run.

- **Inspect** the diff, checks and existing evidence. Keep files, refs and GitHub unchanged during inspection.
- **Plan** around the behavior at risk and what must stay unchanged. [Favor broad, fast coverage](../../../TESTING.md#quick) when extra cases cost seconds. Look for matching results and work already running on other branches. Before a multi-minute run, name the remaining risk it would check.
- **Verify** related unit files together. [Combine overlapping checks](../../../TESTING.md#checking-several-changes-together) under one coordinator. [Limit expensive runs](../../../TESTING.md#when-to-run-more) to the affected paths. For live cases confirm the disposable world, loaded build, roles and storage target. Review captures of visible changes.
- **Diagnose** the first failure narrowly. Check actual case names, counts, skips, diagnostics and exit status. Discovery runs zero cases. Distinguish permission, setup, stale build and browser failures from runtime regressions.
- **Hand off** after comparing the tested revision, local inputs and relevant upstream changes with the final candidate. Check `git diff --check origin/main...HEAD` against the correct base and `git diff --check HEAD` for local edits. Inspect untracked files separately. Repeat only invalidated checks, such as an edited assertion or both sides of a changed interface.

## Check module and system combinations

For adapters and changes to shared routing, permissions, uploads or creation callbacks, use the [combination matrix](../../../TESTING.md#module-and-system-combinations) from [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137). Apply it within the requested inspection, plan or verification.

1. **Select** the affected target and input IDs, expected handler and nearest protected control. Explain which packages could compete. Compare the baseline and individual integrations, then affected pairs and realistic groups. Reserve the populated world for periodic regression and release candidates.
2. **Verify as you go.** Reuse matching evidence and rerun affected comparisons when the route changes. Download, install and enable compatible upstream packages and dependencies in disposable QA worlds as needed. Repeat the same gesture, focus and selection as an authorized GM or owner and a restricted Player. Check bypass, cancellation, lost rights and package removal. Count winning actions, uploads, document changes and creation callbacks. Watch for unintended fallback.
3. **Record** [compatibility evidence](../../../TESTING.md#record-compatibility-evidence) for each selected case. Distinguish real packages from test adapters and native gestures from emulation or synthetic events. Isolate failures to the smallest combination. Link pending or blocked cases to the missing prerequisite and continue with available checks.

## Report readiness

Report results in [PR template](../../../.github/pull_request_template.md) order using [PR evidence](../../../TESTING.md#pr-evidence). Separate GitHub status from readiness advice. Recommend a draft for failed or missing required verification. Identify the remaining risk and smallest next action. Unrelated suites can stay out of scope.
