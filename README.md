# Personal portfolio

A Vite + React single-page portfolio with TypeScript, React Router, Tailwind CSS, Motion, and shadcn/ui. It includes a Blue Claymorphism design system, responsive project pages, reduced-motion-aware profile parallax, and a persistent light/dark theme. PostgreSQL schema migrations are managed separately with `node-pg-migrate`.

## Getting started

```sh
npm install
npm run dev
```

Vite prints the local development URL when it starts (normally `http://localhost:5173`).

Run a production build with:

```sh
npm run build
```

Preview the production build locally with:

```sh
npm run preview
```

## Database migrations

Copy `.env.example` to `.env`, set `DATABASE_URL` to your PostgreSQL connection string, then run:

```sh
npm run db:migrate
```

Create a migration with:

```sh
npm run db:migrate:create -- add-a-description
```

See [Database migrations](docs/DATABASE_MIGRATIONS.md) for rollback instructions and migration conventions.

Media uploads use Vercel Blob storage with short-lived presigned uploads. Configure the Vercel Blob token in `.env` (or connect a store in Vercel) and follow [Vercel Blob media uploads](docs/VERCEL_BLOB_MEDIA_UPLOADS.md).

## Project documentation

- [Project structure](docs/PROJECT_STRUCTURE.md)
- [Design concept](docs/DESIGN_CONCEPT.md)
- [Database migrations](docs/DATABASE_MIGRATIONS.md)
- [Frontend design guidance](.github/instructions/frontend-design.instructions.md)
- [Responsive QA guidance](.github/instructions/responsive-qa.instructions.md)
- [Accessibility guidance](.github/instructions/accessibility.instructions.md)
- [Performance guidance](.github/instructions/performance.instructions.md)
- [shadcn/ui configuration](components.json)

Portfolio copy and imagery currently use clearly marked placeholders. Replace them with your own details and optimized images before publishing.
