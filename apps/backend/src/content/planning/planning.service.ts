import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EventEntry, PlanningDeliverable } from '@prisma/client';
import { CreatePlanningDeliverableDto } from './dto/create-planning-deliverable.dto';
import { CreateEventDto } from './dto/create-event.dto';

@Injectable()
export class PlanningService {
  constructor(private readonly prisma: PrismaService) {}

  async getDeliverables(reportId: string): Promise<PlanningDeliverable[]> {
    return this.prisma.planningDeliverable.findMany({ where: { report_id: reportId } });
  }

  async createDeliverable(reportId: string, dto: CreatePlanningDeliverableDto): Promise<PlanningDeliverable> {
    return this.prisma.planningDeliverable.create({
      data: { report_id: reportId, ...dto, due_date: dto.due_date ? new Date(dto.due_date) : undefined },
    });
  }

  async deleteDeliverable(id: string): Promise<PlanningDeliverable> {
    return this.prisma.planningDeliverable.delete({ where: { id } });
  }

  async getEvents(reportId: string): Promise<EventEntry[]> {
    return this.prisma.eventEntry.findMany({ where: { report_id: reportId } });
  }

  async createEvent(reportId: string, dto: CreateEventDto): Promise<EventEntry> {
    return this.prisma.eventEntry.create({
      data: { report_id: reportId, ...dto, date: new Date(dto.date) },
    });
  }

  async deleteEvent(id: string): Promise<EventEntry> {
    return this.prisma.eventEntry.delete({ where: { id } });
  }
}
