import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Report, ReportStatus, UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(user: AuthenticatedUser): Promise<Report[]> {
    if (user.role === UserRole.GD || user.role === UserRole.ADMIN) {
      return this.prisma.report.findMany({
        include: { period: true, department: true, unit: true },
      });
    }
    if (user.role === UserRole.DEPT_HEAD) {
      return this.prisma.report.findMany({
        where: { department_id: user.department_id ?? undefined },
        include: { period: true, unit: true },
      });
    }
    // UNIT_HEAD sees only their report
    return this.prisma.report.findMany({
      where: { unit_id: user.unit_id ?? undefined },
      include: { period: true },
    });
  }

  async findOne(id: string, user: AuthenticatedUser): Promise<Report> {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: { period: true, department: true, unit: true, reviews: true },
    });
    if (!report) throw new NotFoundException('Report not found');
    this.assertAccess(report, user);
    return report;
  }

  async submit(id: string, user: AuthenticatedUser): Promise<Report> {
    const report = await this.findOne(id, user);
    if (report.status !== ReportStatus.DRAFT && report.status !== ReportStatus.RETURNED) {
      throw new BadRequestException('Only DRAFT or RETURNED reports can be submitted');
    }

    const period = await this.prisma.reportingPeriod.findUniqueOrThrow({
      where: { id: report.period_id },
    });

    if (period.deadline < new Date() && user.role !== UserRole.GD) {
      throw new ForbiddenException('Submission deadline has passed');
    }

    return this.prisma.report.update({
      where: { id },
      data: { status: ReportStatus.SUBMITTED, submitted_at: new Date() },
    });
  }

  private assertAccess(report: Report, user: AuthenticatedUser): void {
    if (user.role === UserRole.GD || user.role === UserRole.ADMIN) return;
    if (user.role === UserRole.DEPT_HEAD && report.department_id === user.department_id) return;
    if (user.role === UserRole.UNIT_HEAD && report.unit_id === user.unit_id) return;
    throw new ForbiddenException('Access denied');
  }
}
