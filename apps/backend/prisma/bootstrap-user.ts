/**
 * Creates the first GD user directly — bypasses the invite flow.
 * Run once: npx ts-node -e "require('./prisma/bootstrap-user')"
 * or:       yarn ts-node prisma/bootstrap-user.ts
 */
import 'dotenv/config'
import { PrismaClient, UserRole, UserStatus } from '@prisma/client'
import * as argon2 from 'argon2'

const prisma = new PrismaClient()

const EMAIL    = 'gd@nrs.gov.ng'
const PASSWORD = 'Admin1234!'
const NAME     = 'Group Director'
const ROLE     = UserRole.GD

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: EMAIL } })
  if (existing) {
    console.log(`User ${EMAIL} already exists (status: ${existing.status}). Nothing created.`)
    return
  }

  const password_hash = await argon2.hash(PASSWORD)
  const user = await prisma.user.create({
    data: {
      full_name:    NAME,
      email:        EMAIL,
      password_hash,
      role:         ROLE,
      status:       UserStatus.ACTIVE,
    },
  })

  console.log('✓ User created')
  console.log(`  Email:    ${user.email}`)
  console.log(`  Password: ${PASSWORD}`)
  console.log(`  Role:     ${user.role}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
