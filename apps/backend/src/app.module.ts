import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrgModule } from './org/org.module';
import { PeriodsModule } from './periods/periods.module';
import { ReportsModule } from './reports/reports.module';
import { ReviewsModule } from './reviews/reviews.module';
import { ContentModule } from './content/content.module';
import { InitiativesModule } from './initiatives/initiatives.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ExportModule } from './export/export.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    OrgModule,
    PeriodsModule,
    ReportsModule,
    ReviewsModule,
    ContentModule,
    InitiativesModule,
    DashboardModule,
    ExportModule,
  ],
})
export class AppModule {}
