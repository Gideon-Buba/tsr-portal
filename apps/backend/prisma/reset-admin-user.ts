/**
 * Force-creates or resets the admin user to known credentials.
 * Safe to run multiple times — upserts the record.
 *
 *   cd apps/backend && yarn ts-node prisma/reset-admin-user.ts
 */
import 'dotenv/config'
import { PrismaClient, UserRole, UserStatus } from '@prisma/client'
import * as argon2 from 'argon2'

const prisma = new PrismaClient()
const EMAIL    = 'admin@nrs.gov.ng'
const PASSWORD = 'TestPass1!'

async function main() {
  const password_hash = await argon2.hash(PASSWORD)

  const user = await prisma.user.upsert({
    where: { email: EMAIL },
    update: {
      password_hash,
      status: UserStatus.ACTIVE,
      invite_token: null,
      invite_expires_at: null,
    },
    create: {
      full_name: 'System Admin',
      email: EMAIL,
      password_hash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
  })

  const check = await argon2.verify(user.password_hash!, PASSWORD)
  console.log(`✓ ${user.email} — role: ${user.role} — status: ${user.status} — hash valid: ${check}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
