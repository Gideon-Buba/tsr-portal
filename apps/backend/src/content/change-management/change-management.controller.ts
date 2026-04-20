import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ChangeManagementService } from './change-management.service';
import { CreateChangeActivityDto } from './dto/create-change-activity.dto';
import { CreateAdoptionRecordDto } from './dto/create-adoption-record.dto';

@ApiTags('content/change-management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/:reportId/change-management')
export class ChangeManagementController {
  constructor(private readonly changeManagementService: ChangeManagementService) {}

  @Get('activities')
  getActivities(@Param('reportId') reportId: string) {
    return this.changeManagementService.getActivities(reportId);
  }

  @Post('activities')
  createActivity(@Param('reportId') reportId: string, @Body() dto: CreateChangeActivityDto) {
    return this.changeManagementService.createActivity(reportId, dto);
  }

  @Delete('activities/:id')
  deleteActivity(@Param('id') id: string) {
    return this.changeManagementService.deleteActivity(id);
  }

  @Get('adoption-records')
  getAdoptionRecords(@Param('reportId') reportId: string) {
    return this.changeManagementService.getAdoptionRecords(reportId);
  }

  @Post('adoption-records')
  createAdoptionRecord(@Param('reportId') reportId: string, @Body() dto: CreateAdoptionRecordDto) {
    return this.changeManagementService.createAdoptionRecord(reportId, dto);
  }

  @Delete('adoption-records/:id')
  deleteAdoptionRecord(@Param('id') id: string) {
    return this.changeManagementService.deleteAdoptionRecord(id);
  }
}
