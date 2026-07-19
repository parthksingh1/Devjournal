# Open Source Guide

> How real open source projects work, and how to contribute to them without being intimidated.

## What "open source" actually means

Open source software is code with a **license** that lets anyone read, use, modify, and redistribute it. The license (MIT, Apache 2.0, GPL, etc.) sets the specific terms.

Being "open source" does NOT mean:

- Anyone can push to `main`. (Almost never.)
- The maintainers owe you a response. (They don't.)
- Every PR gets merged. (Most don't.)
- It's a democracy. (It's usually a benevolent dictatorship — the maintainer decides.)

Understanding those four things will save you a lot of grief.

---

## The vocabulary

| Term | Meaning |
|---|---|
| **Upstream** | The original repo (the one you forked from). |
| **Fork** | Your own copy of a repo on GitHub. You have write access to your fork; not to upstream. |
| **Clone** | A local download of a repo to your machine. `git clone <url>`. |
| **Remote** | A named URL pointing to a GitHub repo from your local clone. `origin` = your fork, `upstream` = the original. |
| **Branch** | A named line of development. `main` is the default; feature work happens on other branches. |
| **PR / Pull Request** | A request to merge one branch into another. It's how contributions happen. |
| **Maintainer** | Someone with merge rights on the repo. |
| **Reviewer** | Someone (maintainer or not) who gives feedback on a PR. |
| **CI** | Continuous Integration — automated checks (lint, tests, build) that run on every PR. |
| **`good first issue`** | A label maintainers put on tasks suitable for newcomers. |
| **`help wanted`** | A task the maintainers can't get to; contributions welcome. |
| **RFC** | Request For Comments — a design document for a big change, discussed before code is written. |
| **LGTM** | "Looks good to me" — reviewer approval. |
| **WIP** | Work In Progress. Often prefixes a draft PR that isn't ready for review. |

---

## Fork vs branch — which do I use?

- **You have write access to the repo (e.g. it's yours, or you're on the team)** → make a branch directly.
- **You don't have write access (99% of contributions)** → **fork** the repo, then branch inside your fork.

```
# Fork the repo on GitHub (button in the top right)

# Clone your fork
git clone https://github.com/YOUR-USERNAME/some-project.git
cd some-project

# Add the original as "upstream" so you can pull in their updates
git remote add upstream https://github.com/ORIGINAL-OWNER/some-project.git

# Verify
git remote -v
# origin    https://github.com/YOUR-USERNAME/some-project.git (fetch/push)
# upstream  https://github.com/ORIGINAL-OWNER/some-project.git (fetch/push)
```

To sync your fork with upstream later:

```bash
git checkout main
git fetch upstream
git merge upstream/main
git push origin main
```

---

## The full workflow, end to end

Say you want to fix a typo in a docs file of a project called `cool-lib`.

```bash
# 1. Fork on GitHub, then clone your fork
git clone https://github.com/you/cool-lib.git
cd cool-lib

# 2. Set upstream
git remote add upstream https://github.com/original/cool-lib.git

# 3. Make a branch — never work on main
git checkout -b docs/fix-typo-in-readme

# 4. Make the change, save, verify locally

# 5. Commit with a clear message
git add README.md
git commit -m "docs: fix typo in getting started section"

# 6. Push YOUR branch to YOUR fork
git push origin docs/fix-typo-in-readme

# 7. GitHub prints a URL to open a PR against upstream. Click it.

# 8. Fill in the PR template. Link the issue if there is one.

# 9. Wait for CI to pass and a reviewer to comment.

# 10. Address feedback by pushing more commits to the same branch.
git add .
git commit -m "docs: rewording per review"
git push origin docs/fix-typo-in-readme
# The PR updates automatically.

# 11. Once approved, a maintainer merges. Delete your local branch.
git checkout main
git pull upstream main
git branch -d docs/fix-typo-in-readme
```

That's it. Every PR you ever open follows some variation of this.

---

## Writing a good PR

- **One PR, one concern.** Fixing three unrelated things = three PRs.
- **Small.** A 200-line PR gets reviewed today. A 2,000-line PR sits open for weeks.
- **Explain the "why".** The code shows the "what". The description explains why it's needed.
- **Link the issue** with `Closes #123`. GitHub auto-closes the issue when merged.
- **Screenshots for UI changes.** Before/after side-by-side is best.
- **Check the CI.** If lint fails, fix it before asking for review.

Bad PR title: `Update`
Good PR title: `feat(auth): add password reset flow`

Bad description: `changes to routes`
Good description: `Adds POST /auth/reset-password and the email flow. Closes #45.`

---

## The unwritten rules of code review

**As the author**:
- Don't take feedback personally. Reviews are about the code, not you.
- If you disagree, say why. "Because I said so" is not a rebuttal.
- Address every comment (even if only to say "you're right, but not in this PR — filed as #124").
- Thank the reviewer. They spent time on your work.

**As the reviewer**:
- Be kind. Never sarcastic. Never condescending.
- Say the *why* behind requests. "Rename this" is worse than "Rename this — `x` is already used above for something else."
- Use severity prefixes: `nit:` (optional style), `question:` (clarifying), `blocking:` (must fix).
- Approve as soon as it's ready. Don't hoard reviews.

**Both**:
- Prefer async. A thoughtful written comment beats a rushed synchronous conversation.
- Don't debate style choices that a linter could enforce. Just add the linter rule.

---

## How to find a first real PR

**Best targets (easy, welcoming)**:
1. **Documentation of a library you use.** Typos, missing examples, outdated instructions.
2. **["First Contributions"](https://github.com/firstcontributions/first-contributions).** Literally designed for the first PR of your life.
3. **["Good First Issue"](https://goodfirstissue.dev/).** Curated list across many projects.
4. **["Up For Grabs"](https://up-for-grabs.net/).** Similar idea.

**Bad first targets**:
- Popular projects with 50+ open `good first issue`s — someone's grabbed it by the time you comment.
- Projects with no recent commits — likely abandoned; your PR will sit.
- Anything that would require changing 10+ files. Save these for PR #10, not PR #1.

**When you find an issue**:
1. Read the whole thread. Someone may already be working on it.
2. Comment: "I'd like to try this. Can I take it?"
3. Wait for the maintainer to say yes (or "go for it"). Some projects assign issues; some don't. Read their CONTRIBUTING.md.
4. Once you have the green light, work on it. If you get stuck for more than an hour, comment on the issue asking for a nudge.

---

## When your PR is rejected

Some are. Common reasons:

- **Out of scope.** The maintainer doesn't want that feature. Not personal.
- **Different approach.** Your fix is real, but the maintainer prefers a different design.
- **Bad timing.** The area of code is being rewritten anyway.
- **Sits open forever.** The maintainer disappeared or has too much on their plate.

None of these mean you did bad work. Learn what you can, move on. Your commit history still exists on your fork — put it on your resume.

---

## What a good open source contributor looks like

- Reads the CONTRIBUTING.md **before** opening a PR.
- Follows the coding style of the project, not their own preferences.
- Writes commit messages the future maintainer will thank them for.
- Never rebases or force-pushes during active review (unless asked).
- Says thank you.
- Reviews other people's PRs, not just their own.

Do those things and maintainers will remember your username.

---

Next: **[GLOSSARY.md](GLOSSARY.md)**.
