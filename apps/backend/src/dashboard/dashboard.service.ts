import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PeriodStatus, ReportStatus } from '@prisma/client';

export interface DashboardSummary {
  total_departments: number;
  open_periods: number;
  reports_by_status: Record<ReportStatus, number>;
  departments: DepartmentSummary[];
}

export interface DepartmentSummary {
  id: string;
  name: string;
  report_count: number;
  submitted_count: number;
  reviewed_count: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(): Promise<DashboardSummary> {
    const [departments, openPeriods, reports] = await Promise.all([
      this.prisma.department.findMany({ include: { reports: true } }),
      this.prisma.reportingPeriod.count({ where: { status: PeriodStatus.OPEN } }),
      this.prisma.report.findMany(),
    ]);

    const reportsByStatus = reports.reduce<Record<string, number>>((acc, r) => {
      acc[r.status] = (acc[r.status] ?? 0) + 1;
      return acc;
    }, {});

    const deptSummaries: DepartmentSummary[] = departments.map((d) => ({
      id: d.id,
      name: d.name,
      report_count: d.reports.length,
      submitted_count: d.reports.filter((r) =>
        (
          [ReportStatus.SUBMITTED, ReportStatus.DEPT_REVIEWED, ReportStatus.GD_REVIEWED] as ReportStatus[]
        ).includes(r.status),
      ).length,
      reviewed_count: d.reports.filter((r) => r.status === ReportStatus.GD_REVIEWED).length,
    }));

    return {
      total_departments: departments.length,
      open_periods: openPeriods,
      reports_by_status: reportsByStatus as Record<ReportStatus, number>,
      departments: deptSummaries,
    };
  }
}
