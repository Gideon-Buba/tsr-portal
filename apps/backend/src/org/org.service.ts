import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Department, Group, Unit } from '@prisma/client';

@Injectable()
export class OrgService {
  constructor(private readonly prisma: PrismaService) {}

  async getGroup(): Promise<Group & { departments: (Department & { units: Unit[] })[] }> {
    return this.prisma.group.findFirstOrThrow({
      include: { departments: { include: { units: true } } },
    });
  }

  async getDepartments(): Promise<(Department & { units: Unit[] })[]> {
    return this.prisma.department.findMany({ include: { units: true } });
  }

  async getDepartment(id: string): Promise<Department & { units: Unit[] }> {
    return this.prisma.department.findUniqueOrThrow({
      where: { id },
      include: { units: true },
    });
  }

  async getUnits(): Promise<Unit[]> {
    return this.prisma.unit.findMany({ include: { department: true } });
  }

  async getUnit(id: string): Promise<Unit> {
    return this.prisma.unit.findUniqueOrThrow({ where: { id } });
  }
}
