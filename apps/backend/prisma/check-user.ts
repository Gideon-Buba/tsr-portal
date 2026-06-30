import { PrismaClient } from '@prisma/client'
import * as argon2 from 'argon2'

const p = new PrismaClient()

async function main() {
  const user = await p.user.findUnique({
    where: { email: 'gd@nrs.gov.ng' },
    select: { id: true, status: true, password_hash: true, role: true },
  })
  console.log('DB record:', JSON.stringify(user, null, 2))

  if (user?.password_hash) {
    const valid = await argon2.verify(user.password_hash, 'Admin1234!')
    console.log('Password "Admin1234!" matches:', valid)
  }
}

main().finally(() => p.$disconnect())
