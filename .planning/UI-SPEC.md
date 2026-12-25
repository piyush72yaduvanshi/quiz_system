---
phase: "ui-redesign"
slug: "quizmaster-professional-ui"
status: approved
shadcn_initialized: false
preset: "vercel-linear-minimal"
created: "2026-12-25"
---

# QuizMaster — UI Design Contract (GSD UI-SPEC)

> Guided by **gsd-ui-phase / 6-pillar UI audit** and **modern-web-guidance-plugin** (Google Chrome/Edge web platform standards).

## 1. Visual Direction
**Aesthetic:** Calm, editorial, high-contrast academic SaaS (Linear / Vercel / Notion precision).
No garish full-width purple/indigo gradients, no muddy slate-blue dark mode, no clutter.

## 2. Color System (60 / 30 / 10 Rule)
| Role | Light Mode | Dark Mode | Usage |
|------|------------|-----------|-------|
| Dominant (60%) | `#FAFAFA` | `#09090B` | Page canvas |
| Secondary (30%) | `#FFFFFF` / `#F4F4F5` | `#111113` / `#18181B` | Cards, sidebar, header, subtle wells |
| Border Hairline | `#E4E4E7` | `#27272A` | 1px crisp dividers & card edges |
| Primary Ink | `#09090B` | `#FAFAFA` | Headings, primary buttons, strong values |
| Secondary Ink | `#52525B` | `#A1A1AA` | Body copy, metadata, labels |
| Accent (10%) | `#2563EB` | `#3B82F6` | Active indicators, focus rings, charts, key links |
| Semantic Success | `#059669` | `#10B981` | Passed, correct, saved, healthy |
| Semantic Warning | `#D97706` | `#F59E0B` | Medium difficulty, flagged, low time |
| Destructive | `#E11D48` | `#F43F5E` | Failed, delete, critical timer |

## 3. Typography
- **Display & Headings:** `Plus Jakarta Sans` (weights 600–800, tight `-0.025em` tracking, `text-wrap: balance`)
- **UI & Body:** `Inter` (weights 400–600, `text-wrap: pretty`)
- **Monospace / Numeric:** `JetBrains Mono` (`font-variant-numeric: tabular-nums` on timers, scores, KPIs, and table values)

## 4. Modern Web Guidance Features Applied
- Native `color-scheme: light` / `color-scheme: dark`
- `text-wrap: balance` on headings & `text-wrap: pretty` on body copy
- Native `scrollbar-width: thin` + `scrollbar-color`
- `oklch()` / `color-mix()` subtle focus rings & surfaces
- `tabular-nums` for zero layout jitter on live countdown timers
- `prefers-reduced-motion` safety
- Proper `id`, `name`, `htmlFor`, and `autoComplete` on auth forms

## 5. 6-Pillar Audit Target
- Copywriting: 4/4 (clear, concise action-oriented copy)
- Visuals: 4/4 (crisp hairline depth, cohesive SVG icons, balanced whitespace)
- Color: 4/4 (strict 60/30/10 zinc + obsidian + cobalt accent)
- Typography: 4/4 (3-font hierarchy with balanced wrapping & tabular numerals)
- Spacing: 4/4 (strict 4px/8px rhythm)
- Experience Design: 4/4 (autosave, keyboard shortcuts, dark/light sync, responsive)
