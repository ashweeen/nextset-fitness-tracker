# NextSet

A personal workout tracker: attendance calendar, muscle balance, next-workout suggestion and BMI.

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [UI and UX](docs/user-experience.md)
- [Design system](design-systems/nextset/DESIGN.md)

## Run it locally

Needs Node.js 24.

```bash
npm install
cp .env.example .env.local   # fill in APP_PASSPHRASE and SESSION_SECRET
npm run dev                  # http://localhost:3000
```

To let a partner look (and ask you to update), also set `PARTNER_PASSPHRASE` to a different passphrase and share that one with them. They use the same address and choose **Login as partner**.

With `DATABASE_URL` empty, data goes to a local database in `.data/`.

`npm test` runs the rule tests and `npm run typecheck` checks types.

## Deploy to Vercel (free Hobby plan)

1. In Vercel, choose **Add New → Project** and import this repository.
2. In the project's **Storage** tab, add **Neon** (free plan). This sets `DATABASE_URL`.
3. In **Settings → Environment Variables**, add:
   - `APP_PASSPHRASE`: a long passphrase of your own, not the local one.
   - `SESSION_SECRET`: the output of `openssl rand -hex 32`.
   - `PARTNER_PASSPHRASE` (optional): view-only access for your partner.
4. Redeploy. The tables are created on first use.

On your phone, open the site and use **Add to Home Screen**.

After 5 wrong passphrases the login locks for 15 minutes.
