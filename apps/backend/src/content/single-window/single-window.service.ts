import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SwIssueEntry, SwOperationalEntry } from '@prisma/client';
import { CreateSwOperationalDto } from './dto/create-sw-operational.dto';
import { CreateSwIssueDto } from './dto/create-sw-issue.dto';

@Injectable()
export class SingleWindowService {
  constructor(private readonly prisma: PrismaService) {}

  async getOperationalEntries(reportId: string): Promise<SwOperationalEntry[]> {
    return this.prisma.swOperationalEntry.findMany({ where: { report_id: reportId } });
  }

  async createOperationalEntry(reportId: string, dto: CreateSwOperationalDto): Promise<SwOperationalEntry> {
    return this.prisma.swOperationalEntry.create({ data: { report_id: reportId, ...dto } });
  }

  async deleteOperationalEntry(id: string): Promise<SwOperationalEntry> {
    return this.prisma.swOperationalEntry.delete({ where: { id } });
  }

  async getIssues(reportId: string): Promise<SwIssueEntry[]> {
    return this.prisma.swIssueEntry.findMany({ where: { report_id: reportId } });
  }

  async createIssue(reportId: string, dto: CreateSwIssueDto): Promise<SwIssueEntry> {
    return this.prisma.swIssueEntry.create({ data: { report_id: reportId, ...dto } });
  }

  async deleteIssue(id: string): Promise<SwIssueEntry> {
    return this.prisma.swIssueEntry.delete({ where: { id } });
  }
}
