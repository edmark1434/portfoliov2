# Blue Claymorphism portfolio

## Design intent

The portfolio is a calm, practical workspace: blue-tinted paper, softly raised surfaces, clear typography, and a few personal details. Clay-like depth is used for navigation and content cards, not every element. The visual system should feel considered and tactile without becoming glossy, crowded, or difficult to read.

All personal details below are replaceable placeholders. Do not publish invented roles, awards, clients, dates, project outcomes, or contact details.

## Landing page structure

1. **Floating navigation** — ED wordmark, Home, About, Projects, Skills, Contact, CV, and the theme switch.
2. **Hero / introduction** — Edmark’s grounded headline, availability, a short editable introduction, project and resume actions, social links, and a replaceable profile visual.
3. **Technical highlights** — Backend, IT support, Networking, and Systems as compact visual tags.
4. **Featured projects** — three image-led project placeholders and a link to the full, filterable work gallery.
5. **What I work on** — Software development, IT support, and Infrastructure.
6. **Recent experience** — Internship, project leadership, and freelance placeholders. Replace titles, organizations, and dates with accurate details.
7. **Contact CTA** — a warm invitation, social links, and a disabled resume download until a real PDF is added at `public/resume.pdf`.
8. **Footer** — route navigation, replaceable social URLs, and copyright.

The hero headline is: “I build software, troubleshoot systems, and turn technical problems into solutions.” The `/work`, `/explore`, and `/contact` routes remain available; the home page links to the personal-notes route rather than repeating its content.

## Design tokens

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--canvas` | `#F2F5FF` | `#11182B` | Page background |
| `--surface` | `#F8FAFF` | `#18223B` | Raised card and navigation surface |
| `--surface-raised` | `#FFFFFF` | `#202C49` | Highest-contrast surface |
| `--ink-strong` | `#192648` | `#F5F6FF` | Headings and primary text |
| `--body` | `#3F4F73` | `#D1D9F0` | Body copy |
| `--muted` | `#526181` | `#AAB8DA` | Secondary labels |
| `--accent` | `#4A6CF2` | `#A4B4FF` | Accent details |
| `--accent-soft` | `#E5EBFF` | `#29375C` | Selected and highlighted surfaces |
| `--line` | `#DCE4F6` | `#304064` | Borders and dividers |

Use Plus Jakarta Sans for interface and display text, with JetBrains Mono for small metadata. The spacing scale is based on 4px; cards use generous padding and 18–28px radii. Shadows are broad and low contrast, with dark-mode values adjusted for dark surfaces.

## Responsive behavior

- **375px:** Stack hero copy before the profile visual, collapse project and work-area cards to one column, and keep navigation behind a labeled menu button.
- **768px:** Use two-column project and work-area grids. Keep the hero balanced without placing art over copy.
- **1440px:** Use the full desktop hero and three-column featured-project grid, with a centered content width capped at 1180px.
- Keep all content in normal document flow. Decorative rings must not obscure text or controls, and the layout must not depend on hover.

## Motion and interaction

- The profile visual has a restrained, 24px total vertical scroll-parallax range. It is disabled when `prefers-reduced-motion` is enabled.
- Keep hover transitions small and gradual. Avoid perpetual background animation, springy movement, and motion that competes with reading.
- Use smooth anchor scrolling when motion is allowed; switch it off for reduced-motion preferences.
- The mobile menu communicates its expanded state. Project filters use buttons and expose the selected category with `aria-pressed`.
- The theme switch persists the selected light/dark theme locally and applies to all public routes.

## Accessibility and performance

- Maintain one page-level heading, semantic sections, logical heading order, visible focus, and descriptive links.
- Use accessible contrast for body and secondary text on both themes; do not rely on color alone for selected filters.
- Use descriptive alt text for content images and useful placeholder descriptions for replaceable illustrations.
- This is a client-rendered Vite + React app. Keep interactive state focused in the relevant components and preserve direct route navigation.
- Use optimized local art and descriptive alt text. The profile image is prioritized; below-the-fold project art is lazy-loaded.
- Check layout at 375px, 768px, and 1440px. Run lint and a production build; a Lighthouse 90+ score is a target, not a guarantee.

## Admin scope

There is no admin application, CMS, authentication, or admin API in this repository. This design currently covers the public portfolio only; apply the same tokens to an admin interface if one is added later.
