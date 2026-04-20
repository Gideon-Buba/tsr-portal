import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AdoptionRecord, ChangeActivityEntry } from '@prisma/client';
import { CreateChangeActivityDto } from './dto/create-change-activity.dto';
import { CreateAdoptionRecordDto } from './dto/create-adoption-record.dto';

@Injectable()
export class ChangeManagementService {
  constructor(private readonly prisma: PrismaService) {}

  async getActivities(reportId: string): Promise<ChangeActivityEntry[]> {
    return this.prisma.changeActivityEntry.findMany({ where: { report_id: reportId } });
  }

  async createActivity(reportId: string, dto: CreateChangeActivityDto): Promise<ChangeActivityEntry> {
    return this.prisma.changeActivityEntry.create({ data: { report_id: reportId, ...dto } });
  }

  async deleteActivity(id: string): Promise<ChangeActivityEntry> {
    return this.prisma.changeActivityEntry.delete({ where: { id } });
  }

  async getAdoptionRecords(reportId: string): Promise<AdoptionRecord[]> {
    return this.prisma.adoptionRecord.findMany({ where: { report_id: reportId } });
  }

  async createAdoptionRecord(reportId: string, dto: CreateAdoptionRecordDto): Promise<AdoptionRecord> {
    return this.prisma.adoptionRecord.create({ data: { report_id: reportId, ...dto } });
  }

  async deleteAdoptionRecord(id: string): Promise<AdoptionRecord> {
    return this.prisma.adoptionRecord.delete({ where: { id } });
  }
}
