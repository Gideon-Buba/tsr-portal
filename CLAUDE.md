# TSR — Transformation & Strategy Reporting Portal

## What This Is

TSR is an internal reporting and review portal for the Transformation & Strategy Group of the Nigeria Revenue Service (NRS). It is not a public-facing app — all users are provisioned by an admin. The system allows department and unit heads to submit structured periodic reports, department heads to review unit submissions, and the Group Director (GD) to get a consolidated live view across all 5 departments with export capability.

---

## Tech Stack

- **Monorepo** — one repo, two apps
- **Backend:** NestJS + TypeScript + Prisma + PostgreSQL
- **Frontend:** React + TypeScript + Vite
- **Package structure:** `apps/backend` and `apps/frontend`
- **Package names:** `@tsr/backend` and `@tsr/frontend`
- **Code standard:** Strictly typed throughout — no `any`, no implicit types. All DTOs use `class-validator`. All Prisma models are fully typed at the service layer.

---

## Org Structure (Seed This Exactly)

```
Group: Transformation & Strategy
  ├── Department: Strategic Initiatives
  │     (no units — the department head reports directly)
  │
  ├── Department: Change Management
  │     ├── Unit: Enterprise Adoption
  │     └── Unit: Communications, Culture & Behaviour Reinforcement
  │
  ├── Department: Planning & Strategy
  │     ├── Unit: Corporate Strategy & Enterprise Coordination
  │     └── Unit: Event Management
  │
  ├── Department: Monitoring & Evaluation
  │     ├── Unit: Enterprise Performance Management
  │     ├── Unit: Evaluation & Rewards
  │     └── Unit: Organisational Health
  │
  └── Department: Single Window Operations
        (no units — the department head reports directly)
```

---

## User Roles & Access

| Role        | Scope                                                                            |
| ----------- | -------------------------------------------------------------------------------- |
| `ADMIN`     | Full access — manages users, periods, org structure                              |
| `GD`        | Read all departments, review all reports, export consolidated reports            |
| `DEPT_HEAD` | Submit reports for their department, review unit reports within their department |
| `UNIT_HEAD` | Submit reports for their unit only                                               |

- No self-signup. Admin provisions every user and the system sends an invite email with a one-time token link (expires 72hrs).
- A `DEPT_HEAD` is assigned to a `department`. A `UNIT_HEAD` is assigned to a `unit`. Role + org position together define what they can see and do.
- Strategic Initiatives and Single Window Operations have no units — their department head submits directly at the department level.

---

## Onboarding Flow

```
Admin creates user (name, email, role, dept/unit assignment)
  → system generates invite token (hashed, stored on user record)
    → invite email sent with one-time link
      → user sets password, account becomes ACTIVE
        → user lands in a view pre-scoped to their position
```

---

## Core Data Model

### Org

- `group` → `department` → `unit` (3-level hierarchy)

### Users

- `user` table with fields: `id`, `full_name`, `email`, `password_hash`, `role`, `status` (INVITED | ACTIVE | DEACTIVATED), `department_id` (nullable), `unit_id` (nullable), `invite_token` (nullable, hashed), `invite_expires_at`, `last_login_at`
- `invitation` table for audit: who was invited, by whom, when accepted

### Reporting

- `reporting_period` — created by Admin/GD, status: OPEN | CLOSED
- `report` — one per unit (or dept for depts without units) per period. UNIQUE(period_id, unit_id). Status flow: DRAFT → SUBMITTED → DEPT_REVIEWED → GD_REVIEWED, with RETURNED possible at each review stage
- `report_review` — one record per review action (DEPT_HEAD or GD), captures decision (APPROVED | RETURNED) and comment. UNIQUE(report_id, role)

### Typed Content Tables (all FK → report.id)

Each department type populates different content tables:

**Strategic Initiatives**

- `initiative_entry` (name, sponsor, rag_status, percent_complete, target_date)
- `initiative_milestone` (FK → initiative_entry)
- `initiative_risk` (FK → initiative_entry, severity, status)

**Change Management**

- `change_activity_entry` (type: TRAINING | ENGAGEMENT | COMMUNICATION | CAPACITY_BUILDING | OTHER, reach, status)
- `adoption_record` (directorate, readiness_level: LOW | MEDIUM | HIGH, barriers, interventions)

**Planning & Strategy**

- `planning_deliverable` (type: STRATEGY_DOCUMENT | ANNUAL_PLAN | BRIEF | REPORT | OTHER, status)
- `event_entry` (type: TOWN_HALL | RETREAT | LEADERSHIP_FORUM | CROSS_DIRECTORATE | OTHER, attendee_count, outcomes, action_items)

**Monitoring & Evaluation**

- `kpi_entry` (metric_name, target, actual, unit_label, trend: UP | DOWN | STABLE)
- `evaluation_entry` (programme_name, evaluation_type: PROCESS | IMPACT | BENEFITS_REALISATION, findings, status)
- `org_health_entry` (dimension, score nullable, assessment, recommendations)

**Single Window Operations**

- `sw_operational_entry` (metric_name, value, unit_label, notes)
- `sw_issue_entry` (title, severity: LOW | MEDIUM | HIGH | CRITICAL, status: OPEN | RESOLVED | ESCALATED)

---

## NestJS Module Structure

```
apps/backend/src/
  ├── auth/           -- login, invite token validation, password setup
  ├── users/          -- user CRUD, invite flow, role management
  ├── org/            -- group, department, unit — seed data, read endpoints
  ├── periods/        -- reporting period management (ADMIN/GD only)
  ├── reports/        -- report container CRUD, status transitions
  ├── reviews/        -- review workflow (dept head, GD)
  ├── content/        -- all typed content tables, organised by dept type
  │     ├── initiatives/
  │     ├── change-management/
  │     ├── planning/
  │     ├── monitoring/
  │     └── single-window/
  ├── dashboard/      -- GD consolidated view, aggregations
  ├── export/         -- PDF/Word report generation
  └── prisma/         -- PrismaService, PrismaModule
```

---

## Key Business Rules (Always Enforce)

- A report cannot be submitted after the period deadline has passed unless the GD overrides it
- A unit head can only see and edit their own unit's report
- A dept head can see all unit reports in their department but cannot edit them — only review
- The GD can see everything across all 5 departments
- A RETURNED report goes back to DRAFT and the unit/dept head must resubmit
- When a period is opened, draft reports are auto-generated for every active unit and dept-level submitter (depts with no units)
- Deactivated users cannot log in but their historical report data is retained

---

## Naming & Code Conventions

- Use `camelCase` for TypeScript variables and functions
- Use `PascalCase` for classes, interfaces, enums, and types
- Use `snake_case` for Prisma schema field names and DB columns
- Prefix all enums with their context, e.g. `ReportStatus`, `UserRole`, `RagStatus`
- DTOs live in a `dto/` folder inside each module
- Never use `any` — use `unknown` and narrow, or define a proper type
- All service methods must have explicit return types
- Prisma calls happen only inside service files, never in controllers

---

## Build Strategy

This system is being built module by module, department by department. Do not scaffold
or stub out future modules in advance. Complete one module fully before moving to the next.

### Build Order

1. Strategic Initiatives ← current
2. Monitoring & Evaluation
3. Planning & Strategy
4. Change Management
5. Single Window Operations

### Definition of "Complete" for a Module

- Prisma schema updated and migrated
- NestJS module with all service methods, controllers, and DTOs
- Strictly typed throughout — no `any`, no untyped returns
- Frontend pages and components for that department's workflows
- Connected to auth — role-based access enforced at the API and UI level

### What TSR Actually Is

TSR is a Transformation Management System — not just a reporting tool.
Reporting is an output. The real functions are initiative lifecycle management,
change intervention tracking, strategic document and event management,
KPI and evaluation case management, and operational platform monitoring.
Each department has live operational workflows that feed into each other.
