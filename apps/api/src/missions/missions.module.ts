import { Module } from '@nestjs/common';
import { MissionsController } from './missions.controller';
import { MissionsService } from './missions.service';
import { AuthModule } from '../auth/auth.module';
import { ProgressionModule } from '../progression/progression.module';

@Module({
  imports: [AuthModule, ProgressionModule],
  controllers: [MissionsController],
  providers: [MissionsService],
  exports: [MissionsService],
})
export class MissionsModule {}
