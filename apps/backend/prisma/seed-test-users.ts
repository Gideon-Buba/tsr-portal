/**
 * Seeds test users for the Strategic Initiatives module.
 * Run after migrate dev:
 *   yarn ts-node prisma/seed-test-users.ts
 *
 * Users created:
 *   si.head@nrs.gov.ng   / TestPass1!  — DEPT_HEAD, Strategic Initiatives
 *   cm.head@nrs.gov.ng   / TestPass1!  — DEPT_HEAD, Change Management
 *   gd2@nrs.gov.ng       / TestPass1!  — GD (second GD for review testing)
 */
import 'dotenv/config'
import { PrismaClient, UserRole, UserStatus } from '@prisma/client'
import * as argon2 from 'argon2'

const prisma = new PrismaClient()

const PASSWORD = 'TestPass1!'

const USERS: Array<{
  full_name: string
  email: string
  role: UserRole
  dept_name?: string
}> = [
  {
    full_name: 'Adaeze Okonkwo',
    email: 'si.head@nrs.gov.ng',
    role: UserRole.DEPT_HEAD,
    dept_name: 'Strategic Initiatives',
  },
  {
    full_name: 'Musa Bello',
    email: 'cm.head@nrs.gov.ng',
    role: UserRole.DEPT_HEAD,
    dept_name: 'Change Management',
  },
  {
    full_name: 'Ngozi Eze',
    email: 'gd2@nrs.gov.ng',
    role: UserRole.GD,
  },
]

async function main() {
  const password_hash = await argon2.hash(PASSWORD)

  for (const u of USERS) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } })
    if (existing) {
      console.log(`  Skip — ${u.email} already exists`)
      continue
    }

    let department_id: string | undefined
    if (u.dept_name) {
      const dept = await prisma.department.findUnique({ where: { name: u.dept_name } })
      if (!dept) throw new Error(`Department "${u.dept_name}" not found — run seed.ts first`)
      department_id = dept.id
    }

    const user = await prisma.user.create({
      data: {
        full_name: u.full_name,
        email: u.email,
        password_hash,
        role: u.role,
        status: UserStatus.ACTIVE,
        department_id,
      },
    })

    console.log(`✓ Created  ${user.email}  (${user.role}${u.dept_name ? ` — ${u.dept_name}` : ''})`)
  }

  console.log(`\nAll users use password: ${PASSWORD}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
