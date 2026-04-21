# TSR — UI Design Specification

## Read This Before Writing Any UI Code

This file defines the visual language, component patterns, and interaction standards for the TSR frontend. Every component, page, and interaction must align with this spec. Do not default to generic patterns — this system is used by senior government officials and must feel authoritative, precise, and clean.

---

## Audience & Tone

- **Users:** Group Director, Department Heads, Unit Heads — senior civil servants in a government revenue agency
- **Context:** Internal reporting and transformation management tool, used daily for structured work submissions, reviews, and initiative tracking
- **Tone:** Refined institutional. Clean government intelligence dashboard — serious, structured, information-forward. Nothing decorative that doesn't earn its place.
- **NOT:** A startup SaaS app, a consumer product, a dark-mode AI dashboard, or anything that looks like it came from a generic template

---

## Aesthetic Direction

**Controlled density with editorial precision.**

The interface feels like a well-designed government briefing document brought to life on screen. Light surfaces, strong typographic hierarchy, one sharp functional accent colour. Data is the hero — the UI frames it without competing.

Key characteristics:
- Light base with clean white cards — not a dark-mode app
- Strong typographic hierarchy carries the user through the page
- NRS Red as the single accent colour — used purposefully, never decoratively
- Deep navy sidebar creates a clear structural anchor without feeling heavy
- Subtle depth through borders and layering, not gradients or shadows
- Tables and data displays that are genuinely readable
- Micro-interactions that feel precise and efficient

---

## Typography

```
Display / headings:  Syne           (600, 700, 800)
Body / UI text:      DM Sans        (300, 400, 500, 600)
Monospace:           JetBrains Mono (400, 500) — IDs, timestamps, codes
```

| Element            | Font           | Weight | Size                        |
| ------------------ | -------------- | ------ | --------------------------- |
| Page titles        | Syne           | 700    | 24–28px                     |
| Section headings   | Syne           | 600    | 18–20px                     |
| Card titles        | DM Sans        | 600    | 15px                        |
| Body text          | DM Sans        | 400    | 14px                        |
| Labels / metadata  | DM Sans        | 500    | 11–12px, UPPERCASE, tracked |
| Timestamps / IDs   | JetBrains Mono | 400    | 11–12px                     |

**Never use:** Inter, Roboto, Arial, or system-ui as the primary typeface.

---

## Colour System

```css
:root {
  /* Surfaces — light theme */
  --color-bg-base:       #F2F3F5;   /* app background */
  --color-bg-surface:    #FFFFFF;   /* cards, panels */
  --color-bg-elevated:   #FFFFFF;   /* inputs, dropdowns */
  --color-bg-subtle:     #EAECF0;   /* hover states, table headers, subtle fills */

  /* Borders */
  --color-border:        #DDE0E8;
  --color-border-strong: #C4C8D4;

  /* Text */
  --color-text-primary:  #111827;
  --color-text-secondary:#4B5563;
  --color-text-muted:    #9CA3AF;
  --color-text-inverse:  #FFFFFF;

  /* Accent — NRS Red */
  --color-accent:        #C41230;
  --color-accent-dim:    rgba(196, 18, 48, 0.08);
  --color-accent-hover:  #A50F28;

  /* Semantic */
  --color-success:       #059669;
  --color-warning:       #D97706;
  --color-danger:        #DC2626;
  --color-info:          #2563EB;

  /* RAG status */
  --color-rag-green:     #059669;
  --color-rag-amber:     #D97706;
  --color-rag-red:       #DC2626;

  /* Status badge fills */
  --color-status-draft:      #F3F4F6;
  --color-status-submitted:  rgba(37, 99, 235, 0.08);
  --color-status-reviewed:   rgba(5, 150, 105, 0.08);
  --color-status-returned:   rgba(220, 38, 38, 0.08);

  /* Sidebar — deep navy */
  --sidebar-width:       240px;
  --sidebar-bg:          #18202E;
  --sidebar-border:      #242D40;
}
```

**Theme:** Light by default. Do not build a dark mode unless explicitly requested.

---

## Layout

### Shell Structure

```
┌──────────────────────────────────────────────────────────┐
│  SIDEBAR (240px fixed)  │  MAIN CONTENT AREA              │
│                         │                                 │
│  Logo / App name        │  Top bar (breadcrumb +          │
│  ─────────────────      │  notifications + user)          │
│  Nav groups + items     │  ──────────────────────         │
│                         │  Page content (max 1200px)      │
│  ─────────────────      │                                 │
│  User info + logout     │                                 │
└──────────────────────────────────────────────────────────┘
```

- Sidebar: fixed, never collapsible on desktop, deep navy (`#18202E`), red accent on active items
- Main content: max-width 1200px, centred within the content area
- Page header (title + subtitle + actions row): always at the top of content
- Content padding: 32px horizontal, 28px vertical

### Grid

- 12-column grid within the content area
- Standard layouts: full-width, 2-col (6+6), 3-col (4+4+4), or asymmetric (8+4, 7+5)
- Stat/KPI cards always in a top row on dashboard pages

---

## Component Patterns

### Cards

```
background:    var(--color-bg-surface)
border:        1px solid var(--color-border)
border-radius: 8px
padding:       20px 24px
No box-shadow by default — border only
Hover (interactive): border-color → var(--color-border-strong), 150ms ease
```

### Stat / KPI Cards

```
Metric value:  Syne 700, 32px, var(--color-text-primary)
Label:         DM Sans 500, 11px, UPPERCASE, tracked, var(--color-text-muted)
Trend:         coloured icon + text, right-aligned
Accent border: 3px solid left edge in the relevant semantic colour
```

### Tables

```
Header:       DM Sans 500, 11px, UPPERCASE, tracked, var(--color-text-muted)
Header bg:    var(--color-bg-subtle)
Row border:   1px solid var(--color-border)
Row hover:    background var(--color-bg-subtle), 150ms ease
Cell padding: 12px 16px
No outer table border — contained within its card
Zebra striping: off
```

### Status Badges

```
Shape:   pill — border-radius 9999px
Padding: 3px 10px
Font:    DM Sans 500, 11px, UPPERCASE, tracked

DRAFT                    → bg var(--color-status-draft),     text var(--color-text-secondary)
SUBMITTED                → bg var(--color-status-submitted),  text var(--color-info)
DEPT_REVIEWED/GD_REVIEWED→ bg var(--color-status-reviewed),   text var(--color-success)
RETURNED                 → bg var(--color-status-returned),   text var(--color-danger)
OPEN                     → bg var(--color-status-reviewed),   text var(--color-success)
CLOSED                   → bg var(--color-status-draft),      text var(--color-text-muted)
```

### Initiative Status Badges

```
PIPELINE     → bg #F3F4F6,                      text var(--color-text-secondary)
ACTIVE       → bg rgba(37, 99, 235, 0.08),      text var(--color-info)
ON_HOLD      → bg rgba(217, 119, 6, 0.08),      text var(--color-warning)
COMPLETED    → bg rgba(5, 150, 105, 0.08),      text var(--color-success)
DISCONTINUED → bg rgba(220, 38, 38, 0.08),      text var(--color-danger)
```

### RAG Indicators

```
8px solid circle + label text
ON_TRACK  → var(--color-rag-green)  "On Track"
AT_RISK   → var(--color-rag-amber)  "At Risk"
DELAYED   → var(--color-rag-red)    "Delayed"
COMPLETED → var(--color-text-muted) "Completed"
Always show label alongside dot — never dot alone
```

### Buttons

```
Primary:
  bg: var(--color-accent), text: var(--color-text-inverse)
  hover: var(--color-accent-hover)
  border-radius: 6px, padding: 8px 16px
  font: DM Sans 500, 14px

Secondary:
  bg: transparent, border: 1px solid var(--color-border-strong)
  text: var(--color-text-primary)
  hover: bg var(--color-bg-subtle)

Danger:
  bg: transparent, border: 1px solid var(--color-danger)
  text: var(--color-danger)
  hover: bg var(--color-danger), text white

Icon button: 36×36px, border-radius 6px
No border-radius above 8px on any button
No gradient backgrounds
```

### Forms

```
Input / select / textarea:
  bg:            var(--color-bg-elevated)
  border:        1px solid var(--color-border)
  border-radius: 6px
  padding:       10px 14px
  font:          DM Sans 400, 14px, var(--color-text-primary)
  placeholder:   var(--color-text-muted)
  focus border:  var(--color-accent)

Label:      DM Sans 500, 11px, UPPERCASE, tracked, var(--color-text-secondary), above input
Error text: var(--color-danger), 12px, below input
Textarea:   min-height 100px, resize vertical only
```

### Drawers (slide-in panels)

```
Width:       384px (right-side only)
bg:          var(--color-bg-surface)
border-left: 1px solid var(--color-border)
z-index:     40 (backdrop z-30, sidebar z-20)
Backdrop:    fixed inset-0, bg black/50
Always rendered via React Portal to document.body
```

### Tabs

```
Underline style — no pill/filled tabs
Active:   border-bottom 2px solid var(--color-accent), text var(--color-text-primary), weight 500
Inactive: text var(--color-text-muted), hover text var(--color-text-secondary)
Tab bar:  border-bottom 1px solid var(--color-border), mb-6
```

### Progress Bars

```
Track:  var(--color-bg-subtle), border-radius 9999px, height 6px
Fill:   colour matches RAG status or accent
Label:  font-mono 11px, var(--color-text-muted), right of bar
```

### Sidebar Navigation

```
Item:        DM Sans 500, 14px, padding 10px 16px, border-radius 6px
Inactive:    text var(--color-text-secondary) on navy bg
Active:      bg var(--color-accent-dim), text var(--color-accent),
             border-left 2px solid var(--color-accent), pl 14px
Hover:       bg rgba(255,255,255,0.05) on the navy bg
Group label: DM Sans 500, 10px, UPPERCASE, tracked, var(--color-text-muted)
Icons:       16px, stroke 1.5, always left of label
```

### Empty States

```
Icon:    Lucide 20px stroke 1.5, var(--color-text-muted)
Heading: DM Sans 500, 15px, var(--color-text-secondary)
Body:    DM Sans 400, 13px, var(--color-text-muted)
Centred in container, py-16 minimum
No illustrations
```

---

## Motion & Interaction

- **Page entry:** fade-in — opacity 0→1 + translateY 8px→0, 200ms ease-out
- **Modals/drawers:** modal-in — opacity 0→1 + scale 0.97→1, 180ms ease-out
- **Card hover:** border-color 150ms ease
- **Button hover:** background 120ms ease
- **Skeleton:** shimmer 1.4s ease infinite across bg-surface → bg-subtle
- **Form submit:** inline spinner on button, never disable the whole form

No bounce, elastic, or spring animations.

---

## Page-Level Patterns

### Dashboard pages

- Top row: 4 stat cards
- Main: data table (8/12) + summary/activity panel (4/12)
- No pie charts — bars or numbers only

### Detail pages (e.g. Initiative Detail)

- Full-width header block: title, metadata, status badge, RAG, progress bar
- Tab strip below the header
- Tab content in main area below

### Registry / list pages

- Filter bar below page header
- Full-width table
- "New …" primary button top-right in page header

### Review pages

- Split: content 65% left, sticky review panel 35% right

### Admin pages

- List table with inline actions
- Drawers for create/edit — never full-page forms

---

## What Never to Do

- No dark backgrounds outside the sidebar and login left-panel
- No purple, violet, or blue-purple gradients
- No hero illustrations or stock SVG
- No rounded corners above 12px (except avatars)
- No glassmorphism
- No full-page spinners — skeleton screens only
- No colour used purely decoratively
- Never a pie chart
- Never nest cards inside cards
- Never hardcode hex values in component files — always reference CSS variables

---

## Iconography

Lucide React exclusively. UI icons: 16px, strokeWidth 1.5. Empty states: 20px. Never fill — stroke only.

---

## Accessibility Minimums

- All interactive elements keyboard-accessible
- Focus ring: 2px solid var(--color-accent), offset 2px
- Minimum contrast 4.5:1 for body text
- All inputs have associated `<label>`
- Status never conveyed by colour alone — always include text
- Icon-only buttons always have `aria-label`
