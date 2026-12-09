# Restaurant OS — Git and GitHub Workflow

**Policy:** Every completed module or feature must be tested, committed and pushed before the next planned feature begins.

## 1. Repository setup

Create the GitHub repository first, then initialize the local repository in the project root.

```bash
git init
git branch -M main
git add .
git commit -m "chore: initialize restaurant os repository"
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

Replace the placeholder with the actual repository URL. Never commit credentials or tokens.

## 2. Branching strategy

- `main`: stable, reviewed code.
- `feature/<short-name>`: feature development.
- `fix/<short-name>`: bug fixes.
- `docs/<short-name>`: documentation-only changes.

For a solo developer, feature branches are still recommended for substantial changes. Small documentation updates may be committed directly to `main` if that is the agreed workflow.

## 3. Mandatory feature workflow

1. Define feature scope and acceptance criteria.
2. Create or switch to the appropriate branch.
3. Implement the feature.
4. Run formatter/linter/build and relevant tests.
5. Review the diff and ensure no secrets or generated files are included.
6. Update relevant documentation and development log.
7. Commit with a meaningful message.
8. Push to GitHub.
9. Verify the remote branch/commit.
10. Merge to `main` if using a feature branch.
11. Only then begin the next planned feature.

If a blocker requires immediate work, document the exception and keep changes isolated.

## 4. Commit message convention

Use:

```text
<type>: <short imperative description>
```

Recommended types:
- `feat`: new functionality.
- `fix`: bug fix.
- `docs`: documentation.
- `test`: tests.
- `refactor`: code restructuring without behavior change.
- `chore`: tooling, dependencies or maintenance.
- `perf`: performance improvement.
- `build`: build system changes.

Examples:

```text
chore: initialize pnpm monorepo
docs: add system architecture baseline
feat: add mongodb connection
feat: implement authentication module
feat: add restaurant onboarding
test: cover tenant isolation middleware
fix: reject invalid department qr token
```

## 5. Before every commit

Run the relevant checks, for example:

```bash
pnpm lint
pnpm test
pnpm build
```

Only run scripts that actually exist in the project. Add the scripts and document their expected behavior during setup.

Review:

```bash
git status
git diff --check
git diff
```

Check for secrets:

- `.env` files must be ignored.
- Commit `.env.example` with placeholder values only.
- Never commit MongoDB connection strings, JWT secrets, payment keys, private certificates or production data.

## 6. Push and verify

```bash
git add .
git commit -m "feat: describe completed feature"
git push -u origin <branch-name>
git status
git log -1 --oneline
```

A successful local commit does not prove that GitHub received it. Verify the push output and, where possible, the remote branch/commit.

## 7. Definition of done

A module is done only when:
- Acceptance criteria are satisfied.
- Relevant tests pass.
- Build/lint checks pass where configured.
- Authorization and tenant isolation are tested.
- Documentation is updated.
- No known critical issue remains.
- Commit exists.
- Push to GitHub is verified.
- Development log is updated.

## 8. Session-end report

At the end of each work session, record:
- Completed modules.
- Files changed.
- Tests and results.
- Commit message and hash.
- Branch and push status.
- Outstanding issues.
- Next task.

If work stops mid-feature, record it as in progress; do not call it complete or claim it was pushed.
