import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const group = await prisma.group.upsert({
    where: { name: 'Transformation & Strategy' },
    update: {},
    create: { name: 'Transformation & Strategy' },
  });

  const deptData = [
    {
      name: 'D/H Strategic Initiatives',
      units: [
        'Innovation & Solution Design',
        'Transformation Delivery Unit',
        'Strategic Platforms & Governance',
      ],
    },
    {
      name: 'Change Management',
      units: ['Enterprise Adoption', 'Communications, Culture & Behaviour Reinforcement'],
    },
    {
      name: 'Planning & Strategy',
      units: ['Corporate Strategy & Enterprise Coordination', 'Event Management'],
    },
    {
      name: 'Monitoring & Evaluation',
      units: ['Enterprise Performance Management', 'Evaluation & Rewards', 'Organisational Health'],
    },
    { name: 'Single Window Operations', units: [] },
  ];

  for (const d of deptData) {
    const dept = await prisma.department.upsert({
      where: { name: d.name },
      update: {},
      create: { name: d.name, group_id: group.id },
    });

    for (const unitName of d.units) {
      await prisma.unit.upsert({
        where: { name: unitName },
        update: {},
        create: { name: unitName, department_id: dept.id },
      });
    }
  }

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
