import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { MonitoringService } from './monitoring.service';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { CreateOrgHealthDto } from './dto/create-org-health.dto';

@ApiTags('content/monitoring')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/:reportId/monitoring')
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get('kpis')
  getKpis(@Param('reportId') reportId: string) {
    return this.monitoringService.getKpis(reportId);
  }

  @Post('kpis')
  createKpi(@Param('reportId') reportId: string, @Body() dto: CreateKpiDto) {
    return this.monitoringService.createKpi(reportId, dto);
  }

  @Delete('kpis/:id')
  deleteKpi(@Param('id') id: string) {
    return this.monitoringService.deleteKpi(id);
  }

  @Get('evaluations')
  getEvaluations(@Param('reportId') reportId: string) {
    return this.monitoringService.getEvaluations(reportId);
  }

  @Post('evaluations')
  createEvaluation(@Param('reportId') reportId: string, @Body() dto: CreateEvaluationDto) {
    return this.monitoringService.createEvaluation(reportId, dto);
  }

  @Delete('evaluations/:id')
  deleteEvaluation(@Param('id') id: string) {
    return this.monitoringService.deleteEvaluation(id);
  }

  @Get('org-health')
  getOrgHealth(@Param('reportId') reportId: string) {
    return this.monitoringService.getOrgHealth(reportId);
  }

  @Post('org-health')
  createOrgHealth(@Param('reportId') reportId: string, @Body() dto: CreateOrgHealthDto) {
    return this.monitoringService.createOrgHealth(reportId, dto);
  }

  @Delete('org-health/:id')
  deleteOrgHealth(@Param('id') id: string) {
    return this.monitoringService.deleteOrgHealth(id);
  }
}
