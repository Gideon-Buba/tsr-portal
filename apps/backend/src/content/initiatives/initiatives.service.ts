import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { InitiativeEntry, InitiativeMilestone, InitiativeRisk } from '@prisma/client';
import { CreateInitiativeEntryDto } from './dto/create-initiative-entry.dto';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { CreateRiskDto } from './dto/create-risk.dto';

@Injectable()
export class InitiativesService {
  constructor(private readonly prisma: PrismaService) {}

  async createEntry(reportId: string, dto: CreateInitiativeEntryDto): Promise<InitiativeEntry> {
    return this.prisma.initiativeEntry.create({
      data: { report_id: reportId, ...dto, target_date: new Date(dto.target_date) },
    });
  }

  async getEntries(reportId: string): Promise<InitiativeEntry[]> {
    return this.prisma.initiativeEntry.findMany({
      where: { report_id: reportId },
      include: { milestones: true, risks: true },
    });
  }

  async deleteEntry(entryId: string): Promise<InitiativeEntry> {
    return this.prisma.initiativeEntry.delete({ where: { id: entryId } });
  }

  async createMilestone(entryId: string, dto: CreateMilestoneDto): Promise<InitiativeMilestone> {
    return this.prisma.initiativeMilestone.create({
      data: { entry_id: entryId, ...dto, due_date: new Date(dto.due_date) },
    });
  }

  async createRisk(entryId: string, dto: CreateRiskDto): Promise<InitiativeRisk> {
    return this.prisma.initiativeRisk.create({ data: { entry_id: entryId, ...dto } });
  }
}
