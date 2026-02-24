import { PrismaClient } from '@prisma/client';
import { achievements as achievementDefinitions } from '@potobot/shared';

const prisma = new PrismaClient();

async function main() {
  const achievements = await Promise.all(
    achievementDefinitions.map((achievement) =>
      prisma.achievement.upsert({
        where: { code: achievement.code },
        update: {
          title: achievement.title,
          description: achievement.description,
          iconUrl: achievement.iconUrl,
          xpReward: achievement.xpReward,
        },
        create: {
          code: achievement.code,
          title: achievement.title,
          description: achievement.description,
          iconUrl: achievement.iconUrl,
          xpReward: achievement.xpReward,
        },
      }),
    ),
  );

  // Utilisateur de test
  const testUser = await prisma.user.upsert({
    where: { username: 'testeur' },
    update: {},
    create: {
      username: 'testeur',
      displayName: 'Testeur',
      age: 8,
      profile: {
        create: {
          potobotName: 'Mon PotoBot',
          initialLevel: 'beginner',
        },
      },
      progressions: {
        create: {
          galaxyId: 1,
          planetId: 11,
          missionId: 1,
          status: 'completed',
          score: 95,
          starsEarned: 3,
          attempts: 1,
          completedAt: new Date(),
        },
      },
    },
  });

  const school = await prisma.school.upsert({
    where: { code: 'ECOLE-DEMO' },
    update: {
      licenseType: 'school',
      licenseExpiry: new Date('2027-12-31T23:59:59.000Z'),
      maxClasses: 99,
      activationUsed: false,
    },
    create: {
      name: 'Ecole Demo PotoBot',
      code: 'ECOLE-DEMO',
      city: 'Paris',
      country: 'FR',
      licenseType: 'school',
      licenseExpiry: new Date('2027-12-31T23:59:59.000Z'),
      maxClasses: 99,
      activationUsed: false,
    },
  });

  console.log('Seed complete:');
  console.log(`  - ${achievements.length} achievements`);
  console.log(`  - User: ${testUser.username} (${testUser.id})`);
  console.log(`  - School: ${school.name} (${school.code})`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
