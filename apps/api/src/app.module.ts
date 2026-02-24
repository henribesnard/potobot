import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProgressionModule } from './progression/progression.module';
import { MissionsModule } from './missions/missions.module';
import { InventoryModule } from './inventory/inventory.module';
import { ChallengesModule } from './challenges/challenges.module';
import { TeacherModule } from './teacher/teacher.module';

const skipThrottleInMostTests = () =>
  process.env.NODE_ENV === 'test' && process.env.ENABLE_THROTTLE_TESTS !== 'true';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      { name: 'default', ttl: 60_000, limit: 50, skipIf: skipThrottleInMostTests },
    ]),
    DatabaseModule,
    HealthModule,
    AuthModule,
    UsersModule,
    ProgressionModule,
    MissionsModule,
    InventoryModule,
    ChallengesModule,
    TeacherModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
