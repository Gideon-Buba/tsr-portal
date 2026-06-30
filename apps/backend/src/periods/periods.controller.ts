import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PeriodsService } from './periods.service';
import { CreatePeriodDto } from './dto/create-period.dto';

@ApiTags('periods')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('periods')
export class PeriodsController {
  constructor(private readonly periodsService: PeriodsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.GD)
  create(@Body() dto: CreatePeriodDto) {
    return this.periodsService.create(dto);
  }

  @Get()
  findAll() {
    return this.periodsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.periodsService.findOne(id);
  }

  @Patch(':id/close')
  @Roles(UserRole.ADMIN, UserRole.GD)
  close(@Param('id') id: string) {
    return this.periodsService.close(id);
  }

  @Patch(':id/reopen')
  @Roles(UserRole.ADMIN, UserRole.GD)
  reopen(@Param('id') id: string) {
    return this.periodsService.reopen(id);
  }

  @Post(':id/regenerate-reports')
  @Roles(UserRole.ADMIN, UserRole.GD)
  regenerateReports(@Param('id') id: string) {
    return this.periodsService.regenerateReports(id);
  }
}
