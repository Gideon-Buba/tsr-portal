import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExportService {
  constructor(private readonly prisma: PrismaService) {}

  async getReportData(reportId: string): Promise<Record<string, unknown>> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        period: true,
        department: true,
        unit: true,
        reviews: true,
        initiative_entries: { include: { milestones: true, risks: true } },
        change_activity_entries: true,
        adoption_records: true,
        planning_deliverables: true,
        event_entries: true,
        kpi_entries: true,
        evaluation_entries: true,
        org_health_entries: true,
        sw_operational_entries: true,
        sw_issue_entries: true,
      },
    });

    if (!report) throw new NotFoundException('Report not found');
    return report as unknown as Record<string, unknown>;
  }
}
