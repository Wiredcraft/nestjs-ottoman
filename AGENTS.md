# Repository workflow

## Branches and pull requests

- Check the current branch and working tree before editing. Preserve unrelated user changes.
- Never commit or push directly to the default branch, `master`, `main`, `develop`, or `release/*`. Create a dedicated topic branch from the appropriate remote base or reuse the branch for the current task.
- Keep changes scoped to the request. Review the diff before committing.
- Only push when explicitly requested. Treat “push to GitHub” as a request to push the topic branch and open or update a pull request against the base branch. Report the PR URL and verification results.
- Do not force-push, bypass branch protections, or merge without explicit authorization. Obtain separate approval for version bumps, tags, and publishing.

## Package manager and verification

- Before installing dependencies or running scripts, inspect the relevant `package.json` and, in a workspace, the workspace root `package.json`. Follow `packageManager` (including its pinned version), or `devEngines.packageManager` if present instead.
- If neither field declares a manager, check the tracked lockfile, scripts, CI, and contributor documentation. If the evidence conflicts or is inconclusive, ask before installing dependencies or modifying lockfiles.
- Use the selected manager for installs, scripts, and local executables. Use its frozen or clean install mode for verification. Do not introduce a different lockfile or switch package managers unless requested.
- Read the scripts before running them. Run applicable build, lint, and test checks and `git diff --check`. Prefer non-mutating lint checks; the current `lint` script enables `--fix`.
- For framework compatibility changes, verify the supported NestJS and Node.js matrix and the packed library in a standalone consumer. Report failures and skipped checks.
