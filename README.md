# DevJournal 📓

> A coding journal to track problems you've solved, tags, streaks, and stats — built to teach the MERN stack and open source contribution.

DevJournal is a full-stack learning project. It's a working reference app *and* a curriculum. You clone it, read the docs, and complete the seeded GitHub issues to add features. By the end, you'll understand how a real MERN app fits together and how open source projects are actually run.

---

## What you'll learn

- **Backend:** Express, MongoDB (Mongoose), REST APIs, JWT authentication, middleware, input validation, error handling, layered architecture
- **Frontend:** React (Vite), React Router, TanStack Query, Tailwind, React Context, forms with react-hook-form + Zod
- **Practices:** Git workflow, conventional commits, pull requests, code review, GitHub Actions CI, writing docs
- **Meta:** How to read someone else's codebase, how open source projects are structured, how to pick up a `good first issue`

---

## Tech stack

| Layer | Tools |
|-------|-------|
| Frontend | React 18, Vite, React Router, TanStack Query, Tailwind CSS, react-hook-form, Zod, Recharts, sonner |
| Backend | Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Zod, morgan, helmet |
| Tooling | ESLint, Prettier, Husky, lint-staged, GitHub Actions |

---

## Quick start

**Prereqs:** Node.js 18+, a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster, and a code editor.

```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/devjournal.git
cd devjournal

# 2. Install everything
npm run install:all

# 3. Configure env
cp server/.env.example server/.env
cp client/.env.example client/.env
# Then edit server/.env — add your MongoDB Atlas connection string and a JWT_SECRET

# 4. Seed the database with a demo user + 30 sample problems
npm run seed

# 5. Run both apps together
npm run dev
```

The client runs on <http://localhost:5173>, the server on <http://localhost:5000>.

Seeded demo login: **demo@devjournal.dev** / **demo1234**

---

## Where to start reading

1. **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — the big picture. Read this first.
2. **[docs/BACKEND_GUIDE.md](docs/BACKEND_GUIDE.md)** — every backend folder and file, explained.
3. **[docs/FRONTEND_GUIDE.md](docs/FRONTEND_GUIDE.md)** — every frontend folder and file, explained.
4. **[docs/AUTH_FLOW.md](docs/AUTH_FLOW.md)** — how login/JWT actually works.
5. **[docs/LEARNING_PATH.md](docs/LEARNING_PATH.md)** — your ordered curriculum.
6. **[docs/OPEN_SOURCE_GUIDE.md](docs/OPEN_SOURCE_GUIDE.md)** — how to contribute to any open source project.
7. **[docs/GLOSSARY.md](docs/GLOSSARY.md)** — every technical term used in this project, defined.

---

## Folder overview

```
devjournal/
├── client/          # React frontend (Vite)
├── server/          # Express backend
├── docs/            # Learning docs — start here
├── .github/         # Issue templates, PR template, CI
├── README.md        # You are here
└── package.json     # Root scripts for running both apps
```

---

## Contributing

See **[CONTRIBUTING.md](CONTRIBUTING.md)**. In short:

1. Pick an issue labeled `good first issue`.
2. Fork the repo (or make a branch if you have write access).
3. Create a branch: `git checkout -b feat/tags-filter`.
4. Commit using conventional commits: `feat: add tags filter to problems page`.
5. Push and open a Pull Request.
6. Wait for review, address feedback, get merged. 🎉

---

## License

MIT — see [LICENSE](LICENSE).

#test
