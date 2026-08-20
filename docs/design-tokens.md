# France Student Hub - Design Tokens Guide (Dark Mode)

This guide documents the semantic design tokens used in the premium dark theme. Use these tokens via CSS variables or Tailwind utility classes to maintain consistency and accessibility (WCAG AA compliant).

## Color Palette Tokens
All colors are defined using `oklch` for superior perceptual uniformity and high-end aesthetic.

| Token | OKLCH Value | CSS Variable | Tailwind Class | Usage |
|-------|-------------|--------------|----------------|-------|
| **Background** | `oklch(0.12 0.02 266)` | `--background` | `bg-background` | Root page background. |
| **Foreground** | `oklch(0.98 0.005 85)` | `--foreground` | `text-foreground` | Primary body text, high contrast. |
| **Surface** | `oklch(0.16 0.025 266)` | `--surface` | `bg-surface` | Elevated containers, cards, and sections. |
| **Brand** | `oklch(0.82 0.12 269)` | `--brand` | `text-brand` | Primary brand identification, focus rings, call-to-actions. |
| **Muted Foreground** | `oklch(0.72 0.02 266)` | `--muted-foreground` | `text-muted-foreground` | Secondary text, labels, and metadata. |
| **Border** | `oklch(0.35 0.02 266)` | `--border` | `border-border` | Standard dividers and card borders. |
| **Input** | `oklch(0.98 0.005 85)` | `--input` | `border-input` | Form input borders and interactive controls. |

## Usage Guidelines

### 1. Typography
*   **Primary Text:** Always use `--foreground`.
*   **Secondary/Muted Text:** Use `--muted-foreground`. This is optimized for readability against the dark background.
*   **Links:** Use `--brand` for links within text. Ensure `hover:underline` or `hover:opacity-80` for interactivity.

### 2. Interactive States
*   **Focus Visibility:** All interactive elements (`button`, `a`, `input`) must show the focus ring.
    *   *Default Focus:* `outline: 2px solid var(--color-ring); outline-offset: 2px;`
    *   *Dark Mode Focus:* Increased to `3px` width with a `6px` glow (`box-shadow`) using `color-mix(in oklch, var(--color-brand) 35%, transparent)`.
*   **Disabled States:** Apply `opacity-50` and `cursor-not-allowed`. Avoid changing the background to colors that reduce contrast below 3:1.

### 3. Borders & Dividers
*   Use `--border` for subtle separations.
*   For active or high-emphasis borders (like focused inputs), use `--brand`.

### 4. Accessibility Guardrails
*   **Contrast:** Maintain a minimum 4.5:1 ratio for body text (`--foreground` on `--background`).
*   **Interactive Elements:** Ensure focus indicators are never disabled. Our dark mode focus token is specifically hardened for high visibility.
