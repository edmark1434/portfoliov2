# Database migrations

PostgreSQL schema changes are managed with [`node-pg-migrate`](https://github.com/salsita/node-pg-migrate). Migration files use ESM (`.mjs`) to match the project's `"type": "module"` setting.

## Local setup

1. Create a PostgreSQL database for local development.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` in `.env` to the connection string for that database.
4. Apply migrations:

   ```sh
   npm run db:migrate
   ```

The included first migration creates `portfolio_projects`, a starter table for project entries. These migrations do not expose a database API to the frontend.

## Creating and applying a migration

Create a timestamped migration:

```sh
npm run db:migrate:create -- add-project-summary
```

Implement both `up` and `down` exports in the generated file under `server/migrations`. Then apply it with `npm run db:migrate`.

To roll back the latest migration:

```sh
npm run db:migrate:down
```

## Safety and conventions

- Never commit `.env` or database credentials.
- Keep each migration focused and provide a corresponding `down` migration when practical.
- Do not rewrite migrations that have already run in a shared environment; create a new migration instead.
- Back up important data before applying destructive schema changes. Test the rollback path before relying on it.
