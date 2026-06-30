/**
 * Seeds all test users needed for end-to-end testing.
 * Safe to run multiple times — skips users that already exist.
 *
 *   cd apps/backend
 *   yarn ts-node prisma/seed-e2e.ts
 *
 * Users created:
 *
 *   ADMIN
 *     admin@nrs.gov.ng         / TestPass1!
 *
 *   GD (already created by bootstrap-user / reset-gd-user)
 *     gd@nrs.gov.ng            / Admin1234!   ← created by bootstrap-user.ts
 *
 *   DEPT_HEAD (one per department)
 *     si.head@nrs.gov.ng       / TestPass1!   D/H Strategic Initiatives
 *     cm.head@nrs.gov.ng       / TestPass1!   Change Management
 *     ps.head@nrs.gov.ng       / TestPass1!   Planning & Strategy
 *     me.head@nrs.gov.ng       / TestPass1!   Monitoring & Evaluation
 *     sw.head@nrs.gov.ng       / TestPass1!   Single Window Operations
 *
 *   UNIT_HEAD (one per unit)
 *     ea.head@nrs.gov.ng       / TestPass1!   Enterprise Adoption
 *     cc.head@nrs.gov.ng       / TestPass1!   Communications, Culture & Behaviour Reinforcement
 *     cs.head@nrs.gov.ng       / TestPass1!   Corporate Strategy & Enterprise Coordination
 *     ev.head@nrs.gov.ng       / TestPass1!   Event Management
 *     ep.head@nrs.gov.ng       / TestPass1!   Enterprise Performance Management
 *     er.head@nrs.gov.ng       / TestPass1!   Evaluation & Rewards
 *     oh.head@nrs.gov.ng       / TestPass1!   Organisational Health
 */

import 'dotenv/config'
import { PrismaClient, UserRole, UserStatus } from '@prisma/client'
import * as argon2 from 'argon2'

const prisma = new PrismaClient()

const GD_PASS    = 'Admin1234!'
const TEST_PASS  = 'TestPass1!'

interface UserSpec {
  full_name: string
  email: string
  role: UserRole
  password: string
  dept_name?: string
  unit_name?: string
}

const USERS: UserSpec[] = [
  // Admin
  {
    full_name: 'System Admin',
    email:     'admin@nrs.gov.ng',
    role:      UserRole.ADMIN,
    password:  TEST_PASS,
  },

  // Group Director — only create if not already there
  {
    full_name: 'Group Director',
    email:     'gd@nrs.gov.ng',
    role:      UserRole.GD,
    password:  GD_PASS,
  },

  // Department Heads
  {
    full_name: 'Adaeze Okonkwo',
    email:     'si.head@nrs.gov.ng',
    role:      UserRole.DEPT_HEAD,
    password:  TEST_PASS,
    dept_name: 'D/H Strategic Initiatives',
  },
  {
    full_name: 'Musa Bello',
    email:     'cm.head@nrs.gov.ng',
    role:      UserRole.DEPT_HEAD,
    password:  TEST_PASS,
    dept_name: 'Change Management',
  },
  {
    full_name: 'Oluwaseun Adeyemi',
    email:     'ps.head@nrs.gov.ng',
    role:      UserRole.DEPT_HEAD,
    password:  TEST_PASS,
    dept_name: 'Planning & Strategy',
  },
  {
    full_name: 'Aisha Musa',
    email:     'me.head@nrs.gov.ng',
    role:      UserRole.DEPT_HEAD,
    password:  TEST_PASS,
    dept_name: 'Monitoring & Evaluation',
  },
  {
    full_name: 'Chidi Okafor',
    email:     'sw.head@nrs.gov.ng',
    role:      UserRole.DEPT_HEAD,
    password:  TEST_PASS,
    dept_name: 'Single Window Operations',
  },

  // Unit Heads — Change Management
  {
    full_name: 'Fatima Suleiman',
    email:     'ea.head@nrs.gov.ng',
    role:      UserRole.UNIT_HEAD,
    password:  TEST_PASS,
    unit_name: 'Enterprise Adoption',
  },
  {
    full_name: 'Kelechi Ibrahim',
    email:     'cc.head@nrs.gov.ng',
    role:      UserRole.UNIT_HEAD,
    password:  TEST_PASS,
    unit_name: 'Communications, Culture & Behaviour Reinforcement',
  },

  // Unit Heads — Planning & Strategy
  {
    full_name: 'Emeka Nwosu',
    email:     'cs.head@nrs.gov.ng',
    role:      UserRole.UNIT_HEAD,
    password:  TEST_PASS,
    unit_name: 'Corporate Strategy & Enterprise Coordination',
  },
  {
    full_name: 'Ngozi Eze',
    email:     'ev.head@nrs.gov.ng',
    role:      UserRole.UNIT_HEAD,
    password:  TEST_PASS,
    unit_name: 'Event Management',
  },

  // Unit Heads — Monitoring & Evaluation
  {
    full_name: 'Tunde Bakare',
    email:     'ep.head@nrs.gov.ng',
    role:      UserRole.UNIT_HEAD,
    password:  TEST_PASS,
    unit_name: 'Enterprise Performance Management',
  },
  {
    full_name: 'Amaka Eze',
    email:     'er.head@nrs.gov.ng',
    role:      UserRole.UNIT_HEAD,
    password:  TEST_PASS,
    unit_name: 'Evaluation & Rewards',
  },
  {
    full_name: 'Seun Oladele',
    email:     'oh.head@nrs.gov.ng',
    role:      UserRole.UNIT_HEAD,
    password:  TEST_PASS,
    unit_name: 'Organisational Health',
  },
]

async function main() {
  // Pre-load all depts and units so we can resolve names to IDs
  const departments = await prisma.department.findMany()
  const units       = await prisma.unit.findMany()

  const deptByName = new Map(departments.map((d) => [d.name, d]))
  const unitByName = new Map(units.map((u) => [u.name, u]))

  for (const spec of USERS) {
    const existing = await prisma.user.findUnique({ where: { email: spec.email } })
    if (existing) {
      console.log(`  skip  ${spec.email} — already exists`)
      continue
    }

    let department_id: string | undefined
    let unit_id: string | undefined

    if (spec.dept_name) {
      const dept = deptByName.get(spec.dept_name)
      if (!dept) {
        console.warn(`  WARN  Department "${spec.dept_name}" not in DB — run seed.ts first`)
        continue
      }
      department_id = dept.id
    }

    if (spec.unit_name) {
      const unit = unitByName.get(spec.unit_name)
      if (!unit) {
        console.warn(`  WARN  Unit "${spec.unit_name}" not in DB — run seed.ts first`)
        continue
      }
      unit_id       = unit.id
      department_id = unit.department_id  // also set dept for the unit head
    }

    const password_hash = await argon2.hash(spec.password)

    const user = await prisma.user.create({
      data: {
        full_name:     spec.full_name,
        email:         spec.email,
        password_hash,
        role:          spec.role,
        status:        UserStatus.ACTIVE,
        department_id,
        unit_id,
      },
    })

    const scope = spec.unit_name ?? spec.dept_name ?? 'Global'
    console.log(`  ✓     ${user.email.padEnd(30)} ${user.role.padEnd(10)} ${scope}`)
  }

  console.log('\nDone. Credentials:')
  console.log(`  gd@nrs.gov.ng      →  ${GD_PASS}`)
  console.log(`  all others         →  ${TEST_PASS}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
