import {
  Injectable,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Report,
  ReportReview,
  ReportStatus,
  ReviewDecision,
  ReviewerRole,
  UserRole,
} from '@prisma/client';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async review(reportId: string, dto: CreateReviewDto, user: AuthenticatedUser): Promise<ReportReview> {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Report not found');

    if (user.role === UserRole.DEPT_HEAD) {
      return this.deptReview(report, dto, user);
    }
    if (user.role === UserRole.GD) {
      return this.gdReview(report, dto);
    }
    throw new ForbiddenException('Only DEPT_HEAD or GD can review reports');
  }

  private async deptReview(report: Report, dto: CreateReviewDto, user: AuthenticatedUser): Promise<ReportReview> {
    // Unit reports have null department_id — resolve via their unit
    const deptId =
      report.department_id ??
      (report.unit_id
        ? (await this.prisma.unit.findUnique({ where: { id: report.unit_id } }))?.department_id
        : null);

    if (deptId !== user.department_id) {
      throw new ForbiddenException('Cannot review report outside your department');
    }
    if (report.status !== ReportStatus.SUBMITTED) {
      throw new BadRequestException('Report must be SUBMITTED for dept review');
    }

    const review = await this.prisma.reportReview.create({
      data: {
        report_id: report.id,
        reviewer_role: ReviewerRole.DEPT_HEAD,
        decision: dto.decision,
        comment: dto.comment,
      },
    });

    const nextStatus =
      dto.decision === ReviewDecision.APPROVED
        ? ReportStatus.DEPT_REVIEWED
        : ReportStatus.RETURNED;

    await this.prisma.report.update({ where: { id: report.id }, data: { status: nextStatus } });
    return review;
  }

  private async gdReview(report: Report, dto: CreateReviewDto): Promise<ReportReview> {
    if (report.status !== ReportStatus.DEPT_REVIEWED && report.status !== ReportStatus.SUBMITTED) {
      throw new BadRequestException('Report must be SUBMITTED or DEPT_REVIEWED for GD review');
    }

    const review = await this.prisma.reportReview.create({
      data: {
        report_id: report.id,
        reviewer_role: ReviewerRole.GD,
        decision: dto.decision,
        comment: dto.comment,
      },
    });

    const nextStatus =
      dto.decision === ReviewDecision.APPROVED
        ? ReportStatus.GD_REVIEWED
        : ReportStatus.RETURNED;

    await this.prisma.report.update({ where: { id: report.id }, data: { status: nextStatus } });
    return review;
  }
}
