import { Module } from '@nestjs/common';
import { ChangeManagementService } from './change-management.service';
import { ChangeManagementController } from './change-management.controller';

@Module({
  providers: [ChangeManagementService],
  controllers: [ChangeManagementController],
})
export class ChangeManagementModule {}
