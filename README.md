# Tracker — self-hosted issue tracker (Jira-style)

A self-hosted project/issue tracker you own end-to-end: admin-controlled accounts,
custom roles & permissions, groups, projects, and issues. Built to be pushed to
your own GitHub repo and deployed on Render.

Note on branding: this is an original tool inspired by common issue-tracker
functionality. It doesn't use Atlassian's Jira name, logo, or visual design —
that's their trademark/copyright — but it covers the same core workflows.

## Stack
- **Backend**: Node.js, Express, PostgreSQL, Prisma ORM, JWT auth
- **Frontend**: React + Vite, plain CSS (no framework lock-in)
- **Hosting**: Render (1 web service for the API, 1 static site for the frontend, 1 Postgres instance) — all free-tier to start

## Project structure
```
tracker/
  server/     Express API + Prisma schema
  client/     React frontend
```

## 1. Local setup

### Backend
```bash
cd server
cp .env.example .env       # fill in DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init
npm run seed                # creates the first admin account
npm run dev                 # starts API on http://localhost:4000
```

The seed script prints the admin login it created (email/password) —
change that password immediately after your first login.

### Frontend
```bash
cd client
cp .env.example .env       # set VITE_API_URL=http://localhost:4000
npm install
npm run dev                 # starts app on http://localhost:5173
```

## 2. Push to GitHub

You said you already have a GitHub account, so from the `tracker/` folder:
```bash
git init
git add .
git commit -m "Initial commit: tracker app"
gh repo create tracker --private --source=. --remote=origin
git push -u origin main
```
(No `gh` CLI? Create an empty repo on github.com first, then:
`git remote add origin https://github.com/<you>/tracker.git && git push -u origin main`)

## 3. Deploy on Render (free tier)

1. **Database**: New → PostgreSQL. Copy the "Internal Database URL" it gives you.
2. **Backend**: New → Web Service → connect your GitHub repo → root directory `server`.
   - Build command: `npm install && npx prisma migrate deploy`
   - Start command: `npm start`
   - Environment variables: `DATABASE_URL` (from step 1), `JWT_SECRET` (any long random string), `CLIENT_URL` (your frontend's Render URL)
   - After first deploy, run the seed once via Render's Shell tab: `npm run seed`
3. **Frontend**: New → Static Site → same repo → root directory `client`.
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Environment variable: `VITE_API_URL` = your backend's Render URL

That's it — you'll have a live URL you can share with your team, and everything
lives in your own GitHub repo and your own Render account (nothing routes through
me or Anthropic).

## 4. What's included

- **Admin bootstrap**: the first account created (via `npm run seed`) is a full Admin.
- **Roles & permissions**: Admin can create roles (e.g. "Manager", "Viewer") and toggle
  granular permissions (manage_users, manage_roles, manage_groups, manage_projects,
  create_issue, edit_any_issue, delete_issue, comment).
- **Users**: Admin can add members, assign one or more roles, deactivate accounts.
- **Groups**: Admin can create groups (e.g. "Engineering", "QA") and add/remove members;
  groups can be granted access to specific projects.
- **Projects & Issues**: create projects, create issues with type/priority/status/assignee,
  comment threads, activity log.

## 5. What's next (phase 2 — integrations)

The backend already has a `webhooks` utility and an events table designed so that
Slack, Microsoft Teams, and email notifications can be added as listeners without
touching the core app:
- **Slack / Teams**: register an Incoming Webhook URL in each service, drop it into
  the Admin → Integrations page (stubbed in `client/src/pages/AdminIntegrations.jsx`),
  and `server/src/utils/notify.js` will POST issue-created/assigned/commented events to it.
- **Email**: swap in any transactional email provider (Postmark, SendGrid, Resend) by
  filling in `server/src/utils/mailer.js` — the call sites are already there
  (invite emails, assignment notifications).

Ask me any time to wire up a specific one of these — they're quick additions once
you tell me which Slack/Teams workspace or email provider you're using.
