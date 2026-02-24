import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProgressionModule } from './progression/progression.module';
import { MissionsModule } from './missions/missions.module';
import { InventoryModule } from './inventory/inventory.module';
import { ChallengesModule } from './challenges/challenges.module';
import { TeacherModule } from './teacher/teacher.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 60000, limit: 20 },
      { name: 'long', ttl: 3600000, limit: 100 },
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
})
export class AppModule {}
