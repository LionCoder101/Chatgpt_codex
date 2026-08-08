# AI Path MM

This repo is a small AI engineer learning demo that includes:
- A static web app with an AI engineer roadmap and resources.
- A simple Node.js server for auth and file serving.
- A login page, dashboard, and local session-based authentication.

---

## What this project is

- `index.html`, `styles.css`, and `app.js` are the main front-end pages.
- `login.html` and `login.js` handle authentication.
- `server.js` serves static files and provides login/logout API routes.
- `data/auth-db.json` stores the admin user and session data.

This project is good for an analyst who wants to practice moving to an engineer role by learning:
- Git / GitHub
- Node.js server basics
- HTML/CSS/JavaScript
- Authentication flows
- AI engineer learning roadmap and project planning

---

## Prerequisites

1. Install Node.js (version 18 or newer recommended).
2. Install Git.
3. Use a code editor like VS Code.

---

## Run locally step-by-step

Open a terminal in the repo folder and run:

```powershell
cd C:\Users\LionHacker101\Documents\Programming\Chatgpt_codex
npm install
```

> There are no external `npm` dependencies for this project, but running `npm install` is a good habit.

Then start the server with environment variables:

```powershell
$env:ADMIN_USERNAME = "admin"
$env:ADMIN_PASSWORD = "password"
$env:COOKIE_SECURE = "false"
npm start
```

Or directly with Node:

```powershell
node server.js
```

Open the website in your browser:

```text
http://localhost:3000
```

---

## Login details

- If you set `ADMIN_USERNAME` and `ADMIN_PASSWORD`, use those credentials.
- If you do not set them, the server will create a default admin user with:
  - username: `admin`
  - password: `password`

> For any real use, change these values before the first launch.

---

## How to use the files

- `index.html`: main dashboard and roadmap page.
- `login.html`: login screen.
- `server.js`: starts a local web server and handles auth.
- `app.js` / `auth.js` / `login.js`: front-end behavior and API calls.
- `styles.css`: site styling.

If you only want to preview the front-end without login, you can also open `index.html` directly in a browser, but the full app requires `server.js`.

---

## Step-by-step learning path for an analyst to become an engineer

1. **Learn the basics**
   - Python, JavaScript, Git, terminal commands.
   - Build small projects and commit them to GitHub.
2. **Understand web apps**
   - HTML, CSS, JavaScript, and how a browser loads pages.
   - Learn HTTP, REST APIs, and client/server communication.
3. **Explore this repo**
   - Read `server.js` to see how Node serves files and handles login.
   - Open `login.js` and `auth.js` to understand API requests.
4. **Practice building projects**
   - Create a to-do list app with a backend.
   - Add features like authentication, data storage, and deployment.
5. **Learn AI engineering concepts**
   - Prompting, embeddings, vector search, RAG, model APIs.
   - Build a simple AI assistant or document Q&A system.
6. **Deploy and operate**
   - Deploy the app on a server or platform.
   - Add monitoring, secrets, and CI/CD.

---

## Useful commands

- Start the server:
  ```powershell
  npm start
  ```
- Run with Node directly:
  ```powershell
  node server.js
  ```
- Check Node version:
  ```powershell
  node -v
  ```
- Check Git branch count:
  ```powershell
  git branch --list | Measure-Object | Select -ExpandProperty Count
  ```
- List all branches:
  ```powershell
  git branch --all
  ```

---

## Notes

- Do not commit `data/auth-db.json` if you want to keep credentials private.
- Set `COOKIE_SECURE=true` only when running over HTTPS.
- This repo is a learning playground for the first steps toward AI engineering.
