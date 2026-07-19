# Contributing to DevJournal

First off — thanks for taking the time to contribute! 🎉

This document is a guide for how contributions work in this project. It also doubles as a **generic guide to open source workflow** — the process here mirrors how most real OSS projects operate.

---

## Table of Contents

1. [Ways to contribute](#ways-to-contribute)
2. [Finding an issue](#finding-an-issue)
3. [Setup](#setup)
4. [The workflow, step by step](#the-workflow-step-by-step)
5. [Branch naming](#branch-naming)
6. [Commit messages (Conventional Commits)](#commit-messages-conventional-commits)
7. [Pull Requests](#pull-requests)
8. [Code review](#code-review)
9. [Style](#style)

---

## Ways to contribute

- **Code**: pick a `good first issue` or a `feature` and implement it.
- **Docs**: improve any file under `docs/`. Docs PRs are always welcome.
- **Bug reports**: found something broken? Open an issue using the bug template.
- **Design/UX**: propose better empty states, loading states, or layouts.

You don't need permission to start on an issue. Just comment on it saying you'd like to take it, so no one else duplicates your work.

---

## Finding an issue

Go to the [Issues tab](../../issues) and filter by label:

- 🟢 **`good first issue`** — small, well-scoped, ideal for a first contribution.
- 🔵 **`feature`** — a new capability. Larger scope, may span backend + frontend.
- 🔴 **`bug`** — something is broken. Reproduction steps are in the issue.
- 📘 **`docs`** — documentation only, no code changes needed.
- 🟣 **`refactor`** — code cleanup, no behavior change.

If you're new, start with `good first issue`.

---

## Setup

See the [Quick start](README.md#quick-start) in the README. In short:

```bash
git clone https://github.com/<your-username>/devjournal.git
cd devjournal
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
# Fill in server/.env with your Mongo URI and JWT_SECRET
npm run seed
npm run dev
```

---

## The workflow, step by step

This is the exact flow you'll use for every contribution.

### 1. Fork (external contributors) or branch (maintainers)

If you have write access to the repo, just create a branch. If not, fork it first, then clone your fork.

### 2. Sync with `main`

Always start from the latest `main`:

```bash
git checkout main
git pull origin main
```

### 3. Create a branch

```bash
git checkout -b feat/tags-filter
```

See [Branch naming](#branch-naming) below.

### 4. Make your changes

- Keep the PR focused: one issue, one PR.
- Follow the existing patterns in the codebase — read a similar file first.
- If you add a feature, add a comment explaining *why* (the *what* is in the code).

### 5. Commit

Use [Conventional Commits](#commit-messages-conventional-commits):

```bash
git add .
git commit -m "feat: add tags filter to problems page"
```

### 6. Push and open a Pull Request

```bash
git push origin feat/tags-filter
```

Then go to GitHub and open a PR. The PR template will guide you.

### 7. Address review feedback

Push more commits to the same branch — the PR updates automatically. Don't force-push during review unless asked.

### 8. Get merged 🎉

Once approved, a maintainer will merge. Delete your branch afterward:

```bash
git branch -d feat/tags-filter
```

---

## Branch naming

Format: `<type>/<short-slug>`

- `feat/tags-filter`
- `fix/login-500-error`
- `docs/architecture-diagram`
- `refactor/split-problem-service`
- `chore/upgrade-vite`

Types match the commit types below.

---

## Commit messages (Conventional Commits)

Format:

```
<type>: <short summary in present tense, lowercase>

<optional longer body>
```

**Types:**

- `feat`: a new feature
- `fix`: a bug fix
- `docs`: documentation only
- `refactor`: code change that neither fixes a bug nor adds a feature
- `style`: formatting, whitespace, semicolons (no logic change)
- `test`: adding or fixing tests
- `chore`: build tooling, dependencies, config

**Good examples:**

- `feat: add streak calculation to stats service`
- `fix: prevent duplicate register with same email`
- `docs: clarify env var setup in README`

**Bad examples:**

- `updated stuff` ← what stuff?
- `Fixed the bug` ← which bug?
- `WIP` ← don't commit WIP to main branches

---

## Pull Requests

The PR template will ask you to fill in:

- **What changed and why**
- **Related issue** (link with `Closes #42`)
- **How to test it**
- **Screenshots** (for UI changes)
- **Checklist** (lint passes, works locally, docs updated)

Keep PRs small. A 200-line PR gets reviewed. A 2,000-line PR sits open for weeks.

---

## Code review

Reviews are how we all learn. Some norms:

- **Reviewer**: be kind. Explain the *why* behind requests. Suggest, don't dictate.
- **Author**: don't take feedback personally. Ask questions if a comment isn't clear.
- **Both**: prefer async — a thoughtful written reply beats a rushed one.

If a review comment starts with `nit:` it's optional. If it starts with `blocking:` it must be addressed before merge.

---

## Style

- **Formatting**: Prettier handles it. Run `npm run format` before pushing (or set up format-on-save).
- **Linting**: ESLint enforces the rules. `npm run lint` from the root.
- **Naming**: variables and functions are `camelCase`, components and files exporting components are `PascalCase`, constants are `SCREAMING_SNAKE_CASE`.
- **No comments explaining syntax** (`// loop over items`). Comments explain *why*, or explain a non-obvious pattern.

That's it. Thanks for contributing! 💚
