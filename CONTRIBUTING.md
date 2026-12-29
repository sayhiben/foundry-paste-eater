# Contributing to Foundry Paste Eater

Start with a paste someone can try. Identify the **input**, **focused target**, **selection**, **role** and **expected result**. Say what must stay unchanged. For example, pasting a PNG into a whisper draft should leave the draft intact, ask who should receive the file and leave the canvas alone.

Find the [target ID](docs/paste-targets.md), [attachment case](docs/attachments.md) and [clipboard source](docs/clipboard-platforms.md) first. Run `node scripts/check-paste-targets.js --html` to search `docs/paste-targets.html` and `docs/attachments.html` offline. Record [client evidence](docs/attachment-verification.md) separately for each gesture. Cite both IDs in new proposals and tests. Update its evidence, supported behavior, checks and issue links when a route changes. Add new surfaces with a stable ID. Keep native behavior, current module support and future recommendations distinct.

## Find related work

Search [issues](https://github.com/sayhiben/foundry-paste-eater/issues) and [pull requests](https://github.com/sayhiben/foundry-paste-eater/pulls) by behavior, including closed issues and draft PRs. Check the target repository explicitly. Some clones still point the GitHub CLI at another fork.

```powershell
$repo = 'sayhiben/foundry-paste-eater'
git remote -v
git status --short --branch
git worktree list --porcelain
gh api user --jq .login
gh issue list --repo $repo --state all --search "whisper" --limit 100
gh issue list --repo $repo --state open --limit 200 --json number,title,labels,assignees
gh pr list --repo $repo --state open --limit 200 --json number,title,isDraft,headRefName,files
```

Replace the example search term with the target, input, symptom or expected outcome. Check additional pages when a list hits its limit. Read relevant bodies, comments and changed paths. If GitHub is unavailable, mark overlap checks unverified.

## File an enhancement

Use the [enhancement template](.github/ISSUE_TEMPLATE/enhancement.md). File one independently deliverable outcome per issue. Give it a concrete title such as “Keep direct image links editable in a chat draft.” Use the `enhancement` label and leave proposals unassigned. Filing reserves no branch, files or QA world.

- Describe a reproducible current path, including Foundry and module versions when known. Distinguish a published build from local development.
- State the desired result and boundaries. Include a success case and a case where the module should defer, cancel safely or explain why the action failed.
- List likely source and test paths. Mention the generated bundle if the runtime changes. Link dependencies and identify any shared decisions.
- Name the [relevant checks](TESTING.md#pick-a-check) and any behavior that needs live verification. Keep private notes, credentials, world data, signed URLs and raw logs out of public issues.

If another issue already covers the outcome, link to it. Record a reproducible defect separately with the `bug` label, steps, expected and observed results. Keep speculative enhancements separate from confirmed regressions.

## Claim the work

Before picking up a proposal, refresh the overlap check. Read the issue, its latest comments and related PRs. Check local changes and other worktrees even when the same GitHub account appears on both tasks.

1. Treat active assignments, “in progress” notices and explicit reservations as occupied until clarified. Check directory locks, both sides of renames, screenshot sources and outputs, and the shared runtime build.
2. For authorized work, record the coordinator, planned topic branch, base revision, intended writes, exclusions, dependent issues and focused checks in the issue or a claim comment. Use the repository's existing labels where applicable. A claim comment can record **in progress** and **locked files** when matching labels are unavailable.
3. Reserve exclusive paths only when necessary, particularly binary fixtures and pictures. List exact repo-relative paths and the generator. Agree on one builder for `foundry-paste-eater.js`. Recheck for competing updates after claiming and before expanding the scope.
4. Use a free checkout and a short topic branch from the current base. Preserve pre-existing edits. On resume, verify the handoff, branch, worktree, current diff and outstanding reservations.

One coordinator integrates the work. Helpers own bounded paths and return results before expanding scope. Use a single writer for a shared QA world. Update blockers, dependencies and reservations when they change. On handoff, record the branch, last commit, local changes, checks and next step. Release only your own reservations when the affected files are safe for others to edit.

## Focused verification

Name the behavior at risk and [choose checks by cost and coverage](TESTING.md#pick-a-check). Reproduce bugs before fixing them. Prefer broad local coverage when the extra cases take seconds. [Spend minutes](TESTING.md#when-to-run-more) on specific risks that need it, such as a permission enforced by Foundry.

- For guides or skills, run `npm run check:docs` and try any changed procedure.
- Run [whole relevant unit files](TESTING.md#quick) together. Use a [name filter](TESTING.md#targeted) to debug failures. For browser behavior, select the affected [live cases](TESTING.md#integration).
- For related PRs, [share a run](TESTING.md#checking-several-changes-together) and link it from each PR. Check for matching CI or local results before starting another run. Keep full verification for a release candidate, periodic regression or an explicit request.

If you use the optional [pre-commit hooks](.pre-commit-config.yaml), Markdown changes trigger the offline guide check. JavaScript changes trigger lint. Runtime, unit, shared test, coverage and dependency inputs trigger unit coverage. CI still runs all its checks on PRs.

## Prepare a pull request

Prefer one PR per independent issue. Change the rule in its owning module under `src/`, update tests and docs, and regenerate the bundle with `npm run build:runtime` when the runtime changes. Keep version bumps and publication separate from ordinary fixes. See [repository guidance](AGENTS.md) for behavior contracts and [test depth](TESTING.md#pick-a-check) for checks.

Use the [PR template](.github/pull_request_template.md). Use `Closes #123` only for an issue the PR resolves. Compare the [tested inputs](TESTING.md#pr-evidence) with the PR head. Give actual counts or observations, reusable results and gaps. Include a sanitized screenshot or clip for visible behavior. Keep the PR in draft if required verification failed or is missing. Reviewers can rely on matching evidence without replaying the checks.
