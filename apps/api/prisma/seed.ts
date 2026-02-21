import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Achievements de base
  const achievements = await Promise.all([
    prisma.achievement.upsert({
      where: { code: 'first_mission' },
      update: {},
      create: {
        code: 'first_mission',
        title: 'Premiere mission',
        description: 'Tu as complete ta premiere mission !',
        iconUrl: '/achievements/first_mission.png',
        xpReward: 50,
      },
    }),
    prisma.achievement.upsert({
      where: { code: 'streak_3' },
      update: {},
      create: {
        code: 'streak_3',
        title: 'Assidu',
        description: '3 jours de suite !',
        iconUrl: '/achievements/streak_3.png',
        xpReward: 100,
      },
    }),
    prisma.achievement.upsert({
      where: { code: 'streak_7' },
      update: {},
      create: {
        code: 'streak_7',
        title: 'Super assidu',
        description: '7 jours de suite !',
        iconUrl: '/achievements/streak_7.png',
        xpReward: 250,
      },
    }),
    prisma.achievement.upsert({
      where: { code: 'level_5' },
      update: {},
      create: {
        code: 'level_5',
        title: 'Explorateur',
        description: 'Tu as atteint le niveau 5 !',
        iconUrl: '/achievements/level_5.png',
        xpReward: 200,
      },
    }),
    prisma.achievement.upsert({
      where: { code: 'perfect_score' },
      update: {},
      create: {
        code: 'perfect_score',
        title: 'Parfait !',
        description: '3 etoiles sur une mission !',
        iconUrl: '/achievements/perfect_score.png',
        xpReward: 75,
      },
    }),
  ]);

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
          planetId: 1,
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

  console.log('Seed complete:');
  console.log(`  - ${achievements.length} achievements`);
  console.log(`  - User: ${testUser.username} (${testUser.id})`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
