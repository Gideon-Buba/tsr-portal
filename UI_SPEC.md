# TSR — UI Design Specification

## Read This Before Writing Any UI Code
This file defines the visual language, component patterns, and design standards for the TSR frontend. Every component, page, and interaction must align with this spec. Do not default to generic patterns — this system is used by senior government officials and must feel authoritative, precise, and modern without being flashy.

---

## Audience & Tone
- **Users:** Group Director, Department Heads, Unit Heads — senior civil servants in a government revenue agency
- **Context:** Internal reporting tool, used daily for structured work submissions and review
- **Tone:** Refined institutional. Think a premium government intelligence dashboard — serious weight, quiet confidence, nothing decorative that doesn't earn its place
- **NOT:** A startup SaaS app, a consumer product, a purple-gradient AI dashboard, or anything that looks like it came from a template

---

## Aesthetic Direction
**Controlled density with editorial precision.**

The interface should feel like a well-designed government briefing document that came to life on screen. Clean, structured, information-forward. Data and content are the hero — the UI frames them without competing.

Key characteristics:
- Structured grid with intentional use of whitespace — not generous padding everywhere, but deliberate breathing room where it matters
- Strong typographic hierarchy carries the user through the page
- Muted base palette with one sharp functional accent
- Subtle depth through shadow and layering, not gradients
- Micro-interactions that feel precise and efficient, not playful
- Tables and data displays that are genuinely readable, not just present

---

## Typography

```css
/* Display / headings */
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&display=swap');

/* Body / UI text */
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap');

/* Monospace — for IDs, status codes, timestamps */
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap');
```

| Element | Font | Weight | Size |
|---|---|---|---|
| Page titles | Syne | 700 | 24–28px |
| Section headings | Syne | 600 | 18–20px |
| Card titles | DM Sans | 600 | 15px |
| Body text | DM Sans | 400 | 14px |
| Labels / metadata | DM Sans | 500 | 12px, uppercase, tracked |
| Timestamps / IDs | JetBrains Mono | 400 | 12px |

**Never use:** Inter, Roboto, Arial, system-ui as the primary typeface.

---

## Color System

```css
:root {
  /* Base surfaces */
  --color-bg-base:       #0F1117;   /* app background */
  --color-bg-surface:    #181C27;   /* cards, panels */
  --color-bg-elevated:   #1E2333;   /* modals, dropdowns */
  --color-bg-subtle:     #242840;   /* hover states, subtle fills */

  /* Borders */
  --color-border:        #2A2F45;
  --color-border-strong: #363C56;

  /* Text */
  --color-text-primary:  #E8EAF0;
  --color-text-secondary:#9BA3BF;
  --color-text-muted:    #5C6480;
  --color-text-inverse:  #0F1117;

  /* Accent — NRS institutional green */
  --color-accent:        #00C48C;
  --color-accent-dim:    #00C48C1A;
  --color-accent-hover:  #00D99A;

  /* Semantic — RAG status and system states */
  --color-success:       #00C48C;
  --color-warning:       #F5A623;
  --color-danger:        #E5534B;
  --color-info:          #4A9EFF;

  --color-rag-green:     #00C48C;
  --color-rag-amber:     #F5A623;
  --color-rag-red:       #E5534B;

  /* Status badge backgrounds */
  --color-status-draft:      #2A2F45;
  --color-status-submitted:  #4A9EFF1A;
  --color-status-reviewed:   #00C48C1A;
  --color-status-returned:   #E5534B1A;

  /* Sidebar */
  --sidebar-width:       240px;
  --sidebar-bg:          #0C0F1A;
  --sidebar-border:      #1E2333;
}
```

**Theme:** Dark by default. Do not build a light mode unless explicitly requested.

---

## Layout

### Shell Structure
```
┌─────────────────────────────────────────────────────┐
│  SIDEBAR (240px fixed)  │  MAIN CONTENT AREA         │
│                         │                            │
│  Logo / App name        │  Top bar (breadcrumb +     │
│  ─────────────────      │  user menu)                │
│  Nav items              │  ─────────────────────     │
│  (grouped by role)      │  Page content              │
│                         │                            │
│  ─────────────────      │                            │
│  User info (bottom)     │                            │
└─────────────────────────────────────────────────────┘
```

- Sidebar is fixed, never collapsible on desktop
- Main content max-width: 1200px, centered within the content area
- Page header (title + actions) always at top of content area
- Content padding: 32px horizontal, 28px vertical

### Grid
- 12-column grid within content area
- Standard card layout: full-width, or 2-col (6+6), or 3-col (4+4+4)
- Stat cards always in a row at the top of dashboard pages

---

## Component Patterns

### Cards
```
- Background: var(--color-bg-surface)
- Border: 1px solid var(--color-border)
- Border-radius: 8px
- Padding: 20px 24px
- No box-shadow by default — use border only
- Hover (interactive cards): border-color transitions to var(--color-border-strong)
```

### Stat / KPI Cards
```
- Large metric value: Syne 700, 32px, var(--color-text-primary)
- Label: DM Sans 500 12px uppercase tracked, var(--color-text-muted)
- Trend indicator: colored arrow + percentage, right-aligned
- Accent left border (3px) in the relevant semantic color
```

### Tables
```
- Header: DM Sans 500 11px uppercase tracked, var(--color-text-muted)
- Header bg: var(--color-bg-subtle)
- Row border: 1px solid var(--color-border)
- Row hover: background var(--color-bg-subtle)
- Cell padding: 12px 16px
- No outer border on the table itself — let it breathe
- Zebra striping: off by default
```

### Status Badges
```
- Pill shape: border-radius 100px
- Padding: 3px 10px
- Font: DM Sans 500 11px uppercase tracked
- Use semantic background + text color pairs:
    DRAFT      → bg: var(--color-status-draft),     text: var(--color-text-secondary)
    SUBMITTED  → bg: var(--color-status-submitted),  text: var(--color-info)
    REVIEWED   → bg: var(--color-status-reviewed),   text: var(--color-success)
    RETURNED   → bg: var(--color-status-returned),   text: var(--color-danger)
```

### RAG Indicators
```
- Solid filled circle (8px) + label text
- ON_TRACK  → var(--color-rag-green)
- AT_RISK   → var(--color-rag-amber)
- DELAYED   → var(--color-rag-red)
- COMPLETED → var(--color-text-muted)
- Always show label text alongside the dot — never dot alone
```

### Buttons
```
Primary:
  bg: var(--color-accent), text: var(--color-text-inverse)
  hover: var(--color-accent-hover)
  border-radius: 6px, padding: 8px 16px
  font: DM Sans 500 14px

Secondary:
  bg: transparent, border: 1px solid var(--color-border-strong)
  text: var(--color-text-primary)
  hover: bg var(--color-bg-subtle)

Danger:
  bg: transparent, border: 1px solid var(--color-danger)
  text: var(--color-danger)
  hover: bg var(--color-danger), text: white

- No border-radius above 8px on any button
- No gradient backgrounds on buttons
- Icon buttons: 36px × 36px square with 6px border-radius
```

### Forms
```
- Input bg: var(--color-bg-elevated)
- Input border: 1px solid var(--color-border)
- Input border (focused): var(--color-accent)
- Input border-radius: 6px
- Label: DM Sans 500 12px, var(--color-text-secondary), above the input
- Error text: var(--color-danger), 12px, below the input
- Textarea: min-height 100px, resize vertical only
- Select: styled to match inputs — no browser default dropdowns
```

### Sidebar Navigation
```
- Item: DM Sans 500 14px, padding 10px 16px, border-radius 6px
- Inactive: var(--color-text-secondary)
- Active: bg var(--color-accent-dim), text var(--color-accent), left border 2px var(--color-accent)
- Hover: bg var(--color-bg-subtle), text var(--color-text-primary)
- Group label: DM Sans 500 10px uppercase tracked, var(--color-text-muted), padding 16px 16px 6px
- Icons: 16px, always left of label, never solo
```

---

## Motion & Interaction

- **Page transitions:** Fade in (opacity 0→1) + slight translate Y (8px→0), duration 200ms ease-out
- **Card hover:** border-color transition 150ms ease
- **Button hover:** background transition 120ms ease
- **Sidebar active state:** background transition 150ms ease
- **Modals:** Fade in + scale (0.97→1), 180ms ease-out
- **Loading states:** Skeleton screens, not spinners, for content areas. Use a subtle shimmer animation across the skeleton.
- **Form submission:** Button shows inline loading state (spinner replaces icon), never disables the whole form

**No bounce, elastic, or spring animations.** This is not a consumer app.

---

## Page-Specific Guidance

### GD Dashboard
- Top row: 4 stat cards (Total Reports, Submitted, Pending Review, Departments at Risk)
- Below: Department status grid — one row per department showing RAG, submission progress bar, last activity
- Right panel (or below on smaller screens): Recent activity feed — timestamped log of submissions and reviews
- No pie charts. Use horizontal bar charts for progress, line charts for trends over periods.

### Report Submission (Unit Head)
- Stepped form — one section at a time, progress indicator at top
- Each step maps to a content section (e.g. "Initiatives", "Risks", "Milestones")
- Inline validation — don't wait for submit to show errors
- Auto-save draft every 30 seconds, show last saved timestamp
- Submit button only enabled when all required fields are filled

### Review View (Dept Head / GD)
- Split layout: report content (left, ~65%) + review panel (right, ~35%)
- Review panel is sticky — stays visible as user scrolls through the report
- Review panel contains: status badge, reviewer decision buttons (Approve / Return), comment textarea, previous review history
- Returned reports highlight the reviewer comment prominently at top of the report

### Admin — User Management
- Table view of all users with columns: Name, Role, Department/Unit, Status, Last Login, Actions
- Inline status toggle (Activate / Deactivate)
- "Invite User" button opens a right-side drawer (not a modal) with the provisioning form

---

## What to Never Do
- No purple, violet, or blue-purple gradients anywhere
- No hero illustrations or stock-art-style SVG figures
- No rounded corners above 12px (except avatar images)
- No glassmorphism or frosted glass effects
- No full-page loading spinners — use skeleton screens
- No tooltip-only affordances — all interactive elements must have visible labels
- No card hover effects that lift the card with a large drop shadow
- No color used purely for decoration — every color must carry meaning
- Never use a pie chart — use bar charts or numerical stats instead
- Never nest cards inside cards

---

## Iconography
Use **Lucide React** exclusively. Size: 16px for UI icons, 20px for empty states. Stroke width: 1.5px. Never fill icons — always stroke only.

---

## Accessibility Minimums
- All interactive elements keyboard accessible
- Focus ring: 2px solid var(--color-accent), offset 2px
- Minimum contrast ratio 4.5:1 for body text
- All form inputs have associated labels
- Status information never conveyed by color alone — always include text label
