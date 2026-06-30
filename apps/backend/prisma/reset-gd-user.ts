/**
 * Force-creates or resets the GD user to known credentials.
 * Safe to run multiple times — upserts the record.
 *   yarn ts-node prisma/reset-gd-user.ts
 */
import 'dotenv/config'
import { PrismaClient, UserRole, UserStatus } from '@prisma/client'
import * as argon2 from 'argon2'

const prisma = new PrismaClient()
const EMAIL    = 'gd@nrs.gov.ng'
const PASSWORD = 'Admin1234!'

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
      full_name: 'Group Director',
      email: EMAIL,
      password_hash,
      role: UserRole.GD,
      status: UserStatus.ACTIVE,
    },
  })

  // Verify the hash we just wrote actually matches
  const check = await argon2.verify(user.password_hash!, PASSWORD)
  console.log(`✓ User ${user.email} — status: ${user.status} — hash valid: ${check}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
