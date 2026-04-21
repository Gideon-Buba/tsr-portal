import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import {
  Initiative,
  InitiativeMilestone,
  InitiativePilot,
  InitiativeRisk,
  InitiativeUpdate,
  InitiativeHandover,
  UserRole,
  MilestoneStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { CreateInitiativeDto } from './dto/create-initiative.dto';
import { UpdateInitiativeDto } from './dto/update-initiative.dto';
import { UpdateRagDto } from './dto/update-rag.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { UpdateMilestoneDto } from './dto/update-milestone.dto';
import { CreateRiskDto } from './dto/create-risk.dto';
import { UpdateRiskDto } from './dto/update-risk.dto';
import { CreatePilotDto } from './dto/create-pilot.dto';
import { UpdatePilotDto } from './dto/update-pilot.dto';
import { PostUpdateDto } from './dto/post-update.dto';
import { CreateHandoverDto } from './dto/create-handover.dto';

const INITIATIVE_INCLUDE = {
  created_by: { select: { id: true, full_name: true, email: true } },
  assigned_to: { select: { id: true, full_name: true, email: true } },
  milestones: { orderBy: { due_date: 'asc' as const } },
  risks: { include: { raised_by: { select: { id: true, full_name: true } } }, orderBy: { raised_at: 'desc' as const } },
  pilots: { orderBy: { created_at: 'desc' as const } },
  updates: { include: { posted_by: { select: { id: true, full_name: true } } }, orderBy: { created_at: 'desc' as const } },
  handover: { include: { signed_off_by: { select: { id: true, full_name: true } } } },
};

export interface InitiativeSummary {
  total: number;
  by_status: Record<string, number>;
  by_rag: Record<string, number>;
  avg_completion: number;
}

@Injectable()
export class InitiativesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateInitiativeDto, user: AuthenticatedUser): Promise<Initiative> {
    return this.prisma.initiative.create({
      data: {
        title: dto.title,
        description: dto.description,
        sponsor: dto.sponsor,
        department_owner: dto.department_owner,
        status: dto.status,
        rag_status: dto.rag_status,
        percent_complete: dto.percent_complete ?? 0,
        start_date: dto.start_date ? new Date(dto.start_date) : undefined,
        target_date: dto.target_date ? new Date(dto.target_date) : undefined,
        created_by_id: user.id,
        assigned_to_id: dto.assigned_to_id,
      },
      include: INITIATIVE_INCLUDE,
    });
  }

  async findAll(): Promise<Initiative[]> {
    return this.prisma.initiative.findMany({
      include: INITIATIVE_INCLUDE,
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string): Promise<Initiative> {
    const initiative = await this.prisma.initiative.findUnique({
      where: { id },
      include: INITIATIVE_INCLUDE,
    });
    if (!initiative) throw new NotFoundException('Initiative not found');
    return initiative;
  }

  async update(id: string, dto: UpdateInitiativeDto, user: AuthenticatedUser): Promise<Initiative> {
    await this.assertExists(id);
    this.assertCanWrite(user);
    return this.prisma.initiative.update({
      where: { id },
      data: {
        ...dto,
        start_date: dto.start_date ? new Date(dto.start_date) : undefined,
        target_date: dto.target_date ? new Date(dto.target_date) : undefined,
        actual_completion_date: dto.actual_completion_date
          ? new Date(dto.actual_completion_date)
          : undefined,
      },
      include: INITIATIVE_INCLUDE,
    });
  }

  async updateRag(id: string, dto: UpdateRagDto, user: AuthenticatedUser): Promise<Initiative> {
    await this.assertExists(id);
    this.assertCanWrite(user);
    return this.prisma.initiative.update({
      where: { id },
      data: { rag_status: dto.rag_status },
      include: INITIATIVE_INCLUDE,
    });
  }

  async updateProgress(id: string, dto: UpdateProgressDto, user: AuthenticatedUser): Promise<Initiative> {
    await this.assertExists(id);
    this.assertCanWrite(user);
    return this.prisma.initiative.update({
      where: { id },
      data: { percent_complete: dto.percent_complete },
      include: INITIATIVE_INCLUDE,
    });
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    await this.assertExists(id);
    if (user.role !== UserRole.GD && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only GD or Admin can delete initiatives');
    }
    await this.prisma.initiative.delete({ where: { id } });
  }

  // ── Milestones ──────────────────────────────────────────────────────────────

  async addMilestone(initiativeId: string, dto: CreateMilestoneDto): Promise<InitiativeMilestone> {
    await this.assertExists(initiativeId);
    return this.prisma.initiativeMilestone.create({
      data: {
        initiative_id: initiativeId,
        title: dto.title,
        due_date: new Date(dto.due_date),
        notes: dto.notes,
      },
    });
  }

  async updateMilestone(milestoneId: string, dto: UpdateMilestoneDto): Promise<InitiativeMilestone> {
    const completed_at =
      dto.status === MilestoneStatus.COMPLETED ? new Date() : undefined;
    return this.prisma.initiativeMilestone.update({
      where: { id: milestoneId },
      data: {
        ...dto,
        due_date: dto.due_date ? new Date(dto.due_date) : undefined,
        completed_at,
      },
    });
  }

  async removeMilestone(milestoneId: string): Promise<void> {
    await this.prisma.initiativeMilestone.delete({ where: { id: milestoneId } });
  }

  // ── Risks ───────────────────────────────────────────────────────────────────

  async addRisk(initiativeId: string, dto: CreateRiskDto, user: AuthenticatedUser): Promise<InitiativeRisk> {
    await this.assertExists(initiativeId);
    return this.prisma.initiativeRisk.create({
      data: {
        initiative_id: initiativeId,
        description: dto.description,
        severity: dto.severity,
        mitigation: dto.mitigation,
        raised_by_id: user.id,
      },
      include: { raised_by: { select: { id: true, full_name: true } } },
    });
  }

  async updateRisk(riskId: string, dto: UpdateRiskDto): Promise<InitiativeRisk> {
    return this.prisma.initiativeRisk.update({
      where: { id: riskId },
      data: dto,
      include: { raised_by: { select: { id: true, full_name: true } } },
    });
  }

  async removeRisk(riskId: string): Promise<void> {
    await this.prisma.initiativeRisk.delete({ where: { id: riskId } });
  }

  // ── Pilots ──────────────────────────────────────────────────────────────────

  async addPilot(initiativeId: string, dto: CreatePilotDto): Promise<InitiativePilot> {
    await this.assertExists(initiativeId);
    return this.prisma.initiativePilot.create({
      data: {
        initiative_id: initiativeId,
        title: dto.title,
        objective: dto.objective,
        status: dto.status,
        start_date: dto.start_date ? new Date(dto.start_date) : undefined,
        end_date: dto.end_date ? new Date(dto.end_date) : undefined,
        outcome_summary: dto.outcome_summary,
        evaluation_metrics: dto.evaluation_metrics as object | undefined,
      },
    });
  }

  async updatePilot(pilotId: string, dto: UpdatePilotDto): Promise<InitiativePilot> {
    return this.prisma.initiativePilot.update({
      where: { id: pilotId },
      data: {
        ...dto,
        start_date: dto.start_date ? new Date(dto.start_date) : undefined,
        end_date: dto.end_date ? new Date(dto.end_date) : undefined,
        evaluation_metrics: dto.evaluation_metrics as object | undefined,
      },
    });
  }

  async removePilot(pilotId: string): Promise<void> {
    await this.prisma.initiativePilot.delete({ where: { id: pilotId } });
  }

  // ── Updates ─────────────────────────────────────────────────────────────────

  async postUpdate(initiativeId: string, dto: PostUpdateDto, user: AuthenticatedUser): Promise<InitiativeUpdate> {
    await this.assertExists(initiativeId);
    return this.prisma.initiativeUpdate.create({
      data: {
        initiative_id: initiativeId,
        content: dto.content,
        posted_by_id: user.id,
      },
      include: { posted_by: { select: { id: true, full_name: true } } },
    });
  }

  // ── Handover ─────────────────────────────────────────────────────────────────

  async createHandover(initiativeId: string, dto: CreateHandoverDto): Promise<InitiativeHandover> {
    await this.assertExists(initiativeId);
    return this.prisma.initiativeHandover.create({
      data: {
        initiative_id: initiativeId,
        receiving_department: dto.receiving_department,
        handover_date: new Date(dto.handover_date),
        notes: dto.notes,
      },
      include: { signed_off_by: { select: { id: true, full_name: true } } },
    });
  }

  async signOffHandover(handoverId: string, user: AuthenticatedUser): Promise<InitiativeHandover> {
    return this.prisma.initiativeHandover.update({
      where: { id: handoverId },
      data: {
        status: 'COMPLETED',
        signed_off_by_id: user.id,
      },
      include: { signed_off_by: { select: { id: true, full_name: true } } },
    });
  }

  // ── Summary ──────────────────────────────────────────────────────────────────

  async getSummary(): Promise<InitiativeSummary> {
    const initiatives = await this.prisma.initiative.findMany({
      select: { status: true, rag_status: true, percent_complete: true },
    });

    const by_status: Record<string, number> = {};
    const by_rag: Record<string, number> = {};
    let total_pct = 0;

    for (const i of initiatives) {
      by_status[i.status] = (by_status[i.status] ?? 0) + 1;
      by_rag[i.rag_status] = (by_rag[i.rag_status] ?? 0) + 1;
      total_pct += i.percent_complete;
    }

    return {
      total: initiatives.length,
      by_status,
      by_rag,
      avg_completion: initiatives.length > 0 ? Math.round(total_pct / initiatives.length) : 0,
    };
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

  private async assertExists(id: string): Promise<void> {
    const exists = await this.prisma.initiative.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Initiative not found');
  }

  private assertCanWrite(user: AuthenticatedUser): void {
    if (user.role === UserRole.UNIT_HEAD) {
      throw new ForbiddenException('Unit Heads cannot modify initiatives');
    }
  }
}
