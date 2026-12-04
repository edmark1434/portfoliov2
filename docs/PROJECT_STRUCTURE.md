# Project structure

This is a Vite + React single-page application written in TypeScript. React Router maps the public routes, Tailwind CSS v4 supplies utilities, and shadcn/ui is configured with the Base UI Nova preset. PostgreSQL migration tooling remains separate from the browser app.

```text
.
├── src/
│   ├── App.tsx                  # Router, shared shell, route titles
│   ├── main.tsx                 # React entry point
│   ├── pages/                   # Home, Work, Explore, and Contact routes
│   ├── components/
│   │   ├── home/                # Hero and reduced-motion-aware parallax
│   │   ├── layout/              # Navigation, social links, theme toggle, and footer
│   │   ├── ui/                  # Shared section headings and shadcn/ui parts
│   │   └── work/                # Project data, cards, and category filters
│   ├── lib/                     # Shared utilities, including shadcn cn()
│   └── styles/globals.css       # Blue Claymorphism tokens and responsive styles
├── public/
│   ├── art/                     # Replaceable profile and project illustrations
│   └── icon.svg                 # Site icon
├── server/
│   └── migrations/              # ESM node-pg-migrate files
├── docs/                        # Design, structure, and migration documentation
├── .github/instructions/        # Design, accessibility, and QA guidance
├── components.json              # shadcn/ui configuration
├── index.html                   # Vite HTML entry
├── vite.config.ts               # React, Tailwind, and @ alias configuration
├── package.json
└── tsconfig.json
```

## Conventions

- Add route views in `src/pages/` and register them in `src/App.tsx`.
- Keep shared UI in `src/components/`; prefer reusable components and design tokens over duplicated markup.
- Use React Router `Link` for internal navigation and standard anchors for external or email links.
- Keep project content in `src/components/work/project-card.tsx`. Project cards and filters share this data so their labels remain consistent.
- Use the CSS custom properties in `src/styles/globals.css` for the light and dark Blue Claymorphism themes.
- Use descriptive alt text and lazy-load below-the-fold images. Keep replaceable art in `public/art/`.
- Use `src/lib/utils.ts` (`cn`) and the configured aliases when adding shadcn/ui components.
- Make placeholder text, social URLs, project outcomes, and resume details explicit; replace them with accurate information before publishing.
- Respect `prefers-reduced-motion`, visible keyboard focus, readable contrast, and the 375px / 768px / 1440px responsive checks.
- There is currently no admin route, CMS, authentication, or admin API in this repository.
- Do not connect browser components directly to PostgreSQL. Database access belongs in a future server-only module or API.
- Add schema changes as reversible migrations under `server/migrations`; do not rewrite migrations already applied to shared databases.
- Store local credentials in the project root `.env`, which is ignored by Git. The server loads it from there; keep placeholders only in `.env.example`.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Hero, technical highlights, featured projects, work areas, experience, and contact CTA |
| `/work` | Filterable project gallery |
| `/explore` | Talks, writing, side projects, and personal notes |
| `/contact` | Contact invitation and email placeholder |

For design rationale and responsive behavior, see [Design concept](./DESIGN_CONCEPT.md).
