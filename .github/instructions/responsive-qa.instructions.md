---
applyTo: "src/**/*.{tsx,css}"
---

# Responsive QA guidance

- Check every meaningful UI change at 375px, 768px, and 1440px viewport widths.
- At 375px, stack hero copy before the profile visual, collapse bento and case-study layouts, and use the labeled compact navigation menu.
- At 768px, check two-column bento and skills layouts and confirm that the hero remains readable.
- At 1440px, confirm the centered content width and balanced card grids.
- Check horizontal overflow, clipped cards, collisions with headings, readable tap targets, keyboard focus, and a sensible reading order.
- Keep all essential content in normal document flow; avoid overlaying hero copy with decorative art.
- Use browser screenshot tools when a preview is available and permitted; otherwise report that visual review was not run and why.
