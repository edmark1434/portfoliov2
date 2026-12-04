---
applyTo: "src/**/*.{tsx,ts},public/**/*"
---

# Performance guidance

- Keep route components focused and lazy-load below-the-fold images with descriptive alt text.
- Preserve direct navigation to React Router routes and provide a useful production fallback for client-side paths.
- Avoid unnecessary animation libraries, large images, and duplicate client-side state.
- Validate the TypeScript check, Vite production build, and use Lighthouse 90+ as a target, not a guarantee.
