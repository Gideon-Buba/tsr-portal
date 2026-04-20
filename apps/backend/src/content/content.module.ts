import { Module } from '@nestjs/common';
import { InitiativesModule } from './initiatives/initiatives.module';
import { ChangeManagementModule } from './change-management/change-management.module';
import { PlanningModule } from './planning/planning.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { SingleWindowModule } from './single-window/single-window.module';

@Module({
  imports: [
    InitiativesModule,
    ChangeManagementModule,
    PlanningModule,
    MonitoringModule,
    SingleWindowModule,
  ],
})
export class ContentModule {}
