---
applyTo: "src/**/*.{tsx,css}"
---

# Frontend design guidance

- Follow `docs/DESIGN_CONCEPT.md`: Blue Claymorphism, a blue paper canvas, soft raised surfaces, clear typography, and restrained depth.
- Use the shared light/dark tokens in `src/styles/globals.css`; do not introduce unrelated accent families, neon, or heavy gradients.
- Keep the layout spacious and practical. Use clay shadows sparingly so cards remain distinct without looking glossy or crowded.
- Make placeholder content visibly replaceable and never invent a person's credentials, clients, or project outcomes.
- Prefer existing reusable components and design tokens over one-off decorative abstractions.
- Keep motion subtle and purposeful. Avoid constant animated backgrounds; respect reduced motion and ensure the static layout remains complete.
