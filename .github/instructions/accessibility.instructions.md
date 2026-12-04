---
applyTo: "src/**/*.{tsx,css}"
---

# Accessibility guidance

- Use semantic landmarks, one clear page-level heading, logical heading order, and descriptive link names.
- Ensure keyboard navigation works and provide a visible `:focus-visible` state for all interactive controls.
- Supply useful alternative text for informative images; use empty alt text for purely decorative art.
- Verify WCAG AA contrast for body and secondary copy on the actual paper, card, and accent backgrounds.
- Verify contrast in both the light and dark themes, including text on accent and clay-card surfaces.
- Respect `prefers-reduced-motion` for scroll parallax and transitions.
- Do not rely on color, hover, position, or animation alone to convey required information.
- Keep the responsive card and hero reading order meaningful on small screens; hide only nonessential decoration.
