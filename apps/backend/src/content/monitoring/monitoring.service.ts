import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EvaluationEntry, KpiEntry, OrgHealthEntry } from '@prisma/client';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { CreateOrgHealthDto } from './dto/create-org-health.dto';

@Injectable()
export class MonitoringService {
  constructor(private readonly prisma: PrismaService) {}

  async getKpis(reportId: string): Promise<KpiEntry[]> {
    return this.prisma.kpiEntry.findMany({ where: { report_id: reportId } });
  }

  async createKpi(reportId: string, dto: CreateKpiDto): Promise<KpiEntry> {
    return this.prisma.kpiEntry.create({ data: { report_id: reportId, ...dto } });
  }

  async deleteKpi(id: string): Promise<KpiEntry> {
    return this.prisma.kpiEntry.delete({ where: { id } });
  }

  async getEvaluations(reportId: string): Promise<EvaluationEntry[]> {
    return this.prisma.evaluationEntry.findMany({ where: { report_id: reportId } });
  }

  async createEvaluation(reportId: string, dto: CreateEvaluationDto): Promise<EvaluationEntry> {
    return this.prisma.evaluationEntry.create({ data: { report_id: reportId, ...dto } });
  }

  async deleteEvaluation(id: string): Promise<EvaluationEntry> {
    return this.prisma.evaluationEntry.delete({ where: { id } });
  }

  async getOrgHealth(reportId: string): Promise<OrgHealthEntry[]> {
    return this.prisma.orgHealthEntry.findMany({ where: { report_id: reportId } });
  }

  async createOrgHealth(reportId: string, dto: CreateOrgHealthDto): Promise<OrgHealthEntry> {
    return this.prisma.orgHealthEntry.create({ data: { report_id: reportId, ...dto } });
  }

  async deleteOrgHealth(id: string): Promise<OrgHealthEntry> {
    return this.prisma.orgHealthEntry.delete({ where: { id } });
  }
}
